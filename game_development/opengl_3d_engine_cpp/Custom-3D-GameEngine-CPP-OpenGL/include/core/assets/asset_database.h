#pragma once

#include <string>
#include <unordered_map>
#include <memory>

namespace Engine {
namespace Assets {

struct AssetEntry {
    std::string guid;
    std::string path;
    std::string type;
    uint64_t timestamp;
    std::string metadata;
};

class AssetDatabase {
public:
    static AssetDatabase& Get();
    
    bool Initialize(const std::string& databasePath);
    void Shutdown();
    
    // Database operations
    bool AddAsset(const AssetEntry& entry);
    bool UpdateAsset(const AssetEntry& entry);
    bool DeleteAsset(const std::string& guid);
    
    // Queries
    AssetEntry* GetAsset(const std::string& guid);
    std::vector<AssetEntry> FindAssets(const std::string& query);
    
    // Synchronization
    bool SyncWithCloud();
    void StartWatcher();
    void StopWatcher();

private:
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Assets
} // namespace Engine
