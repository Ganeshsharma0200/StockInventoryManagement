#pragma once

#include <cstdint>
#include <unordered_map>

namespace Engine {
namespace Rendering {

enum class ResourceState : uint32_t {
    Undefined,
    Common,
    VertexBuffer,
    IndexBuffer,
    RenderTarget,
    UnorderedAccess,
    DepthWrite,
    DepthRead,
    ShaderResource,
    CopySource,
    CopyDest,
    Present
};

class ResourceStateTracker {
public:
    void TrackResourceState(void* resource, ResourceState state);
    ResourceState GetResourceState(void* resource) const;
    void RemoveResource(void* resource);
    
private:
    std::unordered_map<void*, ResourceState> m_resourceStates;
};

} // namespace Rendering
} // namespace Engine
