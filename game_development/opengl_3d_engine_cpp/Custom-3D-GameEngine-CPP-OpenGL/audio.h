#pragma once

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>
#include <functional>

namespace Engine {
namespace Audio {

/**
 * @brief Audio format enumeration
 */
enum class AudioFormat {
    Unknown,
    WAV,
    OGG,
    MP3,
    FLAC
};

/**
 * @brief Audio channel configuration
 */
enum class AudioChannelConfig {
    Mono,       ///< 1 channel
    Stereo,     ///< 2 channels
    Quad,       ///< 4 channels
    FiveOne,    ///< 5.1 channels
    SevenOne    ///< 7.1 channels
};

/**
 * @brief Audio sample type
 */
enum class AudioSampleType {
    Int8,       ///< 8-bit integer
    Int16,      ///< 16-bit integer
    Int32,      ///< 32-bit integer
    Float32     ///< 32-bit float
};

/**
 * @brief Audio buffer class
 * 
 * This class represents an audio buffer with raw PCM data.
 */
class AudioBuffer {
public:
    /**
     * @brief Constructor
     * 
     * @param channels Number of channels
     * @param sampleRate Sample rate in Hz
     * @param sampleType Sample type
     * @param data Raw PCM data
     * @param size Data size in bytes
     */
    AudioBuffer(uint32_t channels, uint32_t sampleRate, AudioSampleType sampleType, 
               const void* data, size_t size);
    
    /**
     * @brief Destructor
     */
    ~AudioBuffer();
    
    /**
     * @brief Get number of channels
     * 
     * @return Number of channels
     */
    uint32_t GetChannels() const { return m_channels; }
    
    /**
     * @brief Get sample rate
     * 
     * @return Sample rate in Hz
     */
    uint32_t GetSampleRate() const { return m_sampleRate; }
    
    /**
     * @brief Get sample type
     * 
     * @return Sample type
     */
    AudioSampleType GetSampleType() const { return m_sampleType; }
    
    /**
     * @brief Get data
     * 
     * @return Raw PCM data
     */
    const void* GetData() const { return m_data; }
    
    /**
     * @brief Get data size
     * 
     * @return Data size in bytes
     */
    size_t GetSize() const { return m_size; }
    
    /**
     * @brief Get duration
     * 
     * @return Duration in seconds
     */
    float GetDuration() const;
    
    /**
     * @brief Get bytes per sample
     * 
     * @return Bytes per sample
     */
    uint32_t GetBytesPerSample() const;
    
    /**
     * @brief Get bytes per frame
     * 
     * @return Bytes per frame (all channels)
     */
    uint32_t GetBytesPerFrame() const;
    
    /**
     * @brief Get number of frames
     * 
     * @return Number of frames
     */
    uint32_t GetFrameCount() const;

private:
    uint32_t m_channels;
    uint32_t m_sampleRate;
    AudioSampleType m_sampleType;
    void* m_data;
    size_t m_size;
};

/**
 * @brief Audio source state
 */
enum class AudioSourceState {
    Initial,
    Playing,
    Paused,
    Stopped
};

/**
 * @brief Audio source class
 * 
 * This class represents an audio source that can play sounds.
 */
class AudioSource {
public:
    /**
     * @brief Constructor
     */
    AudioSource();
    
    /**
     * @brief Destructor
     */
    virtual ~AudioSource();
    
    /**
     * @brief Play the source
     */
    virtual void Play() = 0;
    
    /**
     * @brief Pause the source
     */
    virtual void Pause() = 0;
    
    /**
     * @brief Stop the source
     */
    virtual void Stop() = 0;
    
    /**
     * @brief Get the current state
     * 
     * @return Current state
     */
    virtual AudioSourceState GetState() const = 0;
    
    /**
     * @brief Set the buffer
     * 
     * @param buffer Audio buffer
     */
    virtual void SetBuffer(std::shared_ptr<AudioBuffer> buffer) = 0;
    
    /**
     * @brief Get the buffer
     * 
     * @return Audio buffer
     */
    virtual std::shared_ptr<AudioBuffer> GetBuffer() const = 0;
    
    /**
     * @brief Set looping
     * 
     * @param loop Whether to loop
     */
    virtual void SetLooping(bool loop) = 0;
    
    /**
     * @brief Check if looping
     * 
     * @return True if looping, false otherwise
     */
    virtual bool IsLooping() const = 0;
    
    /**
     * @brief Set volume
     * 
     * @param volume Volume (0.0 to 1.0)
     */
    virtual void SetVolume(float volume) = 0;
    
    /**
     * @brief Get volume
     * 
     * @return Volume (0.0 to 1.0)
     */
    virtual float GetVolume() const = 0;
    
    /**
     * @brief Set pitch
     * 
     * @param pitch Pitch multiplier (1.0 = normal)
     */
    virtual void SetPitch(float pitch) = 0;
    
    /**
     * @brief Get pitch
     * 
     * @return Pitch multiplier
     */
    virtual float GetPitch() const = 0;
    
    /**
     * @brief Set position
     * 
     * @param position 3D position
     */
    virtual void SetPosition(const glm::vec3& position) = 0;
    
    /**
     * @brief Get position
     * 
     * @return 3D position
     */
    virtual glm::vec3 GetPosition() const = 0;
    
    /**
     * @brief Set velocity
     * 
     * @param velocity 3D velocity
     */
    virtual void SetVelocity(const glm::vec3& velocity) = 0;
    
    /**
     * @brief Get velocity
     * 
     * @return 3D velocity
     */
    virtual glm::vec3 GetVelocity() const = 0;
    
    /**
     * @brief Set direction
     * 
     * @param direction 3D direction
     */
    virtual void SetDirection(const glm::vec3& direction) = 0;
    
    /**
     * @brief Get direction
     * 
     * @return 3D direction
     */
    virtual glm::vec3 GetDirection() const = 0;
    
    /**
     * @brief Set spatial blend
     * 
     * @param blend Spatial blend (0.0 = 2D, 1.0 = 3D)
     */
    virtual void SetSpatialBlend(float blend) = 0;
    
    /**
     * @brief Get spatial blend
     * 
     * @return Spatial blend
     */
    virtual float GetSpatialBlend() const = 0;
    
    /**
     * @brief Set min distance
     * 
     * @param distance Minimum distance for attenuation
     */
    virtual void SetMinDistance(float distance) = 0;
    
    /**
     * @brief Get min distance
     * 
     * @return Minimum distance for attenuation
     */
    virtual float GetMinDistance() const = 0;
    
    /**
     * @brief Set max distance
     * 
     * @param distance Maximum distance for attenuation
     */
    virtual void SetMaxDistance(float distance) = 0;
    
    /**
     * @brief Get max distance
     * 
     * @return Maximum distance for attenuation
     */
    virtual float GetMaxDistance() const = 0;
};

/**
 * @brief Audio listener class
 * 
 * This class represents the audio listener in 3D space.
 */
class AudioListener {
public:
    /**
     * @brief Constructor
     */
    AudioListener();
    
    /**
     * @brief Destructor
     */
    virtual ~AudioListener();
    
    /**
     * @brief Set position
     * 
     * @param position 3D position
     */
    virtual void SetPosition(const glm::vec3& position) = 0;
    
    /**
     * @brief Get position
     * 
     * @return 3D position
     */
    virtual glm::vec3 GetPosition() const = 0;
    
    /**
     * @brief Set velocity
     * 
     * @param velocity 3D velocity
     */
    virtual void SetVelocity(const glm::vec3& velocity) = 0;
    
    /**
     * @brief Get velocity
     * 
     * @return 3D velocity
     */
    virtual glm::vec3 GetVelocity() const = 0;
    
    /**
     * @brief Set orientation
     * 
     * @param forward Forward direction
     * @param up Up direction
     */
    virtual void SetOrientation(const glm::vec3& forward, const glm::vec3& up) = 0;
    
    /**
     * @brief Get forward direction
     * 
     * @return Forward direction
     */
    virtual glm::vec3 GetForward() const = 0;
    
    /**
     * @brief Get up direction
     * 
     * @return Up direction
     */
    virtual glm::vec3 GetUp() const = 0;
};

/**
 * @brief Audio system class
 * 
 * This class manages the audio system, including sources and listeners.
 */
class AudioSystem {
public:
    /**
     * @brief Constructor
     */
    AudioSystem();
    
    /**
     * @brief Destructor
     */
    virtual ~AudioSystem();
    
    /**
     * @brief Initialize the audio system
     * 
     * @return True if initialization succeeded, false otherwise
     */
    virtual bool Initialize() = 0;
    
    /**
     * @brief Shutdown the audio system
     */
    virtual void Shutdown() = 0;
    
    /**
     * @brief Update the audio system
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) = 0;
    
    /**
     * @brief Create an audio source
     * 
     * @return New audio source
     */
    virtual std::shared_ptr<AudioSource> CreateSource() = 0;
    
    /**
     * @brief Get the audio listener
     * 
     * @return Audio listener
     */
    virtual AudioListener* GetListener() = 0;
    
    /**
     * @brief Load an audio buffer from file
     * 
     * @param filename File name
     * @return Audio buffer, or nullptr if loading failed
     */
    virtual std::shared_ptr<AudioBuffer> LoadBuffer(const std::string& filename) = 0;
    
    /**
     * @brief Set master volume
     * 
     * @param volume Master volume (0.0 to 1.0)
     */
    virtual void SetMasterVolume(float volume) = 0;
    
    /**
     * @brief Get master volume
     * 
     * @return Master volume
     */
    virtual float GetMasterVolume() const = 0;
    
    /**
     * @brief Pause all sources
     */
    virtual void PauseAll() = 0;
    
    /**
     * @brief Resume all sources
     */
    virtual void ResumeAll() = 0;
    
    /**
     * @brief Stop all sources
     */
    virtual void StopAll() = 0;
};

/**
 * @brief Audio factory class
 * 
 * This class creates audio systems based on the available backends.
 */
class AudioFactory {
public:
    /**
     * @brief Create an audio system
     * 
     * @param backend Backend name (e.g., "OpenAL", "FMOD", "Wwise")
     * @return Audio system, or nullptr if creation failed
     */
    static std::shared_ptr<AudioSystem> CreateAudioSystem(const std::string& backend = "");
    
    /**
     * @brief Get available backends
     * 
     * @return Vector of available backend names
     */
    static std::vector<std::string> GetAvailableBackends();
};

} // namespace Audio
} // namespace Engine
