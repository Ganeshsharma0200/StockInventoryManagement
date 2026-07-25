# New Part 17: Launcher Godot Avatar Path Update

The launcher now checks Godot first:

```text
godot_avatar\AI_Assistant_Avatar.exe
builds\godot_avatar\AI_Assistant_Avatar.exe
```

It still supports old Unreal paths as fallback:

```text
unreal_avatar\Windows\AI_Assistant_Avatar.exe
builds\unreal_avatar\Windows\AI_Assistant_Avatar.exe
```

After exporting Godot, rebuild:

```powershell
.\installer\build_master_launcher.ps1
.\installer\build_setup_installer.ps1
```
