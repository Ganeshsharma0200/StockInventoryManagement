#pragma once

#include <string>
#include <vector>
#include <memory>
#include <functional>
#include <unordered_map>
#include "core/memory/allocator.h"
#include "ai/core/model.h"

namespace Engine {
namespace AI {
namespace Integration {

/**
 * @brief AI integration type
 */
enum class AIIntegrationType {
    CodeGeneration,
    AssetGeneration,
    GameplayAdaptation,
    ContentGeneration,
    PerformanceOptimization
};

/**
 * @brief AI integration interface
 * 
 * Base class for all AI integrations in the engine.
 */
class AIIntegration {
public:
    /**
     * @brief Constructor
     * 
     * @param name Integration name
     * @param type Integration type
     */
    AIIntegration(const std::string& name, AIIntegrationType type);
    
    /**
     * @brief Destructor
     */
    virtual ~AIIntegration();
    
    /**
     * @brief Get integration name
     * 
     * @return Integration name
     */
    const std::string& GetName() const { return m_name; }
    
    /**
     * @brief Get integration type
     * 
     * @return Integration type
     */
    AIIntegrationType GetType() const { return m_type; }
    
    /**
     * @brief Initialize the integration
     * 
     * @param modelName Model name to use
     * @return True if initialization succeeded, false otherwise
     */
    virtual bool Initialize(const std::string& modelName) = 0;
    
    /**
     * @brief Shutdown the integration
     */
    virtual void Shutdown() = 0;
    
    /**
     * @brief Update the integration
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) = 0;
    
    /**
     * @brief Check if the integration is initialized
     * 
     * @return True if initialized, false otherwise
     */
    bool IsInitialized() const { return m_initialized; }
    
    /**
     * @brief Set the model to use
     * 
     * @param model AI model
     */
    void SetModel(std::shared_ptr<Model> model) { m_model = model; }
    
    /**
     * @brief Get the current model
     * 
     * @return AI model
     */
    std::shared_ptr<Model> GetModel() const { return m_model; }

protected:
    std::string m_name;
    AIIntegrationType m_type;
    bool m_initialized;
    std::shared_ptr<Model> m_model;
};

/**
 * @brief Code generation integration
 * 
 * This integration provides code generation capabilities.
 */
class CodeGenerationIntegration : public AIIntegration {
public:
    /**
     * @brief Constructor
     */
    CodeGenerationIntegration();
    
    /**
     * @brief Destructor
     */
    ~CodeGenerationIntegration() override;
    
    /**
     * @brief Initialize the integration
     * 
     * @param modelName Model name to use
     * @return True if initialization succeeded, false otherwise
     */
    bool Initialize(const std::string& modelName) override;
    
    /**
     * @brief Shutdown the integration
     */
    void Shutdown() override;
    
    /**
     * @brief Update the integration
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime) override;
    
    /**
     * @brief Generate code from a description
     * 
     * @param description Natural language description
     * @param language Programming language
     * @param callback Callback function to receive the generated code
     */
    void GenerateCode(const std::string& description, const std::string& language, 
                     std::function<void(const std::string&)> callback);
    
    /**
     * @brief Generate a class from a description
     * 
     * @param description Natural language description
     * @param language Programming language
     * @param callback Callback function to receive the generated code
     */
    void GenerateClass(const std::string& description, const std::string& language,
                      std::function<void(const std::string&)> callback);
    
    /**
     * @brief Generate a function from a description
     * 
     * @param description Natural language description
     * @param language Programming language
     * @param callback Callback function to receive the generated code
     */
    void GenerateFunction(const std::string& description, const std::string& language,
                         std::function<void(const std::string&)> callback);
    
    /**
     * @brief Set temperature parameter
     * 
     * @param temperature Temperature (0.0 to 1.0)
     */
    void SetTemperature(float temperature) { m_temperature = temperature; }
    
    /**
     * @brief Get temperature parameter
     * 
     * @return Temperature
     */
    float GetTemperature() const { return m_temperature; }
    
    /**
     * @brief Set max tokens parameter
     * 
     * @param maxTokens Maximum number of tokens
     */
    void SetMaxTokens(int maxTokens) { m_maxTokens = maxTokens; }
    
    /**
     * @brief Get max tokens parameter
     * 
     * @return Maximum number of tokens
     */
    int GetMaxTokens() const { return m_maxTokens; }

private:
    float m_temperature;
    int m_maxTokens;
    std::vector<std::pair<std::string, std::function<void(const std::string&)>>> m_pendingRequests;
};

/**
 * @brief Asset generation integration
 * 
 * This integration provides asset generation capabilities.
 */
class AssetGenerationIntegration : public AIIntegration {
public:
    /**
     * @brief Asset type enumeration
     */
    enum class AssetType {
        Texture,
        Model,
        Sound,
        Animation
    };
    
    /**
     * @brief Constructor
     */
    AssetGenerationIntegration();
    
    /**
     * @brief Destructor
     */
    ~AssetGenerationIntegration() override;
    
    /**
     * @brief Initialize the integration
     * 
     * @param modelName Model name to use
     * @return True if initialization succeeded, false otherwise
     */
    bool Initialize(const std::string& modelName) override;
    
    /**
     * @brief Shutdown the integration
     */
    void Shutdown() override;
    
    /**
     * @brief Update the integration
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime) override;
    
    /**
     * @brief Generate an asset from a description
     * 
     * @param description Natural language description
     * @param type Asset type
     * @param outputPath Output file path
     * @param callback Callback function to receive the result
     */
    void GenerateAsset(const std::string& description, AssetType type, const std::string& outputPath,
                      std::function<void(bool)> callback);
    
    /**
     * @brief Add a reference image
     * 
     * @param path Image file path
     */
    void AddReferenceImage(const std::string& path);
    
    /**
     * @brief Clear reference images
     */
    void ClearReferenceImages();
    
    /**
     * @brief Get reference images
     * 
     * @return Vector of image file paths
     */
    const std::vector<std::string>& GetReferenceImages() const { return m_referenceImages; }
    
    /**
     * @brief Set guidance scale parameter
     * 
     * @param scale Guidance scale
     */
    void SetGuidanceScale(float scale) { m_guidanceScale = scale; }
    
    /**
     * @brief Get guidance scale parameter
     * 
     * @return Guidance scale
     */
    float GetGuidanceScale() const { return m_guidanceScale; }
    
    /**
     * @brief Set number of inference steps
     * 
     * @param steps Number of steps
     */
    void SetSteps(int steps) { m_steps = steps; }
    
    /**
     * @brief Get number of inference steps
     * 
     * @return Number of steps
     */
    int GetSteps() const { return m_steps; }

private:
    float m_guidanceScale;
    int m_steps;
    std::vector<std::string> m_referenceImages;
    std::vector<std::tuple<std::string, AssetType, std::string, std::function<void(bool)>>> m_pendingRequests;
};

/**
 * @brief Gameplay adaptation integration
 * 
 * This integration provides gameplay adaptation capabilities.
 */
class GameplayAdaptationIntegration : public AIIntegration {
public:
    /**
     * @brief Adaptation type enumeration
     */
    enum class AdaptationType {
        Difficulty,
        Content,
        Pacing,
        Narrative
    };
    
    /**
     * @brief Constructor
     */
    GameplayAdaptationIntegration();
    
    /**
     * @brief Destructor
     */
    ~GameplayAdaptationIntegration() override;
    
    /**
     * @brief Initialize the integration
     * 
     * @param modelName Model name to use
     * @return True if initialization succeeded, false otherwise
     */
    bool Initialize(const std::string& modelName) override;
    
    /**
     * @brief Shutdown the integration
     */
    void Shutdown() override;
    
    /**
     * @brief Update the integration
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime) override;
    
    /**
     * @brief Add player data
     * 
     * @param playerId Player ID
     * @param data Player data
     */
    void AddPlayerData(const std::string& playerId, const std::string& data);
    
    /**
     * @brief Get adaptation for a player
     * 
     * @param playerId Player ID
     * @param type Adaptation type
     * @param callback Callback function to receive the adaptation
     */
    void GetAdaptation(const std::string& playerId, AdaptationType type,
                      std::function<void(const std::string&)> callback);
    
    /**
     * @brief Clear player data
     * 
     * @param playerId Player ID
     */
    void ClearPlayerData(const std::string& playerId);
    
    /**
     * @brief Set adaptation frequency
     * 
     * @param frequency Adaptation frequency in seconds
     */
    void SetAdaptationFrequency(float frequency) { m_adaptationFrequency = frequency; }
    
    /**
     * @brief Get adaptation frequency
     * 
     * @return Adaptation frequency in seconds
     */
    float GetAdaptationFrequency() const { return m_adaptationFrequency; }

private:
    float m_adaptationFrequency;
    float m_timeSinceLastAdaptation;
    std::unordered_map<std::string, std::vector<std::string>> m_playerData;
    std::vector<std::tuple<std::string, AdaptationType, std::function<void(const std::string&)>>> m_pendingRequests;
};

/**
 * @brief AI integration manager
 * 
 * This class manages all AI integrations in the engine.
 */
class AIIntegrationManager {
public:
    /**
     * @brief Constructor
     */
    AIIntegrationManager();
    
    /**
     * @brief Destructor
     */
    ~AIIntegrationManager();
    
    /**
     * @brief Initialize the manager
     * 
     * @return True if initialization succeeded, false otherwise
     */
    bool Initialize();
    
    /**
     * @brief Shutdown the manager
     */
    void Shutdown();
    
    /**
     * @brief Update all integrations
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);
    
    /**
     * @brief Register an integration
     * 
     * @param integration Integration to register
     */
    void RegisterIntegration(std::shared_ptr<AIIntegration> integration);
    
    /**
     * @brief Unregister an integration
     * 
     * @param name Integration name
     */
    void UnregisterIntegration(const std::string& name);
    
    /**
     * @brief Get an integration by name
     * 
     * @param name Integration name
     * @return Integration with the given name, or nullptr if not found
     */
    std::shared_ptr<AIIntegration> GetIntegration(const std::string& name) const;
    
    /**
     * @brief Get all integrations
     * 
     * @return Vector of all registered integrations
     */
    std::vector<std::shared_ptr<AIIntegration>> GetIntegrations() const;
    
    /**
     * @brief Get all integrations of a specific type
     * 
     * @param type Integration type
     * @return Vector of integrations of the specified type
     */
    std::vector<std::shared_ptr<AIIntegration>> GetIntegrationsByType(AIIntegrationType type) const;
    
    /**
     * @brief Get the code generation integration
     * 
     * @return Code generation integration, or nullptr if not found
     */
    std::shared_ptr<CodeGenerationIntegration> GetCodeGenerationIntegration() const;
    
    /**
     * @brief Get the asset generation integration
     * 
     * @return Asset generation integration, or nullptr if not found
     */
    std::shared_ptr<AssetGenerationIntegration> GetAssetGenerationIntegration() const;
    
    /**
     * @brief Get the gameplay adaptation integration
     * 
     * @return Gameplay adaptation integration, or nullptr if not found
     */
    std::shared_ptr<GameplayAdaptationIntegration> GetGameplayAdaptationIntegration() const;

private:
    std::unordered_map<std::string, std::shared_ptr<AIIntegration>> m_integrations;
};

} // namespace Integration
} // namespace AI
} // namespace Engine
