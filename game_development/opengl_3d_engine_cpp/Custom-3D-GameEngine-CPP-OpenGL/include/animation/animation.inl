#pragma once

// Template implementation for AnimationCurve

namespace Engine {
namespace Animation {

template<typename T>
AnimationCurve<T>::AnimationCurve(InterpolationMode mode)
    : m_interpolationMode(mode) {
}

template<typename T>
void AnimationCurve<T>::AddKeyframe(const Keyframe& keyframe) {
    // Find the correct position to insert the keyframe
    auto it = m_keyframes.begin();
    while (it != m_keyframes.end() && it->time < keyframe.time) {
        ++it;
    }
    
    // Insert the keyframe
    m_keyframes.insert(it, keyframe);
}

template<typename T>
void AnimationCurve<T>::AddKeyframe(float time, const T& value) {
    AddKeyframe(Keyframe(time, value));
}

template<typename T>
void AnimationCurve<T>::AddKeyframe(float time, const T& value, const T& inTangent, const T& outTangent) {
    AddKeyframe(Keyframe(time, value, inTangent, outTangent));
}

template<typename T>
bool AnimationCurve<T>::RemoveKeyframe(size_t index) {
    if (index >= m_keyframes.size()) {
        return false;
    }
    
    m_keyframes.erase(m_keyframes.begin() + index);
    return true;
}

template<typename T>
const typename AnimationCurve<T>::Keyframe& AnimationCurve<T>::GetKeyframe(size_t index) const {
    if (index >= m_keyframes.size()) {
        static Keyframe defaultKeyframe(0.0f, T());
        return defaultKeyframe;
    }
    
    return m_keyframes[index];
}

template<typename T>
T AnimationCurve<T>::Evaluate(float time) const {
    if (m_keyframes.empty()) {
        return T();
    }
    
    if (m_keyframes.size() == 1) {
        return m_keyframes[0].value;
    }
    
    // Find keyframe indices for interpolation
    size_t index1, index2;
    float t;
    if (!FindKeyframeIndices(time, index1, index2, t)) {
        // Time is outside the range of keyframes
        if (time <= m_keyframes.front().time) {
            return m_keyframes.front().value;
        } else {
            return m_keyframes.back().value;
        }
    }
    
    // Interpolate between keyframes
    const Keyframe& k1 = m_keyframes[index1];
    const Keyframe& k2 = m_keyframes[index2];
    
    switch (m_interpolationMode) {
        case InterpolationMode::Step:
            return k1.value;
        
        case InterpolationMode::Linear:
            return Interpolate(k1.value, k2.value, t);
        
        case InterpolationMode::Cubic:
            return CubicInterpolate(k1.value, k2.value, k1.outTangent, k2.inTangent, t);
        
        default:
            return Interpolate(k1.value, k2.value, t);
    }
}

template<typename T>
float AnimationCurve<T>::GetDuration() const {
    if (m_keyframes.empty()) {
        return 0.0f;
    }
    
    return m_keyframes.back().time;
}

template<typename T>
bool AnimationCurve<T>::FindKeyframeIndices(float time, size_t& outIndex1, size_t& outIndex2, float& outT) const {
    if (m_keyframes.size() < 2) {
        return false;
    }
    
    // Check if time is outside the range of keyframes
    if (time < m_keyframes.front().time || time > m_keyframes.back().time) {
        return false;
    }
    
    // Find the keyframe before and after the time
    for (size_t i = 0; i < m_keyframes.size() - 1; ++i) {
        if (time >= m_keyframes[i].time && time <= m_keyframes[i + 1].time) {
            outIndex1 = i;
            outIndex2 = i + 1;
            
            // Calculate interpolation factor
            float timeRange = m_keyframes[i + 1].time - m_keyframes[i].time;
            if (timeRange > 0.0f) {
                outT = (time - m_keyframes[i].time) / timeRange;
            } else {
                outT = 0.0f;
            }
            
            return true;
        }
    }
    
    return false;
}

// Specialization for float interpolation
template<>
inline float AnimationCurve<float>::Interpolate(const float& a, const float& b, float t) const {
    return a + (b - a) * t;
}

// Specialization for vec3 interpolation
template<>
inline glm::vec3 AnimationCurve<glm::vec3>::Interpolate(const glm::vec3& a, const glm::vec3& b, float t) const {
    return a + (b - a) * t;
}

// Specialization for quaternion interpolation
template<>
inline glm::quat AnimationCurve<glm::quat>::Interpolate(const glm::quat& a, const glm::quat& b, float t) const {
    return glm::slerp(a, b, t);
}

// Specialization for float cubic interpolation
template<>
inline float AnimationCurve<float>::CubicInterpolate(
    const float& a, const float& b, const float& inTangent, const float& outTangent, float t) const {
    
    float t2 = t * t;
    float t3 = t2 * t;
    
    float h1 = 2.0f * t3 - 3.0f * t2 + 1.0f;
    float h2 = -2.0f * t3 + 3.0f * t2;
    float h3 = t3 - 2.0f * t2 + t;
    float h4 = t3 - t2;
    
    return h1 * a + h2 * b + h3 * outTangent + h4 * inTangent;
}

// Specialization for vec3 cubic interpolation
template<>
inline glm::vec3 AnimationCurve<glm::vec3>::CubicInterpolate(
    const glm::vec3& a, const glm::vec3& b, const glm::vec3& inTangent, const glm::vec3& outTangent, float t) const {
    
    float t2 = t * t;
    float t3 = t2 * t;
    
    float h1 = 2.0f * t3 - 3.0f * t2 + 1.0f;
    float h2 = -2.0f * t3 + 3.0f * t2;
    float h3 = t3 - 2.0f * t2 + t;
    float h4 = t3 - t2;
    
    return h1 * a + h2 * b + h3 * outTangent + h4 * inTangent;
}

// Specialization for quaternion cubic interpolation
template<>
inline glm::quat AnimationCurve<glm::quat>::CubicInterpolate(
    const glm::quat& a, const glm::quat& b, const glm::quat& inTangent, const glm::quat& outTangent, float t) const {
    
    // For quaternions, we use a simpler approach with slerp
    return glm::slerp(a, b, t);
}

} // namespace Animation
} // namespace Engine
