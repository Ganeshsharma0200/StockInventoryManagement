#include "ai/core/model.h"
#include <unordered_map>
#include <cstring>
#include <stdexcept>

namespace Engine {
namespace AI {

// InferenceInputs implementation

void InferenceInputs::AddTensor(const std::string& name, const void* data, const std::vector<int64_t>& shape, const std::string& dataType) {
    TensorInfo info;
    info.data = data;
    info.shape = shape;
    info.dataType = dataType;
    m_tensors[name] = info;
}

void InferenceInputs::AddString(const std::string& name, const std::string& value) {
    m_strings[name] = value;
}

template<typename T>
void InferenceInputs::AddValue(const std::string& name, T value) {
    std::vector<uint8_t> data(sizeof(T));
    std::memcpy(data.data(), &value, sizeof(T));
    m_values[name] = data;
}

std::vector<std::string> InferenceInputs::GetInputNames() const {
    std::vector<std::string> names;
    
    // Add tensor names
    for (const auto& pair : m_tensors) {
        names.push_back(pair.first);
    }
    
    // Add string names
    for (const auto& pair : m_strings) {
        names.push_back(pair.first);
    }
    
    // Add value names
    for (const auto& pair : m_values) {
        names.push_back(pair.first);
    }
    
    return names;
}

const void* InferenceInputs::GetTensorData(const std::string& name) const {
    auto it = m_tensors.find(name);
    if (it != m_tensors.end()) {
        return it->second.data;
    }
    return nullptr;
}

std::vector<int64_t> InferenceInputs::GetTensorShape(const std::string& name) const {
    auto it = m_tensors.find(name);
    if (it != m_tensors.end()) {
        return it->second.shape;
    }
    return {};
}

std::string InferenceInputs::GetTensorDataType(const std::string& name) const {
    auto it = m_tensors.find(name);
    if (it != m_tensors.end()) {
        return it->second.dataType;
    }
    return "";
}

std::string InferenceInputs::GetString(const std::string& name) const {
    auto it = m_strings.find(name);
    if (it != m_strings.end()) {
        return it->second;
    }
    return "";
}

template<typename T>
T InferenceInputs::GetValue(const std::string& name) const {
    auto it = m_values.find(name);
    if (it != m_values.end() && it->second.size() >= sizeof(T)) {
        T value;
        std::memcpy(&value, it->second.data(), sizeof(T));
        return value;
    }
    return T();
}

// InferenceResult implementation

InferenceResult::InferenceResult()
    : m_success(false), m_errorMessage("") {
}

bool InferenceResult::IsSuccessful() const {
    return m_success;
}

void InferenceResult::SetSuccess(bool success) {
    m_success = success;
}

void InferenceResult::SetErrorMessage(const std::string& errorMessage) {
    m_errorMessage = errorMessage;
}

const std::string& InferenceResult::GetErrorMessage() const {
    return m_errorMessage;
}

void InferenceResult::AddTensor(const std::string& name, void* data, const std::vector<int64_t>& shape, const std::string& dataType) {
    TensorInfo info;
    info.data = data;
    info.shape = shape;
    info.dataType = dataType;
    m_tensors[name] = info;
}

void InferenceResult::AddString(const std::string& name, const std::string& value) {
    m_strings[name] = value;
}

template<typename T>
void InferenceResult::AddValue(const std::string& name, T value) {
    std::vector<uint8_t> data(sizeof(T));
    std::memcpy(data.data(), &value, sizeof(T));
    m_values[name] = data;
}

std::vector<std::string> InferenceResult::GetOutputNames() const {
    std::vector<std::string> names;
    
    // Add tensor names
    for (const auto& pair : m_tensors) {
        names.push_back(pair.first);
    }
    
    // Add string names
    for (const auto& pair : m_strings) {
        names.push_back(pair.first);
    }
    
    // Add value names
    for (const auto& pair : m_values) {
        names.push_back(pair.first);
    }
    
    return names;
}

void* InferenceResult::GetTensorData(const std::string& name) const {
    auto it = m_tensors.find(name);
    if (it != m_tensors.end()) {
        return it->second.data;
    }
    return nullptr;
}

std::vector<int64_t> InferenceResult::GetTensorShape(const std::string& name) const {
    auto it = m_tensors.find(name);
    if (it != m_tensors.end()) {
        return it->second.shape;
    }
    return {};
}

std::string InferenceResult::GetTensorDataType(const std::string& name) const {
    auto it = m_tensors.find(name);
    if (it != m_tensors.end()) {
        return it->second.dataType;
    }
    return "";
}

std::string InferenceResult::GetString(const std::string& name) const {
    auto it = m_strings.find(name);
    if (it != m_strings.end()) {
        return it->second;
    }
    return "";
}

template<typename T>
T InferenceResult::GetValue(const std::string& name) const {
    auto it = m_values.find(name);
    if (it != m_values.end() && it->second.size() >= sizeof(T)) {
        T value;
        std::memcpy(&value, it->second.data(), sizeof(T));
        return value;
    }
    return T();
}

// Explicit template instantiations for common types
template void InferenceInputs::AddValue<int>(const std::string&, int);
template void InferenceInputs::AddValue<float>(const std::string&, float);
template void InferenceInputs::AddValue<double>(const std::string&, double);
template void InferenceInputs::AddValue<bool>(const std::string&, bool);

template int InferenceInputs::GetValue<int>(const std::string&) const;
template float InferenceInputs::GetValue<float>(const std::string&) const;
template double InferenceInputs::GetValue<double>(const std::string&) const;
template bool InferenceInputs::GetValue<bool>(const std::string&) const;

template void InferenceResult::AddValue<int>(const std::string&, int);
template void InferenceResult::AddValue<float>(const std::string&, float);
template void InferenceResult::AddValue<double>(const std::string&, double);
template void InferenceResult::AddValue<bool>(const std::string&, bool);

template int InferenceResult::GetValue<int>(const std::string&) const;
template float InferenceResult::GetValue<float>(const std::string&) const;
template double InferenceResult::GetValue<double>(const std::string&) const;
template bool InferenceResult::GetValue<bool>(const std::string&) const;

} // namespace AI
} // namespace Engine
