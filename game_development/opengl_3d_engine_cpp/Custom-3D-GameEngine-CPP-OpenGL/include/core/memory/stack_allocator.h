#pragma once

#include "core/memory/allocator.h"
#include <vector>

namespace Engine {
namespace Core {

/**
 * @brief Stack allocator for temporary allocations
 * 
 * This allocator uses a stack-based approach for memory allocation,
 * where memory is allocated linearly and freed in reverse order.
 * Ideal for temporary allocations within a single frame or function scope.
 */
class StackAllocator : public IAllocator {
public:
    /**
     * @brief Constructor
     * 
     * @param name Allocator name for tracking and debugging
     * @param stackSize Total size of the stack in bytes
     * @param alignment Memory alignment (must be power of 2)
     */
    StackAllocator(const std::string& name, size_t stackSize, size_t alignment = DEFAULT_ALIGNMENT);
    
    /**
     * @brief Destructor
     */
    ~StackAllocator() override;
    
    /**
     * @brief Allocate memory block
     * 
     * @param size Size of memory block in bytes
     * @param alignment Memory alignment (must be power of 2)
     * @return Pointer to allocated memory block
     */
    void* Allocate(size_t size, size_t alignment = DEFAULT_ALIGNMENT) override;
    
    /**
     * @brief Free allocated memory block
     * 
     * Note: This only works for the most recently allocated block.
     * All other blocks will be freed when Reset() is called.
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
     * @brief Reset the stack allocator
     * 
     * Frees all allocated memory by resetting the stack pointer.
     */
    void Reset();
    
    /**
     * @brief Get marker for current stack position
     * 
     * @return Marker for current stack position
     */
    size_t GetMarker() const;
    
    /**
     * @brief Roll back to a previous marker
     * 
     * @param marker Marker to roll back to
     */
    void RollBack(size_t marker);

private:
    std::string m_name;
    size_t m_stackSize;
    size_t m_alignment;
    uint8_t* m_stackMemory;
    size_t m_currentOffset;
};

} // namespace Core
} // namespace Engine
