#pragma once

#include <string>
#include <vector>
#include <memory>
#include "gameplay/entity/entity.h"

namespace Engine {
namespace Gameplay {

/**
 * @brief Base class for all systems
 * 
 * Systems process entities with specific components and implement game logic.
 * They operate on groups of entities rather than individual entities.
 */
class System {
public:
    /**
     * @brief Constructor
     * 
     * @param name System name
     */
    explicit System(const std::string& name);
    
    /**
     * @brief Virtual destructor
     */
    virtual ~System() = default;
    
    /**
     * @brief Initialize the system
     * 
     * @return True if initialization was successful, false otherwise
     */
    virtual bool Initialize() = 0;
    
    /**
     * @brief Shutdown the system
     */
    virtual void Shutdown() = 0;
    
    /**
     * @brief Update the system
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) = 0;
    
    /**
     * @brief Get system name
     * 
     * @return System name
     */
    const std::string& GetName() const { return m_name; }
    
    /**
     * @brief Check if system is enabled
     * 
     * @return True if system is enabled, false otherwise
     */
    bool IsEnabled() const { return m_enabled; }
    
    /**
     * @brief Enable or disable the system
     * 
     * @param enabled Whether to enable or disable the system
     */
    void SetEnabled(bool enabled) { m_enabled = enabled; }
    
    /**
     * @brief Set the world for this system
     * 
     * @param world Pointer to the world
     */
    void SetWorld(World* world) { m_world = world; }
    
    /**
     * @brief Get the world for this system
     * 
     * @return Pointer to the world
     */
    World* GetWorld() const { return m_world; }

protected:
    /**
     * @brief Get entities with specific components
     * 
     * @tparam Components Component types
     * @return Vector of entity pointers
     */
    template<typename... Components>
    std::vector<Entity*> GetEntitiesWithComponents() const {
        std::vector<Entity*> result;
        if (!m_world) {
            return result;
        }
        
        for (Entity* entity : m_world->GetAllEntities()) {
            if (HasComponents<Components...>(entity)) {
                result.push_back(entity);
            }
        }
        
        return result;
    }
    
    /**
     * @brief Check if entity has specific components
     * 
     * @tparam Components Component types
     * @param entity Entity to check
     * @return True if entity has all components, false otherwise
     */
    template<typename First, typename... Rest>
    bool HasComponents(Entity* entity) const {
        return entity->HasComponent<First>() && HasComponents<Rest...>(entity);
    }
    
    /**
     * @brief Base case for HasComponents template recursion
     * 
     * @param entity Entity to check
     * @return Always true
     */
    template<>
    bool HasComponents(Entity* entity) const {
        return true;
    }

protected:
    std::string m_name;
    bool m_enabled;
    World* m_world;
};

/**
 * @brief Manager for systems
 * 
 * The SystemManager class is responsible for managing systems,
 * and provides functionality for adding, removing, and updating systems.
 */
class SystemManager {
public:
    /**
     * @brief Constructor
     * 
     * @param world Pointer to the world
     */
    explicit SystemManager(World* world);
    
    /**
     * @brief Destructor
     */
    ~SystemManager();
    
    /**
     * @brief Add a system
     * 
     * @tparam T System type
     * @param args Arguments to pass to system constructor
     * @return Pointer to the added system
     */
    template<typename T, typename... Args>
    T* AddSystem(Args&&... args) {
        // Check if system already exists
        for (const auto& system : m_systems) {
            if (dynamic_cast<T*>(system.get())) {
                return static_cast<T*>(system.get());
            }
        }
        
        // Create system
        auto system = std::make_unique<T>(std::forward<Args>(args)...);
        T* systemPtr = system.get();
        
        // Set world and initialize
        systemPtr->SetWorld(m_world);
        if (!systemPtr->Initialize()) {
            return nullptr;
        }
        
        // Store system
        m_systems.push_back(std::move(system));
        
        return systemPtr;
    }
    
    /**
     * @brief Get a system by type
     * 
     * @tparam T System type
     * @return Pointer to the system, or nullptr if not found
     */
    template<typename T>
    T* GetSystem() const {
        for (const auto& system : m_systems) {
            if (auto typedSystem = dynamic_cast<T*>(system.get())) {
                return typedSystem;
            }
        }
        return nullptr;
    }
    
    /**
     * @brief Remove a system by type
     * 
     * @tparam T System type
     * @return True if system was removed, false otherwise
     */
    template<typename T>
    bool RemoveSystem() {
        for (auto it = m_systems.begin(); it != m_systems.end(); ++it) {
            if (dynamic_cast<T*>(it->get())) {
                // Shutdown system
                (*it)->Shutdown();
                
                // Remove system
                m_systems.erase(it);
                return true;
            }
        }
        return false;
    }
    
    /**
     * @brief Update all systems
     * 
     * @param deltaTime Time elapsed since last update
     */
    void UpdateSystems(float deltaTime);
    
    /**
     * @brief Initialize all systems
     * 
     * @return True if all systems were initialized successfully, false otherwise
     */
    bool InitializeAll();
    
    /**
     * @brief Shutdown all systems
     */
    void ShutdownAll();

private:
    World* m_world;
    std::vector<std::unique_ptr<System>> m_systems;
};

} // namespace Gameplay
} // namespace Engine
