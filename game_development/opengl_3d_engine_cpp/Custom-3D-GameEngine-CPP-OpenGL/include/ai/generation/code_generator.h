#pragma once

#include <string>
#include <vector>
#include <functional>
#include <memory>
#include "ai/core/model.h"

namespace Engine {
namespace AI {

/**
 * @brief Configuration for AI code generator
 */
struct CodeGeneratorConfig {
    std::string modelName;        ///< Name of the model to use
    std::string language;         ///< Target programming language
    size_t maxTokens;             ///< Maximum number of tokens to generate
    float temperature;            ///< Sampling temperature (0.0-1.0)
    float topP;                   ///< Top-p sampling parameter (0.0-1.0)
    std::vector<std::string> stopSequences; ///< Sequences that stop generation
};

/**
 * @brief Code generation request parameters
 */
struct CodeGenerationRequest {
    std::string prompt;           ///< Generation prompt or description
    std::string context;          ///< Additional context for generation
    std::vector<std::string> examples; ///< Example code snippets
    std::string language;         ///< Target programming language
    std::string codeStyle;        ///< Preferred code style
    bool includeComments;         ///< Whether to include comments
};

/**
 * @brief Code generation result
 */
struct CodeGenerationResult {
    bool success;                 ///< Whether generation was successful
    std::string code;             ///< Generated code
    std::string errorMessage;     ///< Error message if generation failed
    float confidence;             ///< Confidence score (0.0-1.0)
    std::vector<std::string> alternatives; ///< Alternative code snippets
};

/**
 * @brief AI-powered code generator
 * 
 * This class provides functionality for generating code using AI models.
 * It supports different programming languages and can be configured
 * for various code styles and requirements.
 */
class CodeGenerator {
public:
    /**
     * @brief Constructor
     * 
     * @param modelManager Pointer to the model manager
     */
    explicit CodeGenerator(std::shared_ptr<ModelManager> modelManager);
    
    /**
     * @brief Destructor
     */
    ~CodeGenerator();
    
    /**
     * @brief Initialize the code generator
     * 
     * @param config Generator configuration
     * @return True if initialization was successful, false otherwise
     */
    bool Initialize(const CodeGeneratorConfig& config);
    
    /**
     * @brief Generate code
     * 
     * @param request Code generation request
     * @return Code generation result
     */
    CodeGenerationResult GenerateCode(const CodeGenerationRequest& request);
    
    /**
     * @brief Generate code asynchronously
     * 
     * @param request Code generation request
     * @param callback Callback function to be called when generation is complete
     * @return Request ID for the asynchronous generation
     */
    uint32_t GenerateCodeAsync(const CodeGenerationRequest& request, 
                              std::function<void(const CodeGenerationResult&)> callback);
    
    /**
     * @brief Complete code snippet
     * 
     * @param codeSnippet Incomplete code snippet
     * @param language Programming language
     * @return Completed code snippet
     */
    std::string CompleteCode(const std::string& codeSnippet, const std::string& language);
    
    /**
     * @brief Refactor code
     * 
     * @param code Code to refactor
     * @param language Programming language
     * @param refactoringType Type of refactoring (e.g., "optimize", "clean", "modernize")
     * @return Refactored code
     */
    std::string RefactorCode(const std::string& code, 
                            const std::string& language, 
                            const std::string& refactoringType);
    
    /**
     * @brief Generate documentation for code
     * 
     * @param code Code to document
     * @param language Programming language
     * @param docStyle Documentation style (e.g., "javadoc", "doxygen", "markdown")
     * @return Documented code
     */
    std::string GenerateDocumentation(const std::string& code, 
                                     const std::string& language, 
                                     const std::string& docStyle);
    
    /**
     * @brief Update the code generator
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);

private:
    /**
     * @brief Prepare input for the AI model
     * 
     * @param request Code generation request
     * @return Input data for the model
     */
    InferenceInputs PrepareModelInput(const CodeGenerationRequest& request);
    
    /**
     * @brief Process output from the AI model
     * 
     * @param result Inference result from the model
     * @param request Original code generation request
     * @return Code generation result
     */
    CodeGenerationResult ProcessModelOutput(const InferenceResult& result, 
                                          const CodeGenerationRequest& request);

private:
    std::shared_ptr<ModelManager> m_modelManager;
    CodeGeneratorConfig m_config;
    uint32_t m_modelHandle;
    bool m_initialized;
    
    struct AsyncRequest {
        CodeGenerationRequest request;
        std::function<void(const CodeGenerationResult&)> callback;
    };
    
    std::unordered_map<uint32_t, AsyncRequest> m_asyncRequests;
    uint32_t m_nextRequestId;
};

} // namespace AI
} // namespace Engine
