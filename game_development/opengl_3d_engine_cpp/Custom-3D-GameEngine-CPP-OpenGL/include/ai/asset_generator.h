#pragma once

#include <string>
#include <vector>
#include <memory>

namespace AIGameTool {

/**
 * @brief Interface for AI asset generation modules
 * 
 * This abstract class defines the interface for all asset generation modules,
 * allowing for different AI models and approaches to be swapped in.
 */
class AssetGenerator {
public:
    virtual ~AssetGenerator() = default;
    
    /**
     * @brief Initialize the asset generator
     * 
     * @return true if initialization was successful
     */
    virtual bool initialize() = 0;
    
    /**
     * @brief Generate a 3D model based on a text prompt
     * 
     * @param prompt The text prompt describing the desired model
     * @param outputPath Path where the generated model should be saved
     * @return true if generation was successful
     */
    virtual bool generate3DModel(const std::string& prompt, const std::string& outputPath) = 0;
    
    /**
     * @brief Generate a texture based on a text prompt
     * 
     * @param prompt The text prompt describing the desired texture
     * @param outputPath Path where the generated texture should be saved
     * @return true if generation was successful
     */
    virtual bool generateTexture(const std::string& prompt, const std::string& outputPath) = 0;
    
    /**
     * @brief Generate terrain based on a text prompt
     * 
     * @param prompt The text prompt describing the desired terrain
     * @param outputPath Path where the generated terrain should be saved
     * @return true if generation was successful
     */
    virtual bool generateTerrain(const std::string& prompt, const std::string& outputPath) = 0;
    
    /**
     * @brief Check if the asset generator is ready
     * 
     * @return true if the generator is initialized and ready
     */
    virtual bool isReady() const = 0;
};

/**
 * @brief Simple local asset generator implementation
 * 
 * This class provides a basic implementation of the AssetGenerator interface
 * that uses procedural generation for simple asset creation.
 */
class LocalAssetGenerator : public AssetGenerator {
public:
    LocalAssetGenerator();
    virtual ~LocalAssetGenerator();
    
    bool initialize() override;
    bool generate3DModel(const std::string& prompt, const std::string& outputPath) override;
    bool generateTexture(const std::string& prompt, const std::string& outputPath) override;
    bool generateTerrain(const std::string& prompt, const std::string& outputPath) override;
    bool isReady() const override;
    
private:
    bool m_isInitialized;
    
    // Helper methods
    std::string parsePromptForParameters(const std::string& prompt);
};

} // namespace AIGameTool
