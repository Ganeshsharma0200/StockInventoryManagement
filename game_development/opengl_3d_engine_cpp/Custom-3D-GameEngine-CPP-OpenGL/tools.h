#pragma once

#include <string>
#include <vector>
#include <memory>
#include <functional>
#include <unordered_map>

namespace Engine {
namespace Tools {

/**
 * @brief Tool interface class
 * 
 * Base class for all engine tools.
 */
class Tool {
public:
    /**
     * @brief Constructor
     * 
     * @param name Tool name
     */
    explicit Tool(const std::string& name);
    
    /**
     * @brief Destructor
     */
    virtual ~Tool();
    
    /**
     * @brief Get tool name
     * 
     * @return Tool name
     */
    const std::string& GetName() const { return m_name; }
    
    /**
     * @brief Initialize the tool
     * 
     * @return True if initialization succeeded, false otherwise
     */
    virtual bool Initialize() = 0;
    
    /**
     * @brief Shutdown the tool
     */
    virtual void Shutdown() = 0;
    
    /**
     * @brief Update the tool
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) = 0;
    
    /**
     * @brief Render the tool UI
     */
    virtual void Render() = 0;
    
    /**
     * @brief Process input events
     * 
     * @param event Input event
     * @return True if the event was handled, false otherwise
     */
    virtual bool ProcessInput(const void* event) = 0;
    
    /**
     * @brief Check if the tool is active
     * 
     * @return True if the tool is active, false otherwise
     */
    bool IsActive() const { return m_active; }
    
    /**
     * @brief Set tool active state
     * 
     * @param active Whether the tool should be active
     */
    void SetActive(bool active) { m_active = active; }

private:
    std::string m_name;
    bool m_active;
};

/**
 * @brief AI-powered code generator tool
 * 
 * This tool generates code based on natural language descriptions.
 */
class CodeGeneratorTool : public Tool {
public:
    /**
     * @brief Constructor
     */
    CodeGeneratorTool();
    
    /**
     * @brief Destructor
     */
    ~CodeGeneratorTool() override;
    
    /**
     * @brief Initialize the tool
     * 
     * @return True if initialization succeeded, false otherwise
     */
    bool Initialize() override;
    
    /**
     * @brief Shutdown the tool
     */
    void Shutdown() override;
    
    /**
     * @brief Update the tool
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime) override;
    
    /**
     * @brief Render the tool UI
     */
    void Render() override;
    
    /**
     * @brief Process input events
     * 
     * @param event Input event
     * @return True if the event was handled, false otherwise
     */
    bool ProcessInput(const void* event) override;
    
    /**
     * @brief Generate code from a description
     * 
     * @param description Natural language description
     * @param language Programming language
     * @return Generated code
     */
    std::string GenerateCode(const std::string& description, const std::string& language);
    
    /**
     * @brief Set the AI model to use
     * 
     * @param modelName Model name
     */
    void SetModel(const std::string& modelName);
    
    /**
     * @brief Get the current AI model
     * 
     * @return Model name
     */
    const std::string& GetModel() const { return m_modelName; }
    
    /**
     * @brief Set temperature parameter
     * 
     * @param temperature Temperature (0.0 to 1.0)
     */
    void SetTemperature(float temperature) { m_temperature = temperature; }
    
    /**
     * @brief Get temperature parameter
     * 
     * @return Temperature
     */
    float GetTemperature() const { return m_temperature; }
    
    /**
     * @brief Set max tokens parameter
     * 
     * @param maxTokens Maximum number of tokens
     */
    void SetMaxTokens(int maxTokens) { m_maxTokens = maxTokens; }
    
    /**
     * @brief Get max tokens parameter
     * 
     * @return Maximum number of tokens
     */
    int GetMaxTokens() const { return m_maxTokens; }

private:
    std::string m_modelName;
    float m_temperature;
    int m_maxTokens;
    std::string m_inputText;
    std::string m_outputText;
    std::string m_selectedLanguage;
    bool m_isGenerating;
    
    // AI model interface
    void* m_aiModel;
};

/**
 * @brief AI-powered asset generator tool
 * 
 * This tool generates assets based on natural language descriptions.
 */
class AssetGeneratorTool : public Tool {
public:
    /**
     * @brief Asset type enumeration
     */
    enum class AssetType {
        Texture,
        Model,
        Sound,
        Animation
    };
    
    /**
     * @brief Constructor
     */
    AssetGeneratorTool();
    
    /**
     * @brief Destructor
     */
    ~AssetGeneratorTool() override;
    
    /**
     * @brief Initialize the tool
     * 
     * @return True if initialization succeeded, false otherwise
     */
    bool Initialize() override;
    
    /**
     * @brief Shutdown the tool
     */
    void Shutdown() override;
    
    /**
     * @brief Update the tool
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime) override;
    
    /**
     * @brief Render the tool UI
     */
    void Render() override;
    
    /**
     * @brief Process input events
     * 
     * @param event Input event
     * @return True if the event was handled, false otherwise
     */
    bool ProcessInput(const void* event) override;
    
    /**
     * @brief Generate an asset from a description
     * 
     * @param description Natural language description
     * @param type Asset type
     * @param outputPath Output file path
     * @return True if generation succeeded, false otherwise
     */
    bool GenerateAsset(const std::string& description, AssetType type, const std::string& outputPath);
    
    /**
     * @brief Set the AI model to use
     * 
     * @param modelName Model name
     */
    void SetModel(const std::string& modelName);
    
    /**
     * @brief Get the current AI model
     * 
     * @return Model name
     */
    const std::string& GetModel() const { return m_modelName; }
    
    /**
     * @brief Set guidance scale parameter
     * 
     * @param scale Guidance scale
     */
    void SetGuidanceScale(float scale) { m_guidanceScale = scale; }
    
    /**
     * @brief Get guidance scale parameter
     * 
     * @return Guidance scale
     */
    float GetGuidanceScale() const { return m_guidanceScale; }
    
    /**
     * @brief Set number of inference steps
     * 
     * @param steps Number of steps
     */
    void SetSteps(int steps) { m_steps = steps; }
    
    /**
     * @brief Get number of inference steps
     * 
     * @return Number of steps
     */
    int GetSteps() const { return m_steps; }
    
    /**
     * @brief Add a reference image
     * 
     * @param path Image file path
     */
    void AddReferenceImage(const std::string& path);
    
    /**
     * @brief Clear reference images
     */
    void ClearReferenceImages();
    
    /**
     * @brief Get reference images
     * 
     * @return Vector of image file paths
     */
    const std::vector<std::string>& GetReferenceImages() const { return m_referenceImages; }

private:
    std::string m_modelName;
    float m_guidanceScale;
    int m_steps;
    std::string m_inputText;
    AssetType m_selectedType;
    std::string m_outputPath;
    std::vector<std::string> m_referenceImages;
    bool m_isGenerating;
    
    // AI model interface
    void* m_aiModel;
};

/**
 * @brief Tool manager class
 * 
 * This class manages all engine tools.
 */
class ToolManager {
public:
    /**
     * @brief Constructor
     */
    ToolManager();
    
    /**
     * @brief Destructor
     */
    ~ToolManager();
    
    /**
     * @brief Initialize the tool manager
     * 
     * @return True if initialization succeeded, false otherwise
     */
    bool Initialize();
    
    /**
     * @brief Shutdown the tool manager
     */
    void Shutdown();
    
    /**
     * @brief Update all tools
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);
    
    /**
     * @brief Render all tool UIs
     */
    void Render();
    
    /**
     * @brief Process input events
     * 
     * @param event Input event
     * @return True if the event was handled, false otherwise
     */
    bool ProcessInput(const void* event);
    
    /**
     * @brief Register a tool
     * 
     * @param tool Tool to register
     */
    void RegisterTool(std::shared_ptr<Tool> tool);
    
    /**
     * @brief Unregister a tool
     * 
     * @param name Tool name
     */
    void UnregisterTool(const std::string& name);
    
    /**
     * @brief Get a tool by name
     * 
     * @param name Tool name
     * @return Tool with the given name, or nullptr if not found
     */
    std::shared_ptr<Tool> GetTool(const std::string& name) const;
    
    /**
     * @brief Get all tools
     * 
     * @return Vector of all registered tools
     */
    std::vector<std::shared_ptr<Tool>> GetTools() const;
    
    /**
     * @brief Activate a tool
     * 
     * @param name Tool name
     */
    void ActivateTool(const std::string& name);
    
    /**
     * @brief Deactivate a tool
     * 
     * @param name Tool name
     */
    void DeactivateTool(const std::string& name);
    
    /**
     * @brief Check if a tool is active
     * 
     * @param name Tool name
     * @return True if the tool is active, false otherwise
     */
    bool IsToolActive(const std::string& name) const;
    
    /**
     * @brief Get the active tool
     * 
     * @return Active tool, or nullptr if no tool is active
     */
    std::shared_ptr<Tool> GetActiveTool() const;

private:
    std::unordered_map<std::string, std::shared_ptr<Tool>> m_tools;
    std::string m_activeToolName;
};

} // namespace Tools
} // namespace Engine
