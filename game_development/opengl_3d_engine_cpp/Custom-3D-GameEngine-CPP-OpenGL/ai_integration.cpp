#include "ai/integration/ai_integration.h"
#include <iostream>
#include <algorithm>
#include "ai/core/model_manager.h"
#include "ai/generation/code_generator.h"
#include "ai/generation/asset_generator.h"

namespace Engine {
namespace AI {
namespace Integration {

// AIIntegration implementation
AIIntegration::AIIntegration(const std::string& name, AIIntegrationType type)
    : m_name(name),
      m_type(type),
      m_initialized(false),
      m_model(nullptr) {
}

AIIntegration::~AIIntegration() {
}

// CodeGenerationIntegration implementation
CodeGenerationIntegration::CodeGenerationIntegration()
    : AIIntegration("CodeGeneration", AIIntegrationType::CodeGeneration),
      m_temperature(0.7f),
      m_maxTokens(2048) {
}

CodeGenerationIntegration::~CodeGenerationIntegration() {
    Shutdown();
}

bool CodeGenerationIntegration::Initialize(const std::string& modelName) {
    // Get model from model manager
    ModelManager* modelManager = ModelManager::GetInstance();
    m_model = modelManager->GetModel(modelName);
    
    if (!m_model) {
        // Try to load the model
        m_model = modelManager->LoadModel(modelName);
        if (!m_model) {
            std::cerr << "Failed to load model: " << modelName << std::endl;
            return false;
        }
    }
    
    m_initialized = true;
    return true;
}

void CodeGenerationIntegration::Shutdown() {
    m_model = nullptr;
    m_initialized = false;
}

void CodeGenerationIntegration::Update(float deltaTime) {
    // Process pending requests
    auto it = m_pendingRequests.begin();
    while (it != m_pendingRequests.end()) {
        const auto& request = *it;
        const std::string& prompt = request.first;
        const auto& callback = request.second;
        
        // Check if model is ready
        if (m_model && m_model->IsReady()) {
            // Generate code
            std::string code = m_model->Generate(prompt, m_temperature, m_maxTokens);
            
            // Call callback
            if (callback) {
                callback(code);
            }
            
            // Remove request
            it = m_pendingRequests.erase(it);
        } else {
            ++it;
        }
    }
}

void CodeGenerationIntegration::GenerateCode(const std::string& description, const std::string& language, 
                                           std::function<void(const std::string&)> callback) {
    if (!m_initialized) {
        if (callback) {
            callback("Error: Integration not initialized");
        }
        return;
    }
    
    // Create prompt
    std::string prompt = "Generate " + language + " code for the following description:\n\n" + description;
    
    // Add to pending requests
    m_pendingRequests.push_back(std::make_pair(prompt, callback));
}

void CodeGenerationIntegration::GenerateClass(const std::string& description, const std::string& language,
                                            std::function<void(const std::string&)> callback) {
    if (!m_initialized) {
        if (callback) {
            callback("Error: Integration not initialized");
        }
        return;
    }
    
    // Create prompt
    std::string prompt = "Generate a " + language + " class for the following description:\n\n" + description;
    
    // Add to pending requests
    m_pendingRequests.push_back(std::make_pair(prompt, callback));
}

void CodeGenerationIntegration::GenerateFunction(const std::string& description, const std::string& language,
                                               std::function<void(const std::string&)> callback) {
    if (!m_initialized) {
        if (callback) {
            callback("Error: Integration not initialized");
        }
        return;
    }
    
    // Create prompt
    std::string prompt = "Generate a " + language + " function for the following description:\n\n" + description;
    
    // Add to pending requests
    m_pendingRequests.push_back(std::make_pair(prompt, callback));
}

// AssetGenerationIntegration implementation
AssetGenerationIntegration::AssetGenerationIntegration()
    : AIIntegration("AssetGeneration", AIIntegrationType::AssetGeneration),
      m_guidanceScale(7.5f),
      m_steps(50) {
}

AssetGenerationIntegration::~AssetGenerationIntegration() {
    Shutdown();
}

bool AssetGenerationIntegration::Initialize(const std::string& modelName) {
    // Get model from model manager
    ModelManager* modelManager = ModelManager::GetInstance();
    m_model = modelManager->GetModel(modelName);
    
    if (!m_model) {
        // Try to load the model
        m_model = modelManager->LoadModel(modelName);
        if (!m_model) {
            std::cerr << "Failed to load model: " << modelName << std::endl;
            return false;
        }
    }
    
    m_initialized = true;
    return true;
}

void AssetGenerationIntegration::Shutdown() {
    m_model = nullptr;
    m_initialized = false;
}

void AssetGenerationIntegration::Update(float deltaTime) {
    // Process pending requests
    auto it = m_pendingRequests.begin();
    while (it != m_pendingRequests.end()) {
        const auto& request = *it;
        const std::string& description = std::get<0>(request);
        AssetType type = std::get<1>(request);
        const std::string& outputPath = std::get<2>(request);
        const auto& callback = std::get<3>(request);
        
        // Check if model is ready
        if (m_model && m_model->IsReady()) {
            // Generate asset
            bool success = false;
            
            // Create asset generator
            AssetGenerator generator;
            generator.SetModel(m_model);
            generator.SetGuidanceScale(m_guidanceScale);
            generator.SetSteps(m_steps);
            
            // Set reference images
            for (const auto& path : m_referenceImages) {
                generator.AddReferenceImage(path);
            }
            
            // Generate asset
            switch (type) {
                case AssetType::Texture:
                    success = generator.GenerateTexture(description, outputPath);
                    break;
                case AssetType::Model:
                    success = generator.GenerateModel(description, outputPath);
                    break;
                case AssetType::Sound:
                    success = generator.GenerateSound(description, outputPath);
                    break;
                case AssetType::Animation:
                    success = generator.GenerateAnimation(description, outputPath);
                    break;
            }
            
            // Call callback
            if (callback) {
                callback(success);
            }
            
            // Remove request
            it = m_pendingRequests.erase(it);
        } else {
            ++it;
        }
    }
}

void AssetGenerationIntegration::GenerateAsset(const std::string& description, AssetType type, 
                                             const std::string& outputPath,
                                             std::function<void(bool)> callback) {
    if (!m_initialized) {
        if (callback) {
            callback(false);
        }
        return;
    }
    
    // Add to pending requests
    m_pendingRequests.push_back(std::make_tuple(description, type, outputPath, callback));
}

void AssetGenerationIntegration::AddReferenceImage(const std::string& path) {
    // Check if the image is already in the list
    auto it = std::find(m_referenceImages.begin(), m_referenceImages.end(), path);
    if (it == m_referenceImages.end()) {
        m_referenceImages.push_back(path);
    }
}

void AssetGenerationIntegration::ClearReferenceImages() {
    m_referenceImages.clear();
}

// GameplayAdaptationIntegration implementation
GameplayAdaptationIntegration::GameplayAdaptationIntegration()
    : AIIntegration("GameplayAdaptation", AIIntegrationType::GameplayAdaptation),
      m_adaptationFrequency(60.0f),
      m_timeSinceLastAdaptation(0.0f) {
}

GameplayAdaptationIntegration::~GameplayAdaptationIntegration() {
    Shutdown();
}

bool GameplayAdaptationIntegration::Initialize(const std::string& modelName) {
    // Get model from model manager
    ModelManager* modelManager = ModelManager::GetInstance();
    m_model = modelManager->GetModel(modelName);
    
    if (!m_model) {
        // Try to load the model
        m_model = modelManager->LoadModel(modelName);
        if (!m_model) {
            std::cerr << "Failed to load model: " << modelName << std::endl;
            return false;
        }
    }
    
    m_initialized = true;
    return true;
}

void GameplayAdaptationIntegration::Shutdown() {
    m_model = nullptr;
    m_initialized = false;
}

void GameplayAdaptationIntegration::Update(float deltaTime) {
    // Update adaptation timer
    m_timeSinceLastAdaptation += deltaTime;
    
    // Check if it's time to adapt
    if (m_timeSinceLastAdaptation >= m_adaptationFrequency) {
        m_timeSinceLastAdaptation = 0.0f;
        
        // Process pending requests
        auto it = m_pendingRequests.begin();
        while (it != m_pendingRequests.end()) {
            const auto& request = *it;
            const std::string& playerId = std::get<0>(request);
            AdaptationType type = std::get<1>(request);
            const auto& callback = std::get<2>(request);
            
            // Check if model is ready
            if (m_model && m_model->IsReady()) {
                // Get player data
                auto dataIt = m_playerData.find(playerId);
                if (dataIt != m_playerData.end()) {
                    const auto& playerData = dataIt->second;
                    
                    // Create prompt
                    std::string prompt = "Generate gameplay adaptation for player with the following data:\n\n";
                    for (const auto& data : playerData) {
                        prompt += data + "\n";
                    }
                    
                    prompt += "\nAdaptation type: ";
                    switch (type) {
                        case AdaptationType::Difficulty:
                            prompt += "Difficulty";
                            break;
                        case AdaptationType::Content:
                            prompt += "Content";
                            break;
                        case AdaptationType::Pacing:
                            prompt += "Pacing";
                            break;
                        case AdaptationType::Narrative:
                            prompt += "Narrative";
                            break;
                    }
                    
                    // Generate adaptation
                    std::string adaptation = m_model->Generate(prompt, 0.7f, 1024);
                    
                    // Call callback
                    if (callback) {
                        callback(adaptation);
                    }
                } else {
                    // No player data
                    if (callback) {
                        callback("Error: No data for player " + playerId);
                    }
                }
                
                // Remove request
                it = m_pendingRequests.erase(it);
            } else {
                ++it;
            }
        }
    }
}

void GameplayAdaptationIntegration::AddPlayerData(const std::string& playerId, const std::string& data) {
    m_playerData[playerId].push_back(data);
}

void GameplayAdaptationIntegration::GetAdaptation(const std::string& playerId, AdaptationType type,
                                                std::function<void(const std::string&)> callback) {
    if (!m_initialized) {
        if (callback) {
            callback("Error: Integration not initialized");
        }
        return;
    }
    
    // Add to pending requests
    m_pendingRequests.push_back(std::make_tuple(playerId, type, callback));
}

void GameplayAdaptationIntegration::ClearPlayerData(const std::string& playerId) {
    m_playerData.erase(playerId);
}

// AIIntegrationManager implementation
AIIntegrationManager::AIIntegrationManager() {
}

AIIntegrationManager::~AIIntegrationManager() {
    Shutdown();
}

bool AIIntegrationManager::Initialize() {
    // Create and register default integrations
    auto codeGeneration = std::make_shared<CodeGenerationIntegration>();
    if (!codeGeneration->Initialize("starcoder-2")) {
        return false;
    }
    RegisterIntegration(codeGeneration);
    
    auto assetGeneration = std::make_shared<AssetGenerationIntegration>();
    if (!assetGeneration->Initialize("stable-diffusion-3")) {
        return false;
    }
    RegisterIntegration(assetGeneration);
    
    auto gameplayAdaptation = std::make_shared<GameplayAdaptationIntegration>();
    if (!gameplayAdaptation->Initialize("llama-3")) {
        return false;
    }
    RegisterIntegration(gameplayAdaptation);
    
    return true;
}

void AIIntegrationManager::Shutdown() {
    for (auto& pair : m_integrations) {
        pair.second->Shutdown();
    }
    m_integrations.clear();
}

void AIIntegrationManager::Update(float deltaTime) {
    for (auto& pair : m_integrations) {
        pair.second->Update(deltaTime);
    }
}

void AIIntegrationManager::RegisterIntegration(std::shared_ptr<AIIntegration> integration) {
    if (integration) {
        m_integrations[integration->GetName()] = integration;
    }
}

void AIIntegrationManager::UnregisterIntegration(const std::string& name) {
    auto it = m_integrations.find(name);
    if (it != m_integrations.end()) {
        it->second->Shutdown();
        m_integrations.erase(it);
    }
}

std::shared_ptr<AIIntegration> AIIntegrationManager::GetIntegration(const std::string& name) const {
    auto it = m_integrations.find(name);
    if (it != m_integrations.end()) {
        return it->second;
    }
    
    return nullptr;
}

std::vector<std::shared_ptr<AIIntegration>> AIIntegrationManager::GetIntegrations() const {
    std::vector<std::shared_ptr<AIIntegration>> integrations;
    for (const auto& pair : m_integrations) {
        integrations.push_back(pair.second);
    }
    
    return integrations;
}

std::vector<std::shared_ptr<AIIntegration>> AIIntegrationManager::GetIntegrationsByType(AIIntegrationType type) const {
    std::vector<std::shared_ptr<AIIntegration>> integrations;
    for (const auto& pair : m_integrations) {
        if (pair.second->GetType() == type) {
            integrations.push_back(pair.second);
        }
    }
    
    return integrations;
}

std::shared_ptr<CodeGenerationIntegration> AIIntegrationManager::GetCodeGenerationIntegration() const {
    auto it = m_integrations.find("CodeGeneration");
    if (it != m_integrations.end()) {
        return std::dynamic_pointer_cast<CodeGenerationIntegration>(it->second);
    }
    
    return nullptr;
}

std::shared_ptr<AssetGenerationIntegration> AIIntegrationManager::GetAssetGenerationIntegration() const {
    auto it = m_integrations.find("AssetGeneration");
    if (it != m_integrations.end()) {
        return std::dynamic_pointer_cast<AssetGenerationIntegration>(it->second);
    }
    
    return nullptr;
}

std::shared_ptr<GameplayAdaptationIntegration> AIIntegrationManager::GetGameplayAdaptationIntegration() const {
    auto it = m_integrations.find("GameplayAdaptation");
    if (it != m_integrations.end()) {
        return std::dynamic_pointer_cast<GameplayAdaptationIntegration>(it->second);
    }
    
    return nullptr;
}

} // namespace Integration
} // namespace AI
} // namespace Engine
