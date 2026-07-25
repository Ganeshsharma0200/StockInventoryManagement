#pragma once

#include <memory>
#include <vector>

namespace Engine {
namespace Rendering {

enum class PrimitiveTopology {
    TriangleList,
    TriangleStrip,
    LineList,
    LineStrip,
    PointList
};

struct PipelineDesc {
    PrimitiveTopology topology;
    bool depthTest;
    bool depthWrite;
    bool alphaBlend;
    std::vector<uint32_t> colorFormats;
    uint32_t depthFormat;
};

class IPipeline {
public:
    virtual ~IPipeline() = default;
    
    virtual bool Initialize(const PipelineDesc& desc) = 0;
    virtual void Bind() = 0;
    virtual void* GetNativeHandle() const = 0;
};

class PipelineSystem {
public:
    static PipelineSystem& Get();
    std::shared_ptr<IPipeline> CreatePipeline(const PipelineDesc& desc);
    void DestroyPipeline(std::shared_ptr<IPipeline> pipeline);

private:
    PipelineSystem() = default;
    ~PipelineSystem() = default;
};

} // namespace Rendering
} // namespace Engine
