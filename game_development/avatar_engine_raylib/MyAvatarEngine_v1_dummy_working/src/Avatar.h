#pragma once

#include "AnimationController.h"
#include "Config.h"

#include "raylib.h"

class Avatar {
public:
    void Initialize(const Config& config);
    void Update(const AnimationController& animation);
    void Draw() const;
    void Shutdown();
    bool HasModel() const { return hasModel_; }

private:
    void DrawRobot() const;
    void DrawLimb(Vector3 start, Vector3 end, float radius, Color color) const;

    Model model_{};
    bool hasModel_{false};
    Vector3 position_{0.0f, 0.0f, 0.0f};
    float scale_{1.0f};
    AvatarPose pose_{};
};
