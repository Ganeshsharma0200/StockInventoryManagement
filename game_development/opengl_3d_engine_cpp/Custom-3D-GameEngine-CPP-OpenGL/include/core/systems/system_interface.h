#pragma once

#include <string>
#include <memory>

namespace Engine {

class ISystem {
public:
    virtual ~ISystem() = default;
    
    virtual bool Initialize() = 0;
    virtual void Shutdown() = 0;
    virtual void Update(float deltaTime) = 0;
    virtual void FixedUpdate(float fixedDeltaTime) = 0;
    
    virtual const char* GetName() const = 0;
    virtual uint32_t GetPriority() const = 0;
};

} // namespace Engine
