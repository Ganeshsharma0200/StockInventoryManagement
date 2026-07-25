#pragma once

#include <string>
#include <vector>

struct MouthCue {
    float start{0.0f};
    float end{0.0f};
    std::string value{"A"};
};

class LipSync {
public:
    bool Load(const char* path);
    float MouthOpen(float voiceTime, bool voicePlaying, double globalTime) const;

private:
    float CueWeight(const std::string& value) const;
    std::vector<MouthCue> cues_{};
};
