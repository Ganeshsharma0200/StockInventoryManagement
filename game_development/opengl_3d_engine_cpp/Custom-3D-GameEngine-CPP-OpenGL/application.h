#pragma once

#include <string>
#include <memory>
#include <vector>

namespace AIGameTool {

// Forward declarations
class CodeGenerator;
class AssetGenerator;
class UIManager;

/**
 * @brief Main application class for the AI Game Development Tool
 * 
 * This class serves as the central coordinator for all components of the
 * AI-integrated game development tool, managing the lifecycle and interactions
 * between different modules.
 */
class Application {
public:
    /**
     * @brief Constructor
     */
    Application();
    
    /**
     * @brief Destructor
     */
    ~Application();
    
    /**
     * @brief Initialize the application
     * 
     * @return true if initialization was successful, false otherwise
     */
    bool initialize();
    
    /**
     * @brief Run the application main loop
     * 
     * @param argc Command line argument count
     * @param argv Command line arguments
     * @return int Exit code
     */
    int run(int argc, char* argv[]);
    
    /**
     * @brief Shutdown the application
     */
    void shutdown();

private:
    // Core components
    std::unique_ptr<CodeGenerator> m_codeGenerator;
    std::unique_ptr<AssetGenerator> m_assetGenerator;
    std::unique_ptr<UIManager> m_uiManager;
    
    // Application state
    bool m_isInitialized;
    bool m_isRunning;
    std::string m_appName;
    std::string m_version;
};

} // namespace AIGameTool
