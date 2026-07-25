#pragma once

#include <memory>
#include <string>
#include <vector>
#include <functional>

namespace Engine {
namespace AI {

struct AIModelConfig {
    bool useGPU = true;
    bool useLocalModels = true;
    std::string provider = "internal";
    std::string modelPath;
    uint32_t maxBatchSize = 1;
    float memoryLimit = 2048.0f; // MB
};

class AICore {
public:
    static AICore& Get();
    
    bool Initialize(const AIModelConfig& config);
    void Shutdown();
    
    // Model management
    uint32_t LoadModel(const std::string& name, const std::string& type);
    void UnloadModel(uint32_t handle);
    
    // Inference
    InferenceResult RunInference(uint32_t modelHandle, 
                               const InferenceInputs& inputs,
                               const InferenceOptions& options = {});
                               
    uint32_t RunInferenceAsync(uint32_t modelHandle,
                              const InferenceInputs& inputs,
                              std::function<void(const InferenceResult&)> callback);

private:
    AICore() = default;
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace AI
} // namespace Engine
