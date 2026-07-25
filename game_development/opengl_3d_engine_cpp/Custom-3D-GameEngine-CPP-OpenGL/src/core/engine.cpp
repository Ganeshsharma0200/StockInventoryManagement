#include "core/engine.h"
#include "platform/platform_system.h"
#include <vector>
#include <unordered_map>
#include <algorithm>

namespace Engine {

struct Engine::Impl {
    // Core systems managed by the engine
    std::vector<std::unique_ptr<ISystem>> systems;
    
    // Quick lookup for systems by name
    std::unordered_map<std::string, ISystem*> systemLookup;
};

// Singleton instance accessor
Engine& Engine::Get() {
    static Engine instance;
    return instance;
}

bool Engine::Initialize() {
    // Prevent double initialization
    if (m_initialized) return true;
    
    m_impl = std::make_unique<Impl>();
    
    // Register core systems
    RegisterSystem<Platform::PlatformSystem>();
    
    // Initialize systems in priority order
    std::sort(m_impl->systems.begin(), m_impl->systems.end(),
        [](const auto& a, const auto& b) {
            return a->GetPriority() < b->GetPriority();
        });
    
    for (auto& system : m_impl->systems) {
        if (!system->Initialize()) {
            return false;
        }
    }
    
    m_initialized = true;
    return true;
}

void Engine::Shutdown() {
    if (!m_initialized) return;
    
    // Shutdown in reverse order
    for (auto it = m_impl->systems.rbegin(); it != m_impl->systems.rend(); ++it) {
        (*it)->Shutdown();
    }
    
    m_impl->systems.clear();
    m_impl->systemLookup.clear();
    m_impl.reset();
    m_initialized = false;
}

void Engine::Update(float deltaTime) {
    for (auto& system : m_impl->systems) {
        system->Update(deltaTime);
    }
}

template<typename T>
T* Engine::RegisterSystem() {
    // Create and register a new system of type T
    auto system = std::make_unique<T>();
    auto* ptr = system.get();
    m_impl->systemLookup[ptr->GetName()] = ptr;
    m_impl->systems.push_back(std::move(system));
    return ptr;
}

template<typename T>
T* Engine::GetSystem() const {
    for (auto& system : m_impl->systems) {
        if (auto typed = dynamic_cast<T*>(system.get())) {
            return typed;
        }
    }
    return nullptr;
}

} // namespace Engine
