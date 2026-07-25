# Voice Bridge Meet

Free small-group meeting MVP for the Voice Bridge project.

## Current Phase

- Register/login account flow
- New-user 200-word native-language voice story onboarding
- Browser voice sample recording
- Consent-based voice profile storage
- Backend local JSON user storage
- Meeting URL, ID, and password creation
- Password-protected small-group rooms
- Dashboard with sidebar navigation
- Meeting sidebar with chat, participants, captions placeholder, voice AI status, and 3-dot tools
- Group room create and join
- WebRTC audio/video call
- Socket.io signaling server
- Mic on/off
- Camera on/off
- Leave call
- Invite link copy
- Basic room chat
- Browser noise suppression flags for microphone capture
- Hugging Face `coqui/XTTS-v2` voice clone integration scaffold
- FastAPI AI server for cloned voice WAV generation

## Run Locally

Install everything:

```bash
npm run install:all
```

Start frontend and meeting server together:

```bash
npm run dev
```

Start the AI voice clone server in a separate terminal:

```bash
cd ai-server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements-pytorch-cu128.txt --index-url https://download.pytorch.org/whl/cu128
pip install -r requirements.txt
$env:COQUI_TOS_AGREED="1"
uvicorn main:app --host 0.0.0.0 --port 8001
```

The AI server runs at:

```text
http://localhost:8001/health
```

AI server smoke test:

```bash
.\.venv\Scripts\python.exe smoke_test.py
```

Open:

```text
http://localhost:5173
```

The signaling server runs at:

```text
http://localhost:5000
```

On another device on the same Wi-Fi, open the frontend with your computer IP:

```text
http://YOUR_COMPUTER_IP:5173
```

The frontend proxies `/api`, `/uploads`, `/socket.io`, and `/ai` to the local backend/AI servers, so the other device usually only needs access to port `5173`.

## Test A Meeting

1. Open `http://localhost:5173` in one browser tab.
2. Enter your name and create a room.
3. Copy the invite link.
4. Open that link in another browser, phone, or another device.
5. Allow camera and microphone permissions.

## Free MVP Roadmap

Phase 2:
- Audio chunk recorder inside meeting
- Local FastAPI AI server skeleton
- Faster-Whisper captions

Phase 3:
- Argos Translate Hindi-English captions
- Caption relay through Socket.io

Phase 4:
- Backend denoise with FFmpeg/noisereduce
- Polish XTTS-v2 delayed same-speaker voice output in meetings

Phase 5:
- Meeting transcript and summary
- Voice profile delete/export controls

## Notes

- Browser camera and mic work on `localhost`. For deployment, HTTPS is required.
- Different networks may need a TURN server. The current MVP uses a free STUN server for local testing.
- This phase intentionally avoids paid APIs.
- `coqui/XTTS-v2` is selected because it supports Hindi and English cross-language voice cloning from a short speaker sample.
- Review the Coqui Public Model License before setting `COQUI_TOS_AGREED=1`.
