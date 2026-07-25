#pragma once

#include <vector>
#include <memory>
#include <string>

namespace Engine {
namespace Rendering {

enum class RenderPassType {
    BasePass,
    GBuffer,
    Lighting,
    PostProcess,
    UI
};

struct RenderPassDesc {
    RenderPassType type;
    std::string name;
    bool enabled = true;
    int priority = 0;
};

class IRenderPass {
public:
    virtual ~IRenderPass() = default;
    virtual void Execute() = 0;
    virtual const char* GetName() const = 0;
    virtual RenderPassType GetType() const = 0;
};

class IRenderPipeline {
public:
    virtual ~IRenderPipeline() = default;
    
    virtual void Initialize() = 0;
    virtual void Shutdown() = 0;
    
    virtual void AddPass(std::unique_ptr<IRenderPass> pass) = 0;
    virtual void RemovePass(const char* name) = 0;
    virtual void ExecutePipeline() = 0;
    
    virtual bool SetRenderPath(const char* path) = 0;
    virtual void EnablePass(const char* name, bool enable) = 0;
};

} // namespace Rendering
} // namespace Engine
