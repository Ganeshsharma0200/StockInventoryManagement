#pragma once

#include <string>
#include <memory>
#include <functional>

namespace AIGameTool {

/**
 * @brief Interface for UI management
 * 
 * This abstract class defines the interface for the UI management system,
 * allowing for different UI frameworks to be used.
 */
class UIManager {
public:
    virtual ~UIManager() = default;
    
    /**
     * @brief Initialize the UI manager
     * 
     * @return true if initialization was successful
     */
    virtual bool initialize() = 0;
    
    /**
     * @brief Start the UI main loop
     * 
     * @param callback Callback function to handle UI events
     * @return int Exit code
     */
    virtual int run(std::function<void(const std::string&, const std::string&)> callback) = 0;
    
    /**
     * @brief Show a message to the user
     * 
     * @param message The message to display
     * @param title Optional title for the message
     */
    virtual void showMessage(const std::string& message, const std::string& title = "") = 0;
    
    /**
     * @brief Get input from the user
     * 
     * @param prompt The prompt to display
     * @return std::string The user's input
     */
    virtual std::string getInput(const std::string& prompt) = 0;
    
    /**
     * @brief Check if the UI manager is ready
     * 
     * @return true if the manager is initialized and ready
     */
    virtual bool isReady() const = 0;
};

/**
 * @brief Console-based UI manager implementation
 * 
 * This class provides a basic implementation of the UIManager interface
 * that uses the console for input and output.
 */
class ConsoleUIManager : public UIManager {
public:
    ConsoleUIManager();
    virtual ~ConsoleUIManager();
    
    bool initialize() override;
    int run(std::function<void(const std::string&, const std::string&)> callback) override;
    void showMessage(const std::string& message, const std::string& title = "") override;
    std::string getInput(const std::string& prompt) override;
    bool isReady() const override;
    
private:
    bool m_isInitialized;
    bool m_isRunning;
};

} // namespace AIGameTool
