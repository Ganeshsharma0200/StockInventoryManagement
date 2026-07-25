#pragma once

#include <memory>
#include <string>

namespace Engine {

struct EngineConfig {
    bool enableAI = true;
    bool enableTools = true;
    uint32_t numThreads = 4;
    std::string projectPath;
};

class Engine {
public:
    static Engine& Get();
    
    bool Initialize(const EngineConfig& config);
    void Shutdown();
    void Update(float deltaTime);
    
    // Core systems access
    class CoreSystem* GetCoreSystem() const;
    class AISystem* GetAISystem() const;
    class RenderSystem* GetRenderSystem() const;
    class PhysicsSystem* GetPhysicsSystem() const;

private:
    Engine() = default;
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Engine
