#pragma once

#include "../render_system.h"
#include <memory>

namespace Engine {
namespace Rendering {

struct GISystemDesc {
    bool enableRayTracing = true;     // Use hardware ray tracing
    uint32_t maxBounces = 2;          // Max light bounces
    uint32_t probeResolution = 32;    // Light probe resolution
    float probeSpacing = 2.0f;        // Spacing between probes
};

class GlobalIlluminationSystem {
public:
    static GlobalIlluminationSystem& Get();
    
    bool Initialize(const GISystemDesc& desc);
    void Shutdown();
    
    void Update(float deltaTime);
    void Render(const ViewContext& viewContext);
    
    // AI integration
    void OptimizeLightProbes(const AIContext& context);
    void AdaptParameters(const SceneMetrics& metrics);

private:
    GlobalIlluminationSystem() = default;
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Rendering
} // namespace Engine
