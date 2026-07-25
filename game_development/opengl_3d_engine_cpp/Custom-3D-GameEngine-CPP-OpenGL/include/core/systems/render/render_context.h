#pragma once

#include "render_device.h"
#include <queue>

namespace Engine {
namespace Rendering {

struct RenderContextDesc {
    uint32_t maxFramesInFlight = 2;
    uint32_t commandBuffersPerFrame = 8;
};

class RenderContext {
public:
    bool Initialize(IRenderDevice* device, const RenderContextDesc& desc);
    void Shutdown();
    
    ICommandBuffer* GetCommandBuffer();
    void SubmitCommandBuffers();
    void WaitForFrame(uint32_t frameIndex);
    
    uint32_t GetCurrentFrame() const { return m_currentFrame; }
    IRenderDevice* GetDevice() const { return m_device; }

private:
    IRenderDevice* m_device = nullptr;
    std::vector<std::vector<std::shared_ptr<ICommandBuffer>>> m_commandBuffers;
    std::queue<ICommandBuffer*> m_availableCommandBuffers;
    uint32_t m_currentFrame = 0;
    uint32_t m_maxFrames = 0;
};

} // namespace Rendering
} // namespace Engine
