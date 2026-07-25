# Step 19: One Launcher

Goal: start the full desktop assistant stack from one executable.

## Flow

```text
Launcher.exe
Ollama check
Python Assistant GUI
Built-in PySide6 2.5D avatar
```

## Files

```text
master_launcher.py
Launcher.spec
installer/build_master_launcher.ps1
installer/assemble_final_bundle.ps1
```

## Build

From the project root:

```powershell
.\installer\build_master_launcher.ps1
```

Output:

```text
dist\Launcher\Launcher.exe
dist\Launcher.exe
```

`dist\Launcher\Launcher.exe` is a copy of the one-file launcher so the Step 19
test path still works.

## Check Without Launching Apps

```powershell
dist\Launcher\Launcher.exe --check-only
```

This validates:

```text
Ollama running
Assistant EXE exists
Unreal Avatar EXE exists
```

## Run Full System

```powershell
dist\Launcher\Launcher.exe
```

Expected order:

```text
Ollama check passes
Assistant GUI opens
Floating 2.5D avatar appears
System tray icon appears
```

## Final Bundle

After the Unreal package exists, prepare the final folder:

```powershell
.\installer\assemble_final_bundle.ps1
```

Output:

```text
D:\3D_AI_Assistant_Final\
├── Launcher.exe
├── assistant\
├── unreal_avatar\
│   └── Windows\
├── ollama_check\
├── logs\
└── data\
```

If the Unreal package is not built yet, the script creates the rest of the bundle and prints a warning.
