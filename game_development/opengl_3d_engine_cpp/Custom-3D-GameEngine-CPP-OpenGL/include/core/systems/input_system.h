#pragma once

#include "system_interface.h"
#include <unordered_map>
#include <functional>

namespace Engine {

enum class InputKey {
    None = 0,
    // Keyboard
    A, B, C, /* ... etc */
    // Mouse
    MouseLeft, MouseRight, MouseMiddle,
    // Gamepad
    GamepadA, GamepadB, /* ... etc */
};

enum class InputState {
    None,
    Pressed,
    Released,
    Held
};

class InputSystem : public ISystem {
public:
    static InputSystem& Get();
    
    // ISystem interface
    bool Initialize() override;
    void Shutdown() override;
    void Update(float deltaTime) override;
    void FixedUpdate(float fixedDeltaTime) override;
    const char* GetName() const override { return "Input"; }
    uint32_t GetPriority() const override { return 50; }
    
    // Input specific
    bool IsKeyPressed(InputKey key) const;
    bool IsKeyHeld(InputKey key) const;
    bool IsKeyReleased(InputKey key) const;
    
    void RegisterKeyCallback(InputKey key, std::function<void(InputState)> callback);
    void UnregisterKeyCallback(InputKey key);

private:
    InputSystem() = default;
    ~InputSystem() = default;
    
    std::unordered_map<InputKey, InputState> m_keyStates;
    std::unordered_map<InputKey, std::vector<std::function<void(InputState)>>> m_callbacks;
};

} // namespace Engine
