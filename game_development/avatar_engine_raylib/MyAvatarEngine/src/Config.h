#pragma once

#include "raylib.h"

#include <string>

struct Config {
    int windowWidth{1280};
    int windowHeight{720};
    int targetFps{60};
    Vector3 cameraPosition{0.0f, 2.4f, 7.0f};
    Vector3 cameraTarget{0.0f, 1.4f, 0.0f};
    float cameraFov{45.0f};
    bool useRealAvatar{false};
    bool enableRealAnimations{false};
    bool showGrid{true};
    bool desktopMode{false};
    std::string characterPath{"assets/character.glb"};
    std::string voicePath{"assets/voice.wav"};
    Vector3 avatarPosition{0.0f, 0.0f, 0.0f};
    float avatarScale{1.0f};
    std::string warning{};
};

Config LoadConfig(const char* path);
