# Test Plan

- App opens as `MyAvatarEngine.exe`.
- Dummy avatar is visible.
- FPS is visible.
- `I`, `L`, `H`, `T`, `W`, and `G` change states.
- `P` plays `assets/voice.wav`.
- Mouth moves while voice plays.
- Talking returns to Idle after audio ends or timeout.
- `M` switches to real model when `assets/character.glb` exists.
- If `character.glb` is missing, dummy avatar remains visible.
- Missing config, lipsync, model, or audio files do not crash the app.
- `release/` contains exe, assets, data, and README.
