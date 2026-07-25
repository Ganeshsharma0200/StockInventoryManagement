# Phase 1: PySide6 Desktop Assistant

Primary stack:

```text
Python + PySide6 + Ollama/Qwen3 + faster-whisper + Piper + SQLite + pywin32 + pyautogui
```

The app now starts through:

```text
launcher.py -> backend.gui.pyside_app
```

Features:

```text
System tray app
Floating 2.5D avatar
Chat window
Voice command button
Piper local TTS playback
SQLite memory
Existing tool router
```

The external Unreal/Godot avatar path is no longer required for the MVP.

Default Ollama model:

```text
qwen3:8b
```

Pull it before use:

```powershell
ollama pull qwen3:8b
```
