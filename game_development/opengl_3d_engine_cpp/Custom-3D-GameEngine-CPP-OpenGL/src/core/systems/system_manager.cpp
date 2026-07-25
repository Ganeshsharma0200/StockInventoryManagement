#include "core/systems/system_manager.h"
#include <algorithm>
#include <cassert>

namespace Engine {

SystemManager& SystemManager::Get() {
    static SystemManager instance;
    return instance;
}

template<typename T>
T* SystemManager::RegisterSystem() {
    static_assert(std::is_base_of<ISystem, T>::value, "T must derive from ISystem");
    
    auto typeIndex = std::type_index(typeid(T));
    if (m_systemLookup.find(typeIndex) != m_systemLookup.end()) {
        return static_cast<T*>(m_systemLookup[typeIndex]);
    }
    
    auto system = std::make_unique<T>();
    auto* ptr = system.get();
    m_systems.push_back(std::move(system));
    m_systemLookup[typeIndex] = ptr;
    
    // Sort systems by priority
    std::sort(m_systems.begin(), m_systems.end(),
        [](const auto& a, const auto& b) {
            return a->GetPriority() < b->GetPriority();
        });
    
    return ptr;
}

template<typename T>
T* SystemManager::GetSystem() const {
    auto typeIndex = std::type_index(typeid(T));
    auto it = m_systemLookup.find(typeIndex);
    return it != m_systemLookup.end() ? static_cast<T*>(it->second) : nullptr;
}

bool SystemManager::InitializeAll() {
    if (m_initialized) return true;
    
    for (auto& system : m_systems) {
        if (!system->Initialize()) {
            return false;
        }
    }
    
    m_initialized = true;
    return true;
}

void SystemManager::ShutdownAll() {
    if (!m_initialized) return;
    
    for (auto it = m_systems.rbegin(); it != m_systems.rend(); ++it) {
        (*it)->Shutdown();
    }
    
    m_systems.clear();
    m_systemLookup.clear();
    m_initialized = false;
}

void SystemManager::UpdateAll(float deltaTime) {
    assert(m_initialized && "Systems not initialized!");
    
    for (auto& system : m_systems) {
        system->Update(deltaTime);
    }
}

void SystemManager::FixedUpdateAll(float fixedDeltaTime) {
    assert(m_initialized && "Systems not initialized!");
    
    for (auto& system : m_systems) {
        system->FixedUpdate(fixedDeltaTime);
    }
}

} // namespace Engine
