# Asset Format

## Character

Place a GLB model at:

```text
assets/character.glb
```

The MVP renders this model if present. If missing, it renders the built-in robot.

## Audio

Place a WAV file at:

```text
assets/voice.wav
```

Recommended format: 16-bit PCM WAV. If missing, the app uses a generated fallback
tone so the talk flow can still be tested.

## Lip Sync

`data/lipsync.json` supports simple cue timing:

```json
{
  "mouthCues": [
    { "start": 0.0, "end": 0.2, "value": "A" }
  ]
}
```
