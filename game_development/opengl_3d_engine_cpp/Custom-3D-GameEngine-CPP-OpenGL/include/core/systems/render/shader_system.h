#pragma once

#include <string>
#include <vector>
#include <memory>

namespace Engine {
namespace Rendering {

enum class ShaderStage {
    Vertex,
    Fragment,
    Compute,
    Geometry,
    RayGen,
    RayMiss,
    RayHit
};

struct ShaderDesc {
    ShaderStage stage;
    std::string entryPoint;
    std::vector<uint8_t> bytecode;
    std::string sourceCode;
};

class IShader {
public:
    virtual ~IShader() = default;
    
    virtual bool Compile() = 0;
    virtual bool IsValid() const = 0;
    virtual const void* GetNativeHandle() const = 0;
    
    virtual void SetDefine(const char* name, const char* value) = 0;
    virtual void ClearDefines() = 0;
};

class ShaderSystem {
public:
    static ShaderSystem& Get();
    
    bool Initialize();
    void Shutdown();
    
    std::shared_ptr<IShader> CreateShader(const ShaderDesc& desc);
    void DestroyShader(std::shared_ptr<IShader> shader);
    
private:
    ShaderSystem() = default;
    ~ShaderSystem() = default;

    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace Rendering
} // namespace Engine
