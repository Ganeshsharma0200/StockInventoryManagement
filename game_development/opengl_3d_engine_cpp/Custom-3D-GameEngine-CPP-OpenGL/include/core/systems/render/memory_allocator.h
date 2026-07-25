#pragma once

#include "render_device.h"
#include <vector>

namespace Engine {
namespace Rendering {

struct MemoryAllocation {
    void* memory;
    size_t offset;
    size_t size;
    MemoryType type;
};

class MemoryAllocator {
public:
    static MemoryAllocator& Get();
    
    bool Initialize(IRenderDevice* device);
    void Shutdown();
    
    MemoryAllocation Allocate(size_t size, MemoryType type, size_t alignment = 256);
    void Free(const MemoryAllocation& allocation);
    
private:
    struct MemoryBlock {
        void* memory;
        size_t size;
        size_t used;
        MemoryType type;
        std::vector<size_t> freeList;
    };
    
    IRenderDevice* m_device = nullptr;
    std::vector<MemoryBlock> m_blocks;
    
    static constexpr size_t BLOCK_SIZE = 64 * 1024 * 1024; // 64MB
};

} // namespace Rendering
} // namespace Engine
