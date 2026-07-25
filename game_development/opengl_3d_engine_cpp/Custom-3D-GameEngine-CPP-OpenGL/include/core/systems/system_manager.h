#pragma once

#include "system_interface.h"
#include <vector>
#include <unordered_map>
#include <typeindex>

namespace Engine {

class SystemManager {
public:
    static SystemManager& Get();
    
    template<typename T>
    T* RegisterSystem();
    
    template<typename T>
    T* GetSystem() const;
    
    bool InitializeAll();
    void ShutdownAll();
    void UpdateAll(float deltaTime);
    void FixedUpdateAll(float fixedDeltaTime);

private:
    SystemManager() = default;
    ~SystemManager() = default;
    
    std::vector<std::unique_ptr<ISystem>> m_systems;
    std::unordered_map<std::type_index, ISystem*> m_systemLookup;
    bool m_initialized = false;
};

} // namespace Engine
