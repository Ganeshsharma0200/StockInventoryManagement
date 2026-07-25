#pragma once

#include "core/ai/ai_core.h"
#include <memory>
#include <string>
#include <vector>

namespace Engine {
namespace AI {

enum class AssetType {
    Texture,
    Model,
    Animation,
    Sound,
    Material
};

class AssetGenerator {
public:
    static AssetGenerator& Get();
    
    bool Initialize(AICore* aiCore);
    void Shutdown();
    
    // Asset generation
    std::string GenerateAsset(const std::string& description,
                            AssetType type,
                            const std::vector<std::string>& references = {});
                            
    bool OptimizeAsset(const std::string& assetPath,
                     const std::string& goals = "performance");

private:
    AssetGenerator() = default;
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace AI
} // namespace Engine
