#include "core/memory/stack_allocator.h"
#include <cstdlib>
#include <algorithm>
#include <cassert>
#include <iostream>
#include <cstring>

namespace Engine {
namespace Core {

StackAllocator::StackAllocator(const std::string& name, size_t stackSize, size_t alignment)
    : m_name(name),
      m_stackSize(stackSize),
      m_alignment(alignment),
      m_currentOffset(0) {
    
    // Ensure alignment is a power of 2
    assert((alignment & (alignment - 1)) == 0 && "Alignment must be a power of 2");
    
    // Allocate memory for the stack
#ifdef _WIN32
    m_stackMemory = static_cast<uint8_t*>(_aligned_malloc(stackSize, alignment));
#else
    void* ptr = nullptr;
    if (posix_memalign(&ptr, alignment, stackSize) != 0) {
        ptr = nullptr;
    }
    m_stackMemory = static_cast<uint8_t*>(ptr);
#endif
    
    if (m_stackMemory == nullptr) {
        throw std::bad_alloc();
    }
    
    // Initialize memory to zero
    std::memset(m_stackMemory, 0, stackSize);
}

StackAllocator::~StackAllocator() {
    // Check for memory leaks
    if (m_currentOffset > 0) {
        std::cerr << "Memory leak detected in stack allocator '" << m_name << "':" << std::endl;
        std::cerr << "  Current offset: " << m_currentOffset << " bytes" << std::endl;
        std::cerr << "  Stack size: " << m_stackSize << " bytes" << std::endl;
        assert(false && "Memory leak detected in stack allocator");
    }
    
    // Free the stack memory
#ifdef _WIN32
    _aligned_free(m_stackMemory);
#else
    free(m_stackMemory);
#endif
}

void* StackAllocator::Allocate(size_t size, size_t alignment) {
    // Ensure the alignment is at least as strict as the allocator's alignment
    alignment = std::max(alignment, m_alignment);
    
    // Calculate aligned address
    uintptr_t currentAddress = reinterpret_cast<uintptr_t>(m_stackMemory + m_currentOffset);
    uintptr_t alignedAddress = (currentAddress + alignment - 1) & ~(alignment - 1);
    size_t adjustment = alignedAddress - currentAddress;
    
    // Check if we have enough space
    if (m_currentOffset + adjustment + size > m_stackSize) {
        std::cerr << "Stack allocator '" << m_name << "' out of memory:" << std::endl;
        std::cerr << "  Requested size: " << size << " bytes" << std::endl;
        std::cerr << "  Current offset: " << m_currentOffset << " bytes" << std::endl;
        std::cerr << "  Stack size: " << m_stackSize << " bytes" << std::endl;
        assert(false && "Stack allocator out of memory");
        return nullptr;
    }
    
    // Store allocation header (adjustment for Free)
    size_t headerSize = sizeof(size_t);
    *(reinterpret_cast<size_t*>(m_stackMemory + m_currentOffset)) = adjustment + headerSize;
    
    // Update current offset
    m_currentOffset += adjustment + headerSize + size;
    
    // Return aligned address
    return reinterpret_cast<void*>(alignedAddress);
}

void StackAllocator::Free(void* ptr) {
    if (ptr == nullptr) {
        return;
    }
    
    // Calculate the address of the allocation header
    uintptr_t ptrAddress = reinterpret_cast<uintptr_t>(ptr);
    uintptr_t stackStart = reinterpret_cast<uintptr_t>(m_stackMemory);
    
    // Validate that the pointer belongs to this stack
    assert(ptrAddress >= stackStart && ptrAddress < stackStart + m_stackSize && 
           "Invalid pointer passed to StackAllocator::Free");
    
    // Get the adjustment from the header
    size_t headerSize = sizeof(size_t);
    size_t adjustment = *(reinterpret_cast<size_t*>(ptrAddress - headerSize));
    
    // Calculate the original allocation offset
    size_t allocationOffset = ptrAddress - stackStart - adjustment + headerSize;
    
    // Validate that this is the most recent allocation
    size_t expectedOffset = m_currentOffset - (ptrAddress - stackStart) + adjustment - headerSize;
    assert(expectedOffset == m_currentOffset && 
           "StackAllocator::Free can only free the most recent allocation");
    
    // Update current offset
    m_currentOffset = allocationOffset;
}

size_t StackAllocator::GetAllocatedSize() const {
    return m_currentOffset;
}

const std::string& StackAllocator::GetName() const {
    return m_name;
}

void StackAllocator::Reset() {
    m_currentOffset = 0;
}

size_t StackAllocator::GetMarker() const {
    return m_currentOffset;
}

void StackAllocator::RollBack(size_t marker) {
    assert(marker <= m_currentOffset && "Invalid marker passed to StackAllocator::RollBack");
    m_currentOffset = marker;
}

} // namespace Core
} // namespace Engine
