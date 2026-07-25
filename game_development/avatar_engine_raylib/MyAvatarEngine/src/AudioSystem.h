#pragma once

#include "raylib.h"

#include <vector>

class AudioSystem {
public:
    bool Initialize(const char* path);
    void PlayVoice();
    void StopVoice();
    bool IsVoicePlaying() const;
    float VoiceTime() const;
    const char* StatusText() const;
    void Shutdown();

private:
    Sound sound_{};
    bool loaded_{false};
    bool usingFallback_{false};
    double startedAt_{0.0};
    float duration_{1.2f};
    std::vector<short> fallbackSamples_{};
};
