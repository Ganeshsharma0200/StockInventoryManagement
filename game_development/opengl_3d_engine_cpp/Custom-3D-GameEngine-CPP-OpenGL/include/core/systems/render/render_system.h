#pragma once

#include "core/system_interface.h"
#include <memory>
#include <vector>

namespace Engine {
namespace Rendering {

enum class GraphicsAPI {
    Vulkan,
    DirectX12,
    Metal,
    OpenGL
};

struct RenderSystemDesc {
    GraphicsAPI api = GraphicsAPI::Vulkan;
    bool enableValidation = true;
    bool enableRayTracing = false;
    uint32_t maxFramesInFlight = 2;
    uint32_t width = 1280;
    uint32_t height = 720;
};

class IRenderContext;
class IRenderDevice;
class IRenderPass;
class IShader;

class RenderSystem : public ISystem {
public:
    static RenderSystem& Get();
    
    bool Initialize(const RenderSystemDesc& desc);
    void Shutdown() override;
    void Update(float deltaTime) override;
    const char* GetName() const override { return "RenderSystem"; }
    uint32_t GetPriority() const override { return 50; }

    // Core rendering methods
    void BeginFrame();
    void EndFrame();
    void WaitForGPU();
    
    // Resource creation
    std::shared_ptr<IShader> CreateShader(const char* name);
    std::shared_ptr<IRenderPass> CreateRenderPass(const char* name);

private:
    RenderSystem() = default;
    ~RenderSystem() = default;

    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Rendering
} // namespace Engine
