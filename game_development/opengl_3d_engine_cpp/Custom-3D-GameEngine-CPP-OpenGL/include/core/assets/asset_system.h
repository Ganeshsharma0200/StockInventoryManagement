#pragma once

#include <memory>
#include <string>
#include <vector>
#include <functional>

namespace Engine {
namespace Assets {

enum class AssetType {
    Mesh,
    Texture,
    Material,
    Animation,
    Sound,
    Script,
    Shader,
    Scene
};

struct AssetMetadata {
    std::string guid;
    std::string path;
    AssetType type;
    uint64_t version;
    std::vector<std::string> dependencies;
    std::string hash;
};

class IAssetImporter {
public:
    virtual ~IAssetImporter() = default;
    virtual bool CanImport(const std::string& extension) const = 0;
    virtual bool Import(const std::string& sourcePath, const std::string& destPath) = 0;
};

class AssetSystem {
public:
    static AssetSystem& Get();
    
    bool Initialize();
    void Shutdown();
    
    // Asset management
    std::string ImportAsset(const std::string& path);
    bool ProcessAsset(const std::string& guid);
    void CookAsset(const std::string& guid, const std::string& platform);
    
    // Registration
    void RegisterImporter(std::unique_ptr<IAssetImporter> importer);
    void RegisterProcessor(AssetType type, std::function<bool(const AssetMetadata&)> processor);
    
    // Queries
    AssetMetadata* GetMetadata(const std::string& guid);
    std::vector<std::string> GetDependencies(const std::string& guid);

private:
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Assets
} // namespace Engine
