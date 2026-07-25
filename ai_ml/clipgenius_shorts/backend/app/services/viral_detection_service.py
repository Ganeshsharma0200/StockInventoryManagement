"""
Viral Moment Detection Service — NLP analysis of transcripts.

Analyzes transcript segments to detect potentially viral moments:
- Funny moments (humor, jokes, punchlines)
- Emotional peaks (surprise, excitement, anger)
- Viral hooks (bold claims, questions, controversial takes)
- Trending topic references

Supports OpenAI GPT, DeepSeek, and local Ollama models.
"""

import json
import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class ViralMoment:
    """A detected viral moment in the transcript."""

    def __init__(
        self,
        start: float,
        end: float,
        text: str,
        score: float,
        category: str,
        reason: str,
    ):
        self.start = start
        self.end = end
        self.text = text
        self.score = score  # 0-100
        self.category = category  # funny, emotional, hook, trending
        self.reason = reason

    def to_dict(self) -> dict:
        return {
            "start": self.start,
            "end": self.end,
            "text": self.text,
            "score": self.score,
            "category": self.category,
            "reason": self.reason,
        }


VIRAL_DETECTION_PROMPT = """You are a viral content analyst. Analyze the following transcript segments from a video and identify moments that would make great short-form content (YouTube Shorts, TikTok, Instagram Reels).

For each potential viral moment, rate it on a scale of 0-100 and categorize it.

Categories:
- "funny": Jokes, humor, unexpected punchlines, comedic timing
- "emotional": Surprise, excitement, anger, sadness, heartfelt moments
- "hook": Bold claims, provocative statements, intriguing questions, clickbait-worthy
- "trending": References to trending topics, memes, cultural moments
- "educational": Valuable tips, surprising facts, "did you know" moments

Return ONLY a JSON array of the top viral moments. Each moment should have:
- "segment_index": the index of the transcript segment (0-based)
- "score": viral potential score (0-100)
- "category": one of the categories above
- "reason": brief explanation of why this moment is viral

Example response:
[
  {"segment_index": 3, "score": 92, "category": "funny", "reason": "Unexpected punchline with great comedic timing"},
  {"segment_index": 7, "score": 85, "category": "hook", "reason": "Bold contrarian claim that sparks debate"}
]

TRANSCRIPT SEGMENTS:
{segments}

Respond with ONLY the JSON array, no other text."""


def detect_viral_moments_openai(
    segments: list[dict],
    api_key: Optional[str] = None,
    model: str = "gpt-4o-mini",
) -> list[ViralMoment]:
    """
    Detect viral moments using OpenAI GPT API.
    
    Args:
        segments: List of {start, end, text} from transcription
        api_key: OpenAI API key
        model: Model to use (gpt-4o-mini recommended for cost)
    
    Returns:
        List of ViralMoment objects sorted by score (highest first).
    """
    try:
        from openai import OpenAI
    except ImportError:
        raise RuntimeError("openai not installed. Run: pip install openai")

    key = api_key or os.environ.get("OPENAI_API_KEY")
    if not key:
        raise ValueError("OpenAI API key required")

    client = OpenAI(api_key=key)

    # Format segments for the prompt
    segments_text = "\n".join(
        f"[{i}] ({seg['start']:.1f}s - {seg['end']:.1f}s): {seg['text']}"
        for i, seg in enumerate(segments)
    )

    prompt = VIRAL_DETECTION_PROMPT.format(segments=segments_text)

    logger.info(f"Analyzing {len(segments)} segments for viral moments via OpenAI ({model})")

    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=2000,
    )

    return _parse_viral_response(response.choices[0].message.content, segments)


def detect_viral_moments_deepseek(
    segments: list[dict],
    api_key: Optional[str] = None,
    model: str = "deepseek-chat",
) -> list[ViralMoment]:
    """
    Detect viral moments using DeepSeek API (cheaper alternative).
    
    Args:
        segments: List of {start, end, text} from transcription
        api_key: DeepSeek API key
        model: Model name
    
    Returns:
        List of ViralMoment objects sorted by score.
    """
    try:
        from openai import OpenAI
    except ImportError:
        raise RuntimeError("openai not installed. Run: pip install openai")

    key = api_key or os.environ.get("DEEPSEEK_API_KEY")
    if not key:
        raise ValueError("DeepSeek API key required")

    client = OpenAI(api_key=key, base_url="https://api.deepseek.com/v1")

    segments_text = "\n".join(
        f"[{i}] ({seg['start']:.1f}s - {seg['end']:.1f}s): {seg['text']}"
        for i, seg in enumerate(segments)
    )

    prompt = VIRAL_DETECTION_PROMPT.format(segments=segments_text)

    logger.info(f"Analyzing {len(segments)} segments via DeepSeek ({model})")

    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=2000,
    )

    return _parse_viral_response(response.choices[0].message.content, segments)


def detect_viral_moments_ollama(
    segments: list[dict],
    model: str = "llama3.2",
    base_url: str = "http://localhost:11434",
) -> list[ViralMoment]:
    """
    Detect viral moments using Ollama (self-hosted, free).
    
    Requires Ollama running locally with a model pulled.
    
    Args:
        segments: List of {start, end, text} from transcription
        model: Ollama model name (e.g., llama3.2, mistral)
        base_url: Ollama server URL
    """
    import httpx

    segments_text = "\n".join(
        f"[{i}] ({seg['start']:.1f}s - {seg['end']:.1f}s): {seg['text']}"
        for i, seg in enumerate(segments)
    )

    prompt = VIRAL_DETECTION_PROMPT.format(segments=segments_text)

    logger.info(f"Analyzing {len(segments)} segments via Ollama ({model})")

    response = httpx.post(
        f"{base_url}/api/generate",
        json={
            "model": model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.3},
        },
        timeout=120.0,
    )
    response.raise_for_status()

    return _parse_viral_response(response.json()["response"], segments)


def _parse_viral_response(
    response_text: str,
    segments: list[dict],
) -> list[ViralMoment]:
    """Parse LLM response JSON into ViralMoment objects."""
    try:
        # Extract JSON from response (handle markdown code blocks)
        text = response_text.strip()
        if text.startswith("```"):
            text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()

        moments_data = json.loads(text)
    except (json.JSONDecodeError, IndexError) as e:
        logger.error(f"Failed to parse viral detection response: {e}")
        logger.debug(f"Response text: {response_text}")
        return []

    moments = []
    for item in moments_data:
        idx = item.get("segment_index", 0)
        if 0 <= idx < len(segments):
            seg = segments[idx]
            moments.append(ViralMoment(
                start=seg["start"],
                end=seg["end"],
                text=seg["text"],
                score=min(100, max(0, item.get("score", 50))),
                category=item.get("category", "hook"),
                reason=item.get("reason", "Potential viral moment"),
            ))

    # Sort by score descending
    moments.sort(key=lambda m: m.score, reverse=True)

    logger.info(f"Detected {len(moments)} viral moments (top score: {moments[0].score if moments else 0})")
    return moments
