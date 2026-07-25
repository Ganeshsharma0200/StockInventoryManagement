#pragma once

#include <string>
#include <memory>

namespace Engine {

class ISystemModule {
public:
    virtual ~ISystemModule() = default;
    
    virtual bool Initialize() = 0;
    virtual void Shutdown() = 0;
    virtual void Update(float deltaTime) = 0;
    
    virtual const char* GetName() const = 0;
    virtual uint32_t GetVersion() const = 0;
    virtual bool DependsOn(const char* moduleName) const = 0;
};

} // namespace Engine
