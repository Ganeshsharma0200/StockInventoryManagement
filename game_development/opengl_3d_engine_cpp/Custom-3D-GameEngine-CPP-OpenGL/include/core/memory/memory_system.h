#pragma once

#include <cstdint>
#include <memory>

namespace Engine {

enum class AllocatorType {
    General,    // General purpose allocations
    Frame,      // Per-frame temporary allocations
    Resource,   // Long-lived resource allocations
    Geometry,   // Geometry and mesh data
    Audio,      // Audio buffer allocations
    Debug       // Debug and profiling allocations
};

struct MemoryStats {
    size_t totalAllocated;
    size_t totalReserved;
    size_t peakAllocated;
    uint32_t activeAllocations;
};

class IAllocator {
public:
    virtual ~IAllocator() = default;
    virtual void* Allocate(size_t size, size_t alignment = 16) = 0;
    virtual void Free(void* ptr) = 0;
    virtual size_t GetAllocationSize(void* ptr) = 0;
    virtual MemoryStats GetStats() const = 0;
};

class MemorySystem {
public:
    static MemorySystem& Get();
    
    bool Initialize();
    void Shutdown();
    
    IAllocator* GetAllocator(AllocatorType type);
    void CollectGarbage();
    MemoryStats GetTotalStats() const;
    
private:
    MemorySystem() = default;
    std::unique_ptr<IAllocator> m_allocators[6]; // One per AllocatorType
};

} // namespace Engine
