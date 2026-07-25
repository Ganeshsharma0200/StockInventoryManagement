#pragma once

#include <vector>
#include <cstdint>

namespace Engine {
namespace Data {

template<typename T>
class ArrayLayout {
public:
    void Reserve(size_t capacity) {
        m_data.reserve(capacity);
    }
    
    size_t Add(const T& item) {
        m_data.push_back(item);
        return m_data.size() - 1;
    }
    
    T* GetData() { return m_data.data(); }
    const T* GetData() const { return m_data.data(); }
    size_t GetSize() const { return m_data.size(); }

private:
    std::vector<T> m_data;
};

struct LayoutDescription {
    uint32_t stride;
    uint32_t alignment;
    bool needsGPUAccess;
};

} // namespace Data
} // namespace Engine
