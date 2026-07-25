#include "gameplay/world/world.h"
#include <algorithm>
#include <cassert>

namespace Engine {
namespace Gameplay {

World::World(const std::string& name)
    : m_name(name), m_nextEntityId(1) {
}

World::~World() {
    // Clear all entities
    m_entities.clear();
    m_entityNames.clear();
}

Entity* World::CreateEntity(const std::string& name) {
    // Generate a unique entity ID
    EntityId id = GenerateEntityId();
    
    // Create the entity
    auto entity = std::make_unique<Entity>(id, this);
    Entity* entityPtr = entity.get();
    
    // Set entity name
    if (!name.empty()) {
        entityPtr->SetName(name);
        m_entityNames[name] = entityPtr;
    }
    
    // Store the entity
    m_entities[id] = std::move(entity);
    
    return entityPtr;
}

bool World::DestroyEntity(EntityId entityId) {
    auto it = m_entities.find(entityId);
    if (it == m_entities.end()) {
        return false;
    }
    
    // Remove from name map if it has a name
    const std::string& name = it->second->GetName();
    if (!name.empty()) {
        m_entityNames.erase(name);
    }
    
    // Remove from entities map
    m_entities.erase(it);
    
    return true;
}

bool World::DestroyEntity(Entity* entity) {
    if (!entity) {
        return false;
    }
    
    return DestroyEntity(entity->GetId());
}

Entity* World::GetEntity(EntityId entityId) const {
    auto it = m_entities.find(entityId);
    if (it == m_entities.end()) {
        return nullptr;
    }
    
    return it->second.get();
}

Entity* World::GetEntityByName(const std::string& name) const {
    auto it = m_entityNames.find(name);
    if (it == m_entityNames.end()) {
        return nullptr;
    }
    
    return it->second;
}

std::vector<Entity*> World::GetAllEntities() const {
    std::vector<Entity*> entities;
    entities.reserve(m_entities.size());
    
    for (const auto& pair : m_entities) {
        entities.push_back(pair.second.get());
    }
    
    return entities;
}

void World::Update(float deltaTime) {
    // Update all entities
    for (auto& pair : m_entities) {
        pair.second->Update(deltaTime);
    }
}

EntityId World::GenerateEntityId() {
    return m_nextEntityId++;
}

} // namespace Gameplay
} // namespace Engine
