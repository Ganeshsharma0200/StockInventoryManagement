#pragma once

#include "entity.h"
#include <memory>
#include <unordered_map>

namespace Engine {
namespace ECS {

struct ComponentArrayBase {
    virtual ~ComponentArrayBase() = default;
    virtual void DestroyComponent(EntityId entity) = 0;
};

template<typename T>
class ComponentArray : public ComponentArrayBase {
public:
    void CreateComponent(EntityId entity, const T& component);
    void DestroyComponent(EntityId entity) override;
    T& GetComponent(EntityId entity);
    
private:
    std::unordered_map<EntityId, size_t> m_entityToIndex;
    std::vector<T> m_components;
    std::vector<EntityId> m_indexToEntity;
};

class ComponentManager {
public:
    static ComponentManager& Get();
    
    template<typename T>
    ComponentTypeId RegisterComponent();
    
    template<typename T>
    ComponentArray<T>* GetComponentArray();

private:
    std::unordered_map<size_t, ComponentTypeId> m_componentTypes;
    std::vector<std::unique_ptr<ComponentArrayBase>> m_componentArrays;
};

} // namespace ECS
} // namespace Engine
