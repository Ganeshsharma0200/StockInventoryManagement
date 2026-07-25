#include "ai/generation/code_generator.h"
#include <iostream>
#include <sstream>
#include <algorithm>

namespace Engine {
namespace AI {

CodeGenerator::CodeGenerator(std::shared_ptr<ModelManager> modelManager)
    : m_modelManager(modelManager),
      m_modelHandle(0),
      m_initialized(false),
      m_nextRequestId(1) {
}

CodeGenerator::~CodeGenerator() {
    // No need to unload the model, as the ModelManager owns it
}

bool CodeGenerator::Initialize(const CodeGeneratorConfig& config) {
    m_config = config;
    
    // Check if the model is loaded
    if (!m_modelManager->IsModelLoadedByName(config.modelName)) {
        std::cerr << "Model '" << config.modelName << "' is not loaded" << std::endl;
        return false;
    }
    
    // Get the model handle
    m_modelHandle = m_modelManager->GetModelHandle(config.modelName);
    if (m_modelHandle == 0) {
        std::cerr << "Failed to get handle for model '" << config.modelName << "'" << std::endl;
        return false;
    }
    
    m_initialized = true;
    return true;
}

CodeGenerationResult CodeGenerator::GenerateCode(const CodeGenerationRequest& request) {
    if (!m_initialized) {
        CodeGenerationResult result;
        result.success = false;
        result.errorMessage = "Code generator not initialized";
        return result;
    }
    
    // Prepare input for the model
    InferenceInputs inputs = PrepareModelInput(request);
    
    // Get the model
    IAIModel* model = m_modelManager->GetModel(m_modelHandle);
    if (!model) {
        CodeGenerationResult result;
        result.success = false;
        result.errorMessage = "Failed to get model";
        return result;
    }
    
    // Run inference
    InferenceResult inferenceResult = model->RunInference(inputs);
    
    // Process output
    return ProcessModelOutput(inferenceResult, request);
}

uint32_t CodeGenerator::GenerateCodeAsync(const CodeGenerationRequest& request, 
                                        std::function<void(const CodeGenerationResult&)> callback) {
    if (!m_initialized) {
        CodeGenerationResult result;
        result.success = false;
        result.errorMessage = "Code generator not initialized";
        callback(result);
        return 0;
    }
    
    // Prepare input for the model
    InferenceInputs inputs = PrepareModelInput(request);
    
    // Get the model
    IAIModel* model = m_modelManager->GetModel(m_modelHandle);
    if (!model) {
        CodeGenerationResult result;
        result.success = false;
        result.errorMessage = "Failed to get model";
        callback(result);
        return 0;
    }
    
    // Store the request and callback
    uint32_t requestId = m_nextRequestId++;
    AsyncRequest asyncRequest;
    asyncRequest.request = request;
    asyncRequest.callback = callback;
    m_asyncRequests[requestId] = asyncRequest;
    
    // Run inference asynchronously
    model->RunInferenceAsync(inputs, [this, requestId](const InferenceResult& inferenceResult) {
        // Find the request
        auto it = m_asyncRequests.find(requestId);
        if (it == m_asyncRequests.end()) {
            return;
        }
        
        // Process output
        AsyncRequest asyncRequest = it->second;
        CodeGenerationResult result = ProcessModelOutput(inferenceResult, asyncRequest.request);
        
        // Call the callback
        asyncRequest.callback(result);
        
        // Remove the request
        m_asyncRequests.erase(it);
    });
    
    return requestId;
}

std::string CodeGenerator::CompleteCode(const std::string& codeSnippet, const std::string& language) {
    CodeGenerationRequest request;
    request.prompt = "Complete the following code:";
    request.context = codeSnippet;
    request.language = language;
    request.includeComments = true;
    
    CodeGenerationResult result = GenerateCode(request);
    if (!result.success) {
        return codeSnippet;
    }
    
    return result.code;
}

std::string CodeGenerator::RefactorCode(const std::string& code, 
                                      const std::string& language, 
                                      const std::string& refactoringType) {
    CodeGenerationRequest request;
    request.prompt = "Refactor the following code (" + refactoringType + "):";
    request.context = code;
    request.language = language;
    request.includeComments = true;
    
    CodeGenerationResult result = GenerateCode(request);
    if (!result.success) {
        return code;
    }
    
    return result.code;
}

std::string CodeGenerator::GenerateDocumentation(const std::string& code, 
                                               const std::string& language, 
                                               const std::string& docStyle) {
    CodeGenerationRequest request;
    request.prompt = "Add " + docStyle + " documentation to the following code:";
    request.context = code;
    request.language = language;
    request.includeComments = true;
    
    CodeGenerationResult result = GenerateCode(request);
    if (!result.success) {
        return code;
    }
    
    return result.code;
}

void CodeGenerator::Update(float deltaTime) {
    // Nothing to update
}

InferenceInputs CodeGenerator::PrepareModelInput(const CodeGenerationRequest& request) {
    InferenceInputs inputs;
    
    // Build the prompt
    std::stringstream promptStream;
    promptStream << request.prompt << "\n\n";
    
    if (!request.context.empty()) {
        promptStream << "Context:\n" << request.context << "\n\n";
    }
    
    if (!request.examples.empty()) {
        promptStream << "Examples:\n";
        for (const auto& example : request.examples) {
            promptStream << example << "\n\n";
        }
    }
    
    promptStream << "Language: " << request.language << "\n";
    promptStream << "Style: " << request.codeStyle << "\n";
    promptStream << "Include comments: " << (request.includeComments ? "Yes" : "No") << "\n\n";
    
    // Add the prompt as a string input
    inputs.AddString("prompt", promptStream.str());
    
    // Add generation parameters
    inputs.AddValue<float>("temperature", m_config.temperature);
    inputs.AddValue<float>("top_p", m_config.topP);
    inputs.AddValue<int>("max_tokens", static_cast<int>(m_config.maxTokens));
    
    // Add stop sequences
    std::string stopSequences;
    for (size_t i = 0; i < m_config.stopSequences.size(); ++i) {
        if (i > 0) {
            stopSequences += ",";
        }
        stopSequences += m_config.stopSequences[i];
    }
    inputs.AddString("stop_sequences", stopSequences);
    
    return inputs;
}

CodeGenerationResult CodeGenerator::ProcessModelOutput(const InferenceResult& inferenceResult, 
                                                    const CodeGenerationRequest& request) {
    CodeGenerationResult result;
    
    if (!inferenceResult.IsSuccessful()) {
        result.success = false;
        result.errorMessage = inferenceResult.GetErrorMessage();
        return result;
    }
    
    // Get the generated code
    result.code = inferenceResult.GetString("generated_text");
    
    // Get the confidence score
    result.confidence = inferenceResult.GetValue<float>("confidence");
    
    // Get alternative code snippets
    std::string alternativesStr = inferenceResult.GetString("alternatives");
    if (!alternativesStr.empty()) {
        // Parse alternatives (simple comma-separated list for now)
        size_t pos = 0;
        std::string delimiter = ",";
        while ((pos = alternativesStr.find(delimiter)) != std::string::npos) {
            std::string alternative = alternativesStr.substr(0, pos);
            result.alternatives.push_back(alternative);
            alternativesStr.erase(0, pos + delimiter.length());
        }
        if (!alternativesStr.empty()) {
            result.alternatives.push_back(alternativesStr);
        }
    }
    
    result.success = true;
    return result;
}

} // namespace AI
} // namespace Engine
