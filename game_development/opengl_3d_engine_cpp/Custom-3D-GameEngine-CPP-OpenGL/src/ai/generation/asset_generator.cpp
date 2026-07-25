#include "ai/generation/asset_generator.h"
#include <iostream>
#include <sstream>
#include <algorithm>
#include <fstream>
#include <filesystem>

namespace Engine {
namespace AI {

AssetGenerator::AssetGenerator(std::shared_ptr<ModelManager> modelManager)
    : m_modelManager(modelManager),
      m_modelHandle(0),
      m_initialized(false),
      m_nextRequestId(1) {
}

// No need to unload model - ModelManager handles cleanup
AssetGenerator::~AssetGenerator() {
}

bool AssetGenerator::Initialize(const AssetGeneratorConfig& config) {
    // Store configuration
    m_config = config;
    
    // Validate model availability
    if (!m_modelManager->IsModelLoadedByName(config.modelName)) {
        std::cerr << "Error: Model '" << config.modelName << "' not loaded" << std::endl;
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

AssetGenerationResult AssetGenerator::GenerateAsset(const AssetGenerationRequest& request) {
    // Validate initialization
    if (!m_initialized) {
        AssetGenerationResult result;
        result.success = false;
        result.errorMessage = "Asset generator not initialized";
        return result;
    }
    
    // Prepare model inputs from request
    InferenceInputs inputs = PrepareModelInput(request);
    
    // Get the model
    IAIModel* model = m_modelManager->GetModel(m_modelHandle);
    if (!model) {
        AssetGenerationResult result;
        result.success = false;
        result.errorMessage = "Failed to get model";
        return result;
    }
    
    // Run inference
    InferenceResult inferenceResult = model->RunInference(inputs);
    
    // Process output
    return ProcessModelOutput(inferenceResult, request);
}

uint32_t AssetGenerator::GenerateAssetAsync(const AssetGenerationRequest& request, 
                                          std::function<void(const AssetGenerationResult&)> callback) {
    if (!m_initialized) {
        AssetGenerationResult result;
        result.success = false;
        result.errorMessage = "Asset generator not initialized";
        callback(result);
        return 0;
    }
    
    // Prepare input for the model
    InferenceInputs inputs = PrepareModelInput(request);
    
    // Get the model
    IAIModel* model = m_modelManager->GetModel(m_modelHandle);
    if (!model) {
        AssetGenerationResult result;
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
        AssetGenerationResult result = ProcessModelOutput(inferenceResult, asyncRequest.request);
        
        // Call the callback
        asyncRequest.callback(result);
        
        // Remove the request
        m_asyncRequests.erase(it);
    });
    
    return requestId;
}

std::string AssetGenerator::GenerateTexture(const std::string& description, 
                                          int width, 
                                          int height,
                                          const std::string& outputFormat,
                                          const std::vector<std::string>& referenceImages) {
    AssetGenerationRequest request;
    request.description = description;
    request.assetType = "texture";
    request.referenceImages = referenceImages;
    request.outputFormat = outputFormat;
    request.width = width;
    request.height = height;
    
    AssetGenerationResult result = GenerateAsset(request);
    if (!result.success) {
        return "";
    }
    
    return result.assetPath;
}

std::string AssetGenerator::Generate3DModel(const std::string& description, 
                                          int complexity,
                                          const std::string& outputFormat,
                                          const std::vector<std::string>& referenceImages) {
    AssetGenerationRequest request;
    request.description = description;
    request.assetType = "model";
    request.referenceImages = referenceImages;
    request.outputFormat = outputFormat;
    request.depth = complexity; // Using depth field for complexity
    
    AssetGenerationResult result = GenerateAsset(request);
    if (!result.success) {
        return "";
    }
    
    return result.assetPath;
}

std::string AssetGenerator::GenerateTerrain(const std::string& description, 
                                          int width, 
                                          int height,
                                          const std::string& outputFormat,
                                          const std::vector<std::string>& referenceImages) {
    AssetGenerationRequest request;
    request.description = description;
    request.assetType = "terrain";
    request.referenceImages = referenceImages;
    request.outputFormat = outputFormat;
    request.width = width;
    request.height = height;
    
    AssetGenerationResult result = GenerateAsset(request);
    if (!result.success) {
        return "";
    }
    
    return result.assetPath;
}

void AssetGenerator::Update(float deltaTime) {
    // Nothing to update
}

InferenceInputs AssetGenerator::PrepareModelInput(const AssetGenerationRequest& request) {
    InferenceInputs inputs;
    
    // Add core parameters
    inputs.AddString("description", request.description);
    inputs.AddString("asset_type", request.assetType);
    inputs.AddString("style", request.style);
    inputs.AddString("output_format", request.outputFormat);
    
    // Add dimensional information
    inputs.AddValue<int>("width", request.width);
    inputs.AddValue<int>("height", request.height);
    inputs.AddValue<int>("depth", request.depth);
    
    // Add generation parameters
    inputs.AddValue<float>("detail_level", m_config.detailLevel);
    inputs.AddValue<float>("creativity", m_config.creativity);
    inputs.AddValue<int>("max_iterations", static_cast<int>(m_config.maxIterations));
    inputs.AddValue<bool>("high_resolution", m_config.highResolution);
    
    // Add reference images
    std::string referenceImagesStr;
    for (size_t i = 0; i < request.referenceImages.size(); ++i) {
        if (i > 0) {
            referenceImagesStr += ",";
        }
        referenceImagesStr += request.referenceImages[i];
    }
    inputs.AddString("reference_images", referenceImagesStr);
    
    // Add tags
    std::string tagsStr;
    for (size_t i = 0; i < request.tags.size(); ++i) {
        if (i > 0) {
            tagsStr += ",";
        }
        tagsStr += request.tags[i];
    }
    inputs.AddString("tags", tagsStr);
    
    return inputs;
}

AssetGenerationResult AssetGenerator::ProcessModelOutput(const InferenceResult& inferenceResult, 
                                                       const AssetGenerationRequest& request) {
    AssetGenerationResult result;
    
    if (!inferenceResult.IsSuccessful()) {
        result.success = false;
        result.errorMessage = inferenceResult.GetErrorMessage();
        return result;
    }
    
    // Get the asset data
    void* assetData = inferenceResult.GetTensorData("asset_data");
    if (!assetData) {
        result.success = false;
        result.errorMessage = "No asset data in model output";
        return result;
    }
    
    // Get the asset data size
    std::vector<int64_t> assetDataShape = inferenceResult.GetTensorShape("asset_data");
    if (assetDataShape.empty()) {
        result.success = false;
        result.errorMessage = "Invalid asset data shape";
        return result;
    }
    
    size_t assetDataSize = 1;
    for (int64_t dim : assetDataShape) {
        assetDataSize *= static_cast<size_t>(dim);
    }
    
    // Save the asset to file
    result.assetPath = SaveAssetToFile(assetData, assetDataSize, request);
    if (result.assetPath.empty()) {
        result.success = false;
        result.errorMessage = "Failed to save asset to file";
        return result;
    }
    
    // Get the quality score
    result.quality = inferenceResult.GetValue<float>("quality");
    
    // Get metadata
    std::string metadataStr = inferenceResult.GetString("metadata");
    if (!metadataStr.empty()) {
        // Parse metadata (simple comma-separated list for now)
        size_t pos = 0;
        std::string delimiter = ",";
        while ((pos = metadataStr.find(delimiter)) != std::string::npos) {
            std::string metadata = metadataStr.substr(0, pos);
            result.metadata.push_back(metadata);
            metadataStr.erase(0, pos + delimiter.length());
        }
        if (!metadataStr.empty()) {
            result.metadata.push_back(metadataStr);
        }
    }
    
    result.success = true;
    return result;
}

std::string AssetGenerator::SaveAssetToFile(const void* data, 
                                          size_t dataSize, 
                                          const AssetGenerationRequest& request) {
    // Create output directory if it doesn't exist
    std::filesystem::path outputDir = "assets/" + request.assetType;
    std::filesystem::create_directories(outputDir);
    
    // Generate a unique filename
    std::string filename = request.assetType + "_" + 
                          std::to_string(std::chrono::system_clock::now().time_since_epoch().count());
    
    // Add extension based on output format
    std::string extension = request.outputFormat;
    if (extension.empty()) {
        if (request.assetType == "texture") {
            extension = "png";
        } else if (request.assetType == "model") {
            extension = "obj";
        } else if (request.assetType == "terrain") {
            extension = "heightmap";
        } else {
            extension = "bin";
        }
    }
    
    std::string filepath = (outputDir / (filename + "." + extension)).string();
    
    // Write data to file
    std::ofstream file(filepath, std::ios::binary);
    if (!file) {
        std::cerr << "Failed to open file for writing: " << filepath << std::endl;
        return "";
    }
    
    file.write(static_cast<const char*>(data), dataSize);
    if (!file) {
        std::cerr << "Failed to write data to file: " << filepath << std::endl;
        return "";
    }
    
    return filepath;
}

} // namespace AI
} // namespace Engine
