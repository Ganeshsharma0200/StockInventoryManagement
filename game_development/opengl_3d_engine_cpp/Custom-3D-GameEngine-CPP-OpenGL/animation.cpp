#include "animation/animation.h"
#include <algorithm>

namespace Engine {
namespace Animation {

AnimationClip::AnimationClip(const std::string& name)
    : m_name(name),
      m_duration(0.0f),
      m_frameRate(30.0f),
      m_looping(false) {
}

void AnimationClip::AddFloatCurve(const std::string& name, const AnimationCurve<float>& curve) {
    m_floatCurves[name] = curve;
    m_duration = std::max(m_duration, curve.GetDuration());
}

void AnimationClip::AddVectorCurve(const std::string& name, const AnimationCurve<glm::vec3>& curve) {
    m_vectorCurves[name] = curve;
    m_duration = std::max(m_duration, curve.GetDuration());
}

void AnimationClip::AddQuaternionCurve(const std::string& name, const AnimationCurve<glm::quat>& curve) {
    m_quaternionCurves[name] = curve;
    m_duration = std::max(m_duration, curve.GetDuration());
}

const AnimationCurve<float>* AnimationClip::GetFloatCurve(const std::string& name) const {
    auto it = m_floatCurves.find(name);
    if (it != m_floatCurves.end()) {
        return &it->second;
    }
    return nullptr;
}

const AnimationCurve<glm::vec3>* AnimationClip::GetVectorCurve(const std::string& name) const {
    auto it = m_vectorCurves.find(name);
    if (it != m_vectorCurves.end()) {
        return &it->second;
    }
    return nullptr;
}

const AnimationCurve<glm::quat>* AnimationClip::GetQuaternionCurve(const std::string& name) const {
    auto it = m_quaternionCurves.find(name);
    if (it != m_quaternionCurves.end()) {
        return &it->second;
    }
    return nullptr;
}

float AnimationClip::GetDuration() const {
    return m_duration;
}

AnimationPlayer::AnimationPlayer()
    : m_state(AnimationState::Stopped),
      m_time(0.0f),
      m_speed(1.0f) {
}

void AnimationPlayer::SetClip(std::shared_ptr<AnimationClip> clip) {
    m_clip = clip;
    m_time = 0.0f;
}

void AnimationPlayer::Play() {
    m_state = AnimationState::Playing;
}

void AnimationPlayer::Pause() {
    m_state = AnimationState::Paused;
}

void AnimationPlayer::Stop() {
    m_state = AnimationState::Stopped;
    m_time = 0.0f;
}

void AnimationPlayer::SetTime(float time) {
    if (m_clip) {
        float duration = m_clip->GetDuration();
        if (m_clip->IsLooping() && duration > 0.0f) {
            // Wrap time for looping animations
            m_time = fmodf(time, duration);
            if (m_time < 0.0f) {
                m_time += duration;
            }
        } else {
            // Clamp time for non-looping animations
            m_time = std::max(0.0f, std::min(time, duration));
        }
    } else {
        m_time = std::max(0.0f, time);
    }
    
    // Apply animation at the new time
    ApplyAnimation();
}

void AnimationPlayer::Update(float deltaTime) {
    if (m_state != AnimationState::Playing || !m_clip) {
        return;
    }
    
    // Update time
    float newTime = m_time + deltaTime * m_speed;
    
    // Handle looping
    float duration = m_clip->GetDuration();
    if (m_clip->IsLooping() && duration > 0.0f) {
        // Wrap time for looping animations
        newTime = fmodf(newTime, duration);
        if (newTime < 0.0f) {
            newTime += duration;
        }
    } else {
        // Clamp time for non-looping animations
        if (newTime >= duration) {
            newTime = duration;
            m_state = AnimationState::Stopped;
        } else if (newTime < 0.0f) {
            newTime = 0.0f;
            m_state = AnimationState::Stopped;
        }
    }
    
    m_time = newTime;
    
    // Apply animation
    ApplyAnimation();
}

void AnimationPlayer::RegisterFloatProperty(const std::string& name, std::function<void(float)> setter) {
    m_floatSetters[name] = setter;
}

void AnimationPlayer::RegisterVectorProperty(const std::string& name, std::function<void(const glm::vec3&)> setter) {
    m_vectorSetters[name] = setter;
}

void AnimationPlayer::RegisterQuaternionProperty(const std::string& name, std::function<void(const glm::quat&)> setter) {
    m_quaternionSetters[name] = setter;
}

void AnimationPlayer::UnregisterProperty(const std::string& name) {
    m_floatSetters.erase(name);
    m_vectorSetters.erase(name);
    m_quaternionSetters.erase(name);
}

void AnimationPlayer::ClearProperties() {
    m_floatSetters.clear();
    m_vectorSetters.clear();
    m_quaternionSetters.clear();
}

void AnimationPlayer::ApplyAnimation() {
    if (!m_clip) {
        return;
    }
    
    // Apply float properties
    for (const auto& pair : m_floatSetters) {
        const std::string& name = pair.first;
        const auto& setter = pair.second;
        
        const AnimationCurve<float>* curve = m_clip->GetFloatCurve(name);
        if (curve) {
            float value = curve->Evaluate(m_time);
            setter(value);
        }
    }
    
    // Apply vector properties
    for (const auto& pair : m_vectorSetters) {
        const std::string& name = pair.first;
        const auto& setter = pair.second;
        
        const AnimationCurve<glm::vec3>* curve = m_clip->GetVectorCurve(name);
        if (curve) {
            glm::vec3 value = curve->Evaluate(m_time);
            setter(value);
        }
    }
    
    // Apply quaternion properties
    for (const auto& pair : m_quaternionSetters) {
        const std::string& name = pair.first;
        const auto& setter = pair.second;
        
        const AnimationCurve<glm::quat>* curve = m_clip->GetQuaternionCurve(name);
        if (curve) {
            glm::quat value = curve->Evaluate(m_time);
            setter(value);
        }
    }
}

} // namespace Animation
} // namespace Engine
