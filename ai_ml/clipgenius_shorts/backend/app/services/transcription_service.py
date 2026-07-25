"""
Transcription Service — Whisper AI integration for speech-to-text.

Supports both:
1. Self-hosted faster-whisper (recommended for SaaS — free, fast)
2. OpenAI Whisper API (fallback — pay-per-use)

Word-level timestamps are used for subtitle/caption generation.
"""

import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class TranscriptionResult:
    """Structured transcription output."""

    def __init__(
        self,
        full_text: str,
        segments: list[dict],
        words: list[dict],
        language: str,
        language_probability: float,
        duration: float,
    ):
        self.full_text = full_text
        self.segments = segments  # [{start, end, text}]
        self.words = words  # [{start, end, word}]
        self.language = language
        self.language_probability = language_probability
        self.duration = duration

    def to_dict(self) -> dict:
        return {
            "full_text": self.full_text,
            "segments": self.segments,
            "words": self.words,
            "language": self.language,
            "language_probability": round(self.language_probability, 2),
            "duration": round(self.duration, 2),
        }

    def to_srt(self) -> str:
        """Convert segments to SRT subtitle format."""
        lines = []
        for i, seg in enumerate(self.segments, 1):
            start_ts = _seconds_to_srt_time(seg["start"])
            end_ts = _seconds_to_srt_time(seg["end"])
            lines.append(f"{i}")
            lines.append(f"{start_ts} --> {end_ts}")
            lines.append(seg["text"].strip())
            lines.append("")
        return "\n".join(lines)

    def save_srt(self, output_path: str) -> str:
        """Save transcription as SRT subtitle file."""
        srt_content = self.to_srt()
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(srt_content)
        logger.info(f"SRT saved: {output_path}")
        return output_path


def _seconds_to_srt_time(seconds: float) -> str:
    """Convert seconds to SRT time format (HH:MM:SS,mmm)."""
    hrs = int(seconds // 3600)
    mins = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds % 1) * 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{millis:03d}"


# ──────────────────────────────────────────────
# Option 1: Self-hosted faster-whisper (recommended)
# ──────────────────────────────────────────────

# Model is loaded once per worker process (heavy operation)
_whisper_model = None


def _get_whisper_model(
    model_size: str = "small",
    device: str = "cpu",
    compute_type: str = "int8",
):
    """
    Lazy-load the faster-whisper model. Cached across calls.
    
    Args:
        model_size: tiny, base, small, medium, large-v3
        device: cpu or cuda
        compute_type: int8 (CPU), float16 (GPU), int8_float16 (mixed)
    """
    global _whisper_model
    if _whisper_model is None:
        try:
            from faster_whisper import WhisperModel
            logger.info(f"Loading Whisper model: {model_size} on {device} ({compute_type})")
            _whisper_model = WhisperModel(model_size, device=device, compute_type=compute_type)
            logger.info("Whisper model loaded successfully")
        except ImportError:
            raise RuntimeError(
                "faster-whisper not installed. Run: pip install faster-whisper"
            )
    return _whisper_model


def transcribe_audio(
    audio_path: str,
    model_size: str = "small",
    device: str = "cpu",
    compute_type: str = "int8",
    language: Optional[str] = None,
    beam_size: int = 5,
    vad_filter: bool = True,
) -> TranscriptionResult:
    """
    Transcribe an audio file using faster-whisper.
    
    Args:
        audio_path: Path to audio file (WAV, MP3, etc.)
        model_size: Whisper model size (tiny/base/small/medium/large-v3)
        device: cpu or cuda
        compute_type: Quantization type
        language: Force language (auto-detect if None)
        beam_size: Beam search size (higher = better quality, slower)
        vad_filter: Enable Voice Activity Detection to filter silence
    
    Returns:
        TranscriptionResult with full text, segments, and word timestamps.
    """
    if not os.path.exists(audio_path):
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    model = _get_whisper_model(model_size, device, compute_type)

    logger.info(f"Transcribing: {audio_path}")

    segments_iter, info = model.transcribe(
        audio_path,
        beam_size=beam_size,
        language=language,
        vad_filter=vad_filter,
        vad_parameters=dict(min_silence_duration_ms=500),
        word_timestamps=True,  # Always get word-level timestamps for captions
    )

    segments = []
    words = []
    full_text_parts = []

    for segment in segments_iter:
        segments.append({
            "start": round(segment.start, 2),
            "end": round(segment.end, 2),
            "text": segment.text.strip(),
        })
        full_text_parts.append(segment.text.strip())

        # Collect word-level timestamps
        if segment.words:
            for word in segment.words:
                words.append({
                    "start": round(word.start, 2),
                    "end": round(word.end, 2),
                    "word": word.word.strip(),
                })

    result = TranscriptionResult(
        full_text=" ".join(full_text_parts),
        segments=segments,
        words=words,
        language=info.language,
        language_probability=info.language_probability,
        duration=info.duration,
    )

    logger.info(
        f"Transcription complete: {len(segments)} segments, "
        f"{len(words)} words, language={info.language} "
        f"(prob={info.language_probability:.2f}), "
        f"duration={info.duration:.1f}s"
    )

    return result


# ──────────────────────────────────────────────
# Option 2: OpenAI Whisper API (fallback)
# ──────────────────────────────────────────────

def transcribe_audio_api(
    audio_path: str,
    api_key: Optional[str] = None,
) -> TranscriptionResult:
    """
    Transcribe using OpenAI's Whisper API.
    Costs ~$0.006/minute. Good for quick prototyping.
    
    Args:
        audio_path: Path to audio file
        api_key: OpenAI API key (uses OPENAI_API_KEY env var if None)
    """
    try:
        from openai import OpenAI
    except ImportError:
        raise RuntimeError("openai not installed. Run: pip install openai")

    key = api_key or os.environ.get("OPENAI_API_KEY")
    if not key:
        raise ValueError("OpenAI API key required. Set OPENAI_API_KEY or pass api_key.")

    client = OpenAI(api_key=key)

    logger.info(f"Transcribing via OpenAI API: {audio_path}")

    # Get verbose JSON with word-level timestamps
    with open(audio_path, "rb") as f:
        response = client.audio.transcriptions.create(
            model="whisper-1",
            file=f,
            response_format="verbose_json",
            timestamp_granularities=["segment", "word"],
        )

    segments = []
    words = []

    if hasattr(response, "segments") and response.segments:
        for seg in response.segments:
            segments.append({
                "start": round(seg.start, 2),
                "end": round(seg.end, 2),
                "text": seg.text.strip(),
            })

    if hasattr(response, "words") and response.words:
        for w in response.words:
            words.append({
                "start": round(w.start, 2),
                "end": round(w.end, 2),
                "word": w.word.strip(),
            })

    result = TranscriptionResult(
        full_text=response.text,
        segments=segments,
        words=words,
        language=getattr(response, "language", "unknown"),
        language_probability=1.0,  # API doesn't return probability
        duration=getattr(response, "duration", 0.0),
    )

    logger.info(f"API transcription complete: {len(segments)} segments, {len(words)} words")
    return result
