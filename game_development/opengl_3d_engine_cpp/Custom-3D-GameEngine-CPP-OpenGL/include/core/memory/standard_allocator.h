#pragma once

#include "core/memory/allocator.h"
#include <string>
#include <unordered_map>
#include <mutex>

namespace Engine {
namespace Core {

/**
 * @brief Standard memory allocator implementation
 * 
 * This allocator uses the standard malloc/free functions for memory allocation
 * with tracking of allocated memory for debugging and profiling.
 */
class StandardAllocator : public IAllocator {
public:
    /**
     * @brief Constructor
     * 
     * @param name Allocator name for tracking and debugging
     */
    explicit StandardAllocator(const std::string& name);
    
    /**
     * @brief Destructor
     * 
     * Checks for memory leaks on destruction
     */
    ~StandardAllocator() override;
    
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

private:
    struct AllocationInfo {
        size_t size;
        size_t alignment;
    };
    
    std::string m_name;
    size_t m_totalAllocated;
    std::unordered_map<void*, AllocationInfo> m_allocations;
    mutable std::mutex m_mutex;
};

} // namespace Core
} // namespace Engine
