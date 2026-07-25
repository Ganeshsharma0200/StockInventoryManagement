#pragma once

#include <memory>
#include <string>
#include <vector>

namespace Engine {
namespace Rendering {

enum class MaterialPropertyType {
    Float,
    Float2,
    Float3,
    Float4,
    Int,
    Texture2D,
    TextureCube,
    Buffer
};

struct MaterialProperty {
    std::string name;
    MaterialPropertyType type;
    uint32_t binding;
    uint32_t set;
};

class IMaterial {
public:
    virtual ~IMaterial() = default;
    
    virtual void SetFloat(const char* name, float value) = 0;
    virtual void SetFloat3(const char* name, const float* value) = 0;
    virtual void SetFloat4(const char* name, const float* value) = 0;
    virtual void SetTexture(const char* name, void* texture) = 0;
    
    virtual bool Compile() = 0;
    virtual void* GetNativeHandle() const = 0;
};

class MaterialSystem {
public:
    static MaterialSystem& Get();
    std::shared_ptr<IMaterial> CreateMaterial(const char* name);
    void DestroyMaterial(std::shared_ptr<IMaterial> material);

private:
    MaterialSystem() = default;
    ~MaterialSystem() = default;
};

} // namespace Rendering
} // namespace Engine
