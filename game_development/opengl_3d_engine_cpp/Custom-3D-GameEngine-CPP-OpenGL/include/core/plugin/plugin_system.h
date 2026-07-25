#pragma once

#include <string>
#include <vector>
#include <memory>

namespace Engine {

struct PluginInfo {
    std::string name;
    std::string version;
    std::vector<std::string> dependencies;
    void* handle = nullptr;
};

class IPlugin {
public:
    virtual ~IPlugin() = default;
    virtual bool Initialize() = 0;
    virtual void Shutdown() = 0;
    virtual const char* GetName() const = 0;
    virtual const char* GetVersion() const = 0;
};

class PluginSystem {
public:
    static PluginSystem& Get();
    
    bool Initialize();
    void Shutdown();
    
    bool LoadPlugin(const char* path);
    void UnloadPlugin(const char* name);
    IPlugin* GetPlugin(const char* name) const;
    
    std::vector<PluginInfo> GetLoadedPlugins() const;
    bool CheckDependencies(const PluginInfo& info) const;

private:
    struct Impl;
    std::unique_ptr<Impl> m_impl;
};

// Plugin API macros
#define DECLARE_PLUGIN(PluginClass) \
    extern "C" { \
        ENGINE_API IPlugin* CreatePlugin() { \
            return new PluginClass(); \
        } \
    }

} // namespace Engine
