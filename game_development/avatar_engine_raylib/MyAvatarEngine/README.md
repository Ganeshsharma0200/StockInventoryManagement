# MyAvatarEngine

Mini 3D Avatar Engine built with C++ and raylib.

The app opens a desktop window, renders a code-only dummy avatar, supports a full
avatar state system, plays voice audio with lip movement, and can load a real
`assets/character.glb` model when one is provided.

## Build

```powershell
cmake -S . -B build
cmake --build build --config Release
.\build\Release\MyAvatarEngine.exe
```

## Controls

- `I`: idle
- `L`: listening
- `H`: thinking
- `T`: talking
- `W`: waving
- `G`: walking
- `P`: play voice and talk
- `M`: switch dummy/real avatar
- `B`: toggle real rig/bone overlay
- `K`: toggle safe real animation on/off
- `+` / `-`: real model scale
- `A` / `D`: real model rotation
- Numpad `4/6`: move left/right
- Numpad `8/2`: move forward/back
- Numpad `7/9`: move up/down
- Numpad `1/3`: rotate
- `PageUp/PageDown`: pitch
- `Insert/Delete`: roll
- Numpad `5` or `Home`: reset model transform
- Arrow keys / mouse wheel / `R`: camera controls
- `Esc`: exit

## Assets

- Add a real model at `assets/character.glb`.
- Add voice audio at `assets/voice.wav`.
- Tune mouth cues in `data/lipsync.json`.

Missing model/audio files are handled gracefully with a built-in robot and
fallback tone.

Current local run config loads the user-provided root GLB directly:

```text
D:\game engine\Idle.glb
```

Use the conversion script only if the root FBX changes and you need to regenerate
project-local GLB copies:

```powershell
.\tools\convert-root-idle.ps1
```

## Release

Every Release build also creates:

```text
release/
  MyAvatarEngine.exe
  assets/
  data/
  README.txt
```
