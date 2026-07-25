"""
Audio Analysis Service — Energy and event detection in audio.

Detects audio energy peaks and events:
- Laughter
- Clapping
- Screaming/shouting
- High volume spikes
- Sudden silence (dramatic pauses)

Uses librosa for audio analysis.
"""

import logging
import os
from typing import Optional
import numpy as np

logger = logging.getLogger(__name__)


class AudioEvent:
    """A detected audio event."""

    def __init__(
        self,
        start: float,
        end: float,
        event_type: str,
        intensity: float,
    ):
        self.start = start
        self.end = end
        self.event_type = event_type  # high_energy, spike, silence, sustained_loud
        self.intensity = intensity  # 0.0 - 1.0

    def to_dict(self) -> dict:
        return {
            "start": round(self.start, 2),
            "end": round(self.end, 2),
            "event_type": self.event_type,
            "intensity": round(self.intensity, 3),
        }


def analyze_audio_energy(
    audio_path: str,
    sr: int = 22050,
    hop_length: int = 512,
    frame_duration: float = 1.0,
) -> dict:
    """
    Analyze audio energy levels across the entire file.
    
    Args:
        audio_path: Path to audio file
        sr: Sample rate for loading
        hop_length: FFT hop length
        frame_duration: Duration of each analysis frame in seconds
    
    Returns:
        Dict with energy timeline, peak moments, and statistics.
    """
    try:
        import librosa
    except ImportError:
        raise RuntimeError("librosa not installed. Run: pip install librosa")

    if not os.path.exists(audio_path):
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    logger.info(f"Analyzing audio energy: {audio_path}")

    # Load audio
    y, sr_actual = librosa.load(audio_path, sr=sr)
    duration = len(y) / sr_actual

    # Calculate RMS energy per frame
    rms = librosa.feature.rms(y=y, hop_length=hop_length)[0]
    times = librosa.times_like(rms, sr=sr_actual, hop_length=hop_length)

    # Aggregate into larger time frames
    frame_samples = int(frame_duration * sr_actual / hop_length)
    energy_timeline = []

    for i in range(0, len(rms), frame_samples):
        chunk = rms[i:i + frame_samples]
        if len(chunk) == 0:
            continue
        energy_timeline.append({
            "time": round(times[i], 2),
            "energy": round(float(np.mean(chunk)), 4),
            "peak": round(float(np.max(chunk)), 4),
        })

    # Normalize energy values to 0-1 range
    if energy_timeline:
        max_energy = max(e["energy"] for e in energy_timeline)
        if max_energy > 0:
            for e in energy_timeline:
                e["energy_normalized"] = round(e["energy"] / max_energy, 3)

    # Calculate spectral features for more insight
    spectral_centroids = librosa.feature.spectral_centroid(y=y, sr=sr_actual, hop_length=hop_length)[0]
    zcr = librosa.feature.zero_crossing_rate(y, hop_length=hop_length)[0]

    return {
        "duration": round(duration, 2),
        "sample_rate": sr_actual,
        "energy_timeline": energy_timeline,
        "stats": {
            "mean_energy": round(float(np.mean(rms)), 4),
            "max_energy": round(float(np.max(rms)), 4),
            "std_energy": round(float(np.std(rms)), 4),
            "mean_spectral_centroid": round(float(np.mean(spectral_centroids)), 2),
            "mean_zcr": round(float(np.mean(zcr)), 4),
        },
    }


def detect_energy_peaks(
    audio_path: str,
    threshold_percentile: float = 85,
    min_duration: float = 2.0,
    max_duration: float = 60.0,
    sr: int = 22050,
    hop_length: int = 512,
) -> list[AudioEvent]:
    """
    Detect high-energy moments in audio (potential viral segments).
    
    High-energy moments often correlate with:
    - Laughter from audience
    - Clapping/applause
    - Raised voices (excitement, arguments)
    - Music drops/beats
    
    Args:
        audio_path: Path to audio file
        threshold_percentile: Energy percentile to consider "high" (0-100)
        min_duration: Minimum duration for an event (seconds)
        max_duration: Maximum duration for an event (seconds)
        sr: Sample rate
        hop_length: FFT hop length
    
    Returns:
        List of AudioEvent objects for high-energy moments.
    """
    try:
        import librosa
    except ImportError:
        raise RuntimeError("librosa not installed. Run: pip install librosa")

    logger.info(f"Detecting energy peaks: {audio_path} (threshold: p{threshold_percentile})")

    y, sr_actual = librosa.load(audio_path, sr=sr)
    rms = librosa.feature.rms(y=y, hop_length=hop_length)[0]
    times = librosa.times_like(rms, sr=sr_actual, hop_length=hop_length)

    # Calculate threshold
    threshold = np.percentile(rms, threshold_percentile)

    # Find contiguous regions above threshold
    above = rms > threshold
    events = []

    in_event = False
    event_start = 0.0
    event_energies = []

    for i, (is_above, t) in enumerate(zip(above, times)):
        if is_above and not in_event:
            in_event = True
            event_start = float(t)
            event_energies = [float(rms[i])]
        elif is_above and in_event:
            event_energies.append(float(rms[i]))
        elif not is_above and in_event:
            in_event = False
            event_end = float(t)
            event_duration = event_end - event_start

            if min_duration <= event_duration <= max_duration:
                max_e = float(np.max(rms))
                intensity = np.mean(event_energies) / max_e if max_e > 0 else 0

                events.append(AudioEvent(
                    start=event_start,
                    end=event_end,
                    event_type="high_energy",
                    intensity=float(intensity),
                ))

    # Close any open event
    if in_event:
        event_end = float(times[-1])
        event_duration = event_end - event_start
        if min_duration <= event_duration <= max_duration:
            max_e = float(np.max(rms))
            intensity = np.mean(event_energies) / max_e if max_e > 0 else 0
            events.append(AudioEvent(
                start=event_start,
                end=event_end,
                event_type="high_energy",
                intensity=float(intensity),
            ))

    # Sort by intensity
    events.sort(key=lambda e: e.intensity, reverse=True)

    logger.info(f"Detected {len(events)} high-energy events")
    return events


def detect_volume_spikes(
    audio_path: str,
    spike_factor: float = 2.0,
    window_seconds: float = 3.0,
    sr: int = 22050,
    hop_length: int = 512,
) -> list[AudioEvent]:
    """
    Detect sudden volume spikes (someone raising voice, audience reaction).
    
    A spike is when the energy at a point is spike_factor times higher
    than the average energy in the surrounding window.
    
    Args:
        audio_path: Path to audio file
        spike_factor: How many times above average to count as spike
        window_seconds: Window size for computing local average
    
    Returns:
        List of AudioEvent objects for volume spikes.
    """
    try:
        import librosa
    except ImportError:
        raise RuntimeError("librosa not installed. Run: pip install librosa")

    logger.info(f"Detecting volume spikes: {audio_path} (factor: {spike_factor}x)")

    y, sr_actual = librosa.load(audio_path, sr=sr)
    rms = librosa.feature.rms(y=y, hop_length=hop_length)[0]
    times = librosa.times_like(rms, sr=sr_actual, hop_length=hop_length)

    window_frames = int(window_seconds * sr_actual / hop_length)
    events = []

    for i in range(window_frames, len(rms) - window_frames):
        local_mean = np.mean(rms[i - window_frames:i + window_frames])
        if local_mean > 0 and rms[i] > spike_factor * local_mean:
            max_e = float(np.max(rms))
            intensity = float(rms[i]) / max_e if max_e > 0 else 0

            events.append(AudioEvent(
                start=float(times[max(0, i - window_frames // 2)]),
                end=float(times[min(len(times) - 1, i + window_frames // 2)]),
                event_type="spike",
                intensity=intensity,
            ))

    # Merge overlapping events
    events = _merge_overlapping_events(events)

    logger.info(f"Detected {len(events)} volume spikes")
    return events


def _merge_overlapping_events(events: list[AudioEvent], gap: float = 1.0) -> list[AudioEvent]:
    """Merge events that overlap or are within `gap` seconds of each other."""
    if not events:
        return []

    events.sort(key=lambda e: e.start)
    merged = [events[0]]

    for event in events[1:]:
        last = merged[-1]
        if event.start <= last.end + gap:
            # Merge: extend end time, keep max intensity
            last.end = max(last.end, event.end)
            last.intensity = max(last.intensity, event.intensity)
        else:
            merged.append(event)

    return merged
