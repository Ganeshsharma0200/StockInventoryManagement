#include "tools/tools.h"
#include <iostream>
#include <algorithm>
#include "ai/core/model.h"
#include "ai/generation/code_generator.h"
#include "ai/generation/asset_generator.h"

namespace Engine {
namespace Tools {

// Tool implementation
Tool::Tool(const std::string& name)
    : m_name(name),
      m_active(false) {
}

Tool::~Tool() {
}

// CodeGeneratorTool implementation
CodeGeneratorTool::CodeGeneratorTool()
    : Tool("Code Generator"),
      m_modelName("starcoder-2"),
      m_temperature(0.7f),
      m_maxTokens(2048),
      m_selectedLanguage("C++"),
      m_isGenerating(false),
      m_aiModel(nullptr) {
}

CodeGeneratorTool::~CodeGeneratorTool() {
    Shutdown();
}

bool CodeGeneratorTool::Initialize() {
    // Initialize AI model
    AI::CodeGenerator* codeGenerator = new AI::CodeGenerator();
    if (!codeGenerator->Initialize(m_modelName)) {
        delete codeGenerator;
        return false;
    }
    
    m_aiModel = codeGenerator;
    return true;
}

void CodeGeneratorTool::Shutdown() {
    if (m_aiModel) {
        AI::CodeGenerator* codeGenerator = static_cast<AI::CodeGenerator*>(m_aiModel);
        delete codeGenerator;
        m_aiModel = nullptr;
    }
}

void CodeGeneratorTool::Update(float deltaTime) {
    // Check if we're still generating
    if (m_isGenerating) {
        AI::CodeGenerator* codeGenerator = static_cast<AI::CodeGenerator*>(m_aiModel);
        if (codeGenerator->IsGenerationComplete()) {
            m_outputText = codeGenerator->GetGeneratedCode();
            m_isGenerating = false;
        }
    }
}

void CodeGeneratorTool::Render() {
    // This would be implemented with ImGui or another UI library
    // For now, we'll just print to console
    if (IsActive()) {
        std::cout << "Code Generator Tool" << std::endl;
        std::cout << "Model: " << m_modelName << std::endl;
        std::cout << "Temperature: " << m_temperature << std::endl;
        std::cout << "Max Tokens: " << m_maxTokens << std::endl;
        std::cout << "Language: " << m_selectedLanguage << std::endl;
        std::cout << "Input: " << m_inputText << std::endl;
        std::cout << "Output: " << m_outputText << std::endl;
    }
}

bool CodeGeneratorTool::ProcessInput(const void* event) {
    // This would be implemented with ImGui or another UI library
    // For now, we'll just return false
    return false;
}

std::string CodeGeneratorTool::GenerateCode(const std::string& description, const std::string& language) {
    if (!m_aiModel) {
        return "Error: AI model not initialized";
    }
    
    m_inputText = description;
    m_selectedLanguage = language;
    m_isGenerating = true;
    
    AI::CodeGenerator* codeGenerator = static_cast<AI::CodeGenerator*>(m_aiModel);
    codeGenerator->SetTemperature(m_temperature);
    codeGenerator->SetMaxTokens(m_maxTokens);
    codeGenerator->GenerateCode(description, language);
    
    // For synchronous generation, we would wait here
    // But for asynchronous, we'll return an empty string and update later
    return "";
}

void CodeGeneratorTool::SetModel(const std::string& modelName) {
    if (m_modelName != modelName) {
        m_modelName = modelName;
        
        // Reinitialize the model
        if (m_aiModel) {
            AI::CodeGenerator* codeGenerator = static_cast<AI::CodeGenerator*>(m_aiModel);
            codeGenerator->Initialize(m_modelName);
        }
    }
}

// AssetGeneratorTool implementation
AssetGeneratorTool::AssetGeneratorTool()
    : Tool("Asset Generator"),
      m_modelName("stable-diffusion-3"),
      m_guidanceScale(7.5f),
      m_steps(50),
      m_selectedType(AssetType::Texture),
      m_isGenerating(false),
      m_aiModel(nullptr) {
}

AssetGeneratorTool::~AssetGeneratorTool() {
    Shutdown();
}

bool AssetGeneratorTool::Initialize() {
    // Initialize AI model
    AI::AssetGenerator* assetGenerator = new AI::AssetGenerator();
    if (!assetGenerator->Initialize(m_modelName)) {
        delete assetGenerator;
        return false;
    }
    
    m_aiModel = assetGenerator;
    return true;
}

void AssetGeneratorTool::Shutdown() {
    if (m_aiModel) {
        AI::AssetGenerator* assetGenerator = static_cast<AI::AssetGenerator*>(m_aiModel);
        delete assetGenerator;
        m_aiModel = nullptr;
    }
}

void AssetGeneratorTool::Update(float deltaTime) {
    // Check if we're still generating
    if (m_isGenerating) {
        AI::AssetGenerator* assetGenerator = static_cast<AI::AssetGenerator*>(m_aiModel);
        if (assetGenerator->IsGenerationComplete()) {
            m_isGenerating = false;
        }
    }
}

void AssetGeneratorTool::Render() {
    // This would be implemented with ImGui or another UI library
    // For now, we'll just print to console
    if (IsActive()) {
        std::cout << "Asset Generator Tool" << std::endl;
        std::cout << "Model: " << m_modelName << std::endl;
        std::cout << "Guidance Scale: " << m_guidanceScale << std::endl;
        std::cout << "Steps: " << m_steps << std::endl;
        std::cout << "Asset Type: ";
        
        switch (m_selectedType) {
            case AssetType::Texture:
                std::cout << "Texture";
                break;
            case AssetType::Model:
                std::cout << "Model";
                break;
            case AssetType::Sound:
                std::cout << "Sound";
                break;
            case AssetType::Animation:
                std::cout << "Animation";
                break;
        }
        
        std::cout << std::endl;
        std::cout << "Input: " << m_inputText << std::endl;
        std::cout << "Output Path: " << m_outputPath << std::endl;
        std::cout << "Reference Images: " << m_referenceImages.size() << std::endl;
    }
}

bool AssetGeneratorTool::ProcessInput(const void* event) {
    // This would be implemented with ImGui or another UI library
    // For now, we'll just return false
    return false;
}

bool AssetGeneratorTool::GenerateAsset(const std::string& description, AssetType type, const std::string& outputPath) {
    if (!m_aiModel) {
        return false;
    }
    
    m_inputText = description;
    m_selectedType = type;
    m_outputPath = outputPath;
    m_isGenerating = true;
    
    AI::AssetGenerator* assetGenerator = static_cast<AI::AssetGenerator*>(m_aiModel);
    assetGenerator->SetGuidanceScale(m_guidanceScale);
    assetGenerator->SetSteps(m_steps);
    
    // Set reference images
    assetGenerator->ClearReferenceImages();
    for (const auto& path : m_referenceImages) {
        assetGenerator->AddReferenceImage(path);
    }
    
    // Generate asset
    switch (type) {
        case AssetType::Texture:
            return assetGenerator->GenerateTexture(description, outputPath);
        case AssetType::Model:
            return assetGenerator->GenerateModel(description, outputPath);
        case AssetType::Sound:
            return assetGenerator->GenerateSound(description, outputPath);
        case AssetType::Animation:
            return assetGenerator->GenerateAnimation(description, outputPath);
        default:
            return false;
    }
}

void AssetGeneratorTool::SetModel(const std::string& modelName) {
    if (m_modelName != modelName) {
        m_modelName = modelName;
        
        // Reinitialize the model
        if (m_aiModel) {
            AI::AssetGenerator* assetGenerator = static_cast<AI::AssetGenerator*>(m_aiModel);
            assetGenerator->Initialize(m_modelName);
        }
    }
}

void AssetGeneratorTool::AddReferenceImage(const std::string& path) {
    // Check if the image is already in the list
    auto it = std::find(m_referenceImages.begin(), m_referenceImages.end(), path);
    if (it == m_referenceImages.end()) {
        m_referenceImages.push_back(path);
    }
}

void AssetGeneratorTool::ClearReferenceImages() {
    m_referenceImages.clear();
}

// ToolManager implementation
ToolManager::ToolManager()
    : m_activeToolName("") {
}

ToolManager::~ToolManager() {
    Shutdown();
}

bool ToolManager::Initialize() {
    // Create and register default tools
    auto codeGenerator = std::make_shared<CodeGeneratorTool>();
    if (!codeGenerator->Initialize()) {
        return false;
    }
    RegisterTool(codeGenerator);
    
    auto assetGenerator = std::make_shared<AssetGeneratorTool>();
    if (!assetGenerator->Initialize()) {
        return false;
    }
    RegisterTool(assetGenerator);
    
    return true;
}

void ToolManager::Shutdown() {
    for (auto& pair : m_tools) {
        pair.second->Shutdown();
    }
    m_tools.clear();
    m_activeToolName = "";
}

void ToolManager::Update(float deltaTime) {
    // Update active tool
    if (!m_activeToolName.empty()) {
        auto it = m_tools.find(m_activeToolName);
        if (it != m_tools.end()) {
            it->second->Update(deltaTime);
        }
    }
}

void ToolManager::Render() {
    // Render active tool
    if (!m_activeToolName.empty()) {
        auto it = m_tools.find(m_activeToolName);
        if (it != m_tools.end()) {
            it->second->Render();
        }
    }
}

bool ToolManager::ProcessInput(const void* event) {
    // Process input for active tool
    if (!m_activeToolName.empty()) {
        auto it = m_tools.find(m_activeToolName);
        if (it != m_tools.end()) {
            return it->second->ProcessInput(event);
        }
    }
    
    return false;
}

void ToolManager::RegisterTool(std::shared_ptr<Tool> tool) {
    if (tool) {
        m_tools[tool->GetName()] = tool;
    }
}

void ToolManager::UnregisterTool(const std::string& name) {
    auto it = m_tools.find(name);
    if (it != m_tools.end()) {
        if (m_activeToolName == name) {
            m_activeToolName = "";
        }
        m_tools.erase(it);
    }
}

std::shared_ptr<Tool> ToolManager::GetTool(const std::string& name) const {
    auto it = m_tools.find(name);
    if (it != m_tools.end()) {
        return it->second;
    }
    
    return nullptr;
}

std::vector<std::shared_ptr<Tool>> ToolManager::GetTools() const {
    std::vector<std::shared_ptr<Tool>> tools;
    for (const auto& pair : m_tools) {
        tools.push_back(pair.second);
    }
    
    return tools;
}

void ToolManager::ActivateTool(const std::string& name) {
    // Deactivate current tool
    if (!m_activeToolName.empty()) {
        auto it = m_tools.find(m_activeToolName);
        if (it != m_tools.end()) {
            it->second->SetActive(false);
        }
    }
    
    // Activate new tool
    auto it = m_tools.find(name);
    if (it != m_tools.end()) {
        it->second->SetActive(true);
        m_activeToolName = name;
    }
}

void ToolManager::DeactivateTool(const std::string& name) {
    auto it = m_tools.find(name);
    if (it != m_tools.end()) {
        it->second->SetActive(false);
        
        if (m_activeToolName == name) {
            m_activeToolName = "";
        }
    }
}

bool ToolManager::IsToolActive(const std::string& name) const {
    auto it = m_tools.find(name);
    if (it != m_tools.end()) {
        return it->second->IsActive();
    }
    
    return false;
}

std::shared_ptr<Tool> ToolManager::GetActiveTool() const {
    if (!m_activeToolName.empty()) {
        auto it = m_tools.find(m_activeToolName);
        if (it != m_tools.end()) {
            return it->second;
        }
    }
    
    return nullptr;
}

} // namespace Tools
} // namespace Engine
