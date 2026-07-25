#include "LipSync.h"

#include "raylib.h"

#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <string>

bool LipSync::Load(const char* path)
{
    cues_.clear();
    if (!FileExists(path)) {
        return false;
    }

    char* text = LoadFileText(path);
    if (!text) {
        return false;
    }

    std::string json(text);
    UnloadFileText(text);

    size_t pos = 0;
    while ((pos = json.find("\"start\"", pos)) != std::string::npos) {
        MouthCue cue{};
        const size_t startColon = json.find(':', pos);
        const size_t endKey = json.find("\"end\"", startColon);
        const size_t endColon = json.find(':', endKey);
        const size_t valueKey = json.find("\"value\"", endColon);
        const size_t valueColon = json.find(':', valueKey);
        if (startColon == std::string::npos || endKey == std::string::npos || endColon == std::string::npos || valueKey == std::string::npos || valueColon == std::string::npos) {
            break;
        }

        cue.start = std::strtof(json.c_str() + startColon + 1, nullptr);
        cue.end = std::strtof(json.c_str() + endColon + 1, nullptr);

        const size_t quoteA = json.find('"', valueColon + 1);
        const size_t quoteB = json.find('"', quoteA + 1);
        if (quoteA != std::string::npos && quoteB != std::string::npos) {
            cue.value = json.substr(quoteA + 1, quoteB - quoteA - 1);
        }

        if (cue.end > cue.start) {
            cues_.push_back(cue);
        }
        pos = valueColon + 1;
    }

    return !cues_.empty();
}

float LipSync::MouthOpen(float voiceTime, bool voicePlaying, double globalTime) const
{
    if (!voicePlaying) {
        return 0.0f;
    }

    for (const MouthCue& cue : cues_) {
        if (voiceTime >= cue.start && voiceTime <= cue.end) {
            return CueWeight(cue.value);
        }
    }

    return 0.25f + 0.75f * std::fabs(std::sin(static_cast<float>(globalTime) * 15.0f));
}

float LipSync::CueWeight(const std::string& value) const
{
    if (value == "M" || value == "B" || value == "P") return 0.08f;
    if (value == "O" || value == "U") return 0.65f;
    if (value == "E" || value == "I") return 0.42f;
    return 0.9f;
}
