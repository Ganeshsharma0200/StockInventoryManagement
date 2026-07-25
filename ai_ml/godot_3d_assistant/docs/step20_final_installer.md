# Step 20: Final Installer Setup.exe

Goal: create a Windows installer for the complete assistant bundle.

## Installer Tool

Use Inno Setup 6.

Required compiler:

```text
ISCC.exe
```

## Build Final Bundle

```powershell
.\installer\assemble_final_bundle.ps1
```

Output:

```text
D:\3D_AI_Assistant_Final\
├── Launcher\
│   └── Launcher.exe
├── assistant\
├── voice_models\
├── data\
├── logs\
├── docs\
└── ollama_check\
```

The avatar is built into the PySide6 assistant app, so no external engine folder is required.

## Compile Installer

```powershell
.\installer\build_setup_installer.ps1
```

Output:

```text
D:\3D_AI_Assistant\installer\output\3D_AI_Assistant_Setup.exe
```

## Ollama Note

Ollama is not bundled in this installer. Before launching the app, run:

```powershell
ollama serve
ollama pull qwen2.5:7b
```

## Test Checklist

```text
Setup.exe installs successfully
Desktop shortcut opens Launcher.exe
Start menu shortcut opens Launcher.exe
Assistant GUI opens
Floating 2.5D avatar opens with the assistant
Voice models are available
Memory database saves data
Uninstall works
```
