# Own Any Desk Voice MVP

Browser-based MVP for the requested "AnyDesk + Google Meet" flow.

## Included

- Host creates a 6 digit session code.
- Users request to join and wait for host approval.
- Every approved user joins voice muted by default.
- Users can mute/unmute, hold push-to-talk, and chat.
- Host can mute anyone or mute all.
- Users can request control.
- Host can grant control to exactly one participant or take it back.
- WebRTC signaling is included for multi-user voice audio.

## Run

```bash
npm install
npm start
```

Open `http://localhost:3000` in two or more browser tabs or devices on the same network.

## Notes

- Browsers require microphone permission before voice can work.
- `localhost` works for local testing. For other devices, serve over HTTPS or use a trusted local certificate because browsers restrict microphone access on insecure origins.
- Screen streaming and Windows input injection are intentionally left as integration points. The current MVP wires the session, permission, voice, chat, and single-controller rules first.
