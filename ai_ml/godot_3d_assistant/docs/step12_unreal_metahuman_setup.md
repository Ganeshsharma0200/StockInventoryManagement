# Step 12 - Unreal Engine 5 MetaHuman Avatar Setup

## Goal

Prepare the Unreal Engine avatar project so the assistant can later control a visible MetaHuman through a WebSocket bridge.

## Local Engine Found

Unreal Engine 5.6 was found at:

```text
D:\unreal engine\UE_5.6\Engine\Binaries\Win64\UnrealEditor.exe
```

## Project Location

```text
D:\3D_AI_Assistant\unreal_avatar\AI_Assistant_Avatar
```

## Created Files

- `AI_Assistant_Avatar.uproject`
- `Config/DefaultEngine.ini`
- `Config/DefaultGame.ini`
- `README.md`

## Manual UE5 Steps

1. Open the project in Unreal Engine 5.6.
2. Enable or verify these plugins:
   - MetaHuman
   - MetaHumanCharacter
   - MetaHumanRuntime
   - MetaHumanLiveLink
   - LiveLink
   - ControlRig
   - IKRig
   - AnimationWarping
   - WebSocketNetworking
3. Create/import a MetaHuman with medium body, realistic style, simple clothes, and lower hair quality for performance.
4. Create `Content/Maps/AssistantRoom`.
5. Add a floor, camera, directional light, sky light, rect light, and MetaHuman Blueprint.
6. Place the MetaHuman at `X=0`, `Y=0`, `Z=0`, `Yaw=180`.
7. Place camera at `X=250`, `Y=0`, `Z=150`, `Pitch=-10`, `Yaw=180`, `Roll=0`.
8. In Level Blueprint, set camera as view target on BeginPlay.
9. Add MetaHuman Blueprint variables:
   - `IsTalking`: Boolean
   - `Emotion`: String
10. Set `Project Settings -> Maps & Modes -> Editor Startup Map` and `Game Default Map` to `AssistantRoom`.
11. Save all.

## Testing

- Project opens.
- Avatar visible in Play mode.
- Camera focuses on upper body and face.
- Face lighting is clear.
- Idle animation is active.
- Talking variables are available for the next integration step.
