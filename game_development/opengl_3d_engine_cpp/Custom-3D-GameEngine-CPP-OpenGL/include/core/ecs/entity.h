#pragma once

#include <cstdint>
#include <vector>
#include <bitset>

namespace Engine {
namespace ECS {

using EntityId = uint64_t;
using ComponentTypeId = uint32_t;
using ComponentMask = std::bitset<64>;

struct Entity {
    EntityId id;
    ComponentMask mask;
    uint32_t version;
};

class EntityManager {
public:
    static EntityManager& Get();
    
    EntityId CreateEntity();
    void DestroyEntity(EntityId entity);
    bool IsValid(EntityId entity) const;
    
    template<typename T>
    void AddComponent(EntityId entity);
    
    template<typename T>
    void RemoveComponent(EntityId entity);
    
    template<typename T>
    bool HasComponent(EntityId entity) const;

private:
    std::vector<Entity> m_entities;
    std::vector<EntityId> m_freeList;
};

} // namespace ECS
} // namespace Engine
