#include "audio/audio.h"
#include <cstring>
#include <iostream>
#include <glm/glm.hpp>

namespace Engine {
namespace Audio {

// AudioBuffer implementation
AudioBuffer::AudioBuffer(uint32_t channels, uint32_t sampleRate, AudioSampleType sampleType, 
                       const void* data, size_t size)
    : m_channels(channels),
      m_sampleRate(sampleRate),
      m_sampleType(sampleType),
      m_size(size) {
    
    // Allocate and copy data
    m_data = malloc(size);
    if (m_data && data) {
        memcpy(m_data, data, size);
    }
}

AudioBuffer::~AudioBuffer() {
    if (m_data) {
        free(m_data);
        m_data = nullptr;
    }
}

float AudioBuffer::GetDuration() const {
    if (m_size == 0 || m_channels == 0 || m_sampleRate == 0) {
        return 0.0f;
    }
    
    uint32_t bytesPerSample = GetBytesPerSample();
    uint32_t bytesPerFrame = bytesPerSample * m_channels;
    uint32_t frameCount = m_size / bytesPerFrame;
    
    return static_cast<float>(frameCount) / static_cast<float>(m_sampleRate);
}

uint32_t AudioBuffer::GetBytesPerSample() const {
    switch (m_sampleType) {
        case AudioSampleType::Int8:
            return 1;
        case AudioSampleType::Int16:
            return 2;
        case AudioSampleType::Int32:
        case AudioSampleType::Float32:
            return 4;
        default:
            return 0;
    }
}

uint32_t AudioBuffer::GetBytesPerFrame() const {
    return GetBytesPerSample() * m_channels;
}

uint32_t AudioBuffer::GetFrameCount() const {
    uint32_t bytesPerFrame = GetBytesPerFrame();
    if (bytesPerFrame == 0) {
        return 0;
    }
    
    return m_size / bytesPerFrame;
}

// AudioSource implementation
AudioSource::AudioSource() {
}

AudioSource::~AudioSource() {
}

// AudioListener implementation
AudioListener::AudioListener() {
}

AudioListener::~AudioListener() {
}

// AudioSystem implementation
AudioSystem::AudioSystem() {
}

AudioSystem::~AudioSystem() {
}

// OpenAL implementation of AudioSource
class OpenALAudioSource : public AudioSource {
public:
    OpenALAudioSource(uint32_t sourceId);
    ~OpenALAudioSource() override;
    
    void Play() override;
    void Pause() override;
    void Stop() override;
    
    AudioSourceState GetState() const override;
    
    void SetBuffer(std::shared_ptr<AudioBuffer> buffer) override;
    std::shared_ptr<AudioBuffer> GetBuffer() const override;
    
    void SetLooping(bool loop) override;
    bool IsLooping() const override;
    
    void SetVolume(float volume) override;
    float GetVolume() const override;
    
    void SetPitch(float pitch) override;
    float GetPitch() const override;
    
    void SetPosition(const glm::vec3& position) override;
    glm::vec3 GetPosition() const override;
    
    void SetVelocity(const glm::vec3& velocity) override;
    glm::vec3 GetVelocity() const override;
    
    void SetDirection(const glm::vec3& direction) override;
    glm::vec3 GetDirection() const override;
    
    void SetSpatialBlend(float blend) override;
    float GetSpatialBlend() const override;
    
    void SetMinDistance(float distance) override;
    float GetMinDistance() const override;
    
    void SetMaxDistance(float distance) override;
    float GetMaxDistance() const override;

private:
    uint32_t m_sourceId;
    uint32_t m_bufferId;
    std::shared_ptr<AudioBuffer> m_buffer;
    
    float m_volume;
    float m_pitch;
    float m_spatialBlend;
    float m_minDistance;
    float m_maxDistance;
    
    glm::vec3 m_position;
    glm::vec3 m_velocity;
    glm::vec3 m_direction;
    
    bool m_looping;
    mutable AudioSourceState m_state;
};

// OpenAL implementation of AudioListener
class OpenALAudioListener : public AudioListener {
public:
    OpenALAudioListener();
    ~OpenALAudioListener() override;
    
    void SetPosition(const glm::vec3& position) override;
    glm::vec3 GetPosition() const override;
    
    void SetVelocity(const glm::vec3& velocity) override;
    glm::vec3 GetVelocity() const override;
    
    void SetOrientation(const glm::vec3& forward, const glm::vec3& up) override;
    glm::vec3 GetForward() const override;
    glm::vec3 GetUp() const override;

private:
    glm::vec3 m_position;
    glm::vec3 m_velocity;
    glm::vec3 m_forward;
    glm::vec3 m_up;
};

// OpenAL implementation of AudioSystem
class OpenALAudioSystem : public AudioSystem {
public:
    OpenALAudioSystem();
    ~OpenALAudioSystem() override;
    
    bool Initialize() override;
    void Shutdown() override;
    
    void Update(float deltaTime) override;
    
    std::shared_ptr<AudioSource> CreateSource() override;
    AudioListener* GetListener() override;
    
    std::shared_ptr<AudioBuffer> LoadBuffer(const std::string& filename) override;
    
    void SetMasterVolume(float volume) override;
    float GetMasterVolume() const override;
    
    void PauseAll() override;
    void ResumeAll() override;
    void StopAll() override;

private:
    void* m_device;
    void* m_context;
    
    std::unique_ptr<OpenALAudioListener> m_listener;
    std::vector<std::shared_ptr<OpenALAudioSource>> m_sources;
    
    std::unordered_map<std::string, std::shared_ptr<AudioBuffer>> m_bufferCache;
    
    float m_masterVolume;
    
    uint32_t CreateALBuffer(const AudioBuffer& buffer);
    AudioFormat GetAudioFormatFromFilename(const std::string& filename);
};

// AudioFactory implementation
std::shared_ptr<AudioSystem> AudioFactory::CreateAudioSystem(const std::string& backend) {
    // Default to OpenAL if no backend specified
    std::string actualBackend = backend.empty() ? "OpenAL" : backend;
    
    if (actualBackend == "OpenAL") {
        return std::make_shared<OpenALAudioSystem>();
    }
    
    // Add other backends here
    
    std::cerr << "Unsupported audio backend: " << actualBackend << std::endl;
    return nullptr;
}

std::vector<std::string> AudioFactory::GetAvailableBackends() {
    // Return available backends
    return {"OpenAL"};
}

} // namespace Audio
} // namespace Engine
