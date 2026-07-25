#pragma once

#include "entity.h"
#include <memory>

namespace Engine {
namespace ECS {

struct Chunk {
    uint8_t* data;
    size_t size;
    size_t capacity;
    std::vector<size_t> componentOffsets;
};

class Archetype {
public:
    Archetype(const ComponentMask& mask);
    ~Archetype();
    
    size_t AddEntity(EntityId entity);
    void RemoveEntity(EntityId entity);
    
    template<typename T>
    T* GetComponent(size_t index);
    
    const ComponentMask& GetMask() const { return m_mask; }
    size_t GetEntityCount() const { return m_entityCount; }

private:
    ComponentMask m_mask;
    std::vector<Chunk> m_chunks;
    size_t m_entityCount;
    size_t m_entitiesPerChunk;
};

class ArchetypeManager {
public:
    static ArchetypeManager& Get();
    
    Archetype* GetOrCreateArchetype(const ComponentMask& mask);
    void DestroyArchetype(const ComponentMask& mask);

private:
    std::unordered_map<ComponentMask, std::unique_ptr<Archetype>> m_archetypes;
};

} // namespace ECS
} // namespace Engine
