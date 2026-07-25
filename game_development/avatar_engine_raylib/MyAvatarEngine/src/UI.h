#pragma once

#include "AppState.h"

#include <string>

class UI {
public:
    void Update(
        AppState state,
        const std::string& subtitle,
        const std::string& warning,
        bool usingRealAvatar,
        bool realLoaded,
        int animationCount,
        const std::string& animationName,
        int animationFrame);
    void Draw(const char* audioStatus) const;

private:
    AppState state_{AppState::Idle};
    std::string subtitle_{"Ready"};
    std::string warning_{};
    bool usingRealAvatar_{false};
    bool realLoaded_{false};
    int animationCount_{0};
    std::string animationName_{"static"};
    int animationFrame_{0};
};
