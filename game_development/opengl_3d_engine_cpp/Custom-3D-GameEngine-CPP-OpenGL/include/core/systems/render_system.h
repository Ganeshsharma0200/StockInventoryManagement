#pragma once

#include "core/engine_core.h"
#include <memory>

namespace Engine {
namespace Rendering {

enum class GraphicsAPI {
    Vulkan,
    DirectX12,
    Metal
};

struct RenderSystemConfig {
    GraphicsAPI api = GraphicsAPI::Vulkan;
    bool enableValidation = true;
    bool enableRayTracing = false;
    uint32_t maxFramesInFlight = 2;
};

/**
 * @brief Core rendering system
 */
class RenderSystem : public ISystem {
public:
    static RenderSystem& Get();
    
    // ISystem interface
    bool Initialize() override;
    void Shutdown() override;
    void Update(float deltaTime) override;
    const char* GetName() const override { return "RenderSystem"; }
    
    // Rendering specific
    bool InitializeAPI(const RenderSystemConfig& config);
    void BeginFrame();
    void EndFrame();
    void WaitForGPU();

private:
    RenderSystem() = default;
    ~RenderSystem() = default;
    
    RenderSystemConfig m_config;
    bool m_apiInitialized = false;
    
    // API-specific members will be added in derived classes
};

} // namespace Rendering
} // namespace Engine
