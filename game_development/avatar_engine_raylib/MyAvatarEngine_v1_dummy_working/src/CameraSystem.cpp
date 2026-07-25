#include "CameraSystem.h"

#include <cmath>

void CameraSystem::Initialize(const Config& config)
{
    defaultPosition_ = config.cameraPosition;
    defaultTarget_ = config.cameraTarget;
    defaultFov_ = config.cameraFov;
    distance_ = 7.0f;
    yaw_ = 0.0f;
    Reset();
}

void CameraSystem::Update()
{
    if (IsKeyDown(KEY_LEFT)) yaw_ -= 1.5f * GetFrameTime();
    if (IsKeyDown(KEY_RIGHT)) yaw_ += 1.5f * GetFrameTime();

    distance_ -= GetMouseWheelMove() * 0.45f;
    if (distance_ < 3.0f) distance_ = 3.0f;
    if (distance_ > 12.0f) distance_ = 12.0f;

    if (IsKeyPressed(KEY_R)) {
        Reset();
        return;
    }

    camera_.position = Vector3{std::sin(yaw_) * distance_, defaultPosition_.y, std::cos(yaw_) * distance_};
}

void CameraSystem::Reset()
{
    yaw_ = 0.0f;
    distance_ = defaultPosition_.z;
    camera_.position = defaultPosition_;
    camera_.target = defaultTarget_;
    camera_.up = Vector3{0.0f, 1.0f, 0.0f};
    camera_.fovy = defaultFov_;
    camera_.projection = CAMERA_PERSPECTIVE;
}
