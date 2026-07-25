#pragma once

#include <memory>
#include <string>
#include <vector>

namespace Engine {
namespace Editor {

struct EditorConfig {
    std::string projectPath;
    bool enableCollaboration = true;
    bool enableAutoSave = true;
    uint32_t autoSaveIntervalMinutes = 5;
};

class EditorFramework {
public:
    static EditorFramework& Get();
    
    bool Initialize(const EditorConfig& config);
    void Shutdown();
    void Update(float deltaTime);
    
    class UISystem* GetUISystem() const { return m_uiSystem.get(); }
    class ToolSystem* GetToolSystem() const { return m_toolSystem.get(); }
    class PropertySystem* GetPropertySystem() const { return m_propertySystem.get(); }
    class CollaborationSystem* GetCollaboration() const { return m_collaborationSystem.get(); }

private:
    std::unique_ptr<UISystem> m_uiSystem;
    std::unique_ptr<ToolSystem> m_toolSystem;
    std::unique_ptr<PropertySystem> m_propertySystem;
    std::unique_ptr<CollaborationSystem> m_collaborationSystem;
};

} // namespace Editor
} // namespace Engine
