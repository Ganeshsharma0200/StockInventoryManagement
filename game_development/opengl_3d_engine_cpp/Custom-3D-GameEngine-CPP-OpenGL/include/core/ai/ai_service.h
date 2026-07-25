#pragma once

#include "ai_types.h"
#include <string>
#include <functional>

namespace Engine {
namespace AI {

class IAIService {
public:
    virtual ~IAIService() = default;
    
    virtual bool Initialize(const AIModelConfig& config) = 0;
    virtual void Shutdown() = 0;
    
    virtual bool IsAvailable() const = 0;
    virtual const char* GetProviderName() const = 0;
    
    virtual void ExecuteAsync(const std::string& prompt,
                            const AIRequestParams& params,
                            std::function<void(const std::string&)> callback) = 0;
                            
    virtual void CancelRequest(uint32_t requestId) = 0;
    virtual float GetUsage() const = 0;
    
protected:
    virtual void OnError(const std::string& error) = 0;
    virtual void OnWarning(const std::string& warning) = 0;
};

} // namespace AI
} // namespace Engine
