#pragma once

#include <cstddef>
#include <cstdint>
#include <string>

namespace Engine {
namespace Core {

/**
 * @brief Default memory alignment value
 */
constexpr size_t DEFAULT_ALIGNMENT = 16;

/**
 * @brief Interface for memory allocators
 * 
 * This interface defines the basic operations that all memory allocators
 * must implement. Custom allocators can be created for different subsystems
 * with specialized allocation strategies.
 */
class IAllocator {
public:
    /**
     * @brief Allocate memory block
     * 
     * @param size Size of memory block in bytes
     * @param alignment Memory alignment (must be power of 2)
     * @return Pointer to allocated memory block
     */
    virtual void* Allocate(size_t size, size_t alignment = DEFAULT_ALIGNMENT) = 0;
    
    /**
     * @brief Free allocated memory block
     * 
     * @param ptr Pointer to memory block
     */
    virtual void Free(void* ptr) = 0;
    
    /**
     * @brief Get total allocated size
     * 
     * @return Total size of allocated memory in bytes
     */
    virtual size_t GetAllocatedSize() const = 0;
    
    /**
     * @brief Get allocator name
     * 
     * @return Allocator name
     */
    virtual const std::string& GetName() const = 0;
    
    /**
     * @brief Virtual destructor
     */
    virtual ~IAllocator() = default;
};

} // namespace Core
} // namespace Engine
