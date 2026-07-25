#pragma once

#include <string>
#include <vector>
#include <memory>

namespace AIGameTool {

/**
 * @brief Interface for AI code generation modules
 * 
 * This abstract class defines the interface for all code generation modules,
 * allowing for different AI models and approaches to be swapped in.
 */
class CodeGenerator {
public:
    virtual ~CodeGenerator() = default;
    
    /**
     * @brief Initialize the code generator
     * 
     * @return true if initialization was successful
     */
    virtual bool initialize() = 0;
    
    /**
     * @brief Generate code based on a text prompt
     * 
     * @param prompt The text prompt describing the desired code
     * @param language The target programming language
     * @return std::string The generated code
     */
    virtual std::string generateCode(const std::string& prompt, const std::string& language) = 0;
    
    /**
     * @brief Check if the code generator is ready
     * 
     * @return true if the generator is initialized and ready
     */
    virtual bool isReady() const = 0;
};

/**
 * @brief Simple local code generator implementation
 * 
 * This class provides a basic implementation of the CodeGenerator interface
 * that uses templates and pattern matching for simple code generation.
 */
class LocalCodeGenerator : public CodeGenerator {
public:
    LocalCodeGenerator();
    virtual ~LocalCodeGenerator();
    
    bool initialize() override;
    std::string generateCode(const std::string& prompt, const std::string& language) override;
    bool isReady() const override;
    
private:
    bool m_isInitialized;
    std::vector<std::pair<std::string, std::string>> m_templates;
    
    // Helper methods
    void loadTemplates();
    std::string findBestMatchingTemplate(const std::string& prompt, const std::string& language);
};

} // namespace AIGameTool
