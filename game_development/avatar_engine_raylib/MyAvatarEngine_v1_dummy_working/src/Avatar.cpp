#include "Avatar.h"

#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"

#include <cmath>

void Avatar::Initialize(const Config& config)
{
    position_ = config.avatarPosition;
    scale_ = config.avatarScale;

    if (FileExists(config.characterPath.c_str())) {
        model_ = LoadModel(config.characterPath.c_str());
        hasModel_ = model_.meshCount > 0;
    }
}

void Avatar::Update(const AnimationController& animation)
{
    pose_ = animation.Pose();
}

void Avatar::Draw() const
{
    if (hasModel_) {
        DrawModel(model_, position_, scale_, WHITE);
        return;
    }

    DrawRobot();
}

void Avatar::Shutdown()
{
    if (hasModel_) {
        UnloadModel(model_);
        hasModel_ = false;
    }
}

void Avatar::DrawRobot() const
{
    const float y = pose_.breatheOffset;
    const Color body = Color{65, 96, 132, 255};
    const Color joint = Color{27, 35, 48, 255};
    const Color face = Color{235, 242, 250, 255};

    rlPushMatrix();
    rlTranslatef(position_.x, position_.y, position_.z);
    rlScalef(scale_, scale_, scale_);
    rlRotatef(pose_.bodyYaw, 0.0f, 1.0f, 0.0f);

    DrawCube(Vector3{0.0f, 1.15f + y, 0.0f}, 0.9f, 1.25f, 0.38f, body);
    DrawCubeWires(Vector3{0.0f, 1.15f + y, 0.0f}, 0.9f, 1.25f, 0.38f, joint);

    DrawSphere(Vector3{0.0f, 2.05f + y, 0.0f}, 0.42f, face);
    DrawSphere(Vector3{-0.15f, 2.12f + y, 0.35f}, 0.045f, joint);
    DrawSphere(Vector3{0.15f, 2.12f + y, 0.35f}, 0.045f, joint);
    DrawCube(Vector3{0.0f, 1.94f + y - pose_.mouthOpen * 0.03f, 0.39f}, 0.26f, 0.035f + pose_.mouthOpen * 0.16f, 0.035f, pose_.accent);

    DrawSphere(Vector3{-0.32f, 2.42f + y, 0.0f}, 0.055f, pose_.accent);
    DrawSphere(Vector3{0.32f, 2.42f + y, 0.0f}, 0.055f, pose_.accent);

    const float leftArm = DEG2RAD * pose_.leftArmAngle;
    const float rightArm = DEG2RAD * pose_.rightArmAngle;
    const Vector3 leftShoulder{-0.57f, 1.58f + y, 0.0f};
    const Vector3 rightShoulder{0.57f, 1.58f + y, 0.0f};
    const Vector3 leftHand{-0.9f, 0.95f + y + std::sin(leftArm) * 0.42f, std::cos(leftArm) * 0.12f};
    const Vector3 rightHand{0.9f, 0.95f + y + std::sin(rightArm) * 0.55f, std::cos(rightArm) * 0.12f};
    DrawLimb(leftShoulder, leftHand, 0.08f, body);
    DrawLimb(rightShoulder, rightHand, 0.08f, body);
    DrawSphere(leftHand, 0.11f, pose_.accent);
    DrawSphere(rightHand, 0.11f, pose_.accent);

    const float swing = DEG2RAD * pose_.legSwing;
    DrawLimb(Vector3{-0.25f, 0.55f + y, 0.0f}, Vector3{-0.32f, -0.35f + y, std::sin(swing) * 0.18f}, 0.09f, body);
    DrawLimb(Vector3{0.25f, 0.55f + y, 0.0f}, Vector3{0.32f, -0.35f + y, -std::sin(swing) * 0.18f}, 0.09f, body);
    DrawCube(Vector3{-0.32f, -0.45f + y, 0.08f}, 0.28f, 0.12f, 0.38f, joint);
    DrawCube(Vector3{0.32f, -0.45f + y, 0.08f}, 0.28f, 0.12f, 0.38f, joint);

    rlPopMatrix();
}

void Avatar::DrawLimb(Vector3 start, Vector3 end, float radius, Color color) const
{
    DrawCylinderEx(start, end, radius, radius, 16, color);
}
