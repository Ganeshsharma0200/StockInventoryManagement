#pragma once

#include <memory>
#include <string>
#include <vector>

namespace Engine {

// Forward declarations
class System;
class Module;
class Plugin;

/**
 * @brief Base interface for all engine systems
 */
class ISystem {
public:
    virtual ~ISystem() = default;
    virtual bool Initialize() = 0;
    virtual void Shutdown() = 0;
    virtual void Update(float deltaTime) = 0;
    virtual const char* GetName() const = 0;
};

/**
 * @brief Core engine singleton that manages all systems
 */
class EngineCore {
public:
    static EngineCore& Get();
    
    bool Initialize();
    void Shutdown();
    void Update(float deltaTime);
    
    template<typename T>
    T* GetSystem() const;
    
    bool RegisterSystem(std::unique_ptr<ISystem> system);
    void UnregisterSystem(const char* systemName);

private:
    EngineCore() = default;
    ~EngineCore() = default;
    
    std::vector<std::unique_ptr<ISystem>> m_systems;
    bool m_initialized = false;
};

} // namespace Engine
