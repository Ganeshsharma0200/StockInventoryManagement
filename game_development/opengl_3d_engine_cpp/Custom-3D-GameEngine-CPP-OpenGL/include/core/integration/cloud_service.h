#pragma once

#include "integration_framework.h"
#include <functional>

namespace Engine {
namespace Integration {

struct CloudStorageConfig {
    std::string region;
    std::string bucket;
    std::string accessKey;
    std::string secretKey;
    size_t maxCacheSize;
};

class CloudService : public IIntegrationService {
public:
    bool Initialize() override;
    void Shutdown() override;
    const char* GetName() const override { return "CloudService"; }
    
    // Asset Storage
    void UploadAsset(const std::string& path, 
                     const std::vector<uint8_t>& data,
                     std::function<void(bool)> callback);
    
    void DownloadAsset(const std::string& path,
                       std::function<void(const std::vector<uint8_t>&)> callback);
    
    // Analytics
    void TrackEvent(const std::string& eventName, 
                    const std::unordered_map<std::string, std::string>& params);
    
    // Multiplayer
    void CreateMatchmakingSession(const std::string& gameMode,
                                 uint32_t maxPlayers,
                                 std::function<void(const std::string&)> callback);

private:
    CloudStorageConfig m_config;
    class CloudStorageImpl* m_storageImpl;
    class AnalyticsImpl* m_analyticsImpl;
    class MultiplayerImpl* m_multiplayerImpl;
};

} // namespace Integration
} // namespace Engine
