"""
Background Celery tasks for the full video processing pipeline.

Pipeline:
1. Download video from S3
2. Extract audio (FFmpeg)
3. Transcribe audio (Whisper)
4. Detect viral moments (NLP)
5. Analyze audio energy
6. Score and select best clips
7. Face track each clip
8. Crop to 9:16 with face tracking
9. Add captions
10. Upload shorts to S3
11. Create Short records in DB
"""

import logging
import os
import tempfile
import uuid
from typing import Any

import boto3
from sqlalchemy import create_engine, update, select
from sqlalchemy.orm import Session

from ...core.config import settings
from .celery_app import celery_app

logger = logging.getLogger(__name__)

# Synchronous engine for Celery workers (tasks are sync by default)
_sync_engine = create_engine(settings.sync_database_url, pool_pre_ping=True)


def _get_sync_session() -> Session:
    """Return a new synchronous database session for tasks."""
    return Session(bind=_sync_engine)


def _get_s3_client():
    """Create an S3 client with regional endpoint."""
    return boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_REGION,
        endpoint_url=f"https://s3.{settings.AWS_REGION}.amazonaws.com",
    )


@celery_app.task(bind=True, name="process_video", max_retries=3)
def process_video(self: Any, video_id: int) -> dict[str, Any]:
    """
    Full video processing pipeline — from raw upload to generated shorts.
    
    This is the main task triggered after a video upload completes.
    It orchestrates the entire AI pipeline.
    """
    from ...models.video import Video
    from ...models.short import Short

    session = _get_sync_session()
    work_dir = tempfile.mkdtemp(prefix=f"clipgenius_{video_id}_")

    try:
        # ─── Step 0: Mark video as processing ──────────────────────
        video = session.execute(select(Video).where(Video.id == video_id)).scalar_one_or_none()
        if not video:
            raise ValueError(f"Video {video_id} not found")

        session.execute(
            update(Video).where(Video.id == video_id).values(status="processing")
        )
        session.commit()
        logger.info(f"[Pipeline] Starting processing for video {video_id}: {video.title}")

        s3 = _get_s3_client()
        bucket = settings.S3_BUCKET_NAME

        # ─── Step 1: Download video from S3 ────────────────────────
        input_video = os.path.join(work_dir, "input.mp4")
        logger.info(f"[Pipeline] Downloading from S3: {video.s3_key}")
        s3.download_file(bucket, video.s3_key, input_video)

        # ─── Step 2: Extract audio ─────────────────────────────────
        from ...services.ffmpeg_service import extract_audio, get_video_info, create_clip, crop_to_vertical, generate_thumbnail, add_captions_to_video

        audio_path = os.path.join(work_dir, "audio.wav")
        extract_audio(input_video, audio_path)

        # Get video metadata
        video_info = get_video_info(input_video)
        session.execute(
            update(Video).where(Video.id == video_id)
            .values(duration_seconds=int(video_info.get("duration", 0)))
        )
        session.commit()
        logger.info(f"[Pipeline] Video info: {video_info.get('width')}x{video_info.get('height')}, {video_info.get('duration', 0):.1f}s")

        # ─── Step 3: Transcribe audio ──────────────────────────────
        from ...services.transcription_service import transcribe_audio

        logger.info("[Pipeline] Transcribing audio...")
        transcription = transcribe_audio(audio_path)

        # Save transcript to DB
        session.execute(
            update(Video).where(Video.id == video_id)
            .values(transcript=transcription.full_text)
        )
        session.commit()
        logger.info(f"[Pipeline] Transcription: {len(transcription.segments)} segments, language={transcription.language}")

        # ─── Step 4: Detect viral moments (NLP) ───────────────────
        from ...services.viral_detection_service import detect_viral_moments_openai

        viral_moments = []
        try:
            if settings.OPENAI_API_KEY:
                viral_moments = detect_viral_moments_openai(transcription.segments)
                viral_moments = [m.to_dict() for m in viral_moments]
                logger.info(f"[Pipeline] Detected {len(viral_moments)} viral moments")
            else:
                logger.warning("[Pipeline] No OPENAI_API_KEY set, skipping NLP analysis")
        except Exception as e:
            logger.warning(f"[Pipeline] Viral detection failed (continuing without): {e}")

        # ─── Step 5: Analyze audio energy ──────────────────────────
        from ...services.audio_analysis_service import detect_energy_peaks

        audio_events = []
        try:
            energy_peaks = detect_energy_peaks(audio_path)
            audio_events = [e.to_dict() for e in energy_peaks]
            logger.info(f"[Pipeline] Detected {len(audio_events)} audio energy peaks")
        except Exception as e:
            logger.warning(f"[Pipeline] Audio analysis failed (continuing without): {e}")

        # ─── Step 6: Score and select best clips ───────────────────
        from ...services.scoring_service import score_clips

        scored_clips = score_clips(
            transcript_segments=transcription.segments,
            viral_moments=viral_moments,
            audio_events=audio_events,
            min_clip_duration=15.0,
            max_clip_duration=60.0,
            target_clips=5,
        )
        logger.info(f"[Pipeline] Selected {len(scored_clips)} clips for short generation")

        if not scored_clips:
            logger.warning("[Pipeline] No clips selected, marking video as completed with no shorts")
            session.execute(
                update(Video).where(Video.id == video_id).values(status="completed")
            )
            session.commit()
            return {"video_id": video_id, "status": "completed", "shorts_count": 0}

        # ─── Step 7-9: Generate each short ─────────────────────────
        shorts_created = 0

        for i, clip in enumerate(scored_clips):
            try:
                short_id = f"{video_id}_short_{i}"
                logger.info(f"[Pipeline] Generating short {i+1}/{len(scored_clips)}: {clip.start:.1f}s - {clip.end:.1f}s (score: {clip.final_score:.1f})")

                # Step 7a: Extract clip
                clip_path = os.path.join(work_dir, f"clip_{i}.mp4")
                create_clip(input_video, clip_path, clip.start, clip.end)

                # Step 7b: Face tracking (optional, skip on failure)
                crop_center_x = None
                try:
                    from ...services.face_tracking_service import track_faces
                    tracking = track_faces(clip_path, sample_rate=10)
                    if tracking.face_detected_ratio > 0.3:
                        position = tracking.get_dominant_position()
                        crop_center_x = position["center_x"]
                        logger.info(f"[Pipeline] Face tracking: {tracking.face_detected_ratio:.0%} detected, center_x={crop_center_x}")
                except Exception as e:
                    logger.warning(f"[Pipeline] Face tracking failed for clip {i}: {e}")

                # Step 8: Crop to 9:16
                vertical_path = os.path.join(work_dir, f"vertical_{i}.mp4")
                crop_to_vertical(clip_path, vertical_path, center_x=crop_center_x)

                # Step 9: Add captions
                from ...services.caption_service import generate_srt_captions

                # Get word timestamps for this clip's time range
                # Use overlapping check (not strict containment) for better sync
                clip_words = [
                    {
                        "start": max(0, w["start"] - clip.start),
                        "end": max(0, w["end"] - clip.start),
                        "word": w["word"],
                    }
                    for w in transcription.words
                    if w["end"] > clip.start and w["start"] < clip.end
                ]

                final_path = vertical_path  # Default: no captions
                if clip_words:
                    srt_path = os.path.join(work_dir, f"captions_{i}.srt")
                    generate_srt_captions(clip_words, srt_path, words_per_group=3)

                    captioned_path = os.path.join(work_dir, f"final_{i}.mp4")
                    try:
                        add_captions_to_video(vertical_path, captioned_path, srt_path, style="mrbeast")
                        final_path = captioned_path
                    except Exception as e:
                        logger.warning(f"[Pipeline] Caption burn failed for clip {i}: {e}")

                # Generate thumbnail
                thumb_path = os.path.join(work_dir, f"thumb_{i}.jpg")
                try:
                    generate_thumbnail(final_path, thumb_path, time=1.0)
                except Exception:
                    thumb_path = None

                # Step 10: Upload short to S3
                short_s3_key = f"shorts/{video.user_id}/{video_id}/{uuid.uuid4()}.mp4"
                s3.upload_file(final_path, bucket, short_s3_key)
                logger.info(f"[Pipeline] Uploaded short to S3: {short_s3_key}")

                # Upload thumbnail if available
                thumb_s3_key = None
                if thumb_path and os.path.exists(thumb_path):
                    thumb_s3_key = f"thumbnails/{video.user_id}/{video_id}/{uuid.uuid4()}.jpg"
                    s3.upload_file(thumb_path, bucket, thumb_s3_key)

                # Step 11: Create Short record
                short = Short(
                    video_id=video_id,
                    s3_key=short_s3_key,
                    title=f"Short {i+1} - {clip.category.title()}",
                    start_time=clip.start,
                    end_time=clip.end,
                    duration_seconds=int(clip.duration),
                    viral_score=clip.final_score,
                    caption_style="mrbeast",
                    status="completed",
                    thumbnail_url=thumb_s3_key,
                )
                session.add(short)
                session.commit()
                shorts_created += 1
                logger.info(f"[Pipeline] Short {i+1} created (score: {clip.final_score:.1f})")

            except Exception as e:
                logger.error(f"[Pipeline] Failed to generate short {i+1}: {e}")
                continue

        # ─── Mark video as completed ───────────────────────────────
        session.execute(
            update(Video).where(Video.id == video_id).values(status="completed")
        )
        session.commit()

        logger.info(f"[Pipeline] Video {video_id} processing complete: {shorts_created} shorts created")
        return {
            "video_id": video_id,
            "status": "completed",
            "shorts_count": shorts_created,
            "clips_scored": len(scored_clips),
        }

    except Exception as exc:
        session.rollback()
        session.execute(
            update(Video).where(Video.id == video_id)
            .values(status="failed", error_message=str(exc)[:500])
        )
        session.commit()
        logger.exception(f"[Pipeline] Video {video_id} processing FAILED")
        raise self.retry(exc=exc, countdown=60)

    finally:
        session.close()
        # Cleanup temp files
        _cleanup_work_dir(work_dir)


@celery_app.task(bind=True, name="transcribe_video", max_retries=3)
def transcribe_video(self: Any, video_id: int) -> dict[str, Any]:
    """
    Standalone transcription task (can be called separately).
    
    Useful when you want to transcribe without full processing.
    """
    from ...models.video import Video
    from ...services.ffmpeg_service import extract_audio
    from ...services.transcription_service import transcribe_audio

    session = _get_sync_session()
    work_dir = tempfile.mkdtemp(prefix=f"transcribe_{video_id}_")

    try:
        video = session.execute(select(Video).where(Video.id == video_id)).scalar_one_or_none()
        if not video:
            raise ValueError(f"Video {video_id} not found")

        s3 = _get_s3_client()

        # Download video
        input_path = os.path.join(work_dir, "input.mp4")
        s3.download_file(settings.S3_BUCKET_NAME, video.s3_key, input_path)

        # Extract audio
        audio_path = os.path.join(work_dir, "audio.wav")
        extract_audio(input_path, audio_path)

        # Transcribe
        result = transcribe_audio(audio_path)

        # Update DB
        session.execute(
            update(Video).where(Video.id == video_id)
            .values(transcript=result.full_text)
        )
        session.commit()

        logger.info(f"Video {video_id} transcribed: {len(result.segments)} segments")
        return {
            "video_id": video_id,
            "transcript": result.full_text,
            "language": result.language,
            "segments_count": len(result.segments),
        }

    except Exception as exc:
        session.rollback()
        logger.exception(f"Transcription failed for video {video_id}")
        raise self.retry(exc=exc, countdown=60)

    finally:
        session.close()
        _cleanup_work_dir(work_dir)


def _cleanup_work_dir(work_dir: str) -> None:
    """Remove temporary working directory."""
    import shutil
    try:
        if os.path.exists(work_dir):
            shutil.rmtree(work_dir)
            logger.debug(f"Cleaned up work dir: {work_dir}")
    except Exception as e:
        logger.warning(f"Failed to cleanup work dir {work_dir}: {e}")
