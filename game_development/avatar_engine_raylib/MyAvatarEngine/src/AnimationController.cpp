#include "AnimationController.h"

#include <cmath>

const char* ToString(AppState state)
{
    switch (state) {
    case AppState::Idle: return "Idle";
    case AppState::Listening: return "Listening";
    case AppState::Thinking: return "Thinking";
    case AppState::Talking: return "Talking";
    case AppState::Waving: return "Waving";
    case AppState::Walking: return "Walking";
    }
    return "Unknown";
}

void AnimationController::SetState(AppState state)
{
    currentState_ = state;
    time_ = 0.0f;
}

void AnimationController::Update(float dt, AppState state, float mouthOpen)
{
    if (state != currentState_) {
        SetState(state);
    }

    time_ += dt;
    pose_ = AvatarPose{};
    pose_.breatheOffset = std::sin(time_ * 2.2f) * 0.035f;
    pose_.mouthOpen = mouthOpen;

    switch (state) {
    case AppState::Talking:
        pose_.rightArmAngle = std::sin(time_ * 5.0f) * 10.0f;
        pose_.leftArmAngle = std::sin(time_ * 4.3f + 1.0f) * 8.0f;
        pose_.accent = ORANGE;
        break;
    case AppState::Walking:
        pose_.legSwing = std::sin(time_ * 7.5f) * 22.0f;
        pose_.leftArmAngle = -pose_.legSwing * 0.6f;
        pose_.rightArmAngle = pose_.legSwing * 0.6f;
        pose_.accent = LIME;
        break;
    case AppState::Waving:
        pose_.rightArmAngle = 115.0f + std::sin(time_ * 10.0f) * 22.0f;
        pose_.leftArmAngle = -8.0f;
        pose_.accent = GOLD;
        break;
    case AppState::Listening:
        pose_.bodyYaw = std::sin(time_ * 1.7f) * 4.0f;
        pose_.eyeScale = 1.45f;
        pose_.forwardLean = 0.08f;
        pose_.accent = BLUE;
        break;
    case AppState::Thinking:
        pose_.bodyYaw = std::sin(time_ * 2.4f) * 7.0f;
        pose_.headTilt = std::sin(time_ * 3.2f) * 12.0f;
        pose_.accent = PURPLE;
        break;
    default:
        pose_.leftArmAngle = std::sin(time_ * 1.8f) * 3.0f;
        pose_.rightArmAngle = std::sin(time_ * 1.8f + 0.8f) * 3.0f;
        pose_.accent = SKYBLUE;
        break;
    }
}
