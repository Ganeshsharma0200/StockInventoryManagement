#include "AudioSystem.h"

#include <cmath>

namespace {
constexpr int SampleRate = 22050;
constexpr float Pi = 3.1415926535f;
}

bool AudioSystem::Initialize(const char* path)
{
    if (FileExists(path)) {
        sound_ = LoadSound(path);
        loaded_ = sound_.frameCount > 0;
        usingFallback_ = false;
        duration_ = loaded_ ? static_cast<float>(sound_.frameCount) / static_cast<float>(sound_.stream.sampleRate) : duration_;
        return loaded_;
    }

    duration_ = 1.25f;
    const int sampleCount = static_cast<int>(duration_ * SampleRate);
    fallbackSamples_.resize(sampleCount);
    for (int i = 0; i < sampleCount; ++i) {
        const float t = static_cast<float>(i) / SampleRate;
        const float envelope = (t < 0.08f) ? t / 0.08f : ((duration_ - t < 0.12f) ? (duration_ - t) / 0.12f : 1.0f);
        const float vowel = std::sin(2.0f * Pi * 220.0f * t) * 0.55f + std::sin(2.0f * Pi * 440.0f * t) * 0.25f;
        fallbackSamples_[i] = static_cast<short>(vowel * envelope * 14000.0f);
    }

    Wave wave{};
    wave.frameCount = static_cast<unsigned int>(fallbackSamples_.size());
    wave.sampleRate = SampleRate;
    wave.sampleSize = 16;
    wave.channels = 1;
    wave.data = fallbackSamples_.data();
    sound_ = LoadSoundFromWave(wave);
    loaded_ = sound_.frameCount > 0;
    usingFallback_ = true;
    return loaded_;
}

void AudioSystem::PlayVoice()
{
    if (!loaded_) {
        return;
    }

    StopSound(sound_);
    PlaySound(sound_);
    startedAt_ = GetTime();
}

void AudioSystem::StopVoice()
{
    if (loaded_) {
        StopSound(sound_);
    }
}

bool AudioSystem::IsVoicePlaying() const
{
    return loaded_ && IsSoundPlaying(sound_);
}

float AudioSystem::VoiceTime() const
{
    if (!IsVoicePlaying()) {
        return 0.0f;
    }
    return static_cast<float>(GetTime() - startedAt_);
}

const char* AudioSystem::StatusText() const
{
    if (!loaded_) {
        return "Audio: unavailable";
    }
    return usingFallback_ ? "Audio: fallback tone (add assets/voice.wav)" : "Audio: assets/voice.wav";
}

void AudioSystem::Shutdown()
{
    if (loaded_) {
        UnloadSound(sound_);
        loaded_ = false;
    }
}
