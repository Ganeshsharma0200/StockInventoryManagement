import json
import subprocess
import sys
from pathlib import Path
from urllib.request import Request, urlopen

API_URL = "http://localhost:8001"
BASE_DIR = Path(__file__).resolve().parent
SPEAKER_SAMPLE = BASE_DIR / "tmp" / "test-speaker.wav"


def request_json(path, payload=None):
    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"

    request = Request(f"{API_URL}{path}", data=data, headers=headers, method="POST" if payload else "GET")
    with urlopen(request, timeout=900) as response:
        return json.loads(response.read().decode("utf-8"))


def ensure_sample():
    SPEAKER_SAMPLE.parent.mkdir(exist_ok=True)
    if SPEAKER_SAMPLE.exists():
        return

    command = [
        "ffmpeg",
        "-y",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=220:duration=8",
        "-ar",
        "22050",
        "-ac",
        "1",
        str(SPEAKER_SAMPLE),
    ]
    subprocess.run(command, check=True, capture_output=True)


def main():
    health = request_json("/health")
    if not health.get("ok"):
        raise RuntimeError("AI server health failed")

    ensure_sample()
    result = request_json(
        "/api/voice-clone/generate",
        {
            "text": "Hello from Voice Bridge Meet. This is an automated voice clone smoke test.",
            "language": "en",
            "speaker_path": str(SPEAKER_SAMPLE),
        },
    )
    if not result.get("ok") or not result.get("output_url"):
        raise RuntimeError(f"Voice generation failed: {result}")

    print("AI smoke test passed")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(error, file=sys.stderr)
        sys.exit(1)
