#pragma once

#include "AnimationController.h"
#include "AudioSystem.h"
#include "CameraSystem.h"
#include "Config.h"
#include "DummyAvatar.h"
#include "LipSync.h"
#include "RealAvatar.h"
#include "Renderer.h"
#include "UI.h"

class Engine {
public:
    bool Initialize();
    void Run();
    void Shutdown();

private:
    void HandleInput();
    void Update(float dt);
    void Draw();
    void PlayVoice();
    void SetState(AppState state);
    void ApplyDesktopMode();
    std::string BuildWarningText() const;

    Config config_{};
    CameraSystem camera_{};
    AnimationController animation_{};
    AudioSystem audio_{};
    LipSync lipSync_{};
    DummyAvatar dummyAvatar_{};
    RealAvatar realAvatar_{};
    Renderer renderer_{};
    UI ui_{};
    AppState state_{AppState::Idle};
    float stateTime_{0.0f};
    bool useRealAvatar_{false};
    bool running_{false};
};
