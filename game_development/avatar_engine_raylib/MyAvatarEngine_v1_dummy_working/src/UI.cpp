#include "UI.h"

#include "raylib.h"

void UI::Update(
    AppState state,
    const std::string& subtitle,
    const std::string& warning,
    bool usingRealAvatar,
    bool realLoaded,
    int animationCount,
    const std::string& animationName,
    int animationFrame)
{
    state_ = state;
    subtitle_ = subtitle;
    warning_ = warning;
    usingRealAvatar_ = usingRealAvatar;
    realLoaded_ = realLoaded;
    animationCount_ = animationCount;
    animationName_ = animationName;
    animationFrame_ = animationFrame;
}

void UI::Draw(const char* audioStatus) const
{
    const int sw = GetScreenWidth();
    const int sh = GetScreenHeight();
    const int panelW = 360;
    const int panelH = 170;

    DrawRectangle(18, sh - 104, sw - 36, 76, Color{8, 10, 14, 205});
    DrawText(subtitle_.c_str(), 34, sh - 91, 22, RAYWHITE);
    DrawText("I Idle  L Listen  H Think  T Talk  W Wave  G Walk  P Voice  M Model  +/- Scale  A/D Rotate  R Camera", 34, sh - 59, 16, Color{190, 202, 218, 255});
    if (!warning_.empty()) {
        DrawText(warning_.c_str(), 34, sh - 35, 14, GOLD);
    }

    DrawRectangle(sw - panelW - 18, 18, panelW, panelH, Color{8, 10, 14, 205});
    DrawRectangleLines(sw - panelW - 18, 18, panelW, panelH, Color{95, 120, 150, 255});
    DrawText("Mini 3D Avatar Engine", sw - panelW, 31, 18, RAYWHITE);
    DrawText(TextFormat("State: %s", ToString(state_)), sw - panelW, 58, 16, Color{210, 220, 235, 255});
    DrawText(usingRealAvatar_ ? "Avatar: real model" : "Avatar: dummy primitives", sw - panelW, 81, 16, Color{210, 220, 235, 255});
    DrawText(realLoaded_ ? "Real model: loaded" : "Real model: missing/fallback", sw - panelW, 104, 16, Color{210, 220, 235, 255});
    DrawText(audioStatus, sw - panelW, 127, 14, Color{185, 198, 214, 255});
    DrawText(TextFormat("Animations: %i | %s | frame %i", animationCount_, animationName_.c_str(), animationFrame_), sw - panelW, 148, 14, Color{185, 198, 214, 255});

    DrawFPS(18, 18);
}
