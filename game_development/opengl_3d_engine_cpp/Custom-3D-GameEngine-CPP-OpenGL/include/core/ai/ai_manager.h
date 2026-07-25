#pragma once

#include "ai_types.h"
#include <memory>
#include <functional>

namespace Engine {
namespace AI {

class AIManager {
public:
    static AIManager& Get();
    
    bool Initialize();
    void Shutdown();
    
    // Model management
    bool LoadModel(const AIModelConfig& config);
    void UnloadModel(const std::string& modelName);
    
    // Inference execution
    template<typename T>
    bool Execute(const std::string& modelName, 
                const T& input,
                const AIRequestParams& params,
                std::function<void(const T&)> callback);
    
    // System status
    AIMetrics GetMetrics() const;
    bool IsModelLoaded(const std::string& modelName) const;
    float GetGPUMemoryUsage() const;

private:
    AIManager() = default;
    ~AIManager() = default;
    
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace AI
} // namespace Engine
