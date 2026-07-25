#pragma once

#include "render_device.h"
#include <vector>

namespace Engine {
namespace Rendering {

class DescriptorPool {
public:
    static DescriptorPool& Get();
    
    bool Initialize(IRenderDevice* device);
    void Shutdown();
    
    std::shared_ptr<IDescriptorSet> AllocateDescriptorSet(const DescriptorSetDesc& desc);
    void FreeDescriptorSet(std::shared_ptr<IDescriptorSet> set);

private:
    struct Pool {
        void* nativePool;
        uint32_t maxSets;
        uint32_t usedSets;
    };
    
    IRenderDevice* m_device = nullptr;
    std::vector<Pool> m_pools;
    
    Pool* CreatePool(uint32_t maxSets);
};

} // namespace Rendering
} // namespace Engine
