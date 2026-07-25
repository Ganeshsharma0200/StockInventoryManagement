#include "core/memory/pool_allocator.h"
#include <cstdlib>
#include <algorithm>
#include <cassert>
#include <iostream>
#include <cstring>

namespace Engine {
namespace Core {

PoolAllocator::PoolAllocator(const std::string& name, size_t blockSize, size_t blockCount, size_t alignment)
    : m_name(name),
      m_blockSize(std::max(blockSize, sizeof(PoolBlock))),
      m_alignment(alignment),
      m_totalBlocks(0),
      m_freeBlocks(0),
      m_freeList(nullptr) {
    
    // Ensure alignment is a power of 2
    assert((alignment & (alignment - 1)) == 0 && "Alignment must be a power of 2");
    
    // Ensure block size is properly aligned
    m_blockSize = (m_blockSize + alignment - 1) & ~(alignment - 1);
    
    // Initialize the pool with the specified number of blocks
    if (blockCount > 0) {
        ExpandPool(blockCount);
    }
}

PoolAllocator::~PoolAllocator() {
    // Free all allocated memory chunks
    for (void* chunk : m_memoryChunks) {
        free(chunk);
    }
    
    // Check for memory leaks
    if (m_freeBlocks != m_totalBlocks) {
        std::cerr << "Memory leak detected in pool allocator '" << m_name << "':" << std::endl;
        std::cerr << "  Total blocks: " << m_totalBlocks << std::endl;
        std::cerr << "  Free blocks: " << m_freeBlocks << std::endl;
        std::cerr << "  Leaked blocks: " << (m_totalBlocks - m_freeBlocks) << std::endl;
        assert(false && "Memory leak detected in pool allocator");
    }
}

void* PoolAllocator::Allocate(size_t size, size_t alignment) {
    // Ensure the requested size fits in a block
    if (size > m_blockSize) {
        std::cerr << "Requested size " << size << " exceeds block size " << m_blockSize << std::endl;
        assert(false && "Requested size exceeds block size");
        return nullptr;
    }
    
    // If no free blocks, expand the pool
    if (m_freeList == nullptr) {
        ExpandPool(m_totalBlocks > 0 ? m_totalBlocks : 16);
    }
    
    // Get a block from the free list
    PoolBlock* block = m_freeList;
    m_freeList = block->next;
    m_freeBlocks--;
    
    // Clear the memory to prevent data leaks
    std::memset(block, 0, m_blockSize);
    
    return block;
}

void PoolAllocator::Free(void* ptr) {
    if (ptr == nullptr) {
        return;
    }
    
    // Validate that the pointer belongs to this pool
    bool validPtr = false;
    for (void* chunk : m_memoryChunks) {
        uintptr_t chunkStart = reinterpret_cast<uintptr_t>(chunk);
        uintptr_t chunkEnd = chunkStart + (m_blockSize * (m_totalBlocks / m_memoryChunks.size()));
        uintptr_t ptrAddr = reinterpret_cast<uintptr_t>(ptr);
        
        if (ptrAddr >= chunkStart && ptrAddr < chunkEnd && (ptrAddr - chunkStart) % m_blockSize == 0) {
            validPtr = true;
            break;
        }
    }
    
    assert(validPtr && "Invalid pointer passed to PoolAllocator::Free");
    
    // Add the block back to the free list
    PoolBlock* block = static_cast<PoolBlock*>(ptr);
    block->next = m_freeList;
    m_freeList = block;
    m_freeBlocks++;
}

size_t PoolAllocator::GetAllocatedSize() const {
    return (m_totalBlocks - m_freeBlocks) * m_blockSize;
}

const std::string& PoolAllocator::GetName() const {
    return m_name;
}

size_t PoolAllocator::GetBlockSize() const {
    return m_blockSize;
}

size_t PoolAllocator::GetBlockCount() const {
    return m_totalBlocks;
}

size_t PoolAllocator::GetFreeBlockCount() const {
    return m_freeBlocks;
}

void PoolAllocator::ExpandPool(size_t additionalBlockCount) {
    // Calculate the size of the memory chunk to allocate
    size_t chunkSize = additionalBlockCount * m_blockSize;
    
    // Allocate memory for the new chunk
    void* chunk = nullptr;
    
#ifdef _WIN32
    chunk = _aligned_malloc(chunkSize, m_alignment);
#else
    if (posix_memalign(&chunk, m_alignment, chunkSize) != 0) {
        chunk = nullptr;
    }
#endif
    
    if (chunk == nullptr) {
        throw std::bad_alloc();
    }
    
    // Add the chunk to the list of memory chunks
    m_memoryChunks.push_back(chunk);
    
    // Initialize the free list with the new blocks
    uint8_t* blockPtr = static_cast<uint8_t*>(chunk);
    for (size_t i = 0; i < additionalBlockCount; ++i) {
        PoolBlock* block = reinterpret_cast<PoolBlock*>(blockPtr);
        block->next = m_freeList;
        m_freeList = block;
        blockPtr += m_blockSize;
    }
    
    // Update block counts
    m_totalBlocks += additionalBlockCount;
    m_freeBlocks += additionalBlockCount;
}

} // namespace Core
} // namespace Engine
