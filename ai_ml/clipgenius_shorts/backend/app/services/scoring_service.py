"""
AI Scoring Engine — Combines all signals to score potential viral clips.

Formula:
  Final Score = (NLP Score × 0.4) + (Audio Score × 0.25) + (Engagement Score × 0.2) + (Timing Score × 0.15)

Selects the top N clips based on combined scoring.
"""

import logging
from typing import Optional
from dataclasses import dataclass, field

logger = logging.getLogger(__name__)


@dataclass
class ScoredClip:
    """A scored video clip candidate for short generation."""
    start: float
    end: float
    text: str
    duration: float

    # Individual scores (0-100)
    nlp_score: float = 0.0
    audio_score: float = 0.0
    engagement_score: float = 0.0
    timing_score: float = 0.0

    # Combined final score
    final_score: float = 0.0

    # Metadata
    category: str = "general"
    reason: str = ""
    viral_moments: list = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "start": round(self.start, 2),
            "end": round(self.end, 2),
            "text": self.text[:200] + "..." if len(self.text) > 200 else self.text,
            "duration": round(self.duration, 1),
            "scores": {
                "nlp": round(self.nlp_score, 1),
                "audio": round(self.audio_score, 1),
                "engagement": round(self.engagement_score, 1),
                "timing": round(self.timing_score, 1),
                "final": round(self.final_score, 1),
            },
            "category": self.category,
            "reason": self.reason,
        }


# Default scoring weights
DEFAULT_WEIGHTS = {
    "nlp": 0.40,
    "audio": 0.25,
    "engagement": 0.20,
    "timing": 0.15,
}


def score_clips(
    transcript_segments: list[dict],
    viral_moments: list[dict],
    audio_events: list[dict],
    min_clip_duration: float = 15.0,
    max_clip_duration: float = 60.0,
    target_clips: int = 5,
    weights: Optional[dict] = None,
) -> list[ScoredClip]:
    """
    Score and select the best clips from a video.
    
    Combines NLP viral detection, audio energy analysis, engagement heuristics,
    and timing optimization to find the best short-form clips.
    
    Args:
        transcript_segments: [{start, end, text}] from transcription
        viral_moments: [{start, end, score, category, reason}] from NLP
        audio_events: [{start, end, event_type, intensity}] from audio analysis
        min_clip_duration: Minimum clip duration in seconds
        max_clip_duration: Maximum clip duration in seconds
        target_clips: Number of clips to select
        weights: Custom scoring weights {nlp, audio, engagement, timing}
    
    Returns:
        List of ScoredClip objects, sorted by final_score (highest first).
    """
    w = weights or DEFAULT_WEIGHTS
    logger.info(
        f"Scoring clips: {len(transcript_segments)} segments, "
        f"{len(viral_moments)} viral moments, "
        f"{len(audio_events)} audio events, "
        f"target={target_clips} clips"
    )

    # Step 1: Generate clip candidates centered around viral moments
    candidates = _generate_candidates(
        transcript_segments, viral_moments,
        min_clip_duration, max_clip_duration,
    )

    if not candidates:
        logger.warning("No clip candidates generated. Using segment-based fallback.")
        candidates = _fallback_candidates(transcript_segments, min_clip_duration, max_clip_duration)

    # Step 2: Score each candidate
    for clip in candidates:
        clip.nlp_score = _calculate_nlp_score(clip, viral_moments)
        clip.audio_score = _calculate_audio_score(clip, audio_events)
        clip.engagement_score = _calculate_engagement_score(clip)
        clip.timing_score = _calculate_timing_score(clip, min_clip_duration, max_clip_duration)

        clip.final_score = (
            clip.nlp_score * w["nlp"]
            + clip.audio_score * w["audio"]
            + clip.engagement_score * w["engagement"]
            + clip.timing_score * w["timing"]
        )

    # Step 3: Sort by final score and remove overlapping clips
    candidates.sort(key=lambda c: c.final_score, reverse=True)
    selected = _remove_overlapping(candidates, target_clips)

    logger.info(
        f"Selected {len(selected)} clips. "
        f"Scores: {[round(c.final_score, 1) for c in selected]}"
    )

    return selected


def _generate_candidates(
    segments: list[dict],
    viral_moments: list[dict],
    min_dur: float,
    max_dur: float,
) -> list[ScoredClip]:
    """Generate clip candidates centered around viral moments."""
    candidates = []

    for moment in viral_moments:
        moment_center = (moment["start"] + moment["end"]) / 2
        moment_dur = moment["end"] - moment["start"]

        # Try different clip durations
        for target_dur in [15, 30, 45, 60]:
            if target_dur < min_dur or target_dur > max_dur:
                continue

            # Center the clip around the viral moment
            clip_start = max(0, moment_center - target_dur / 2)
            clip_end = clip_start + target_dur

            # Snap to segment boundaries
            clip_start, clip_end = _snap_to_segments(clip_start, clip_end, segments)

            # Gather text for the clip range
            clip_text = " ".join(
                seg["text"] for seg in segments
                if seg["start"] >= clip_start and seg["end"] <= clip_end
            )

            clip_dur = clip_end - clip_start
            if clip_dur < min_dur:
                continue

            candidates.append(ScoredClip(
                start=clip_start,
                end=clip_end,
                text=clip_text,
                duration=clip_dur,
                category=moment.get("category", "general"),
                reason=moment.get("reason", ""),
            ))

    return candidates


def _fallback_candidates(
    segments: list[dict],
    min_dur: float,
    max_dur: float,
) -> list[ScoredClip]:
    """Generate candidates from sequential segment groups when no viral moments detected."""
    candidates = []
    if not segments:
        return candidates

    total_duration = segments[-1]["end"]

    for start_offset in range(0, int(total_duration), 15):
        for dur in [30, 45, 60]:
            if dur < min_dur or dur > max_dur:
                continue
            clip_start = float(start_offset)
            clip_end = min(clip_start + dur, total_duration)

            clip_text = " ".join(
                seg["text"] for seg in segments
                if seg["start"] >= clip_start and seg["end"] <= clip_end
            )

            if clip_text.strip():
                candidates.append(ScoredClip(
                    start=clip_start,
                    end=clip_end,
                    text=clip_text,
                    duration=clip_end - clip_start,
                ))

    return candidates


def _snap_to_segments(start: float, end: float, segments: list[dict]) -> tuple[float, float]:
    """Snap clip boundaries to nearest segment boundaries for clean cuts."""
    if not segments:
        return start, end

    # Find nearest segment start
    best_start = start
    min_dist = float("inf")
    for seg in segments:
        dist = abs(seg["start"] - start)
        if dist < min_dist:
            min_dist = dist
            best_start = seg["start"]

    # Find nearest segment end
    best_end = end
    min_dist = float("inf")
    for seg in segments:
        dist = abs(seg["end"] - end)
        if dist < min_dist:
            min_dist = dist
            best_end = seg["end"]

    return best_start, best_end


def _calculate_nlp_score(clip: ScoredClip, viral_moments: list[dict]) -> float:
    """Score based on viral moments contained in the clip."""
    if not viral_moments:
        return 30.0  # Base score when no NLP data

    overlapping = [
        m for m in viral_moments
        if m["start"] >= clip.start and m["end"] <= clip.end
    ]

    if not overlapping:
        return 10.0

    # Take the highest viral moment score in the clip
    max_score = max(m.get("score", 50) for m in overlapping)

    # Bonus for multiple viral moments in one clip
    multi_bonus = min(20, (len(overlapping) - 1) * 10)

    return min(100, max_score + multi_bonus)


def _calculate_audio_score(clip: ScoredClip, audio_events: list[dict]) -> float:
    """Score based on audio energy events in the clip."""
    if not audio_events:
        return 30.0  # Base score when no audio data

    overlapping = [
        e for e in audio_events
        if e["start"] >= clip.start and e["end"] <= clip.end
        or (e["start"] <= clip.end and e["end"] >= clip.start)  # Partial overlap
    ]

    if not overlapping:
        return 15.0

    # Score based on intensity of audio events
    max_intensity = max(e.get("intensity", 0.5) for e in overlapping)
    count_bonus = min(30, len(overlapping) * 10)

    return min(100, max_intensity * 70 + count_bonus)


def _calculate_engagement_score(clip: ScoredClip) -> float:
    """
    Heuristic engagement score based on text content.
    
    Looks for patterns that drive engagement:
    - Questions (drive comments)
    - Strong emotional words
    - Numbers/statistics (surprising facts)
    - Call-to-action phrases
    """
    text = clip.text.lower()
    score = 30.0  # Base

    # Questions drive engagement
    question_count = text.count("?")
    score += min(20, question_count * 10)

    # Emotional/power words
    power_words = [
        "amazing", "incredible", "unbelievable", "shocking", "secret",
        "never", "always", "everyone", "nobody", "worst", "best",
        "insane", "crazy", "mind-blowing", "life-changing", "hack",
        "mistake", "wrong", "truth", "revealed", "finally",
    ]
    word_hits = sum(1 for w in power_words if w in text)
    score += min(25, word_hits * 8)

    # Numbers and statistics
    import re
    numbers = re.findall(r'\d+', text)
    if numbers:
        score += 10

    # Exclamations (excitement)
    exclamation_count = text.count("!")
    score += min(15, exclamation_count * 5)

    return min(100, score)


def _calculate_timing_score(clip: ScoredClip, min_dur: float, max_dur: float) -> float:
    """
    Score based on clip duration — optimal shorts are 15-45 seconds.
    
    Sweet spot: 20-35 seconds for maximum retention.
    """
    duration = clip.duration

    # Ideal range: 20-35 seconds
    if 20 <= duration <= 35:
        return 100.0
    elif 15 <= duration <= 45:
        return 80.0
    elif 10 <= duration <= 60:
        return 60.0
    else:
        return 30.0


def _remove_overlapping(clips: list[ScoredClip], max_clips: int) -> list[ScoredClip]:
    """Remove clips that overlap significantly, keeping higher-scored ones."""
    selected = []

    for clip in clips:
        if len(selected) >= max_clips:
            break

        # Check if this clip overlaps with any already selected
        overlap = False
        for existing in selected:
            overlap_start = max(clip.start, existing.start)
            overlap_end = min(clip.end, existing.end)
            overlap_duration = max(0, overlap_end - overlap_start)

            # If more than 50% of either clip overlaps, skip
            if overlap_duration > 0:
                overlap_ratio = overlap_duration / min(clip.duration, existing.duration)
                if overlap_ratio > 0.5:
                    overlap = True
                    break

        if not overlap:
            selected.append(clip)

    return selected
