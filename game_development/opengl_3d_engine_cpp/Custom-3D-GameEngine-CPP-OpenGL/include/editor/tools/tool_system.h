#pragma once

#include <functional>
#include <memory>
#include <string>

namespace Engine {
namespace Editor {

struct ToolContext {
    void* selectedObject = nullptr;
    std::string currentMode;
    bool isPlaying = false;
};

class ITool {
public:
    virtual ~ITool() = default;
    virtual void OnActivate() = 0;
    virtual void OnDeactivate() = 0;
    virtual void Update(const ToolContext& context) = 0;
    virtual const char* GetName() const = 0;
    virtual const char* GetCategory() const = 0;
};

class ToolSystem {
public:
    bool Initialize();
    void Shutdown();
    void Update(float deltaTime);
    
    void RegisterTool(std::unique_ptr<ITool> tool);
    void UnregisterTool(const char* name);
    ITool* GetActiveTool() const;
    void ActivateTool(const char* name);
    
    void PushCommand(const std::function<void()>& doCmd,
                    const std::function<void()>& undoCmd);
    void Undo();
    void Redo();

private:
    std::vector<std::unique_ptr<ITool>> m_tools;
    ITool* m_activeTool = nullptr;
    std::vector<std::pair<std::function<void()>, 
                         std::function<void()>>> m_commandStack;
    size_t m_currentCommand = 0;
};

} // namespace Editor
} // namespace Engine
