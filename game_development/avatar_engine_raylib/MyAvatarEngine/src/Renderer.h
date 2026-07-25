#pragma once

#include "raylib.h"

class Renderer {
public:
    void BeginFrame();
    void Begin3D(const Camera3D& camera, bool showGrid);
    void End3D();
    void EndFrame();
};
