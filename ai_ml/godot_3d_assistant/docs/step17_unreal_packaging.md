# Step 17 - Unreal Project Packaging as Windows App

## Goal

Create the packaged Unreal avatar executable:

```text
AI_Assistant_Avatar.exe
```

Expected output:

```text
D:\3D_AI_Assistant\builds\unreal_avatar\Windows\AI_Assistant_Avatar.exe
```

## Current Local Status

Unreal Engine 5.6 exists locally:

```text
D:\unreal engine\UE_5.6
```

Packaging helpers were added:

- `unreal_avatar/preflight_unreal_packaging.ps1`
- `unreal_avatar/package_unreal_avatar.ps1`

The project shell still needs manual Unreal Editor work before packaging:

- Create `Content/Maps/AssistantRoom.umap`.
- Set `AssistantRoom` as Editor Startup Map and Game Default Map.
- Add the MetaHuman to `Content/MetaHumans`.
- Place `BP_AvatarWebSocketClient` in the level.
- Verify Play mode shows the avatar and connects to Python.

## Visual Studio Requirement

Install or verify:

- Visual Studio 2022
- Desktop development with C++
- Windows 10/11 SDK
- MSVC C++ build tools

## Preflight Check

Run:

```powershell
cd D:\3D_AI_Assistant\unreal_avatar
.\preflight_unreal_packaging.ps1
```

All critical checks should show `[OK]` before packaging.

## Package Command

After the UE assets and map are ready:

```powershell
cd D:\3D_AI_Assistant\unreal_avatar
.\package_unreal_avatar.ps1
```

This runs Unreal Automation Tool:

```text
BuildCookRun -platform=Win64 -clientconfig=Development -cook -build -stage -pak -prereqs -archive
```

Archive directory:

```text
D:\3D_AI_Assistant\builds\unreal_avatar
```

## Unreal Editor Settings

In Unreal:

```text
Edit -> Project Settings -> Maps & Modes
```

Set:

```text
Editor Startup Map = AssistantRoom
Game Default Map = AssistantRoom
```

Packaging:

```text
Edit -> Project Settings -> Packaging
```

Set:

```text
Build Configuration = Development
Full Rebuild = true
Use Pak File = true
Include Prerequisites = true
Create compressed cooked packages = true
```

## WebSocket Test After Packaging

Start Python bridge:

```powershell
cd D:\3D_AI_Assistant
.venv\Scripts\activate
python -m backend.bridge.avatar_server
```

Run packaged app:

```powershell
D:\3D_AI_Assistant\builds\unreal_avatar\Windows\AI_Assistant_Avatar.exe
```

Expected server output:

```text
WebSocket client connected.
```

## Common Fixes

Black screen:

- Set Game Default Map to `AssistantRoom`.
- Confirm the camera is set as view target on BeginPlay.

Packaging failed:

- Install Visual Studio 2022 C++ workload.
- Save all assets.
- Try Development build first.
- Delete `Intermediate`, `Saved`, and `Binaries`, then reopen and package again.

WebSocket not connecting:

- Start Python server first.
- Verify URL is `ws://127.0.0.1:8765`.
- Place `BP_AvatarWebSocketClient` in the level.
- Allow the packaged app through firewall.
