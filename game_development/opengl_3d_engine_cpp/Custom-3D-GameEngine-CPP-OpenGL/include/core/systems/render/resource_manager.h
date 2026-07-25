#pragma once

#include "render_device.h"
#include <unordered_map>
#include <string>

namespace Engine {
namespace Rendering {

struct ResourceAllocationDesc {
    size_t size;
    bool hostVisible;
    uint32_t alignment;
    const char* name;
};

class IResource {
public:
    virtual ~IResource() = default;
    virtual void* GetNativeHandle() const = 0;
    virtual size_t GetSize() const = 0;
    virtual const char* GetName() const = 0;
};

class ResourceManager {
public:
    static ResourceManager& Get();
    
    bool Initialize(IRenderDevice* device);
    void Shutdown();
    
    std::shared_ptr<IResource> CreateResource(const ResourceAllocationDesc& desc);
    void DestroyResource(std::shared_ptr<IResource> resource);

private:
    IRenderDevice* m_device = nullptr;
    std::unordered_map<std::string, std::weak_ptr<IResource>> m_resources;
};

} // namespace Rendering
} // namespace Engine
