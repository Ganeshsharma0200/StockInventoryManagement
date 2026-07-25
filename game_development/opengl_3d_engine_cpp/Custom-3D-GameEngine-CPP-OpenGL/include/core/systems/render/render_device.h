#pragma once

#include <memory>
#include <vector>

namespace Engine {
namespace Rendering {

struct BufferDesc {
    size_t size;
    bool hostVisible;
    bool deviceLocal;
};

struct TextureDesc {
    uint32_t width;
    uint32_t height;
    uint32_t format;
    bool renderTarget;
    bool shaderResource;
};

struct CommandBufferDesc {
    bool primary = true;
    const char* name = nullptr;
};

struct RenderTargetDesc {
    uint32_t width;
    uint32_t height;
    uint32_t colorFormat;
    uint32_t depthFormat;
    uint32_t sampleCount = 1;
    bool allowUAV = false;
};

struct SwapChainDesc {
    uint32_t width;
    uint32_t height;
    uint32_t bufferCount;
    bool vsync;
    void* windowHandle;
};

enum class MemoryType {
    Default,    // GPU local
    Upload,     // CPU writable, GPU readable
    Readback    // GPU writable, CPU readable
};

struct FenceDesc {
    const char* name = nullptr;
    uint64_t initialValue = 0;
};

struct DescriptorBinding {
    uint32_t binding;
    DescriptorType type;
    uint32_t count;
    ShaderStageFlags stageFlags;
};

struct DescriptorSetDesc {
    uint32_t maxSets;
    std::vector<DescriptorBinding> bindings;
    const char* name = nullptr;
};

enum class DescriptorType {
    UniformBuffer,
    StorageBuffer,
    Sampler,
    SampledImage,
    StorageImage,
    InputAttachment
};

enum class ShaderStageFlags {
    Vertex = 1 << 0,
    Fragment = 1 << 1,
    Compute = 1 << 2,
    All = Vertex | Fragment | Compute
};

class ICommandBuffer {
public:
    virtual ~ICommandBuffer() = default;
    virtual void Begin() = 0;
    virtual void End() = 0;
    virtual void Reset() = 0;
    virtual void* GetNativeHandle() const = 0;
};

class IRenderTarget {
public:
    virtual ~IRenderTarget() = default;
    virtual void* GetColorTexture() const = 0;
    virtual void* GetDepthTexture() const = 0;
    virtual uint32_t GetWidth() const = 0;
    virtual uint32_t GetHeight() const = 0;
};

class IFence {
public:
    virtual ~IFence() = default;
    virtual bool Wait(uint64_t value, uint32_t timeout) = 0;
    virtual void Signal(uint64_t value) = 0;
    virtual uint64_t GetCurrentValue() const = 0;
};

class ISwapChain {
public:
    virtual ~ISwapChain() = default;
    virtual void* GetCurrentBackBuffer() = 0;
    virtual uint32_t GetCurrentBackBufferIndex() const = 0;
    virtual void Present() = 0;
    virtual bool Resize(uint32_t width, uint32_t height) = 0;
};

class IDescriptorSet {
public:
    virtual ~IDescriptorSet() = default;
    virtual void SetUniformBuffer(uint32_t binding, void* buffer) = 0;
    virtual void SetStorageBuffer(uint32_t binding, void* buffer) = 0;
    virtual void SetSampledImage(uint32_t binding, void* texture) = 0;
    virtual void Update() = 0;
};

class IPipelineState {
public:
    virtual ~IPipelineState() = default;
    virtual void* GetNativeHandle() const = 0;
};

class IRenderDevice {
public:
    virtual ~IRenderDevice() = default;
    
    virtual bool Initialize() = 0;
    virtual void Shutdown() = 0;
    
    virtual void* CreateBuffer(const BufferDesc& desc) = 0;
    virtual void* CreateTexture(const TextureDesc& desc) = 0;
    virtual void DestroyBuffer(void* buffer) = 0;
    virtual void DestroyTexture(void* texture) = 0;
    
    virtual void BeginFrame() = 0;
    virtual void EndFrame() = 0;
    virtual void WaitForGPU() = 0;
    
    virtual std::shared_ptr<ICommandBuffer> CreateCommandBuffer(const CommandBufferDesc& desc) = 0;
    virtual std::shared_ptr<IRenderTarget> CreateRenderTarget(const RenderTargetDesc& desc) = 0;
    virtual std::shared_ptr<ISwapChain> CreateSwapChain(const SwapChainDesc& desc) = 0;
    virtual std::shared_ptr<IFence> CreateFence(const FenceDesc& desc) = 0;
    
    virtual void SubmitCommandBuffer(ICommandBuffer* cmdBuffer) = 0;
    virtual void DestroyCommandBuffer(ICommandBuffer* cmdBuffer) = 0;
    virtual void DestroyRenderTarget(IRenderTarget* target) = 0;
    
    virtual void* AllocateMemory(size_t size, MemoryType type) = 0;
    virtual void FreeMemory(void* memory) = 0;
    virtual bool BindBufferMemory(void* buffer, void* memory, size_t offset) = 0;
    virtual bool BindTextureMemory(void* texture, void* memory, size_t offset) = 0;
    virtual std::shared_ptr<IDescriptorSet> CreateDescriptorSet(const DescriptorSetDesc& desc) = 0;
    virtual std::shared_ptr<IPipelineState> CreatePipelineState(const PipelineStateDesc& desc) = 0;
    virtual void DestroyDescriptorSet(IDescriptorSet* set) = 0;
    virtual void DestroyPipelineState(IPipelineState* pipeline) = 0;
};

} // namespace Rendering
} // namespace Engine
