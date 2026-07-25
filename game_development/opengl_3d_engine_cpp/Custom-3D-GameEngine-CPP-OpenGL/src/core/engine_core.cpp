#include "core/engine_core.h"
#include <algorithm>
#include <cassert>

namespace Engine {

EngineCore& EngineCore::Get() {
    static EngineCore instance;
    return instance;
}

bool EngineCore::Initialize() {
    if (m_initialized) {
        return true;
    }
    
    // Initialize all systems in dependency order
    for (auto& system : m_systems) {
        if (!system->Initialize()) {
            return false;
        }
    }
    
    m_initialized = true;
    return true;
}

void EngineCore::Shutdown() {
    if (!m_initialized) {
        return;
    }
    
    // Shutdown systems in reverse order
    for (auto it = m_systems.rbegin(); it != m_systems.rend(); ++it) {
        (*it)->Shutdown();
    }
    
    m_systems.clear();
    m_initialized = false;
}

void EngineCore::Update(float deltaTime) {
    assert(m_initialized && "Engine not initialized!");
    
    // Update all systems
    for (auto& system : m_systems) {
        system->Update(deltaTime);
    }
}

bool EngineCore::RegisterSystem(std::unique_ptr<ISystem> system) {
    if (!system) {
        return false;
    }
    
    // Check for duplicate system
    auto it = std::find_if(m_systems.begin(), m_systems.end(),
        [&](const auto& sys) {
            return strcmp(sys->GetName(), system->GetName()) == 0;
        });
        
    if (it != m_systems.end()) {
        return false;
    }
    
    m_systems.push_back(std::move(system));
    return true;
}

void EngineCore::UnregisterSystem(const char* systemName) {
    auto it = std::remove_if(m_systems.begin(), m_systems.end(),
        [&](const auto& system) {
            return strcmp(system->GetName(), systemName) == 0;
        });
        
    if (it != m_systems.end()) {
        m_systems.erase(it, m_systems.end());
    }
}

template<typename T>
T* EngineCore::GetSystem() const {
    for (const auto& system : m_systems) {
        if (auto typed = dynamic_cast<T*>(system.get())) {
            return typed;
        }
    }
    return nullptr;
}

} // namespace Engine
