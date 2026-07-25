# Step 15 - Real Lip Sync Setup

## Goal

Use the same Piper-generated WAV file for assistant speech and Unreal avatar mouth movement.

Current MVP path:

```text
AI reply text
Piper creates data/audio/reply.wav
Python sends TALK message with audio path
Unreal plays or references reply.wav
MetaHuman uses talking state and mouth movement
```

## Python Audio Path

Piper writes a fixed output file:

```text
D:\3D_AI_Assistant\data\audio\reply.wav
```

Avatar messages now include this path with forward slashes:

```text
TALK|happy|Hello Ben|4|D:/3D_AI_Assistant/data/audio/reply.wav
```

## Message Fields

Split incoming WebSocket message by `|`:

| Index | Meaning | Example |
| --- | --- | --- |
| 0 | Command | `TALK` |
| 1 | Emotion | `happy` |
| 2 | Text | `Hello Ben` |
| 3 | Duration | `4` |
| 4 | Audio path | `D:/3D_AI_Assistant/data/audio/reply.wav` |

## MetaHuman Blueprint Variables

Add to `BP_YourMetaHuman`:

| Variable | Type | Default |
| --- | --- | --- |
| `IsTalking` | Boolean | false |
| `MouthOpenAmount` | Float | 0.0 |
| `AudioPath` | String | empty |
| `CurrentAudio` | SoundWave reference | none |
| `Emotion` | String | neutral |

## Audio Component

Add component:

```text
VoiceAudio
```

Settings:

```text
Auto Activate = false
```

## AvatarReact Update

Update function:

```text
AvatarReact(Text, EmotionIn, Animation, Duration, AudioPathIn)
```

Logic:

```text
Set CurrentText = Text
Set Emotion = EmotionIn
Set AudioPath = AudioPathIn

If Animation == talk:
    Set IsTalking = true
    Play VoiceAudio
    StartTalkingAudio(Duration)

If Animation == listen:
    Set listening pose/state

If Animation == think:
    Set thinking pose/state

After Duration:
    Set IsTalking = false
    Set MouthOpenAmount = 0
    Set Emotion = neutral
```

## StartTalkingAudio Function

Create function:

```text
StartTalkingAudio(Duration)
```

Beginner logic:

```text
Set IsTalking = true
Play VoiceAudio
Set Timer by Event every 0.05 sec:
    If IsTalking:
        Random Float 0.1 to 1.0
        Set MouthOpenAmount
Delay Duration
Set IsTalking = false
Set MouthOpenAmount = 0
Stop VoiceAudio
```

Connect `MouthOpenAmount` to a simple face control, starting with:

```text
jawOpen = MouthOpenAmount
```

## Better Future Route

For production quality, replace fake mouth movement with:

- MetaHuman Animator audio-driven animation.
- Runtime MetaHuman lip-sync plugin.
- Audio amplitude/envelope driving jaw controls.

## Testing

1. Start bridge:

```powershell
python -m backend.bridge.avatar_server
```

2. Run test sender:

```powershell
python -m backend.bridge.avatar_client
```

Expected message:

```text
TALK|happy|Hello, I am your 3D AI assistant.|4|D:/3D_AI_Assistant/data/audio/reply.wav
```

3. In Unreal, verify:

- Message arrives.
- `AudioPath` is set.
- `IsTalking` becomes true.
- `MouthOpenAmount` changes while talking.
- Avatar returns idle after duration.
