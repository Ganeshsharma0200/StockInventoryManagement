# Asset Pipeline

1. Put `character.glb` in the `assets` folder.
2. The model should face the camera direction. Use `A` and `D` to rotate it at runtime.
3. Keep the model near human size. Use `+` and `-` to adjust scale at runtime.
4. Embed textures in the GLB when possible.
5. Animations should use the same skeleton as the main character.
6. Separate animation files need matching bone names, skeleton, scale, and forward direction.
7. If a model loads but animations fail, test the static model first.
8. If GLB animation has issues in raylib, test with a simpler rig or a known raylib model-animation example.

Static model loading is the first acceptance target. Animation is attempted safely and should never block rendering.

## Current Local Source

The current runtime character path is the user-provided root GLB:

```text
D:\game engine\Idle.glb
```

This is loaded directly by `data/config.json`.

The FBX source is:

```text
D:\game engine\Idle.fbx
```

Raylib does not reliably load FBX directly. If the FBX changes and a local GLB
copy is needed, use:

```powershell
.\tools\convert-root-idle.ps1
```

This writes:

```text
assets\character.glb
assets\idle.glb
```

Do not replace these with the sample robot.
