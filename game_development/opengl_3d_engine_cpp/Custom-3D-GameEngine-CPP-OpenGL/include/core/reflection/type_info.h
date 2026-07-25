#pragma once

#include <string>
#include <vector>
#include <typeinfo>
#include <functional>

namespace Engine {
namespace Reflection {

struct PropertyInfo {
    std::string name;
    size_t offset;
    size_t size;
    const std::type_info& type;
    bool isSerializable;
    std::function<void*(void*)> getter;
    std::function<void(void*, void*)> setter;
};

class TypeInfo {
public:
    virtual ~TypeInfo() = default;
    
    virtual const char* GetName() const = 0;
    virtual size_t GetSize() const = 0;
    virtual const std::vector<PropertyInfo>& GetProperties() const = 0;
    
    virtual void* Create() const = 0;
    virtual void Destroy(void* instance) const = 0;
    
    template<typename T>
    bool Is() const {
        return typeid(T) == GetTypeId();
    }

protected:
    virtual const std::type_info& GetTypeId() const = 0;
};

} // namespace Reflection
} // namespace Engine
