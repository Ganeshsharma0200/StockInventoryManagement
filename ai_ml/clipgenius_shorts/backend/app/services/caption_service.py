"""
Caption Service — Generates styled subtitles/captions from word-level timestamps.

Supports multiple caption styles:
- Yellow Highlight (word-by-word highlight)
- MrBeast Style (bold, impactful)
- TikTok Style (centered, clean)

Outputs SRT/ASS subtitle files that FFmpeg can burn into videos.
"""

import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


# ──────────────────────────────────────────────
# Caption Style Definitions
# ──────────────────────────────────────────────

CAPTION_STYLES = {
    "yellow_highlight": {
        "name": "Yellow Highlight",
        "font": "Arial",
        "font_size": 22,
        "primary_color": "&H0000FFFF",   # Yellow (BGR)
        "outline_color": "&H00000000",   # Black outline
        "back_color": "&H80000000",      # Semi-transparent black bg
        "outline": 0,
        "shadow": 0,
        "border_style": 4,              # Background box
        "bold": 1,
        "alignment": 5,                 # Center of screen
        "margin_v": 50,
        "words_per_group": 3,
    },
    "mrbeast": {
        "name": "MrBeast Style",
        "font": "Impact",
        "font_size": 28,
        "primary_color": "&H00FFFFFF",   # White
        "outline_color": "&H00000000",   # Black outline (was Red, now fixed)
        "back_color": "&H00000000",
        "outline": 4,
        "shadow": 2,
        "border_style": 1,
        "bold": 1,
        "alignment": 5,                 # Center of screen
        "margin_v": 50,
        "words_per_group": 2,
    },
    "tiktok": {
        "name": "TikTok Style",
        "font": "Arial",
        "font_size": 22,
        "primary_color": "&H00FFFFFF",   # White
        "outline_color": "&H00000000",   # Black outline
        "back_color": "&H00000000",
        "outline": 2,
        "shadow": 0,
        "border_style": 1,
        "bold": 0,
        "alignment": 5,                 # Center of screen
        "margin_v": 50,
        "words_per_group": 4,
    },
    "hormozi": {
        "name": "Hormozi Style",
        "font": "Impact",
        "font_size": 30,
        "primary_color": "&H0000FFFF",   # Yellow
        "outline_color": "&H00000000",   # Black outline
        "back_color": "&H00000000",
        "outline": 4,
        "shadow": 3,
        "border_style": 1,
        "bold": 1,
        "alignment": 5,                 # Center of screen
        "margin_v": 50,
        "words_per_group": 2,
    },
    "karaoke": {
        "name": "Karaoke Pop",
        "font": "Arial",
        "font_size": 24,
        "primary_color": "&H0000FF00",   # Green
        "outline_color": "&H00000000",   # Black outline
        "back_color": "&H00000000",
        "outline": 3,
        "shadow": 1,
        "border_style": 1,
        "bold": 1,
        "alignment": 5,                 # Center of screen
        "margin_v": 50,
        "words_per_group": 3,
    },
    "minimal": {
        "name": "Minimal Clean",
        "font": "Arial",
        "font_size": 20,
        "primary_color": "&H00FFFFFF",   # White
        "outline_color": "&H50000000",   # Light black outline
        "back_color": "&H00000000",
        "outline": 1,
        "shadow": 0,
        "border_style": 1,
        "bold": 0,
        "alignment": 5,                 # Center of screen
        "margin_v": 50,
        "words_per_group": 5,
    },
    "neon": {
        "name": "Neon Glow",
        "font": "Impact",
        "font_size": 26,
        "primary_color": "&H00FF88FF",   # Pink/Magenta
        "outline_color": "&H00FF0000",   # Blue glow
        "back_color": "&H00000000",
        "outline": 4,
        "shadow": 3,
        "border_style": 1,
        "bold": 1,
        "alignment": 5,                 # Center of screen
        "margin_v": 50,
        "words_per_group": 2,
    },
}


def generate_srt_captions(
    words: list[dict],
    output_path: str,
    words_per_group: int = 4,
    max_chars_per_line: int = 40,
) -> str:
    """
    Generate SRT subtitle file from word-level timestamps.
    
    Groups words into readable subtitle chunks.
    
    Args:
        words: [{start, end, word}] from transcription
        output_path: Output SRT file path
        words_per_group: Number of words per subtitle line
        max_chars_per_line: Maximum characters per subtitle line
    
    Returns:
        Path to the generated SRT file.
    """
    if not words:
        logger.warning("No words provided for caption generation")
        # Write empty SRT
        with open(output_path, "w", encoding="utf-8") as f:
            f.write("")
        return output_path

    groups = _group_words(words, words_per_group, max_chars_per_line)

    lines = []
    for i, group in enumerate(groups, 1):
        start_ts = _seconds_to_srt_time(group["start"])
        end_ts = _seconds_to_srt_time(group["end"])
        lines.append(f"{i}")
        lines.append(f"{start_ts} --> {end_ts}")
        lines.append(group["text"])
        lines.append("")

    srt_content = "\n".join(lines)

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(srt_content)

    logger.info(f"SRT captions generated: {output_path} ({len(groups)} groups)")
    return output_path


def generate_ass_captions(
    words: list[dict],
    output_path: str,
    style: str = "mrbeast",
    video_width: int = 1080,
    video_height: int = 1920,
) -> str:
    """
    Generate ASS (Advanced SubStation Alpha) subtitle file with styling.
    
    ASS format allows rich styling, animations, and effects that SRT can't do.
    
    Args:
        words: [{start, end, word}] from transcription
        output_path: Output ASS file path
        style: Caption style preset name
        video_width: Video width for positioning
        video_height: Video height for positioning
    
    Returns:
        Path to the generated ASS file.
    """
    style_config = CAPTION_STYLES.get(style, CAPTION_STYLES["mrbeast"])
    groups = _group_words(words, style_config["words_per_group"], 35)

    # ASS header
    ass_content = f"""[Script Info]
Title: ClipGenius Auto Captions
ScriptType: v4.00+
PlayResX: {video_width}
PlayResY: {video_height}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,{style_config['font']},{style_config['font_size']},{style_config['primary_color']},&H000000FF,{style_config['outline_color']},{style_config['back_color']},{style_config['bold']},0,0,0,100,100,0,0,{style_config['border_style']},{style_config['outline']},{style_config['shadow']},{style_config['alignment']},20,20,{style_config['margin_v']},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

    for group in groups:
        start_ts = _seconds_to_ass_time(group["start"])
        end_ts = _seconds_to_ass_time(group["end"])

        # Apply style-specific text effects
        text = _apply_style_effects(group["text"], group.get("words", []), style)

        ass_content += f"Dialogue: 0,{start_ts},{end_ts},Default,,0,0,0,,{text}\n"

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(ass_content)

    logger.info(f"ASS captions generated: {output_path} ({len(groups)} dialogues, style={style})")
    return output_path


def _apply_style_effects(text: str, words: list[dict], style: str) -> str:
    """Apply style-specific effects to caption text."""
    if style == "yellow_highlight":
        # Uppercase for impact
        return text.upper()
    elif style == "mrbeast":
        # Uppercase + bold override tags for extra impact
        return "{\\b1}" + text.upper() + "{\\b0}"
    elif style == "tiktok":
        # Clean, sentence case
        return text.capitalize()
    else:
        return text


def _group_words(
    words: list[dict],
    words_per_group: int,
    max_chars: int,
) -> list[dict]:
    """Group words into subtitle chunks based on count and character limits."""
    groups = []
    current_words = []
    current_chars = 0

    for word_data in words:
        word = word_data["word"]
        new_chars = current_chars + len(word) + 1  # +1 for space

        if (len(current_words) >= words_per_group or new_chars > max_chars) and current_words:
            groups.append({
                "start": current_words[0]["start"],
                "end": current_words[-1]["end"],
                "text": " ".join(w["word"] for w in current_words),
                "words": current_words,
            })
            current_words = []
            current_chars = 0

        current_words.append(word_data)
        current_chars += len(word) + 1

    # Don't forget the last group
    if current_words:
        groups.append({
            "start": current_words[0]["start"],
            "end": current_words[-1]["end"],
            "text": " ".join(w["word"] for w in current_words),
            "words": current_words,
        })

    return groups


def _seconds_to_srt_time(seconds: float) -> str:
    """Convert seconds to SRT time format: HH:MM:SS,mmm"""
    hrs = int(seconds // 3600)
    mins = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds % 1) * 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{millis:03d}"


def _seconds_to_ass_time(seconds: float) -> str:
    """Convert seconds to ASS time format: H:MM:SS.cc"""
    hrs = int(seconds // 3600)
    mins = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    centisecs = int((seconds % 1) * 100)
    return f"{hrs}:{mins:02d}:{secs:02d}.{centisecs:02d}"
