#pragma once

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>
#include "core/memory/allocator.h"

namespace Engine {
namespace Gameplay {

// Forward declarations
class Component;
class Entity;
class World;

/**
 * @brief Unique identifier for entities
 */
using EntityId = uint64_t;

/**
 * @brief Unique identifier for component types
 */
using ComponentTypeId = uint32_t;

/**
 * @brief Handle to a component
 */
class ComponentHandle {
public:
    /**
     * @brief Constructor
     */
    ComponentHandle() : m_component(nullptr), m_owner(nullptr) {}
    
    /**
     * @brief Constructor with component and owner
     * 
     * @param component Pointer to component
     * @param owner Pointer to owner entity
     */
    ComponentHandle(Component* component, Entity* owner) 
        : m_component(component), m_owner(owner) {}
    
    /**
     * @brief Check if handle is valid
     * 
     * @return True if handle is valid, false otherwise
     */
    bool IsValid() const { return m_component != nullptr; }
    
    /**
     * @brief Get component pointer
     * 
     * @return Pointer to component
     */
    Component* GetComponent() const { return m_component; }
    
    /**
     * @brief Get owner entity
     * 
     * @return Pointer to owner entity
     */
    Entity* GetOwner() const { return m_owner; }
    
    /**
     * @brief Cast to specific component type
     * 
     * @tparam T Component type
     * @return Pointer to component of type T
     */
    template<typename T>
    T* As() const {
        return static_cast<T*>(m_component);
    }

private:
    Component* m_component;
    Entity* m_owner;
};

/**
 * @brief Base class for all components
 * 
 * Components are pure data containers that can be attached to entities.
 * They define the behavior and properties of entities.
 */
class Component {
public:
    /**
     * @brief Constructor
     * 
     * @param owner Owner entity
     */
    explicit Component(Entity* owner);
    
    /**
     * @brief Virtual destructor
     */
    virtual ~Component() = default;
    
    /**
     * @brief Get component type ID
     * 
     * @return Component type ID
     */
    virtual ComponentTypeId GetTypeId() const = 0;
    
    /**
     * @brief Get component type name
     * 
     * @return Component type name
     */
    virtual const char* GetTypeName() const = 0;
    
    /**
     * @brief Initialize the component
     */
    virtual void Initialize() {}
    
    /**
     * @brief Update the component
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) {}
    
    /**
     * @brief Called when the component is enabled
     */
    virtual void OnEnable() {}
    
    /**
     * @brief Called when the component is disabled
     */
    virtual void OnDisable() {}
    
    /**
     * @brief Get owner entity
     * 
     * @return Pointer to owner entity
     */
    Entity* GetOwner() const { return m_owner; }
    
    /**
     * @brief Check if component is enabled
     * 
     * @return True if component is enabled, false otherwise
     */
    bool IsEnabled() const { return m_enabled; }
    
    /**
     * @brief Enable or disable the component
     * 
     * @param enabled Whether to enable or disable the component
     */
    void SetEnabled(bool enabled);

protected:
    Entity* m_owner;
    bool m_enabled;
};

/**
 * @brief Game entity class
 * 
 * Entities are containers for components that define their behavior and properties.
 * They represent objects in the game world.
 */
class Entity {
public:
    /**
     * @brief Constructor
     * 
     * @param id Entity ID
     * @param world World that owns this entity
     */
    Entity(EntityId id, World* world);
    
    /**
     * @brief Destructor
     */
    ~Entity();
    
    /**
     * @brief Get entity ID
     * 
     * @return Entity ID
     */
    EntityId GetId() const { return m_id; }
    
    /**
     * @brief Get world that owns this entity
     * 
     * @return Pointer to world
     */
    World* GetWorld() const { return m_world; }
    
    /**
     * @brief Add a component to the entity
     * 
     * @tparam T Component type
     * @param args Arguments to pass to component constructor
     * @return Handle to the added component
     */
    template<typename T, typename... Args>
    ComponentHandle AddComponent(Args&&... args) {
        // Check if component already exists
        ComponentTypeId typeId = T::GetStaticTypeId();
        auto it = m_components.find(typeId);
        if (it != m_components.end()) {
            return ComponentHandle(it->second.get(), this);
        }
        
        // Create component
        std::unique_ptr<T> component = std::make_unique<T>(this, std::forward<Args>(args)...);
        T* componentPtr = component.get();
        
        // Store component
        m_components[typeId] = std::move(component);
        
        // Initialize component
        componentPtr->Initialize();
        
        return ComponentHandle(componentPtr, this);
    }
    
    /**
     * @brief Get a component by type
     * 
     * @tparam T Component type
     * @return Handle to the component
     */
    template<typename T>
    ComponentHandle GetComponent() const {
        ComponentTypeId typeId = T::GetStaticTypeId();
        auto it = m_components.find(typeId);
        if (it != m_components.end()) {
            return ComponentHandle(it->second.get(), const_cast<Entity*>(this));
        }
        return ComponentHandle();
    }
    
    /**
     * @brief Check if entity has a component
     * 
     * @tparam T Component type
     * @return True if entity has the component, false otherwise
     */
    template<typename T>
    bool HasComponent() const {
        ComponentTypeId typeId = T::GetStaticTypeId();
        return m_components.find(typeId) != m_components.end();
    }
    
    /**
     * @brief Remove a component
     * 
     * @tparam T Component type
     * @return True if component was removed, false otherwise
     */
    template<typename T>
    bool RemoveComponent() {
        ComponentTypeId typeId = T::GetStaticTypeId();
        auto it = m_components.find(typeId);
        if (it != m_components.end()) {
            m_components.erase(it);
            return true;
        }
        return false;
    }
    
    /**
     * @brief Get all components
     * 
     * @return Vector of component handles
     */
    std::vector<ComponentHandle> GetAllComponents() const;
    
    /**
     * @brief Update all components
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);
    
    /**
     * @brief Check if entity is active
     * 
     * @return True if entity is active, false otherwise
     */
    bool IsActive() const { return m_active; }
    
    /**
     * @brief Set entity active state
     * 
     * @param active Whether to activate or deactivate the entity
     */
    void SetActive(bool active);
    
    /**
     * @brief Get entity name
     * 
     * @return Entity name
     */
    const std::string& GetName() const { return m_name; }
    
    /**
     * @brief Set entity name
     * 
     * @param name Entity name
     */
    void SetName(const std::string& name) { m_name = name; }

private:
    EntityId m_id;
    World* m_world;
    std::string m_name;
    bool m_active;
    std::unordered_map<ComponentTypeId, std::unique_ptr<Component>> m_components;
};

/**
 * @brief Helper macro to define component type ID and name
 */
#define DEFINE_COMPONENT_TYPE(Type, TypeId) \
    static ComponentTypeId GetStaticTypeId() { return TypeId; } \
    ComponentTypeId GetTypeId() const override { return TypeId; } \
    const char* GetTypeName() const override { return #Type; }

} // namespace Gameplay
} // namespace Engine
