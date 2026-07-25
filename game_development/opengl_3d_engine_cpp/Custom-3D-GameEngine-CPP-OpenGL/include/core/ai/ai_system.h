#pragma once

#include <memory>
#include <string>
#include <functional>

namespace Engine {
namespace AI {

struct AIModelDesc {
    const char* modelPath;
    const char* modelType;  // "code", "asset", "behavior", etc.
    bool enableGPU = true;
    size_t memoryBudgetMB = 1024;
};

struct GenerationRequest {
    std::string prompt;
    std::string type;  // "code", "asset", "world", etc.
    float creativity = 0.7f;
    float quality = 0.8f;
    std::function<void(const std::string&)> callback;
};

class IAIModel {
public:
    virtual ~IAIModel() = default;
    virtual bool Initialize(const AIModelDesc& desc) = 0;
    virtual void Shutdown() = 0;
    virtual bool Generate(const GenerationRequest& request) = 0;
    virtual float GetProgress() const = 0;
};

class IAISystem {
public:
    virtual ~IAISystem() = default;
    virtual bool Initialize() = 0;
    virtual void Shutdown() = 0;
    virtual void Update(float deltaTime) = 0;
    
    virtual std::shared_ptr<IAIModel> LoadModel(const AIModelDesc& desc) = 0;
    virtual void UnloadModel(const char* modelType) = 0;
    
    virtual bool GenerateCode(const std::string& prompt, 
                            std::function<void(const std::string&)> callback) = 0;
    virtual bool GenerateAsset(const std::string& prompt,
                             const std::string& assetType,
                             std::function<void(const std::string&)> callback) = 0;
};

} // namespace AI
} // namespace Engine
