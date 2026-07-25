#pragma once

#include <string>
#include <vector>
#include <functional>
#include <memory>
#include "ai/core/model.h"

namespace Engine {
namespace AI {

/**
 * @brief Configuration for AI asset generator
 */
struct AssetGeneratorConfig {
    std::string modelName;        ///< Name of the model to use
    std::string assetType;        ///< Type of assets to generate (e.g., "texture", "model", "terrain")
    size_t maxIterations;         ///< Maximum number of iterations for generation
    float detailLevel;            ///< Level of detail (0.0-1.0)
    float creativity;             ///< Creativity parameter (0.0-1.0)
    bool highResolution;          ///< Whether to generate high-resolution assets
};

/**
 * @brief Asset generation request parameters
 */
struct AssetGenerationRequest {
    std::string description;      ///< Description of the asset to generate
    std::string assetType;        ///< Type of asset to generate
    std::vector<std::string> referenceImages; ///< Paths to reference images
    std::string style;            ///< Desired style
    std::vector<std::string> tags; ///< Tags for the asset
    std::string outputFormat;     ///< Output format (e.g., "png", "obj", "fbx")
    int width;                    ///< Width (for textures and terrain)
    int height;                   ///< Height (for textures and terrain)
    int depth;                    ///< Depth (for 3D assets)
};

/**
 * @brief Asset generation result
 */
struct AssetGenerationResult {
    bool success;                 ///< Whether generation was successful
    std::string assetPath;        ///< Path to the generated asset
    std::string errorMessage;     ///< Error message if generation failed
    float quality;                ///< Quality score (0.0-1.0)
    std::vector<std::string> metadata; ///< Additional metadata
};

/**
 * @brief AI-powered asset generator
 * 
 * This class provides functionality for generating game assets using AI models.
 * It supports different asset types including textures, 3D models, and terrain.
 */
class AssetGenerator {
public:
    /**
     * @brief Constructor
     * 
     * @param modelManager Pointer to the model manager
     */
    explicit AssetGenerator(std::shared_ptr<ModelManager> modelManager);
    
    /**
     * @brief Destructor
     */
    ~AssetGenerator();
    
    /**
     * @brief Initialize the asset generator
     * 
     * @param config Generator configuration
     * @return True if initialization was successful, false otherwise
     */
    bool Initialize(const AssetGeneratorConfig& config);
    
    /**
     * @brief Generate asset
     * 
     * @param request Asset generation request
     * @return Asset generation result
     */
    AssetGenerationResult GenerateAsset(const AssetGenerationRequest& request);
    
    /**
     * @brief Generate asset asynchronously
     * 
     * @param request Asset generation request
     * @param callback Callback function to be called when generation is complete
     * @return Request ID for the asynchronous generation
     */
    uint32_t GenerateAssetAsync(const AssetGenerationRequest& request, 
                               std::function<void(const AssetGenerationResult&)> callback);
    
    /**
     * @brief Generate texture
     * 
     * @param description Description of the texture
     * @param width Texture width
     * @param height Texture height
     * @param outputFormat Output format (e.g., "png", "jpg")
     * @param referenceImages Paths to reference images
     * @return Path to the generated texture
     */
    std::string GenerateTexture(const std::string& description, 
                               int width, 
                               int height,
                               const std::string& outputFormat,
                               const std::vector<std::string>& referenceImages = {});
    
    /**
     * @brief Generate 3D model
     * 
     * @param description Description of the model
     * @param complexity Model complexity (1-10)
     * @param outputFormat Output format (e.g., "obj", "fbx")
     * @param referenceImages Paths to reference images
     * @return Path to the generated model
     */
    std::string Generate3DModel(const std::string& description, 
                               int complexity,
                               const std::string& outputFormat,
                               const std::vector<std::string>& referenceImages = {});
    
    /**
     * @brief Generate terrain
     * 
     * @param description Description of the terrain
     * @param width Terrain width
     * @param height Terrain height
     * @param outputFormat Output format (e.g., "heightmap", "obj")
     * @param referenceImages Paths to reference images
     * @return Path to the generated terrain
     */
    std::string GenerateTerrain(const std::string& description, 
                               int width, 
                               int height,
                               const std::string& outputFormat,
                               const std::vector<std::string>& referenceImages = {});
    
    /**
     * @brief Update the asset generator
     * 
     * @param deltaTime Time elapsed since last update
     */
    void Update(float deltaTime);

private:
    /**
     * @brief Prepare input for the AI model
     * 
     * @param request Asset generation request
     * @return Input data for the model
     */
    InferenceInputs PrepareModelInput(const AssetGenerationRequest& request);
    
    /**
     * @brief Process output from the AI model
     * 
     * @param result Inference result from the model
     * @param request Original asset generation request
     * @return Asset generation result
     */
    AssetGenerationResult ProcessModelOutput(const InferenceResult& result, 
                                           const AssetGenerationRequest& request);
    
    /**
     * @brief Save generated asset to file
     * 
     * @param data Asset data
     * @param request Asset generation request
     * @return Path to the saved asset
     */
    std::string SaveAssetToFile(const void* data, 
                               size_t dataSize, 
                               const AssetGenerationRequest& request);

private:
    std::shared_ptr<ModelManager> m_modelManager;
    AssetGeneratorConfig m_config;
    uint32_t m_modelHandle;
    bool m_initialized;
    
    struct AsyncRequest {
        AssetGenerationRequest request;
        std::function<void(const AssetGenerationResult&)> callback;
    };
    
    std::unordered_map<uint32_t, AsyncRequest> m_asyncRequests;
    uint32_t m_nextRequestId;
};

} // namespace AI
} // namespace Engine
