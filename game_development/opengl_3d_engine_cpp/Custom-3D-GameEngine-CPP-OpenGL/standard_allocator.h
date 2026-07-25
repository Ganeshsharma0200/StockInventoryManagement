#pragma once

#include "core/memory/allocator.h"
#include <string>
#include <unordered_map>
#include <mutex>
#include <cassert>

namespace Engine {
namespace Core {

/**
 * @brief Standard memory allocator implementation
 * 
 * Features:
 * - Memory tracking and statistics
 * - Debug validation and bounds checking 
 * - Thread-safe allocation/deallocation
 * - Memory leak detection
 */
class StandardAllocator : public IAllocator {
public:
    // Allocation statistics
    struct Statistics {
        size_t totalAllocations{0};    // Total number of allocations
        size_t currentAllocations{0};  // Current number of allocations
        size_t peakAllocations{0};     // Peak number of allocations
        size_t totalMemory{0};         // Total memory allocated
        size_t peakMemory{0};          // Peak memory usage
    };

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

    /**
     * @brief Get allocation info for debugging
     * 
     * @param ptr Pointer to allocated memory
     * @return AllocationInfo* Null if not found
     */
    const AllocationInfo* GetAllocationInfo(const void* ptr) const;
    
    /**
     * @brief Check if pointer was allocated by this allocator
     */
    bool IsAllocatedByThis(const void* ptr) const;

    /**
     * @brief Get current allocation statistics
     */
    Statistics GetStatistics() const;

    /**
     * @brief Reset peak statistics
     */
    void ResetPeakStats();

    /**
     * @brief Enable/disable bounds checking
     */
    void EnableBoundsChecking(bool enable);

private:
    struct AllocationInfo {
        size_t size;        // Original requested size
        size_t alignment;   // Alignment requirement
        void* rawPtr;       // Pre-aligned pointer for proper free
        
#ifdef _DEBUG
        // Debug fields
        const char* file{nullptr};    // Source file
        int line{0};                  // Source line
        const char* tag{nullptr};     // Allocation tag
#endif
    };

    Statistics m_stats;
    bool m_boundsCheckingEnabled{false};
    std::unordered_map<void*, AllocationInfo> m_allocations;
    mutable std::mutex m_mutex;
    
    /**
     * @brief Validate alignment is power of 2
     */
    static bool IsValidAlignment(size_t alignment) {
        return alignment > 0 && (alignment & (alignment - 1)) == 0;
    }
    
    /**
     * @brief Calculate aligned address
     */
    static void* AlignAddress(void* address, size_t alignment) {
        return reinterpret_cast<void*>(
            (reinterpret_cast<uintptr_t>(address) + (alignment - 1)) & ~(alignment - 1)
        );
    }

    // Debug validation
    void ValidateAllocation(const void* ptr) const;
    void ValidateAlignment(size_t alignment) const;
    void UpdatePeakStats();

    // Prevent copying
    StandardAllocator(const StandardAllocator&) = delete;
    StandardAllocator& operator=(const StandardAllocator&) = delete;
};

} // namespace Core
} // namespace Engine
