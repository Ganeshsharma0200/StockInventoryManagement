#pragma once

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>
#include <glm/glm.hpp>
#include <glm/gtc/quaternion.hpp>

namespace Engine {
namespace Animation {

/**
 * @brief Animation interpolation mode
 */
enum class InterpolationMode {
    Step,       ///< No interpolation, step changes
    Linear,     ///< Linear interpolation
    Cubic       ///< Cubic spline interpolation
};

/**
 * @brief Animation curve class
 * 
 * This class represents an animation curve with keyframes.
 * It can be used to animate scalar, vector, or quaternion values.
 */
template<typename T>
class AnimationCurve {
public:
    /**
     * @brief Keyframe structure
     */
    struct Keyframe {
        float time;      ///< Time in seconds
        T value;         ///< Value at this time
        T inTangent;     ///< In tangent (for cubic interpolation)
        T outTangent;    ///< Out tangent (for cubic interpolation)
        
        /**
         * @brief Constructor
         * 
         * @param t Time in seconds
         * @param v Value at this time
         */
        Keyframe(float t, const T& v) : time(t), value(v) {}
        
        /**
         * @brief Constructor with tangents
         * 
         * @param t Time in seconds
         * @param v Value at this time
         * @param in In tangent
         * @param out Out tangent
         */
        Keyframe(float t, const T& v, const T& in, const T& out) 
            : time(t), value(v), inTangent(in), outTangent(out) {}
    };
    
    /**
     * @brief Constructor
     * 
     * @param mode Interpolation mode
     */
    explicit AnimationCurve(InterpolationMode mode = InterpolationMode::Linear);
    
    /**
     * @brief Add a keyframe
     * 
     * @param keyframe Keyframe to add
     */
    void AddKeyframe(const Keyframe& keyframe);
    
    /**
     * @brief Add a keyframe
     * 
     * @param time Time in seconds
     * @param value Value at this time
     */
    void AddKeyframe(float time, const T& value);
    
    /**
     * @brief Add a keyframe with tangents
     * 
     * @param time Time in seconds
     * @param value Value at this time
     * @param inTangent In tangent
     * @param outTangent Out tangent
     */
    void AddKeyframe(float time, const T& value, const T& inTangent, const T& outTangent);
    
    /**
     * @brief Remove a keyframe
     * 
     * @param index Keyframe index
     * @return True if keyframe was removed, false otherwise
     */
    bool RemoveKeyframe(size_t index);
    
    /**
     * @brief Get keyframe count
     * 
     * @return Number of keyframes
     */
    size_t GetKeyframeCount() const { return m_keyframes.size(); }
    
    /**
     * @brief Get keyframe at index
     * 
     * @param index Keyframe index
     * @return Keyframe at index
     */
    const Keyframe& GetKeyframe(size_t index) const;
    
    /**
     * @brief Get keyframes
     * 
     * @return Vector of keyframes
     */
    const std::vector<Keyframe>& GetKeyframes() const { return m_keyframes; }
    
    /**
     * @brief Set interpolation mode
     * 
     * @param mode Interpolation mode
     */
    void SetInterpolationMode(InterpolationMode mode) { m_interpolationMode = mode; }
    
    /**
     * @brief Get interpolation mode
     * 
     * @return Interpolation mode
     */
    InterpolationMode GetInterpolationMode() const { return m_interpolationMode; }
    
    /**
     * @brief Evaluate the curve at a specific time
     * 
     * @param time Time in seconds
     * @return Interpolated value
     */
    T Evaluate(float time) const;
    
    /**
     * @brief Get the duration of the curve
     * 
     * @return Duration in seconds
     */
    float GetDuration() const;
    
    /**
     * @brief Clear all keyframes
     */
    void Clear() { m_keyframes.clear(); }

private:
    /**
     * @brief Find keyframe indices for interpolation
     * 
     * @param time Time in seconds
     * @param outIndex1 First keyframe index
     * @param outIndex2 Second keyframe index
     * @param outT Interpolation factor
     * @return True if indices were found, false otherwise
     */
    bool FindKeyframeIndices(float time, size_t& outIndex1, size_t& outIndex2, float& outT) const;
    
    /**
     * @brief Interpolate between two values
     * 
     * @param a First value
     * @param b Second value
     * @param t Interpolation factor
     * @return Interpolated value
     */
    T Interpolate(const T& a, const T& b, float t) const;
    
    /**
     * @brief Cubic interpolation
     * 
     * @param a First value
     * @param b Second value
     * @param inTangent In tangent
     * @param outTangent Out tangent
     * @param t Interpolation factor
     * @return Interpolated value
     */
    T CubicInterpolate(const T& a, const T& b, const T& inTangent, const T& outTangent, float t) const;

private:
    std::vector<Keyframe> m_keyframes;
    InterpolationMode m_interpolationMode;
};

/**
 * @brief Animation clip class
 * 
 * This class represents an animation clip with multiple curves.
 * It can be used to animate multiple properties of an object.
 */
class AnimationClip {
public:
    /**
     * @brief Constructor
     * 
     * @param name Clip name
     */
    explicit AnimationClip(const std::string& name);
    
    /**
     * @brief Get clip name
     * 
     * @return Clip name
     */
    const std::string& GetName() const { return m_name; }
    
    /**
     * @brief Set clip name
     * 
     * @param name Clip name
     */
    void SetName(const std::string& name) { m_name = name; }
    
    /**
     * @brief Add a float curve
     * 
     * @param name Curve name
     * @param curve Float curve
     */
    void AddFloatCurve(const std::string& name, const AnimationCurve<float>& curve);
    
    /**
     * @brief Add a vector curve
     * 
     * @param name Curve name
     * @param curve Vector curve
     */
    void AddVectorCurve(const std::string& name, const AnimationCurve<glm::vec3>& curve);
    
    /**
     * @brief Add a quaternion curve
     * 
     * @param name Curve name
     * @param curve Quaternion curve
     */
    void AddQuaternionCurve(const std::string& name, const AnimationCurve<glm::quat>& curve);
    
    /**
     * @brief Get a float curve
     * 
     * @param name Curve name
     * @return Float curve, or nullptr if not found
     */
    const AnimationCurve<float>* GetFloatCurve(const std::string& name) const;
    
    /**
     * @brief Get a vector curve
     * 
     * @param name Curve name
     * @return Vector curve, or nullptr if not found
     */
    const AnimationCurve<glm::vec3>* GetVectorCurve(const std::string& name) const;
    
    /**
     * @brief Get a quaternion curve
     * 
     * @param name Curve name
     * @return Quaternion curve, or nullptr if not found
     */
    const AnimationCurve<glm::quat>* GetQuaternionCurve(const std::string& name) const;
    
    /**
     * @brief Get the duration of the clip
     * 
     * @return Duration in seconds
     */
    float GetDuration() const;
    
    /**
     * @brief Set the duration of the clip
     * 
     * @param duration Duration in seconds
     */
    void SetDuration(float duration) { m_duration = duration; }
    
    /**
     * @brief Get the frame rate of the clip
     * 
     * @return Frame rate in frames per second
     */
    float GetFrameRate() const { return m_frameRate; }
    
    /**
     * @brief Set the frame rate of the clip
     * 
     * @param frameRate Frame rate in frames per second
     */
    void SetFrameRate(float frameRate) { m_frameRate = frameRate; }
    
    /**
     * @brief Check if the clip is looping
     * 
     * @return True if the clip is looping, false otherwise
     */
    bool IsLooping() const { return m_looping; }
    
    /**
     * @brief Set whether the clip is looping
     * 
     * @param looping Whether the clip is looping
     */
    void SetLooping(bool looping) { m_looping = looping; }

private:
    std::string m_name;
    float m_duration;
    float m_frameRate;
    bool m_looping;
    
    std::unordered_map<std::string, AnimationCurve<float>> m_floatCurves;
    std::unordered_map<std::string, AnimationCurve<glm::vec3>> m_vectorCurves;
    std::unordered_map<std::string, AnimationCurve<glm::quat>> m_quaternionCurves;
};

/**
 * @brief Animation state
 */
enum class AnimationState {
    Stopped,
    Playing,
    Paused
};

/**
 * @brief Animation player class
 * 
 * This class plays animation clips and applies them to objects.
 */
class AnimationPlayer {
public:
    /**
     * @brief Constructor
     */
    AnimationPlayer();
    
    /**
     * @brief Set the current clip
     * 
     * @param clip Animation clip
     */
    void SetClip(std::shared_ptr<AnimationClip> clip);
    
    /**
     * @brief Get the current clip
     * 
     * @return Current animation clip
     */
    std::shared_ptr<AnimationClip> GetClip() const { return m_clip; }
    
    /**
     * @brief Play the animation
     */
    void Play();
    
    /**
     * @brief Pause the animation
     */
    void Pause();
    
    /**
     * @brief Stop the animation
     */
    void Stop();
    
    /**
     * @brief Get the current state
     * 
     * @return Animation state
     */
    AnimationState GetState() const { return m_state; }
    
    /**
     * @brief Get the current time
     * 
     * @return Current time in seconds
     */
    float GetTime() const { return m_time; }
    
    /**
     * @brief Set the current time
     * 
     * @param time Time in seconds
     */
    void SetTime(float time);
    
    /**
     * @brief Get the playback speed
     * 
     * @return Playback speed multiplier
     */
    float GetSpeed() const { return m_speed; }
    
    /**
     * @brief Set the playback speed
     * 
     * @param speed Playback speed multiplier
     */
    void SetSpeed(float speed) { m_speed = speed; }
    
    /**
     * @brief Update the animation
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);
    
    /**
     * @brief Register a float property
     * 
     * @param name Property name
     * @param setter Setter function
     */
    void RegisterFloatProperty(const std::string& name, std::function<void(float)> setter);
    
    /**
     * @brief Register a vector property
     * 
     * @param name Property name
     * @param setter Setter function
     */
    void RegisterVectorProperty(const std::string& name, std::function<void(const glm::vec3&)> setter);
    
    /**
     * @brief Register a quaternion property
     * 
     * @param name Property name
     * @param setter Setter function
     */
    void RegisterQuaternionProperty(const std::string& name, std::function<void(const glm::quat&)> setter);
    
    /**
     * @brief Unregister a property
     * 
     * @param name Property name
     */
    void UnregisterProperty(const std::string& name);
    
    /**
     * @brief Clear all registered properties
     */
    void ClearProperties();

private:
    /**
     * @brief Apply the current animation values
     */
    void ApplyAnimation();

private:
    std::shared_ptr<AnimationClip> m_clip;
    AnimationState m_state;
    float m_time;
    float m_speed;
    
    std::unordered_map<std::string, std::function<void(float)>> m_floatSetters;
    std::unordered_map<std::string, std::function<void(const glm::vec3&)>> m_vectorSetters;
    std::unordered_map<std::string, std::function<void(const glm::quat&)>> m_quaternionSetters;
};

} // namespace Animation
} // namespace Engine

// Template implementation
#include "animation/animation.inl"
