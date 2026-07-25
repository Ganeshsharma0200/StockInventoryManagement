#pragma once

#include "core/system.h"
#include <memory>

namespace Engine {
namespace Platform {

class PlatformSystem : public ISystem {
public:
    static PlatformSystem& Get();
    
    // ISystem interface
    const char* GetName() const override { return "Platform"; }
    uint32_t GetPriority() const override { return 0; } // Highest priority
    bool Initialize() override;
    void Shutdown() override;
    void Update(float deltaTime) override;
    
    // Platform services
    void* AllocateMemory(size_t size, size_t alignment = 16);
    void FreeMemory(void* ptr);
    uint64_t GetTotalMemory() const;
    uint64_t GetUsedMemory() const;
    
    // File system
    bool FileExists(const char* path) const;
    bool CreateDirectory(const char* path);
    bool DeleteFile(const char* path);
    
    // Threading
    uint32_t GetCoreCount() const;
    bool CreateThread(void(*func)(void*), void* data);
    void Sleep(uint32_t milliseconds);

private:
    PlatformSystem() = default;
    ~PlatformSystem() = default;
    
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Platform
} // namespace Engine
