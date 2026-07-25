# Animation Guide

The MVP uses code-driven animation in `AnimationController`.

Current states:

- `Idle`: breathing motion
- `Talking`: mouth movement plus small arm motion
- `Walking`: arm and leg swing
- `Waving`: right arm wave
- `Listening`: subtle body turn
- `Thinking`: body turn with purple accent

Future GLB animation loading should map the same states to `idle.glb`,
`talking.glb`, `walk.glb`, and `wave.glb`.
