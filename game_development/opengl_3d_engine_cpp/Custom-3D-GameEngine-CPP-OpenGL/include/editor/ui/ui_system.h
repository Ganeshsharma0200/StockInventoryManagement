#pragma once

#include <memory>
#include <string>
#include <vector>

namespace Engine {
namespace Editor {

enum class DockPosition {
    Left,
    Right,
    Top,
    Bottom,
    Center,
    Float
};

class IWidget {
public:
    virtual ~IWidget() = default;
    virtual void Draw() = 0;
    virtual bool IsDockable() const = 0;
    virtual const char* GetTitle() const = 0;
};

class UISystem {
public:
    bool Initialize();
    void Shutdown();
    void Update(float deltaTime);
    
    void AddWidget(std::unique_ptr<IWidget> widget, DockPosition position);
    void RemoveWidget(const char* title);
    void SetLayout(const std::string& layoutName);
    void SaveLayout(const std::string& layoutName);

private:
    struct Layout {
        std::vector<std::unique_ptr<IWidget>> widgets;
        std::unordered_map<IWidget*, DockPosition> positions;
    };
    
    std::unordered_map<std::string, Layout> m_layouts;
    Layout* m_currentLayout = nullptr;
};

} // namespace Editor
} // namespace Engine
