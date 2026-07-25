#include "gameplay/entity/entity.h"
#include <algorithm>
#include <cassert>

namespace Engine {
namespace Gameplay {

// Component implementation
Component::Component(Entity* owner)
    : m_owner(owner), m_enabled(true) {
}

void Component::SetEnabled(bool enabled) {
    if (m_enabled != enabled) {
        m_enabled = enabled;
        if (m_enabled) {
            OnEnable();
        } else {
            OnDisable();
        }
    }
}

// Entity implementation
Entity::Entity(EntityId id, World* world)
    : m_id(id), m_world(world), m_active(true) {
}

Entity::~Entity() {
    // Clear all components
    m_components.clear();
}

std::vector<ComponentHandle> Entity::GetAllComponents() const {
    std::vector<ComponentHandle> components;
    components.reserve(m_components.size());
    
    for (const auto& pair : m_components) {
        components.emplace_back(pair.second.get(), const_cast<Entity*>(this));
    }
    
    return components;
}

void Entity::Update(float deltaTime) {
    if (!m_active) {
        return;
    }
    
    for (auto& pair : m_components) {
        Component* component = pair.second.get();
        if (component->IsEnabled()) {
            component->Update(deltaTime);
        }
    }
}

void Entity::SetActive(bool active) {
    if (m_active != active) {
        m_active = active;
        
        // Enable/disable all components
        for (auto& pair : m_components) {
            Component* component = pair.second.get();
            if (m_active) {
                if (component->IsEnabled()) {
                    component->OnEnable();
                }
            } else {
                if (component->IsEnabled()) {
                    component->OnDisable();
                }
            }
        }
    }
}

} // namespace Gameplay
} // namespace Engine
