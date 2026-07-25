# Step 18 - Python Assistant EXE Packaging

## Goal

Create:

```text
dist\3D_AI_Assistant\3D_AI_Assistant.exe
```

This executable starts the desktop GUI assistant with:

- GUI
- Memory
- Tools
- Voice input
- Piper WAV generation
- Avatar WebSocket bridge messaging

## Entry Point

```text
launcher.py
```

It calls:

```python
from backend.gui.desktop_app import main
```

## Runtime Path Fix

`backend/core/paths.py` makes file paths work in both source and PyInstaller builds.

When frozen:

```text
base_path() = folder containing 3D_AI_Assistant.exe
```

This is used for:

- `data/memory.db`
- `data/audio/input.wav`
- `data/audio/reply.wav`
- `data/user_files`
- `logs/agent_routes.log`
- `voice_models/piper/piper.exe`
- `voice_models/piper/en_US-lessac-medium.onnx`

## Build

Run:

```powershell
cd D:\3D_AI_Assistant
.\installer\build_python_exe.ps1
```

The script cleans `build` and `dist`, then runs:

```powershell
python -m PyInstaller --noconfirm 3D_AI_Assistant.spec
```

After PyInstaller finishes, the script copies these runtime folders beside the EXE:

- `voice_models`
- `data`
- `logs`

## Spec Includes

`3D_AI_Assistant.spec` includes:

- `voice_models`
- `data`
- hidden imports for `faster_whisper`, `websockets`, `sounddevice`, `scipy`, `numpy`, `pygame`

## Test

Run:

```powershell
dist\3D_AI_Assistant\3D_AI_Assistant.exe
```

Check:

- GUI opens.
- `Open Notepad` works.
- `Remember my name is Ben` then `What is my name?` works.
- `data/memory.db` updates inside the dist folder.
- `voice_models/piper/piper.exe` exists in the dist folder.

## Debug Build

If the window closes immediately, run a console build:

```powershell
.venv\Scripts\python.exe -m PyInstaller --noconfirm --onedir --console --name 3D_AI_Assistant_Debug --add-data "voice_models;voice_models" --add-data "data;data" launcher.py
```

Then run:

```powershell
dist\3D_AI_Assistant_Debug\3D_AI_Assistant_Debug.exe
```

Read the terminal error.
