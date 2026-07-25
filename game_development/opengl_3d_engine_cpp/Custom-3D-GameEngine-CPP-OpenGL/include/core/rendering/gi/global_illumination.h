#pragma once

#include <memory>

namespace Engine {
namespace Rendering {

struct GIConfig {
    bool enableRayTracing = false;
    bool enableProbes = true;
    bool enableCaching = true;
    uint32_t maxBounces = 2;
    float probeSpacing = 4.0f;
};

class IGlobalIllumination {
public:
    virtual ~IGlobalIllumination() = default;
    
    virtual void Initialize(const GIConfig& config) = 0;
    virtual void Shutdown() = 0;
    
    virtual void UpdateProbes() = 0;
    virtual void RenderGI() = 0;
    virtual void UpdateCache() = 0;
    
    virtual void SetProbeVolume(const float* bounds) = 0;
    virtual void EnableRealtime(bool enable) = 0;
    virtual void SetQuality(int level) = 0;
};

} // namespace Rendering
} // namespace Engine
