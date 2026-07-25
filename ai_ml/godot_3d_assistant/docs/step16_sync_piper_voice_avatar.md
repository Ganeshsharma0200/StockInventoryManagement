# Step 16 - Sync Piper Voice and Avatar

## Goal

Use the exact generated WAV duration to time MetaHuman talking animation.

Final timing flow:

```text
Assistant response
Piper creates data/audio/reply.wav
Python calculates WAV duration
Python sends TALK|emotion|text|duration|audio_path
Unreal plays or references reply.wav
Avatar talks for exact duration
Avatar returns idle
```

## Python Changes

`TextToSpeech` now has separate methods:

- `create_wav(text)` creates `data/audio/reply.wav` without playing it.
- `get_audio_duration(audio_path)` calculates exact WAV duration.
- `speak_local(audio_path)` plays audio locally only when explicitly needed.
- `speak(text)` remains as a local fallback helper.

`Assistant.finalize_response()` now:

1. Saves chat history.
2. Detects emotion.
3. Creates `reply.wav`.
4. Calculates exact audio duration.
5. Sends avatar message with duration and audio path.

## Duplicate Audio Fix

GUI and console response flow no longer call local `tts.speak(response)`.

Reason:

```text
Unreal avatar should play the generated WAV.
Python should create the WAV and send timing metadata.
```

## Message Example

```text
TALK|happy|Hello Ben|2.42|D:/3D_AI_Assistant/data/audio/reply.wav
```

## Unreal Notes

For testing, Unreal can use a fixed imported `reply.wav` SoundWave asset and the duration value from Python.

For final runtime loading from disk, use a runtime audio import approach:

- Runtime Audio Importer plugin
- Custom UE C++ file loading
- MetaHuman Animator audio-driven animation workflow

## Test Commands

Create WAV and print duration:

```powershell
python -c "from backend.voice.tts import TextToSpeech; t=TextToSpeech(); p=t.create_wav('Hello Ben, I am ready.'); print(p, t.get_audio_duration(p))"
```

Run bridge:

```powershell
python -m backend.bridge.avatar_server
```

Run GUI:

```powershell
python -m backend.gui.desktop_app
```

Expected:

- GUI shows response text.
- Piper creates `reply.wav`.
- Unreal receives exact duration.
- Avatar stops talking when the WAV should end.
