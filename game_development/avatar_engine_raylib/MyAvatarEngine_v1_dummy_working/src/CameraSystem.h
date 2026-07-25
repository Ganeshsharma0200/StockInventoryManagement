#pragma once

#include "Config.h"
#include "raylib.h"

class CameraSystem {
public:
    void Initialize(const Config& config);
    void Update();
    void Reset();
    const Camera3D& GetCamera() const { return camera_; }

private:
    Camera3D camera_{};
    Vector3 defaultPosition_{0.0f, 2.4f, 7.0f};
    Vector3 defaultTarget_{0.0f, 1.4f, 0.0f};
    float defaultFov_{45.0f};
    float yaw_{0.0f};
    float distance_{7.0f};
};
