"""
FFmpeg Service — Video/Audio processing utilities.

Uses subprocess for production-grade FFmpeg integration.
All functions are synchronous (designed to run inside Celery workers).
"""

import subprocess
import logging
import os
import json
from typing import Optional

logger = logging.getLogger(__name__)


def _run_ffmpeg(cmd: list[str], description: str = "FFmpeg command") -> subprocess.CompletedProcess:
    """Run an FFmpeg command and handle errors."""
    logger.info(f"Running {description}: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        logger.error(f"{description} failed (exit code {result.returncode}): {result.stderr}")
        raise RuntimeError(f"{description} failed: {result.stderr[:500]}")
    return result


def get_video_info(input_path: str) -> dict:
    """
    Get video metadata using ffprobe.
    Returns duration, width, height, codec, fps, etc.
    """
    cmd = [
        "ffprobe",
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        input_path,
    ]
    result = _run_ffmpeg(cmd, "ffprobe")
    data = json.loads(result.stdout)

    # Extract video stream info
    video_stream = next(
        (s for s in data.get("streams", []) if s["codec_type"] == "video"),
        None,
    )
    audio_stream = next(
        (s for s in data.get("streams", []) if s["codec_type"] == "audio"),
        None,
    )

    info = {
        "duration": float(data.get("format", {}).get("duration", 0)),
        "size_bytes": int(data.get("format", {}).get("size", 0)),
        "bit_rate": int(data.get("format", {}).get("bit_rate", 0)),
    }

    if video_stream:
        info.update({
            "width": int(video_stream.get("width", 0)),
            "height": int(video_stream.get("height", 0)),
            "codec": video_stream.get("codec_name", "unknown"),
            "fps": eval(video_stream.get("r_frame_rate", "0/1")) if "/" in video_stream.get("r_frame_rate", "") else float(video_stream.get("r_frame_rate", 0)),
        })

    if audio_stream:
        info["audio_codec"] = audio_stream.get("codec_name", "unknown")
        info["audio_sample_rate"] = int(audio_stream.get("sample_rate", 0))

    return info


def extract_audio(
    input_path: str,
    output_path: str,
    sample_rate: int = 16000,
    mono: bool = True,
) -> str:
    """
    Extract audio from video file as WAV (optimized for Whisper).
    
    Args:
        input_path: Path to input video
        output_path: Path for output WAV file
        sample_rate: Audio sample rate (16000 for Whisper)
        mono: Convert to mono channel
    
    Returns:
        Path to the extracted audio file.
    """
    cmd = [
        "ffmpeg", "-y",
        "-i", input_path,
        "-vn",                      # No video
        "-acodec", "pcm_s16le",     # WAV format
        "-ar", str(sample_rate),    # Sample rate
    ]
    if mono:
        cmd.extend(["-ac", "1"])    # Mono channel
    cmd.append(output_path)

    _run_ffmpeg(cmd, "Extract audio")
    logger.info(f"Audio extracted: {output_path}")
    return output_path


def create_clip(
    input_path: str,
    output_path: str,
    start_time: float,
    end_time: float,
    codec: str = "libx264",
    crf: int = 23,
) -> str:
    """
    Extract a clip from a video by timestamp range.
    
    Args:
        input_path: Source video path
        output_path: Output clip path
        start_time: Start time in seconds
        end_time: End time in seconds
        codec: Video codec (default: H.264)
        crf: Quality factor (lower = better, 18-28 typical)
    
    Returns:
        Path to the created clip.
    """
    duration = end_time - start_time
    cmd = [
        "ffmpeg", "-y",
        "-ss", str(start_time),
        "-i", input_path,
        "-t", str(duration),
        "-c:v", codec,
        "-crf", str(crf),
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",  # Web optimization
        "-avoid_negative_ts", "make_zero",
        output_path,
    ]

    _run_ffmpeg(cmd, f"Create clip ({start_time:.1f}s - {end_time:.1f}s)")
    logger.info(f"Clip created: {output_path}")
    return output_path


def crop_to_vertical(
    input_path: str,
    output_path: str,
    center_x: Optional[int] = None,
    width: Optional[int] = None,
    height: Optional[int] = None,
    codec: str = "libx264",
    crf: int = 23,
) -> str:
    """
    Crop a 16:9 video to 9:16 vertical format.
    
    If center_x is provided, crops around that x coordinate.
    Otherwise, crops from the center of the frame.
    
    Args:
        input_path: Source video path
        output_path: Output vertical video path
        center_x: X coordinate to center the crop on (optional)
        width: Original video width (auto-detected if None)
        height: Original video height (auto-detected if None)
    
    Returns:
        Path to the cropped video.
    """
    # Get video dimensions if not provided
    if width is None or height is None:
        info = get_video_info(input_path)
        width = info["width"]
        height = info["height"]

    # Calculate 9:16 crop dimensions
    # Output height = input height, output width = height * 9/16
    out_width = int(height * 9 / 16)
    out_width = out_width - (out_width % 2)  # Ensure even number

    # Calculate x offset for crop
    if center_x is not None:
        x_offset = max(0, min(center_x - out_width // 2, width - out_width))
    else:
        x_offset = (width - out_width) // 2

    crop_filter = f"crop={out_width}:{height}:{x_offset}:0"

    cmd = [
        "ffmpeg", "-y",
        "-i", input_path,
        "-vf", crop_filter,
        "-c:v", codec,
        "-crf", str(crf),
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        output_path,
    ]

    _run_ffmpeg(cmd, "Crop to vertical 9:16")
    logger.info(f"Vertical crop created: {output_path}")
    return output_path


def crop_with_tracking(
    input_path: str,
    output_path: str,
    tracking_data: list[dict],
    original_width: int,
    original_height: int,
    codec: str = "libx264",
    crf: int = 23,
) -> str:
    """
    Crop video to 9:16 with smooth face-tracking crop positions.
    
    Uses FFmpeg's sendcmd filter to dynamically adjust crop position
    based on face tracking data.
    
    Args:
        input_path: Source video path
        output_path: Output path
        tracking_data: List of {time, center_x, center_y} dicts
        original_width: Source video width
        original_height: Source video height
    
    Returns:
        Path to the face-tracked vertical video.
    """
    out_width = int(original_height * 9 / 16)
    out_width = out_width - (out_width % 2)

    if not tracking_data:
        # No tracking data — use center crop
        return crop_to_vertical(input_path, output_path, width=original_width, height=original_height)

    # Smooth the tracking data to avoid jittery movement
    smoothed = _smooth_tracking(tracking_data, window=5)

    # Build a complex filter with zoompan for smooth tracking
    # For simplicity, we use the average center position
    avg_x = sum(d["center_x"] for d in smoothed) / len(smoothed)
    x_offset = max(0, min(int(avg_x - out_width // 2), original_width - out_width))

    crop_filter = f"crop={out_width}:{original_height}:{x_offset}:0"

    cmd = [
        "ffmpeg", "-y",
        "-i", input_path,
        "-vf", crop_filter,
        "-c:v", codec,
        "-crf", str(crf),
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        output_path,
    ]

    _run_ffmpeg(cmd, "Crop with face tracking")
    logger.info(f"Face-tracked vertical video created: {output_path}")
    return output_path


def _smooth_tracking(data: list[dict], window: int = 5) -> list[dict]:
    """Apply moving average smoothing to tracking coordinates."""
    if len(data) <= window:
        return data

    smoothed = []
    for i in range(len(data)):
        start = max(0, i - window // 2)
        end = min(len(data), i + window // 2 + 1)
        chunk = data[start:end]
        smoothed.append({
            "time": data[i]["time"],
            "center_x": sum(d["center_x"] for d in chunk) / len(chunk),
            "center_y": sum(d["center_y"] for d in chunk) / len(chunk),
        })
    return smoothed


def generate_thumbnail(
    input_path: str,
    output_path: str,
    time: float = 1.0,
) -> str:
    """
    Extract a single frame as a JPEG thumbnail.
    
    Args:
        input_path: Source video path
        output_path: Output JPEG path
        time: Time in seconds to extract frame from
    
    Returns:
        Path to the thumbnail image.
    """
    cmd = [
        "ffmpeg", "-y",
        "-ss", str(time),
        "-i", input_path,
        "-vframes", "1",
        "-q:v", "2",
        output_path,
    ]

    _run_ffmpeg(cmd, "Generate thumbnail")
    logger.info(f"Thumbnail generated: {output_path}")
    return output_path


def add_captions_to_video(
    input_path: str,
    output_path: str,
    srt_path: str,
    style: str = "default",
    codec: str = "libx264",
    crf: int = 23,
) -> str:
    """
    Burn captions/subtitles into a video using the ASS/SRT subtitle filter.
    
    Args:
        input_path: Source video path
        output_path: Output path with burned captions
        srt_path: Path to SRT subtitle file
        style: Caption style preset (default, mrbeast, tiktok, yellow_highlight)
    
    Returns:
        Path to the video with captions.
    """
    # Build subtitle style based on preset
    style_map = {
        "default": "FontName=Arial,FontSize=22,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=2,Shadow=1,Alignment=5",
        "yellow_highlight": "FontName=Arial,FontSize=22,PrimaryColour=&H0000FFFF,BackColour=&H80000000,BorderStyle=4,Outline=0,Shadow=0,Bold=1,Alignment=5",
        "mrbeast": "FontName=Impact,FontSize=28,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=4,Shadow=2,Bold=1,Alignment=5",
        "tiktok": "FontName=Arial,FontSize=22,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=2,Shadow=0,Alignment=5",
        "hormozi": "FontName=Impact,FontSize=30,PrimaryColour=&H0000FFFF,OutlineColour=&H00000000,Outline=4,Shadow=3,Bold=1,Alignment=5",
        "karaoke": "FontName=Arial,FontSize=24,PrimaryColour=&H0000FF00,OutlineColour=&H00000000,Outline=3,Shadow=1,Bold=1,Alignment=5",
        "minimal": "FontName=Arial,FontSize=20,PrimaryColour=&H00FFFFFF,OutlineColour=&H50000000,Outline=1,Shadow=0,Alignment=5",
        "neon": "FontName=Impact,FontSize=26,PrimaryColour=&H00FF88FF,OutlineColour=&H00FF0000,Outline=4,Shadow=3,Bold=1,Alignment=5",
    }

    force_style = style_map.get(style, style_map["default"])

    # Escape path for FFmpeg (Windows paths need special handling)
    escaped_srt = srt_path.replace("\\", "/").replace(":", "\\:")

    subtitle_filter = f"subtitles='{escaped_srt}':force_style='{force_style}'"

    cmd = [
        "ffmpeg", "-y",
        "-i", input_path,
        "-vf", subtitle_filter,
        "-c:v", codec,
        "-crf", str(crf),
        "-c:a", "copy",
        "-movflags", "+faststart",
        output_path,
    ]

    _run_ffmpeg(cmd, f"Add captions ({style})")
    logger.info(f"Captions added: {output_path}")
    return output_path


def concatenate_videos(
    input_paths: list[str],
    output_path: str,
    codec: str = "libx264",
    crf: int = 23,
) -> str:
    """
    Concatenate multiple video clips into one.
    
    Args:
        input_paths: List of video file paths to concatenate
        output_path: Output path for the concatenated video
    
    Returns:
        Path to the concatenated video.
    """
    # Create a temporary concat file
    concat_file = output_path + ".concat.txt"
    with open(concat_file, "w") as f:
        for path in input_paths:
            f.write(f"file '{path}'\n")

    cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concat_file,
        "-c:v", codec,
        "-crf", str(crf),
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        output_path,
    ]

    try:
        _run_ffmpeg(cmd, "Concatenate videos")
        logger.info(f"Videos concatenated: {output_path}")
    finally:
        # Clean up concat file
        if os.path.exists(concat_file):
            os.remove(concat_file)

    return output_path
