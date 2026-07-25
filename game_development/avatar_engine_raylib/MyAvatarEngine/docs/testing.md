# Testing

Manual MVP checks:

- App opens and closes cleanly.
- FPS remains visible and stable.
- Built-in robot appears when `assets/character.glb` is missing.
- Press `I/L/H/T/W/G`; states change.
- Press `P`; audio plays from `assets/voice.wav` or fallback tone.
- Mouth moves while voice plays.
- Talking returns to Idle after audio ends.
- Press `M`; real model mode is used only if `assets/character.glb` exists.
- Invalid or missing assets do not crash the app.
- Release folder contains the exe, assets, data, and README.
