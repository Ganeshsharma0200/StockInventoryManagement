"""
Face Tracking Service — Detects and tracks faces across video frames.

Uses MediaPipe Face Detection for real-time face tracking.
Outputs per-frame center coordinates used for smart 9:16 cropping.
"""

import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class FaceTrackingResult:
    """Face tracking data for a video."""

    def __init__(
        self,
        frames: list[dict],
        fps: float,
        width: int,
        height: int,
        face_detected_ratio: float,
    ):
        self.frames = frames  # [{time, center_x, center_y, width, height, confidence}]
        self.fps = fps
        self.width = width
        self.height = height
        self.face_detected_ratio = face_detected_ratio

    def to_dict(self) -> dict:
        return {
            "total_frames": len(self.frames),
            "fps": self.fps,
            "resolution": f"{self.width}x{self.height}",
            "face_detected_ratio": round(self.face_detected_ratio, 2),
            "frames": self.frames,
        }

    def get_dominant_position(self) -> dict:
        """Get the average face position across all detected frames."""
        if not self.frames:
            return {"center_x": self.width // 2, "center_y": self.height // 2}

        detected = [f for f in self.frames if f.get("center_x") is not None]
        if not detected:
            return {"center_x": self.width // 2, "center_y": self.height // 2}

        avg_x = sum(f["center_x"] for f in detected) / len(detected)
        avg_y = sum(f["center_y"] for f in detected) / len(detected)

        return {"center_x": int(avg_x), "center_y": int(avg_y)}


def track_faces(
    video_path: str,
    sample_rate: int = 5,
    min_confidence: float = 0.5,
    model_selection: int = 1,
) -> FaceTrackingResult:
    """
    Track faces throughout a video using MediaPipe.
    
    Args:
        video_path: Path to video file
        sample_rate: Process every Nth frame (5 = every 5th frame)
        min_confidence: Minimum detection confidence (0-1)
        model_selection: 0 = short-range (< 2m), 1 = full-range (< 5m)
    
    Returns:
        FaceTrackingResult with per-frame face coordinates.
    """
    try:
        import cv2
        import mediapipe as mp
    except ImportError:
        raise RuntimeError(
            "Required packages not installed. Run: pip install mediapipe opencv-python"
        )

    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video file not found: {video_path}")

    logger.info(f"Starting face tracking: {video_path} (sample_rate={sample_rate})")

    mp_face = mp.solutions.face_detection.FaceDetection(
        model_selection=model_selection,
        min_detection_confidence=min_confidence,
    )

    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    frames_data = []
    detected_count = 0
    frame_idx = 0

    try:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            if frame_idx % sample_rate == 0:
                time_sec = frame_idx / fps

                # Convert BGR to RGB for MediaPipe
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                results = mp_face.process(rgb_frame)

                frame_data = {
                    "time": round(time_sec, 3),
                    "frame_idx": frame_idx,
                    "center_x": None,
                    "center_y": None,
                    "face_width": None,
                    "face_height": None,
                    "confidence": None,
                }

                if results.detections:
                    # Use the first (most confident) detection
                    detection = results.detections[0]
                    bbox = detection.location_data.relative_bounding_box

                    # Convert relative coordinates to absolute pixels
                    x = int(bbox.xmin * width)
                    y = int(bbox.ymin * height)
                    w = int(bbox.width * width)
                    h = int(bbox.height * height)

                    frame_data["center_x"] = x + w // 2
                    frame_data["center_y"] = y + h // 2
                    frame_data["face_width"] = w
                    frame_data["face_height"] = h
                    frame_data["confidence"] = round(detection.score[0], 3)

                    detected_count += 1

                frames_data.append(frame_data)

            frame_idx += 1
    finally:
        cap.release()
        mp_face.close()

    total_sampled = len(frames_data)
    face_ratio = detected_count / total_sampled if total_sampled > 0 else 0

    logger.info(
        f"Face tracking complete: {total_sampled} frames sampled, "
        f"{detected_count} faces detected ({face_ratio:.0%})"
    )

    # Smooth the tracking data to reduce jitter
    frames_data = _smooth_tracking_data(frames_data)

    return FaceTrackingResult(
        frames=frames_data,
        fps=fps,
        width=width,
        height=height,
        face_detected_ratio=face_ratio,
    )


def _smooth_tracking_data(
    frames: list[dict],
    window: int = 3,
) -> list[dict]:
    """
    Apply moving average smoothing to face coordinates.
    Prevents jittery cropping when face moves slightly frame to frame.
    """
    if len(frames) < window:
        return frames

    smoothed = []
    for i, frame in enumerate(frames):
        if frame["center_x"] is None:
            smoothed.append(frame)
            continue

        start = max(0, i - window // 2)
        end = min(len(frames), i + window // 2 + 1)

        nearby = [
            f for f in frames[start:end]
            if f["center_x"] is not None
        ]

        if nearby:
            smoothed_frame = frame.copy()
            smoothed_frame["center_x"] = int(
                sum(f["center_x"] for f in nearby) / len(nearby)
            )
            smoothed_frame["center_y"] = int(
                sum(f["center_y"] for f in nearby) / len(nearby)
            )
            smoothed.append(smoothed_frame)
        else:
            smoothed.append(frame)

    return smoothed


def interpolate_missing_frames(
    frames: list[dict],
) -> list[dict]:
    """
    Fill in missing face detections using linear interpolation
    between known positions.
    """
    result = frames.copy()

    # Find segments with detections
    detected_indices = [
        i for i, f in enumerate(result) if f["center_x"] is not None
    ]

    if len(detected_indices) < 2:
        # Not enough data to interpolate — use center
        for f in result:
            if f["center_x"] is None:
                f["center_x"] = 0  # Will be handled by crop_to_vertical as center
                f["center_y"] = 0
        return result

    # Forward fill from first detection
    for i in range(detected_indices[0]):
        result[i]["center_x"] = result[detected_indices[0]]["center_x"]
        result[i]["center_y"] = result[detected_indices[0]]["center_y"]

    # Backward fill from last detection
    for i in range(detected_indices[-1] + 1, len(result)):
        result[i]["center_x"] = result[detected_indices[-1]]["center_x"]
        result[i]["center_y"] = result[detected_indices[-1]]["center_y"]

    # Linear interpolation between detections
    for j in range(len(detected_indices) - 1):
        start_idx = detected_indices[j]
        end_idx = detected_indices[j + 1]

        if end_idx - start_idx <= 1:
            continue

        start_x = result[start_idx]["center_x"]
        start_y = result[start_idx]["center_y"]
        end_x = result[end_idx]["center_x"]
        end_y = result[end_idx]["center_y"]

        for k in range(start_idx + 1, end_idx):
            ratio = (k - start_idx) / (end_idx - start_idx)
            result[k]["center_x"] = int(start_x + (end_x - start_x) * ratio)
            result[k]["center_y"] = int(start_y + (end_y - start_y) * ratio)

    return result
