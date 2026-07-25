#include "core/engine.h"
#include <iostream>

int main(int argc, char* argv[]) {
    try {
        std::cout << "Starting Game Engine..." << std::endl;
        
        // Initialize engine
        Engine::Config config;
        config.windowWidth = 1280;
        config.windowHeight = 720;
        config.windowTitle = "Game Engine Demo";
        
        if (!Engine::Get().Initialize(config)) {
            throw std::runtime_error("Failed to initialize engine");
        }
        
        // Main loop
        while (Engine::Get().IsRunning()) {
            Engine::Get().Update();
            Engine::Get().Render();
        }
        
        Engine::Get().Shutdown();
        return 0;
    }
    catch (const std::exception& e) {
        std::cerr << "Fatal error: " << e.what() << std::endl;
        return 1;
    }
}
