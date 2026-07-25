#include "../include/core/application.h"
#include <iostream>
#include <stdexcept>

namespace AIGameTool {

Application::Application() 
    : m_isInitialized(false)
    , m_isRunning(false)
    , m_appName("AI Game Development Tool")
    , m_version("0.1.0") {
    
    std::cout << m_appName << " v" << m_version << " - Initializing..." << std::endl;
}

Application::~Application() {
    if (m_isInitialized) {
        shutdown();
    }
}

bool Application::initialize() {
    if (m_isInitialized) {
        std::cout << "Application already initialized" << std::endl;
        return true;
    }
    
    try {
        // TODO: Initialize code generator
        // m_codeGenerator = std::make_unique<CodeGenerator>();
        
        // TODO: Initialize asset generator
        // m_assetGenerator = std::make_unique<AssetGenerator>();
        
        // TODO: Initialize UI manager
        // m_uiManager = std::make_unique<UIManager>();
        
        std::cout << "Application initialized successfully" << std::endl;
        m_isInitialized = true;
        return true;
    }
    catch (const std::exception& e) {
        std::cerr << "Initialization failed: " << e.what() << std::endl;
        return false;
    }
}

int Application::run(int argc, char* argv[]) {
    if (!m_isInitialized && !initialize()) {
        throw std::runtime_error("Failed to initialize application");
    }
    
    m_isRunning = true;
    
    std::cout << "Application running..." << std::endl;
    std::cout << "This is a prototype of the AI-integrated game development tool." << std::endl;
    std::cout << "Future versions will include:" << std::endl;
    std::cout << "- AI-powered code generation" << std::endl;
    std::cout << "- 3D asset creation from text prompts" << std::endl;
    std::cout << "- Automated game mechanics implementation" << std::endl;
    std::cout << "- Integrated development environment" << std::endl;
    
    // Simple command loop for demo purposes
    std::string command;
    while (m_isRunning) {
        std::cout << "\nEnter command (help, exit): ";
        std::getline(std::cin, command);
        
        if (command == "exit") {
            m_isRunning = false;
        }
        else if (command == "help") {
            std::cout << "Available commands:" << std::endl;
            std::cout << "  help - Display this help message" << std::endl;
            std::cout << "  exit - Exit the application" << std::endl;
        }
        else if (!command.empty()) {
            std::cout << "Unknown command: " << command << std::endl;
        }
    }
    
    shutdown();
    return 0;
}

void Application::shutdown() {
    if (!m_isInitialized) {
        return;
    }
    
    std::cout << "Shutting down application..." << std::endl;
    
    // Release resources in reverse order of initialization
    m_uiManager.reset();
    m_assetGenerator.reset();
    m_codeGenerator.reset();
    
    m_isInitialized = false;
    m_isRunning = false;
    
    std::cout << "Application shutdown complete" << std::endl;
}

} // namespace AIGameTool
