#pragma once

#include <vector>
#include <memory>
#include <unordered_map>
#include <string>
#include "gameplay/entity/entity.h"

namespace Engine {
namespace Gameplay {

/**
 * @brief World class that manages entities and systems
 * 
 * The World class is responsible for managing entities and systems,
 * and provides functionality for creating, destroying, and querying entities.
 */
class World {
public:
    /**
     * @brief Constructor
     * 
     * @param name World name
     */
    explicit World(const std::string& name);
    
    /**
     * @brief Destructor
     */
    ~World();
    
    /**
     * @brief Create a new entity
     * 
     * @param name Entity name (optional)
     * @return Pointer to the created entity
     */
    Entity* CreateEntity(const std::string& name = "");
    
    /**
     * @brief Destroy an entity
     * 
     * @param entityId ID of the entity to destroy
     * @return True if entity was destroyed, false otherwise
     */
    bool DestroyEntity(EntityId entityId);
    
    /**
     * @brief Destroy an entity
     * 
     * @param entity Pointer to the entity to destroy
     * @return True if entity was destroyed, false otherwise
     */
    bool DestroyEntity(Entity* entity);
    
    /**
     * @brief Get an entity by ID
     * 
     * @param entityId Entity ID
     * @return Pointer to the entity, or nullptr if not found
     */
    Entity* GetEntity(EntityId entityId) const;
    
    /**
     * @brief Get an entity by name
     * 
     * @param name Entity name
     * @return Pointer to the entity, or nullptr if not found
     */
    Entity* GetEntityByName(const std::string& name) const;
    
    /**
     * @brief Get all entities
     * 
     * @return Vector of entity pointers
     */
    std::vector<Entity*> GetAllEntities() const;
    
    /**
     * @brief Get entities with a specific component
     * 
     * @tparam T Component type
     * @return Vector of entity pointers
     */
    template<typename T>
    std::vector<Entity*> GetEntitiesWithComponent() const {
        std::vector<Entity*> result;
        for (const auto& pair : m_entities) {
            if (pair.second->HasComponent<T>()) {
                result.push_back(pair.second.get());
            }
        }
        return result;
    }
    
    /**
     * @brief Update the world
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);
    
    /**
     * @brief Get world name
     * 
     * @return World name
     */
    const std::string& GetName() const { return m_name; }
    
    /**
     * @brief Set world name
     * 
     * @param name World name
     */
    void SetName(const std::string& name) { m_name = name; }
    
    /**
     * @brief Get entity count
     * 
     * @return Number of entities in the world
     */
    size_t GetEntityCount() const { return m_entities.size(); }

private:
    /**
     * @brief Generate a unique entity ID
     * 
     * @return Unique entity ID
     */
    EntityId GenerateEntityId();

private:
    std::string m_name;
    std::unordered_map<EntityId, std::unique_ptr<Entity>> m_entities;
    std::unordered_map<std::string, Entity*> m_entityNames;
    EntityId m_nextEntityId;
};

} // namespace Gameplay
} // namespace Engine
