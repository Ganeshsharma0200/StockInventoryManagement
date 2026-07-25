#pragma once

#include "../render_device.h"
#include <vulkan/vulkan.h>

namespace Engine {
namespace Rendering {

class VulkanDevice : public IRenderDevice {
public:
    bool Initialize() override;
    void Shutdown() override;
    
    void* CreateBuffer(const BufferDesc& desc) override;
    void* CreateTexture(const TextureDesc& desc) override;
    void DestroyBuffer(void* buffer) override;
    void DestroyTexture(void* texture) override;
    
    void BeginFrame() override;
    void EndFrame() override;
    void WaitForGPU() override;
    
    // Vulkan specific
    VkDevice GetDevice() const { return m_device; }
    VkPhysicalDevice GetPhysicalDevice() const { return m_physicalDevice; }
    VkQueue GetGraphicsQueue() const { return m_graphicsQueue; }

private:
    VkInstance m_instance = VK_NULL_HANDLE;
    VkDevice m_device = VK_NULL_HANDLE;
    VkPhysicalDevice m_physicalDevice = VK_NULL_HANDLE;
    VkQueue m_graphicsQueue = VK_NULL_HANDLE;
    uint32_t m_graphicsQueueFamily = 0;
    
    bool CreateInstance();
    bool SelectPhysicalDevice();
    bool CreateLogicalDevice();
};

} // namespace Rendering
} // namespace Engine
