#include "../../include/ai/code_generator.h"
#include <iostream>
#include <fstream>
#include <algorithm>
#include <cctype>

namespace AIGameTool {

LocalCodeGenerator::LocalCodeGenerator()
    : m_isInitialized(false) {
}

LocalCodeGenerator::~LocalCodeGenerator() {
}

bool LocalCodeGenerator::initialize() {
    if (m_isInitialized) {
        return true;
    }
    
    std::cout << "Initializing Local Code Generator..." << std::endl;
    
    // Load code templates
    loadTemplates();
    
    m_isInitialized = true;
    return true;
}

std::string LocalCodeGenerator::generateCode(const std::string& prompt, const std::string& language) {
    if (!m_isInitialized) {
        std::cerr << "Code Generator not initialized" << std::endl;
        return "Error: Code Generator not initialized";
    }
    
    std::cout << "Generating code for prompt: " << prompt << std::endl;
    std::cout << "Target language: " << language << std::endl;
    
    // In a real implementation, this would use AI to generate code
    // For now, we'll use a simple template-based approach
    std::string templateCode = findBestMatchingTemplate(prompt, language);
    
    if (templateCode.empty()) {
        return "// Could not generate code for the given prompt\n"
               "// Try being more specific or using different keywords";
    }
    
    return templateCode;
}

bool LocalCodeGenerator::isReady() const {
    return m_isInitialized;
}

void LocalCodeGenerator::loadTemplates() {
    // In a real implementation, these would be loaded from files
    // For now, we'll hardcode a few simple templates
    
    // C++ templates
    m_templates.push_back({"game loop", R"(
// Basic game loop template
#include <iostream>
#include <chrono>
#include <thread>

class Game {
private:
    bool m_running;
    
public:
    Game() : m_running(false) {}
    
    bool initialize() {
        std::cout << "Game initialized" << std::endl;
        return true;
    }
    
    void run() {
        m_running = true;
        
        auto lastTime = std::chrono::high_resolution_clock::now();
        
        while (m_running) {
            auto currentTime = std::chrono::high_resolution_clock::now();
            float deltaTime = std::chrono::duration<float, std::chrono::seconds::period>(currentTime - lastTime).count();
            lastTime = currentTime;
            
            processInput();
            update(deltaTime);
            render();
            
            // Cap frame rate
            std::this_thread::sleep_for(std::chrono::milliseconds(16));
        }
    }
    
    void processInput() {
        // Process user input here
    }
    
    void update(float deltaTime) {
        // Update game state here
    }
    
    void render() {
        // Render game here
    }
    
    void shutdown() {
        m_running = false;
        std::cout << "Game shutdown" << std::endl;
    }
};

int main() {
    Game game;
    
    if (game.initialize()) {
        game.run();
    }
    
    game.shutdown();
    return 0;
}
)"});

    m_templates.push_back({"3d model", R"(
// 3D model loading and rendering template
#include <iostream>
#include <vector>
#include <string>

struct Vertex {
    float x, y, z;    // Position
    float nx, ny, nz; // Normal
    float u, v;       // Texture coordinates
};

struct Mesh {
    std::vector<Vertex> vertices;
    std::vector<unsigned int> indices;
    
    void clear() {
        vertices.clear();
        indices.clear();
    }
};

class ModelLoader {
public:
    static bool loadModel(const std::string& filename, Mesh& outMesh) {
        std::cout << "Loading model: " << filename << std::endl;
        
        // In a real implementation, this would load from a file
        // For now, we'll create a simple cube
        
        outMesh.clear();
        
        // Create a cube
        outMesh.vertices = {
            // Front face
            {-1.0f, -1.0f,  1.0f,  0.0f,  0.0f,  1.0f, 0.0f, 0.0f}, // 0
            { 1.0f, -1.0f,  1.0f,  0.0f,  0.0f,  1.0f, 1.0f, 0.0f}, // 1
            { 1.0f,  1.0f,  1.0f,  0.0f,  0.0f,  1.0f, 1.0f, 1.0f}, // 2
            {-1.0f,  1.0f,  1.0f,  0.0f,  0.0f,  1.0f, 0.0f, 1.0f}, // 3
            
            // Back face
            {-1.0f, -1.0f, -1.0f,  0.0f,  0.0f, -1.0f, 1.0f, 0.0f}, // 4
            {-1.0f,  1.0f, -1.0f,  0.0f,  0.0f, -1.0f, 1.0f, 1.0f}, // 5
            { 1.0f,  1.0f, -1.0f,  0.0f,  0.0f, -1.0f, 0.0f, 1.0f}, // 6
            { 1.0f, -1.0f, -1.0f,  0.0f,  0.0f, -1.0f, 0.0f, 0.0f}, // 7
        };
        
        outMesh.indices = {
            // Front face
            0, 1, 2, 2, 3, 0,
            
            // Back face
            4, 5, 6, 6, 7, 4,
            
            // Left face
            4, 0, 3, 3, 5, 4,
            
            // Right face
            1, 7, 6, 6, 2, 1,
            
            // Top face
            3, 2, 6, 6, 5, 3,
            
            // Bottom face
            4, 7, 1, 1, 0, 4
        };
        
        return true;
    }
};

int main() {
    Mesh mesh;
    if (ModelLoader::loadModel("cube.obj", mesh)) {
        std::cout << "Model loaded successfully" << std::endl;
        std::cout << "Vertices: " << mesh.vertices.size() << std::endl;
        std::cout << "Indices: " << mesh.indices.size() << std::endl;
    }
    
    return 0;
}
)"});

    // Add more templates as needed
}

std::string LocalCodeGenerator::findBestMatchingTemplate(const std::string& prompt, const std::string& language) {
    // Convert prompt to lowercase for case-insensitive matching
    std::string lowerPrompt = prompt;
    std::transform(lowerPrompt.begin(), lowerPrompt.end(), lowerPrompt.begin(),
                   [](unsigned char c){ return std::tolower(c); });
    
    // Find the best matching template
    for (const auto& templatePair : m_templates) {
        if (lowerPrompt.find(templatePair.first) != std::string::npos) {
            return templatePair.second;
        }
    }
    
    // If no match found, return a simple template
    if (language == "cpp" || language == "c++") {
        return R"(
// Generated code for: )" + prompt + R"(
#include <iostream>

int main() {
    std::cout << "Hello, World! This is a placeholder for your " << 
                 "requested functionality." << std::endl;
    
    // TODO: Implement the requested functionality
    // Prompt: )" + prompt + R"(
    
    return 0;
}
)";
    }
    else {
        return "// Could not generate code for language: " + language + "\n"
               "// Prompt: " + prompt + "\n"
               "// Please try a different language or prompt";
    }
}

} // namespace AIGameTool
