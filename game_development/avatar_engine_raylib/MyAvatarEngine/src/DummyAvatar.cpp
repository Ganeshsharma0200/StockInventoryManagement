#include "DummyAvatar.h"

#include "raylib.h"
#include "rlgl.h"

#include <cmath>

void DummyAvatar::Initialize(const Config& config)
{
    position_ = config.avatarPosition;
    scale_ = config.avatarScale;
}

void DummyAvatar::Update(const AnimationController& animation)
{
    pose_ = animation.Pose();
}

void DummyAvatar::Draw() const
{
    const float y = pose_.breatheOffset;
    const Color body = Color{56, 92, 152, 255};
    const Color limb = Color{28, 48, 84, 255};
    const Color face = Color{236, 216, 178, 255};

    rlPushMatrix();
    rlTranslatef(position_.x, position_.y, position_.z + pose_.forwardLean);
    rlScalef(scale_, scale_, scale_);
    rlRotatef(pose_.bodyYaw, 0.0f, 1.0f, 0.0f);

    DrawCubeV(Vector3{0.0f, 1.2f + y, 0.0f}, Vector3{1.0f, 1.6f, 0.5f}, body);
    DrawCubeWiresV(Vector3{0.0f, 1.2f + y, 0.0f}, Vector3{1.0f, 1.6f, 0.5f}, limb);

    rlPushMatrix();
    rlTranslatef(0.0f, 2.3f + y, 0.0f);
    rlRotatef(pose_.headTilt, 0.0f, 0.0f, 1.0f);
    DrawSphere(Vector3{0.0f, 0.0f, 0.0f}, 0.45f, face);
    DrawSphere(Vector3{-0.16f, 0.08f, -0.38f}, 0.05f * pose_.eyeScale, BLACK);
    DrawSphere(Vector3{0.16f, 0.08f, -0.38f}, 0.05f * pose_.eyeScale, BLACK);
    DrawCubeV(Vector3{0.0f, -0.12f, -0.42f}, Vector3{0.32f, pose_.mouthOpen, 0.04f}, RED);
    rlPopMatrix();

    const float leftArm = DEG2RAD * pose_.leftArmAngle;
    const float rightArm = DEG2RAD * pose_.rightArmAngle;
    const Vector3 leftShoulder{-0.62f, 1.65f + y, 0.0f};
    const Vector3 rightShoulder{0.62f, 1.65f + y, 0.0f};
    const Vector3 leftHand{-0.86f, 0.85f + y + std::sin(leftArm) * 0.34f, -std::cos(leftArm) * 0.10f};
    const Vector3 rightHand{0.86f, 0.85f + y + std::sin(rightArm) * 0.58f, -std::cos(rightArm) * 0.10f};
    DrawLimb(leftShoulder, leftHand, 0.09f, limb);
    DrawLimb(rightShoulder, rightHand, 0.09f, limb);
    DrawSphere(leftHand, 0.12f, pose_.accent);
    DrawSphere(rightHand, 0.12f, pose_.accent);

    const float swing = DEG2RAD * pose_.legSwing;
    DrawLimb(Vector3{-0.25f, 0.45f + y, 0.0f}, Vector3{-0.28f, -0.45f + y, std::sin(swing) * 0.24f}, 0.10f, DARKGRAY);
    DrawLimb(Vector3{0.25f, 0.45f + y, 0.0f}, Vector3{0.28f, -0.45f + y, -std::sin(swing) * 0.24f}, 0.10f, DARKGRAY);

    rlPopMatrix();
}

void DummyAvatar::DrawLimb(Vector3 start, Vector3 end, float radius, Color color) const
{
    DrawCylinderEx(start, end, radius, radius, 16, color);
}
