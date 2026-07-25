#pragma once

#include "AnimationController.h"
#include "Config.h"

class DummyAvatar {
public:
    void Initialize(const Config& config);
    void Update(const AnimationController& animation);
    void Draw() const;

private:
    void DrawLimb(Vector3 start, Vector3 end, float radius, Color color) const;

    Vector3 position_{0.0f, 0.0f, 0.0f};
    float scale_{1.0f};
    AvatarPose pose_{};
};
