#pragma once

#include "AppState.h"
#include "Config.h"

#include "raylib.h"

#include <string>
#include <vector>

class RealAvatar {
public:
    void Initialize(const Config& config);
    void Update(float dt, AppState state);
    void Draw() const;
    void HandleInput();
    void Shutdown();

    bool IsLoaded() const { return loaded_; }
    const std::string& Warning() const { return warning_; }
    int AnimationCount() const { return static_cast<int>(animations_.size()); }
    const char* CurrentAnimationName() const;
    int CurrentFrame() const { return currentFrame_; }

private:
    void TryLoadAnimations(const std::vector<std::string>& paths);
    void SelectAnimation(AppState state);

    Model model_{};
    bool loaded_{false};
    std::string warning_{"Real avatar not loaded"};
    Vector3 position_{0.0f, -0.5f, 0.0f};
    float scale_{1.0f};
    float rotationY_{180.0f};
    std::vector<ModelAnimation*> animationBlocks_{};
    std::vector<int> animationBlockCounts_{};
    std::vector<ModelAnimation*> animations_{};
    std::vector<std::string> animationNames_{};
    int currentAnimation_{-1};
    int currentFrame_{0};
    float frameTimer_{0.0f};
};
