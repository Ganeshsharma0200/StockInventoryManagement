#include "Renderer.h"

void Renderer::BeginFrame()
{
    BeginDrawing();
    ClearBackground(Color{18, 22, 30, 255});
}

void Renderer::Begin3D(const Camera3D& camera, bool showGrid)
{
    BeginMode3D(camera);
    if (showGrid) {
        DrawGrid(12, 0.5f);
    }
    DrawPlane(Vector3{0.0f, -0.55f, 0.0f}, Vector2{6.0f, 6.0f}, Color{34, 41, 54, 255});
}

void Renderer::End3D()
{
    EndMode3D();
}

void Renderer::EndFrame()
{
    EndDrawing();
}
