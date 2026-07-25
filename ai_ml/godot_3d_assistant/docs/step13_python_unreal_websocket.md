# Step 13 - Python to Unreal WebSocket Connection

## Goal

Send assistant responses from Python to Unreal Engine so the MetaHuman can react with talking and emotion states.

## Python Bridge

Server:

```powershell
python -m backend.bridge.avatar_server
```

URL:

```text
ws://127.0.0.1:8765
```

Test sender:

```powershell
python -m backend.bridge.avatar_client
```

## Message Contract

Python sends JSON:

```json
{
  "text": "Hello Ben, how can I help you?",
  "emotion": "neutral",
  "animation": "talk"
}
```

Unreal should map:

- `text` to on-screen subtitle/debug text.
- `emotion` to the MetaHuman `Emotion` string variable.
- `animation` value `talk` to `IsTalking = true`.

## Unreal Blueprint Client

Create Actor Blueprint:

```text
BP_AvatarWebSocketClient
```

Variables:

- `ServerURL`: String, default `ws://127.0.0.1:8765`
- `LastMessage`: String
- `AvatarRef`: reference to your MetaHuman Blueprint
- `IsConnected`: Boolean

BeginPlay flow:

```text
Event BeginPlay
Create WebSocket
Bind OnConnected
Bind OnMessage
Bind OnConnectionError
Bind OnClosed
Connect to ServerURL
```

OnConnected:

```text
Set IsConnected = true
Print String "Connected to Python"
Send Message {"client":"unreal","status":"connected"}
```

OnMessage:

```text
Set LastMessage = Message
Print String Message
Call ProcessAvatarMessage(Message)
```

ProcessAvatarMessage:

```text
Parse JSON
Get text, emotion, animation
Set AvatarRef.Emotion = emotion
If animation == "talk":
    Set AvatarRef.IsTalking = true
    Delay 3 seconds
    Set AvatarRef.IsTalking = false
```

If Blueprint JSON parsing is awkward, temporarily use the simple string format:

```text
TALK|happy|Hello, I am your 3D AI assistant.
```

## Test Flow

1. Start Python server.
2. Press Play in Unreal with `BP_AvatarWebSocketClient` placed in the level.
3. Run the Python test sender.
4. Confirm Unreal prints the message and updates `IsTalking` / `Emotion`.
5. Run the GUI and send any assistant message.
6. Confirm Unreal receives the assistant response.

## Common Issues

- Server must start before Unreal connects.
- `BP_AvatarWebSocketClient` must be placed in the level.
- Unreal URL must exactly match `ws://127.0.0.1:8765`.
- If Python prints connection errors, the avatar server is not running.
- If Python says no clients are connected, Unreal has not connected yet.
