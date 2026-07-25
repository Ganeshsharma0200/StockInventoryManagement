#include "gameplay/system/system.h"
#include "gameplay/world/world.h"
#include <algorithm>

namespace Engine {
namespace Gameplay {

System::System(const std::string& name)
    : m_name(name), m_enabled(true), m_world(nullptr) {
}

SystemManager::SystemManager(World* world)
    : m_world(world) {
}

SystemManager::~SystemManager() {
    ShutdownAll();
}

void SystemManager::UpdateSystems(float deltaTime) {
    for (auto& system : m_systems) {
        if (system->IsEnabled()) {
            system->Update(deltaTime);
        }
    }
}

bool SystemManager::InitializeAll() {
    for (auto& system : m_systems) {
        if (!system->Initialize()) {
            return false;
        }
    }
    return true;
}

void SystemManager::ShutdownAll() {
    for (auto& system : m_systems) {
        system->Shutdown();
    }
    m_systems.clear();
}

} // namespace Gameplay
} // namespace Engine
