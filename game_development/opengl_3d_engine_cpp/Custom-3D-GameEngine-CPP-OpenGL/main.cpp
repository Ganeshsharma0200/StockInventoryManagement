#include <iostream>
#include <string>
#include <vector>
#include <memory>
#include "../include/core/application.h"

int main(int argc, char* argv[]) {
    std::cout << "AI Game Development Tool - Starting up..." << std::endl;
    
    try {
        // Initialize the application
        AIGameTool::Application app;
        
        // Run the application main loop
        return app.run(argc, argv);
    }
    catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << std::endl;
        return 1;
    }
    catch (...) {
        std::cerr << "Unknown error occurred" << std::endl;
        return 1;
    }
    
    return 0;
}
