import os
import shutil
import subprocess
import uuid
from pathlib import Path
from typing import Optional

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
TMP_DIR = BASE_DIR / "tmp"
OUTPUT_DIR = BASE_DIR / "outputs"
MODEL_NAME = os.getenv("XTTS_MODEL", "tts_models/multilingual/multi-dataset/xtts_v2")
DEVICE_MODE = os.getenv("XTTS_DEVICE", "auto").lower()

TMP_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

SUPPORTED_LANGUAGES = {
    "en",
    "es",
    "fr",
    "de",
    "it",
    "pt",
    "pl",
    "tr",
    "ru",
    "nl",
    "cs",
    "ar",
    "zh-cn",
    "ja",
    "hu",
    "ko",
    "hi",
}

app = FastAPI(title="Voice Bridge AI Server", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

tts_engine = None
tts_device = "cpu"


class VoiceCloneRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=700)
    language: str = Field(default="en")
    speaker_url: Optional[str] = None
    speaker_path: Optional[str] = None


def select_device():
    if DEVICE_MODE in {"cpu", "cuda"}:
        return DEVICE_MODE

    try:
        import torch

        return "cuda" if torch.cuda.is_available() else "cpu"
    except Exception:
        return "cpu"


def get_tts():
    global tts_engine, tts_device
    if tts_engine is not None:
        return tts_engine

    if os.getenv("COQUI_TOS_AGREED") != "1":
        raise HTTPException(
            status_code=412,
            detail="Set COQUI_TOS_AGREED=1 after reviewing the Coqui XTTS-v2 model license.",
        )

    try:
        from TTS.api import TTS
    except Exception as import_error:
        raise HTTPException(
            status_code=500,
            detail=f"Coqui TTS is not installed correctly: {import_error}",
        ) from import_error

    tts_device = select_device()
    try:
        tts_engine = TTS(MODEL_NAME).to(tts_device)
    except Exception as model_error:
        raise HTTPException(status_code=500, detail=f"Could not load XTTS-v2: {model_error}") from model_error
    return tts_engine


def download_speaker_wav(url: str) -> Path:
    target = TMP_DIR / f"speaker-{uuid.uuid4().hex}.webm"
    try:
        with requests.get(url, stream=True, timeout=60) as response:
            response.raise_for_status()
            with target.open("wb") as file:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        file.write(chunk)
    except requests.RequestException as request_error:
        raise HTTPException(status_code=400, detail=f"Could not download speaker sample: {request_error}") from request_error
    return target


def normalize_audio(input_path: Path) -> Path:
    if not input_path.exists():
        raise HTTPException(status_code=400, detail="Speaker sample does not exist.")

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return input_path

    output_path = TMP_DIR / f"{input_path.stem}.wav"
    command = [
        ffmpeg,
        "-y",
        "-i",
        str(input_path),
        "-ac",
        "1",
        "-ar",
        "22050",
        str(output_path),
    ]
    try:
        subprocess.run(command, check=True, capture_output=True)
        return output_path
    except subprocess.CalledProcessError:
        return input_path


def resolve_speaker_source(request: VoiceCloneRequest) -> Path:
    if request.speaker_path:
        return normalize_audio(Path(request.speaker_path).resolve())

    if request.speaker_url:
        return normalize_audio(download_speaker_wav(request.speaker_url))

    raise HTTPException(status_code=400, detail="speaker_url or speaker_path is required.")


@app.get("/health")
def health():
    return {
        "ok": True,
        "service": "voice-bridge-ai",
        "model": "coqui/XTTS-v2",
        "model_name": MODEL_NAME,
        "device": tts_device,
        "loaded": tts_engine is not None,
    }


@app.post("/api/voice-clone/generate")
def generate_voice(request: VoiceCloneRequest):
    language = request.language.lower()
    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail=f"XTTS-v2 does not support language '{request.language}'.")

    speaker_wav = resolve_speaker_source(request)
    output_path = OUTPUT_DIR / f"voice-{uuid.uuid4().hex}.wav"
    tts = get_tts()

    try:
        tts.tts_to_file(
            text=request.text.strip(),
            speaker_wav=str(speaker_wav),
            language=language,
            file_path=str(output_path),
        )
    except Exception as synth_error:
        raise HTTPException(status_code=500, detail=f"Voice generation failed: {synth_error}") from synth_error

    return {
        "ok": True,
        "model": "coqui/XTTS-v2",
        "language": language,
        "device": tts_device,
        "output_url": f"/outputs/{output_path.name}",
    }
