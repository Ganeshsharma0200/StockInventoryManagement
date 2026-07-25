#include "../../include/ui/ui_manager.h"
#include <iostream>
#include <string>
#include <thread>
#include <chrono>

namespace AIGameTool {

ConsoleUIManager::ConsoleUIManager()
    : m_isInitialized(false)
    , m_isRunning(false) {
}

ConsoleUIManager::~ConsoleUIManager() {
}

bool ConsoleUIManager::initialize() {
    if (m_isInitialized) {
        return true;
    }
    
    std::cout << "Initializing Console UI Manager..." << std::endl;
    
    // Simple initialization for console UI
    m_isInitialized = true;
    
    return true;
}

int ConsoleUIManager::run(std::function<void(const std::string&, const std::string&)> callback) {
    if (!m_isInitialized) {
        std::cerr << "UI Manager not initialized" << std::endl;
        return 1;
    }
    
    m_isRunning = true;
    
    std::cout << "Console UI Manager running..." << std::endl;
    std::cout << "Enter commands or 'exit' to quit" << std::endl;
    
    std::string command;
    std::string argument;
    
    while (m_isRunning) {
        std::cout << "\n> ";
        std::getline(std::cin, command);
        
        if (command == "exit") {
            m_isRunning = false;
        }
        else if (command.empty()) {
            continue;
        }
        else {
            // Parse command and argument
            size_t spacePos = command.find(' ');
            if (spacePos != std::string::npos) {
                argument = command.substr(spacePos + 1);
                command = command.substr(0, spacePos);
            }
            else {
                argument = "";
            }
            
            // Call the callback with the command and argument
            callback(command, argument);
        }
    }
    
    return 0;
}

void ConsoleUIManager::showMessage(const std::string& message, const std::string& title) {
    if (!title.empty()) {
        std::cout << "\n=== " << title << " ===" << std::endl;
    }
    
    std::cout << message << std::endl;
}

std::string ConsoleUIManager::getInput(const std::string& prompt) {
    std::string input;
    
    std::cout << prompt << " ";
    std::getline(std::cin, input);
    
    return input;
}

bool ConsoleUIManager::isReady() const {
    return m_isInitialized;
}

} // namespace AIGameTool
