#pragma once

#include <memory>
#include <string>
#include <vector>

namespace Engine {
namespace Rendering {

struct RenderSystemDesc {
    bool enableAI = true;           // Enable AI features
    bool enableRayTracing = true;   // Enable ray tracing if available
    uint32_t maxFramesInFlight = 2; // Max concurrent frames
    uint32_t gpuMemoryBudgetMB = 4096;
};

class RenderSystem {
public:
    static RenderSystem& Get();
    
    bool Initialize(const RenderSystemDesc& desc);
    void Shutdown();
    
    // Pipeline management
    class IPipeline* CreatePipeline(const PipelineDesc& desc);
    void DestroyPipeline(class IPipeline* pipeline);
    
    // Resource management
    template<typename T>
    std::shared_ptr<T> CreateResource(const ResourceDesc& desc);
    
    // Frame management
    void BeginFrame();
    void EndFrame();

private:
    RenderSystem() = default;
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Rendering
} // namespace Engine
