#include "ai/core/model_manager.h"
#include <iostream>
#include <cassert>

namespace Engine {
namespace AI {

// Forward declarations of concrete model implementations
class ONNXModel;
class TensorFlowModel;
class CustomModel;

ModelManager::ModelManager()
    : m_nextHandle(1) {
}

ModelManager::~ModelManager() {
    // Unload all models
    std::vector<uint32_t> modelHandles;
    
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        for (const auto& pair : m_models) {
            modelHandles.push_back(pair.first);
        }
    }
    
    for (uint32_t handle : modelHandles) {
        UnloadModel(handle);
    }
}

uint32_t ModelManager::LoadModel(const std::string& modelName, 
                               const std::string& modelType,
                               const std::string& modelPath,
                               bool useGPU,
                               int32_t deviceId) {
    // Create model configuration
    ModelConfig config;
    config.modelPath = modelPath;
    config.modelType = modelType;
    config.useGPU = useGPU;
    config.deviceId = deviceId;
    config.maxBatchSize = 1;
    config.maxCacheSize = 1024 * 1024 * 128; // 128 MB cache by default
    
    return LoadModelWithConfig(modelName, config);
}

uint32_t ModelManager::LoadModelWithConfig(const std::string& modelName, const ModelConfig& config) {
    // Check if model with the same name already exists
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        auto it = m_nameToHandle.find(modelName);
        if (it != m_nameToHandle.end()) {
            std::cerr << "Model with name '" << modelName << "' already exists" << std::endl;
            return 0;
        }
    }
    
    // Create model instance
    std::unique_ptr<IAIModel> model = CreateModelInstance(config.modelType);
    if (!model) {
        std::cerr << "Failed to create model instance for type '" << config.modelType << "'" << std::endl;
        return 0;
    }
    
    // Initialize model
    if (!model->Initialize(config)) {
        std::cerr << "Failed to initialize model '" << modelName << "'" << std::endl;
        return 0;
    }
    
    // Generate handle and store model
    uint32_t handle;
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        handle = m_nextHandle++;
        
        ModelInfo info;
        info.name = modelName;
        info.type = config.modelType;
        info.model = std::move(model);
        
        m_models[handle] = std::move(info);
        m_nameToHandle[modelName] = handle;
    }
    
    return handle;
}

bool ModelManager::UnloadModel(uint32_t modelHandle) {
    std::lock_guard<std::mutex> lock(m_mutex);
    
    auto it = m_models.find(modelHandle);
    if (it == m_models.end()) {
        return false;
    }
    
    // Remove from name-to-handle map
    m_nameToHandle.erase(it->second.name);
    
    // Remove from models map
    m_models.erase(it);
    
    return true;
}

IAIModel* ModelManager::GetModel(uint32_t modelHandle) {
    std::lock_guard<std::mutex> lock(m_mutex);
    
    auto it = m_models.find(modelHandle);
    if (it == m_models.end()) {
        return nullptr;
    }
    
    return it->second.model.get();
}

IAIModel* ModelManager::GetModelByName(const std::string& modelName) {
    uint32_t handle = GetModelHandle(modelName);
    if (handle == 0) {
        return nullptr;
    }
    
    return GetModel(handle);
}

uint32_t ModelManager::GetModelHandle(const std::string& modelName) {
    std::lock_guard<std::mutex> lock(m_mutex);
    
    auto it = m_nameToHandle.find(modelName);
    if (it == m_nameToHandle.end()) {
        return 0;
    }
    
    return it->second;
}

bool ModelManager::IsModelLoaded(uint32_t modelHandle) {
    std::lock_guard<std::mutex> lock(m_mutex);
    return m_models.find(modelHandle) != m_models.end();
}

bool ModelManager::IsModelLoadedByName(const std::string& modelName) {
    std::lock_guard<std::mutex> lock(m_mutex);
    return m_nameToHandle.find(modelName) != m_nameToHandle.end();
}

void ModelManager::Update(float deltaTime) {
    std::vector<IAIModel*> models;
    
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        models.reserve(m_models.size());
        for (const auto& pair : m_models) {
            models.push_back(pair.second.model.get());
        }
    }
    
    for (IAIModel* model : models) {
        model->Update(deltaTime);
    }
}

std::unique_ptr<IAIModel> ModelManager::CreateModelInstance(const std::string& modelType) {
    // Create model instance based on type
    if (modelType == "onnx") {
        // return std::make_unique<ONNXModel>();
        // Placeholder until ONNXModel is implemented
        std::cerr << "ONNX model type not implemented yet" << std::endl;
        return nullptr;
    } else if (modelType == "tensorflow") {
        // return std::make_unique<TensorFlowModel>();
        // Placeholder until TensorFlowModel is implemented
        std::cerr << "TensorFlow model type not implemented yet" << std::endl;
        return nullptr;
    } else if (modelType == "custom") {
        // return std::make_unique<CustomModel>();
        // Placeholder until CustomModel is implemented
        std::cerr << "Custom model type not implemented yet" << std::endl;
        return nullptr;
    } else {
        std::cerr << "Unknown model type: " << modelType << std::endl;
        return nullptr;
    }
}

} // namespace AI
} // namespace Engine
