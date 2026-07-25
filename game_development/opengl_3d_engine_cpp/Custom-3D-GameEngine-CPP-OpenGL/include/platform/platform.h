#pragma once

#include "core/engine_core.h"
#include <cstdint>

namespace Engine {
namespace Platform {

struct PlatformConfig {
    const char* appName;
    const char* engineVersion;
    uint32_t windowWidth;
    uint32_t windowHeight;
};

/**
 * @brief Platform abstraction system
 */
class PlatformSystem : public ISystem {
public:
    static PlatformSystem& Get();
    
    // ISystem interface
    bool Initialize() override;
    void Shutdown() override;
    void Update(float deltaTime) override;
    const char* GetName() const override { return "PlatformSystem"; }
    
    // Platform specific
    bool InitializeWindow(const PlatformConfig& config);
    void* GetNativeWindowHandle() const;
    bool PumpMessages();
    
    // Memory management
    void* AllocateMemory(size_t size, size_t alignment = 16);
    void FreeMemory(void* ptr);
    
    // File system
    bool FileExists(const char* path);
    bool CreateDirectory(const char* path);
    bool DeleteFile(const char* path);

private:
    PlatformSystem() = default;
    ~PlatformSystem() = default;
    
    void* m_windowHandle = nullptr;
    PlatformConfig m_config;
};

} // namespace Platform
} // namespace Engine
