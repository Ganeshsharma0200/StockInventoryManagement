"""Video management service."""

import uuid
from typing import Optional, Sequence

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..infrastructure.storage.s3 import get_s3_client
from ..infrastructure.worker.tasks import process_video
from ..models.short import Short
from ..models.user import User
from ..models.video import Video
from ..services.payment_service import check_usage_limit


class VideoService:
    """Business logic for video upload, retrieval, and deletion."""

    # ── Multipart upload workflow ────────────────────────────────

    @staticmethod
    async def initiate_upload(
        db: AsyncSession,
        user_id: int,
        title: str,
        content_type: str = "video/mp4",
    ) -> dict[str, str | int]:
        """Start a multipart S3 upload and create the video DB record.

        Args:
            db: Active async database session.
            user_id: ID of the authenticated user.
            title: Video title.
            content_type: MIME type of the video file.

        Returns:
            Dict with ``upload_id``, ``s3_key``, and ``video_id``.
        """
        s3 = get_s3_client()

        # Check usage limit before allowing upload
        user_result = await db.execute(select(User).where(User.id == user_id))
        user = user_result.scalar_one_or_none()
        if not user:
            raise ValueError("User not found.")

        usage = check_usage_limit(user.plan, user.videos_used_this_month)
        if not usage["can_upload"]:
            raise ValueError(
                f"Free trial limit reached ({usage['videos_limit']} videos). "
                f"Please upgrade your plan."
            )

        s3_key = f"videos/{user_id}/{uuid.uuid4().hex}/{title}"
        upload_id = s3.initiate_multipart_upload(s3_key, content_type)

        video = Video(
            user_id=user_id,
            title=title,
            s3_key=s3_key,
            status="uploading",
        )
        db.add(video)

        # Increment usage counter
        user.videos_used_this_month = (user.videos_used_this_month or 0) + 1
        await db.flush()

        return {
            "upload_id": upload_id,
            "s3_key": s3_key,
            "video_id": video.id,
        }

    @staticmethod
    def generate_part_url(
        s3_key: str,
        upload_id: str,
        part_number: int,
    ) -> str:
        """Generate a presigned URL for uploading a part.

        Args:
            s3_key: S3 object key.
            upload_id: Multipart upload ID.
            part_number: Part number (1-based).

        Returns:
            Presigned URL string.
        """
        s3 = get_s3_client()
        return s3.generate_part_presigned_url(s3_key, upload_id, part_number)

    @staticmethod
    async def complete_upload(
        db: AsyncSession,
        video_id: int,
        s3_key: str,
        upload_id: str,
        parts: list[dict],
        user_id: int = None,
    ) -> Video:
        """Complete the multipart upload and trigger video processing.

        Args:
            db: Active async database session.
            video_id: Database ID of the video.
            s3_key: S3 object key.
            upload_id: Multipart upload ID.
            parts: List of ``{"ETag": "...", "PartNumber": N}`` dicts.

        Returns:
            The updated ``Video`` instance.

        Raises:
            ValueError: If the video does not exist.
        """
        s3 = get_s3_client()
        s3.complete_multipart_upload(s3_key, upload_id, parts)

        stmt = select(Video).where(Video.id == video_id)
        if user_id:
            stmt = stmt.where(Video.user_id == user_id)
        result = await db.execute(stmt)
        video = result.scalar_one_or_none()

        if video is None:
            raise ValueError(f"Video {video_id} not found.")

        video.status = "processing"
        await db.flush()
        await db.refresh(video)

        # Dispatch Celery background task
        try:
            process_video.delay(video_id)
        except Exception as exc:
            # Log the error so we can debug
            import logging
            logging.getLogger(__name__).error(f"Failed to dispatch Celery task for video {video_id}: {exc}")
            # Redis/Celery not available - video stays in 'processing'

        return video

    # ── CRUD ─────────────────────────────────────────────────────

    @staticmethod
    async def list_videos(
        db: AsyncSession,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[Sequence[Video], int]:
        """Return a paginated list of the user's videos.

        Args:
            db: Active async database session.
            user_id: ID of the authenticated user.
            skip: Number of records to skip.
            limit: Maximum records to return.

        Returns:
            Tuple of (videos list, total count).
        """
        count_stmt = (
            select(func.count())
            .select_from(Video)
            .where(Video.user_id == user_id)
        )
        count_result = await db.execute(count_stmt)
        total = count_result.scalar() or 0

        stmt = (
            select(Video)
            .where(Video.user_id == user_id)
            .order_by(Video.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await db.execute(stmt)
        videos = result.scalars().all()

        return videos, total

    @staticmethod
    async def get_video(
        db: AsyncSession,
        video_id: int,
        user_id: int,
    ) -> Optional[Video]:
        """Fetch a single video with its shorts, ensuring ownership.

        Args:
            db: Active async database session.
            video_id: Video primary key.
            user_id: Authenticated user's ID.

        Returns:
            The ``Video`` instance or ``None``.
        """
        stmt = (
            select(Video)
            .options(selectinload(Video.shorts))
            .where(Video.id == video_id, Video.user_id == user_id)
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    @staticmethod
    async def delete_video(
        db: AsyncSession,
        video_id: int,
        user_id: int,
    ) -> bool:
        """Delete a video, its shorts, and the corresponding S3 objects.

        Args:
            db: Active async database session.
            video_id: Video primary key.
            user_id: Authenticated user's ID.

        Returns:
            ``True`` if the video was deleted, ``False`` if not found.
        """
        stmt = (
            select(Video)
            .options(selectinload(Video.shorts))
            .where(Video.id == video_id, Video.user_id == user_id)
        )
        result = await db.execute(stmt)
        video = result.scalar_one_or_none()

        if video is None:
            return False

        # Collect S3 keys to delete
        s3 = get_s3_client()
        keys_to_delete = [video.s3_key]
        keys_to_delete.extend(short.s3_key for short in video.shorts)
        s3.delete_objects(keys_to_delete)

        # Delete shorts then video from DB
        await db.execute(
            delete(Short).where(Short.video_id == video_id)
        )
        await db.execute(
            delete(Video).where(Video.id == video_id)
        )

        return True
