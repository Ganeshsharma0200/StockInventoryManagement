# Architecture

The runtime is split into small systems:

- `Engine`: app lifecycle, input, state transitions
- `Renderer`: frame drawing and 3D/UI pass order
- `CameraSystem`: default front camera
- `DummyAvatar`: built-in primitive humanoid drawing
- `RealAvatar`: optional GLB/GLTF model loading and animation attempt
- `AnimationController`: code animation state machine
- `AudioSystem`: WAV playback and fallback audio
- `LipSync`: JSON cues or sine-wave mouth movement
- `UI`: subtitle and status overlay
- `Config`: simple runtime settings

State flow:

```text
Idle -> Listening
     -> Thinking -> Idle
     -> Talking  -> Idle
     -> Waving   -> Idle
     -> Walking
```
