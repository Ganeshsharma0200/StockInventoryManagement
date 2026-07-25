#pragma once

#include <memory>

namespace Engine {
namespace Rendering {

class IBuffer;
class ITexture;
class IPipeline;
class IRenderTarget;

struct ClearValue {
    float color[4] = {0, 0, 0, 1};
    float depth = 1.0f;
    uint8_t stencil = 0;
};

class ICommandList {
public:
    virtual ~ICommandList() = default;
    
    virtual void BeginRenderPass(IRenderTarget* target, const ClearValue& clear) = 0;
    virtual void EndRenderPass() = 0;
    
    virtual void SetViewport(float x, float y, float width, float height) = 0;
    virtual void SetScissor(int32_t x, int32_t y, uint32_t width, uint32_t height) = 0;
    
    virtual void BindPipeline(IPipeline* pipeline) = 0;
    virtual void BindVertexBuffer(uint32_t slot, IBuffer* buffer, uint64_t offset) = 0;
    virtual void BindIndexBuffer(IBuffer* buffer, uint64_t offset, bool is32Bit) = 0;
    
    virtual void Draw(uint32_t vertexCount, uint32_t firstVertex) = 0;
    virtual void DrawIndexed(uint32_t indexCount, uint32_t firstIndex, int32_t vertexOffset) = 0;
    
    virtual void Dispatch(uint32_t x, uint32_t y, uint32_t z) = 0;
    
    virtual void TransitionResource(ITexture* texture, uint32_t newState) = 0;
    virtual void CopyBuffer(IBuffer* src, IBuffer* dst, uint64_t size) = 0;
    virtual void CopyTexture(ITexture* src, ITexture* dst) = 0;
};

} // namespace Rendering
} // namespace Engine
