#include "core/memory/standard_allocator.h"
#include <cstdlib>
#include <algorithm>
#include <cassert>
#include <iostream>

namespace Engine {
namespace Core {

StandardAllocator::StandardAllocator(const std::string& name)
    : m_name(name), m_totalAllocated(0) {
}

StandardAllocator::~StandardAllocator() {
    // Check for memory leaks
    if (!m_allocations.empty()) {
        std::cerr << "Memory leak detected in allocator '" << m_name << "':" << std::endl;
        for (const auto& pair : m_allocations) {
            std::cerr << "  Address: " << pair.first 
                      << ", Size: " << pair.second.size 
                      << ", Alignment: " << pair.second.alignment << std::endl;
        }
        assert(false && "Memory leak detected");
    }
}

void* StandardAllocator::Allocate(size_t size, size_t alignment) {
    // Ensure alignment is a power of 2
    assert((alignment & (alignment - 1)) == 0 && "Alignment must be a power of 2");
    
    // Allocate aligned memory
    void* ptr = nullptr;
    
#ifdef _WIN32
    ptr = _aligned_malloc(size, alignment);
#else
    if (posix_memalign(&ptr, alignment, size) != 0) {
        ptr = nullptr;
    }
#endif
    
    if (ptr == nullptr) {
        throw std::bad_alloc();
    }
    
    // Track allocation
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        m_allocations[ptr] = {size, alignment};
        m_totalAllocated += size;
    }
    
    return ptr;
}

void StandardAllocator::Free(void* ptr) {
    if (ptr == nullptr) {
        return;
    }
    
    // Track deallocation
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        auto it = m_allocations.find(ptr);
        if (it != m_allocations.end()) {
            m_totalAllocated -= it->second.size;
            m_allocations.erase(it);
        } else {
            assert(false && "Attempting to free unallocated memory");
        }
    }
    
    // Free memory
#ifdef _WIN32
    _aligned_free(ptr);
#else
    free(ptr);
#endif
}

size_t StandardAllocator::GetAllocatedSize() const {
    std::lock_guard<std::mutex> lock(m_mutex);
    return m_totalAllocated;
}

const std::string& StandardAllocator::GetName() const {
    return m_name;
}

} // namespace Core
} // namespace Engine
