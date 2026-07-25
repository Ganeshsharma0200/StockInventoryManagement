# Step 14 - Avatar Animation Controller

## Goal

Drive MetaHuman state changes from Python messages:

```text
ANIMATION|emotion|text|duration|audio_path
```

Example:

```text
TALK|happy|Hello Ben|4|D:/3D_AI_Assistant/data/audio/reply.wav
```

## Python States

Python can now send:

- `IDLE|neutral||1|D:/3D_AI_Assistant/data/audio/reply.wav`
- `LISTEN|neutral|Listening...|5|D:/3D_AI_Assistant/data/audio/reply.wav`
- `THINK|neutral|Thinking...|2|D:/3D_AI_Assistant/data/audio/reply.wav`
- `TALK|happy|Hello Ben|4|D:/3D_AI_Assistant/data/audio/reply.wav`

## MetaHuman Blueprint Variables

Add these variables to `BP_YourMetaHuman`:

| Variable | Type | Default |
| --- | --- | --- |
| `IsTalking` | Boolean | false |
| `IsListening` | Boolean | false |
| `IsThinking` | Boolean | false |
| `Emotion` | String | neutral |
| `CurrentText` | String | empty |
| `TalkDuration` | Float | 3.0 |

## AvatarReact Function

Create function:

```text
AvatarReact(Text, EmotionIn, Animation, Duration)
```

Inputs:

- `Text`: String
- `EmotionIn`: String
- `Animation`: String
- `Duration`: Float

Logic:

```text
Set CurrentText = Text
Set Emotion = EmotionIn
Set TalkDuration = Duration

If Animation == "talk":
    IsTalking = true
    IsListening = false
    IsThinking = false

If Animation == "listen":
    IsListening = true
    IsTalking = false
    IsThinking = false

If Animation == "think":
    IsThinking = true
    IsTalking = false
    IsListening = false

If Animation == "idle":
    IsTalking = false
    IsListening = false
    IsThinking = false

Delay Duration
Set IsTalking = false
Set IsListening = false
Set IsThinking = false
Set Emotion = neutral
```

## WebSocket Message Parsing

In `BP_AvatarWebSocketClient`, on message:

```text
Split Message by "|"
Index 0 = animation command
Index 1 = emotion
Index 2 = text
Index 3 = duration
Index 4 = audio path
```

Convert:

- Command `TALK` -> animation `talk`
- Command `LISTEN` -> animation `listen`
- Command `THINK` -> animation `think`
- Command `IDLE` -> animation `idle`

Then call:

```text
AvatarRef.AvatarReact(Index2, Index1, animation, Index3 as Float, Index4)
```

## Animation Mapping

| Message | State |
| --- | --- |
| `TALK|happy|Hello|4|D:/.../reply.wav` | Talking + happy |
| `TALK|serious|Listen carefully|5|D:/.../reply.wav` | Talking + serious |
| `THINK|neutral|Thinking...|2|D:/.../reply.wav` | Thinking |
| `LISTEN|neutral|Listening...|5|D:/.../reply.wav` | Listening |
| `IDLE|neutral||1|D:/.../reply.wav` | Idle |

## GUI Flow

The GUI now sends:

1. `LISTEN|neutral|Listening...|5` before recording voice.
2. `THINK|neutral|Thinking...|2` before the assistant works.
3. `TALK|emotion|response|duration` when the assistant responds.

## Testing

Start bridge:

```powershell
python -m backend.bridge.avatar_server
```

Send test:

```powershell
python -m backend.bridge.avatar_client
```

Expected message:

```text
TALK|happy|Hello, I am your 3D AI assistant.|4|D:/3D_AI_Assistant/data/audio/reply.wav
```

## Troubleshooting

- If avatar is stuck talking, verify Delay Duration and reset booleans.
- If emotion is not visible, first use Print String for `Emotion`.
- If state does not change, verify `AvatarRef` is assigned.
- If no message appears, verify Python server is running and Blueprint actor is in the level.
