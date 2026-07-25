#include "Config.h"

#include "raylib.h"

#include <cstdlib>
#include <string>

namespace {
int ReadInt(const std::string& text, const char* key, int fallback)
{
    const std::string needle = std::string("\"") + key + "\"";
    const size_t keyPos = text.find(needle);
    if (keyPos == std::string::npos) return fallback;
    const size_t colon = text.find(':', keyPos);
    if (colon == std::string::npos) return fallback;
    return std::strtol(text.c_str() + colon + 1, nullptr, 10);
}

float ReadFloat(const std::string& text, const char* key, float fallback)
{
    const std::string needle = std::string("\"") + key + "\"";
    const size_t keyPos = text.find(needle);
    if (keyPos == std::string::npos) return fallback;
    const size_t colon = text.find(':', keyPos);
    if (colon == std::string::npos) return fallback;
    return std::strtof(text.c_str() + colon + 1, nullptr);
}

bool ReadBool(const std::string& text, const char* key, bool fallback)
{
    const std::string needle = std::string("\"") + key + "\"";
    const size_t keyPos = text.find(needle);
    if (keyPos == std::string::npos) return fallback;
    const size_t colon = text.find(':', keyPos);
    if (colon == std::string::npos) return fallback;
    size_t valuePos = text.find_first_not_of(" \t\r\n", colon + 1);
    if (valuePos == std::string::npos) return fallback;
    if (text.compare(valuePos, 4, "true") == 0) return true;
    if (text.compare(valuePos, 5, "false") == 0) return false;
    return fallback;
}

std::string ReadString(const std::string& text, const char* key, const std::string& fallback)
{
    const std::string needle = std::string("\"") + key + "\"";
    const size_t keyPos = text.find(needle);
    if (keyPos == std::string::npos) return fallback;
    const size_t colon = text.find(':', keyPos);
    const size_t quoteA = text.find('"', colon + 1);
    const size_t quoteB = text.find('"', quoteA + 1);
    if (colon == std::string::npos || quoteA == std::string::npos || quoteB == std::string::npos) return fallback;
    return text.substr(quoteA + 1, quoteB - quoteA - 1);
}
}

Config LoadConfig(const char* path)
{
    Config config{};
    if (!FileExists(path)) {
        config.warning = "Missing data/config.json; using defaults";
        return config;
    }

    char* raw = LoadFileText(path);
    if (!raw) {
        config.warning = "Could not read data/config.json; using defaults";
        return config;
    }

    const std::string text(raw);
    UnloadFileText(raw);

    config.windowWidth = ReadInt(text, "windowWidth", config.windowWidth);
    config.windowHeight = ReadInt(text, "windowHeight", config.windowHeight);
    config.targetFps = ReadInt(text, "targetFPS", ReadInt(text, "targetFps", config.targetFps));
    config.cameraFov = ReadFloat(text, "cameraFov", config.cameraFov);
    config.avatarScale = ReadFloat(text, "avatarScale", config.avatarScale);
    config.useRealAvatar = ReadBool(text, "useRealAvatar", config.useRealAvatar);
    config.enableRealAnimations = ReadBool(text, "enableRealAnimations", config.enableRealAnimations);
    config.showGrid = ReadBool(text, "showGrid", config.showGrid);
    config.desktopMode = ReadBool(text, "desktopMode", config.desktopMode);
    config.characterPath = ReadString(text, "characterPath", config.characterPath);
    config.voicePath = ReadString(text, "voicePath", config.voicePath);
    return config;
}
