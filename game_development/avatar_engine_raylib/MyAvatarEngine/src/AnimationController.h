#pragma once

#include "AppState.h"
#include "raylib.h"

struct AvatarPose {
    float breatheOffset{0.0f};
    float mouthOpen{0.0f};
    float leftArmAngle{0.0f};
    float rightArmAngle{0.0f};
    float legSwing{0.0f};
    float bodyYaw{0.0f};
    float headTilt{0.0f};
    float eyeScale{1.0f};
    float forwardLean{0.0f};
    Color accent{SKYBLUE};
};

class AnimationController {
public:
    void SetState(AppState state);
    void Update(float dt, AppState state, float mouthOpen);
    const AvatarPose& Pose() const { return pose_; }

private:
    AvatarPose pose_{};
    float time_{0.0f};
    AppState currentState_{AppState::Idle};
};
