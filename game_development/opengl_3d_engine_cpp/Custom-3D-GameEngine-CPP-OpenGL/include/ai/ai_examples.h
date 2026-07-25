#pragma once

namespace Engine {
namespace AI {
namespace Examples {

// Code Generation Example
inline void CodeGenerationExample() {
    auto& ai = Integration::AIIntegrationManager::Get();
    auto codeGen = ai.GetCodeGenerationIntegration();
    
    // Generate a complete class
    codeGen->GenerateClass("3D vector class with basic operations", "C++",
        [](const std::string& code) {
            std::cout << "Generated Vector3 class:\n" << code << std::endl;
        });
}

// Asset Generation Example
inline void AssetGenerationExample() {
    auto& ai = Integration::AIIntegrationManager::Get();
    auto assetGen = ai.GetAssetGenerationIntegration();
    
    // Generate a texture
    AssetGenParams params;
    params.resolution = 2048;
    params.format = "png";
    
    assetGen->GenerateTexture("Seamless medieval stone wall texture with moss",
        params, [](bool success, const std::string& path) {
            if (success) {
                std::cout << "Texture generated at: " << path << std::endl;
            }
        });
}

// Gameplay Adaptation Example
inline void GameplayAdaptationExample() {
    auto& ai = Integration::AIIntegrationManager::Get();
    auto gameplay = ai.GetGameplayAdaptationIntegration();
    
    // Adapt difficulty based on player performance
    gameplay->AdaptDifficulty("player1", {
        .winRate = 0.4f,
        .averageScore = 750,
        .playtime = 3600  // 1 hour
    }, [](const DifficultyParams& params) {
        std::cout << "New difficulty params:\n"
                  << "Enemy Count: " << params.enemyCount << "\n"
                  << "Enemy Health: " << params.enemyHealth << std::endl;
    });
}

} // namespace Examples
} // namespace AI
} // namespace Engine
