# Quick Start Guide

## Project Setup
```cpp
// main.cpp
#include <Engine/Engine.h>

int main() {
    // Initialize with AI features
    Engine::InitConfig config;
    config.enableAI = true;
    config.windowTitle = "My Game";
    
    if (!Engine::Initialize(config)) {
        return -1;
    }

    // Create game systems
    auto world = Engine::CreateWorld();
    auto player = world->CreateEntity("Player");
    
    // Use AI to generate content
    Engine::AI::Get().GenerateContent("Create a basic platformer level",
        [&](auto& result) {
            world->LoadLevel(result.levelData);
        });

    // Main loop
    while (Engine::IsRunning()) {
        Engine::Update();
        Engine::Render();
    }

    Engine::Shutdown();
    return 0;
}
```

## Key Features
1. AI-powered development
2. Automatic asset generation
3. Real-time gameplay adaptation
4. Cross-platform support
