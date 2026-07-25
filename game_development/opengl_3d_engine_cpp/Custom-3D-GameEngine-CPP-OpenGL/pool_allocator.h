#pragma once

#include "core/memory/allocator.h"
#include <vector>

namespace Engine {
namespace Core {

/**
 * @brief Pool allocator for fixed-size objects
 * 
 * This allocator pre-allocates a pool of fixed-size memory blocks
 * for efficient allocation and deallocation of objects with the same size.
 * Ideal for frequently created and destroyed game objects of the same type.
 */
class PoolAllocator : public IAllocator {
public:
    /**
     * @brief Constructor
     * 
     * @param name Allocator name for tracking and debugging
     * @param blockSize Size of each memory block in bytes
     * @param blockCount Initial number of blocks to allocate
     * @param alignment Memory alignment (must be power of 2)
     */
    PoolAllocator(const std::string& name, size_t blockSize, size_t blockCount, size_t alignment = DEFAULT_ALIGNMENT);
    
    /**
     * @brief Destructor
     */
    ~PoolAllocator() override;
    
    /**
     * @brief Allocate memory block
     * 
     * @param size Size of memory block in bytes (must be <= blockSize)
     * @param alignment Memory alignment (ignored, uses constructor alignment)
     * @return Pointer to allocated memory block
     */
    void* Allocate(size_t size, size_t alignment = DEFAULT_ALIGNMENT) override;
    
    /**
     * @brief Free allocated memory block
     * 
     * @param ptr Pointer to memory block
     */
    void Free(void* ptr) override;
    
    /**
     * @brief Get total allocated size
     * 
     * @return Total size of allocated memory in bytes
     */
    size_t GetAllocatedSize() const override;
    
    /**
     * @brief Get allocator name
     * 
     * @return Allocator name
     */
    const std::string& GetName() const override;
    
    /**
     * @brief Get block size
     * 
     * @return Size of each memory block in bytes
     */
    size_t GetBlockSize() const;
    
    /**
     * @brief Get total block count
     * 
     * @return Total number of blocks in the pool
     */
    size_t GetBlockCount() const;
    
    /**
     * @brief Get free block count
     * 
     * @return Number of free blocks in the pool
     */
    size_t GetFreeBlockCount() const;

private:
    /**
     * @brief Expand the pool by allocating more blocks
     * 
     * @param additionalBlockCount Number of blocks to add
     */
    void ExpandPool(size_t additionalBlockCount);

private:
    struct PoolBlock {
        PoolBlock* next;
    };
    
    std::string m_name;
    size_t m_blockSize;
    size_t m_alignment;
    size_t m_totalBlocks;
    size_t m_freeBlocks;
    
    PoolBlock* m_freeList;
    std::vector<void*> m_memoryChunks;
};

} // namespace Core
} // namespace Engine
