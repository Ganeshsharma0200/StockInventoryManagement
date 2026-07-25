#pragma once

#include <memory>
#include <string>
#include <vector>

namespace Engine {
namespace Integration {

struct IntegrationConfig {
    std::string cloudStorageEndpoint;
    std::string aiServiceEndpoint;
    std::string analyticsEndpoint;
    std::string marketplaceEndpoint;
    bool enableCloudServices = true;
    bool enableAIServices = true;
    bool enableAnalytics = true;
};

class IIntegrationService {
public:
    virtual ~IIntegrationService() = default;
    virtual bool Initialize() = 0;
    virtual void Shutdown() = 0;
    virtual const char* GetName() const = 0;
};

class IntegrationFramework {
public:
    static IntegrationFramework& Get();
    
    bool Initialize(const IntegrationConfig& config);
    void Shutdown();
    
    template<typename T>
    T* GetService() const;
    
    void RegisterService(std::unique_ptr<IIntegrationService> service);
    void UnregisterService(const char* name);

private:
    std::vector<std::unique_ptr<IIntegrationService>> m_services;
    IntegrationConfig m_config;
};

} // namespace Integration
} // namespace Engine
