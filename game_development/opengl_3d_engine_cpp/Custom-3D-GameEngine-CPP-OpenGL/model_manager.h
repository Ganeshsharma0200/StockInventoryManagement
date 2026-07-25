#pragma once

#include "ai/core/model.h"
#include <memory>
#include <unordered_map>
#include <mutex>
#include <string>

namespace Engine {
namespace AI {

/**
 * @brief Manager for AI models
 * 
 * This class manages the lifecycle of AI models, including loading,
 * unloading, and accessing models. It supports different model types
 * and provides a unified interface for model operations.
 */
class ModelManager {
public:
    /**
     * @brief Constructor
     */
    ModelManager();
    
    /**
     * @brief Destructor
     */
    ~ModelManager();
    
    /**
     * @brief Load a model
     * 
     * @param modelName Name of the model
     * @param modelType Type of the model (e.g., "onnx", "tensorflow", "custom")
     * @param modelPath Path to the model file
     * @param useGPU Whether to use GPU acceleration
     * @param deviceId Device ID for GPU acceleration
     * @return Handle to the loaded model, or 0 if loading failed
     */
    uint32_t LoadModel(const std::string& modelName, 
                      const std::string& modelType,
                      const std::string& modelPath,
                      bool useGPU = true,
                      int32_t deviceId = 0);
    
    /**
     * @brief Load a model with custom configuration
     * 
     * @param modelName Name of the model
     * @param config Model configuration
     * @return Handle to the loaded model, or 0 if loading failed
     */
    uint32_t LoadModelWithConfig(const std::string& modelName, const ModelConfig& config);
    
    /**
     * @brief Unload a model
     * 
     * @param modelHandle Handle to the model
     * @return True if unloading was successful, false otherwise
     */
    bool UnloadModel(uint32_t modelHandle);
    
    /**
     * @brief Get a model by handle
     * 
     * @param modelHandle Handle to the model
     * @return Pointer to the model, or nullptr if not found
     */
    IAIModel* GetModel(uint32_t modelHandle);
    
    /**
     * @brief Get a model by name
     * 
     * @param modelName Name of the model
     * @return Pointer to the model, or nullptr if not found
     */
    IAIModel* GetModelByName(const std::string& modelName);
    
    /**
     * @brief Get model handle by name
     * 
     * @param modelName Name of the model
     * @return Handle to the model, or 0 if not found
     */
    uint32_t GetModelHandle(const std::string& modelName);
    
    /**
     * @brief Check if a model is loaded
     * 
     * @param modelHandle Handle to the model
     * @return True if the model is loaded, false otherwise
     */
    bool IsModelLoaded(uint32_t modelHandle);
    
    /**
     * @brief Check if a model is loaded by name
     * 
     * @param modelName Name of the model
     * @return True if the model is loaded, false otherwise
     */
    bool IsModelLoadedByName(const std::string& modelName);
    
    /**
     * @brief Update all models
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);

private:
    /**
     * @brief Create a model instance based on type
     * 
     * @param modelType Type of the model
     * @return Unique pointer to the created model
     */
    std::unique_ptr<IAIModel> CreateModelInstance(const std::string& modelType);

private:
    struct ModelInfo {
        std::string name;
        std::string type;
        std::unique_ptr<IAIModel> model;
    };
    
    std::unordered_map<uint32_t, ModelInfo> m_models;
    std::unordered_map<std::string, uint32_t> m_nameToHandle;
    uint32_t m_nextHandle;
    std::mutex m_mutex;
};

} // namespace AI
} // namespace Engine
