# New Part 13: Godot WebSocket Client

Godot connects to the existing Python avatar server:

```text
ws://127.0.0.1:8765
```

Python command:

```powershell
cd D:\3D_AI_Assistant
.\.venv\Scripts\activate
python -m backend.bridge.avatar_server
```

Godot script:

```text
godot_avatar\AI_Assistant_Avatar\scripts\avatar_controller.gd
```

Expected:

```text
Avatar: connected
```
