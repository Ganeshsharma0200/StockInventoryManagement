#pragma once

#include <cstdint>
#include <string>
#include <vector>
#include <functional>

namespace Engine {
namespace AI {

/**
 * @brief Configuration for AI model initialization
 */
struct ModelConfig {
    std::string modelPath;        ///< Path to the model file
    std::string modelType;        ///< Type of model (e.g., "onnx", "tensorflow", "custom")
    bool useGPU;                  ///< Whether to use GPU acceleration
    int32_t deviceId;             ///< Device ID for GPU acceleration
    size_t maxBatchSize;          ///< Maximum batch size for inference
    size_t maxCacheSize;          ///< Maximum cache size in bytes
    std::vector<std::string> tags; ///< Tags for model identification
};

/**
 * @brief Input data for model inference
 */
class InferenceInputs {
public:
    /**
     * @brief Add tensor input
     * 
     * @param name Input tensor name
     * @param data Pointer to input data
     * @param shape Shape of the input tensor
     * @param dataType Data type of the input tensor
     */
    void AddTensor(const std::string& name, const void* data, const std::vector<int64_t>& shape, const std::string& dataType);
    
    /**
     * @brief Add string input
     * 
     * @param name Input name
     * @param value String value
     */
    void AddString(const std::string& name, const std::string& value);
    
    /**
     * @brief Add numeric input
     * 
     * @param name Input name
     * @param value Numeric value
     */
    template<typename T>
    void AddValue(const std::string& name, T value);
    
    /**
     * @brief Get all input names
     * 
     * @return Vector of input names
     */
    std::vector<std::string> GetInputNames() const;
    
    /**
     * @brief Get tensor data
     * 
     * @param name Tensor name
     * @return Pointer to tensor data
     */
    const void* GetTensorData(const std::string& name) const;
    
    /**
     * @brief Get tensor shape
     * 
     * @param name Tensor name
     * @return Shape of the tensor
     */
    std::vector<int64_t> GetTensorShape(const std::string& name) const;
    
    /**
     * @brief Get tensor data type
     * 
     * @param name Tensor name
     * @return Data type of the tensor
     */
    std::string GetTensorDataType(const std::string& name) const;
    
    /**
     * @brief Get string value
     * 
     * @param name Input name
     * @return String value
     */
    std::string GetString(const std::string& name) const;
    
    /**
     * @brief Get numeric value
     * 
     * @param name Input name
     * @return Numeric value
     */
    template<typename T>
    T GetValue(const std::string& name) const;

private:
    struct TensorInfo {
        const void* data;
        std::vector<int64_t> shape;
        std::string dataType;
    };
    
    std::unordered_map<std::string, TensorInfo> m_tensors;
    std::unordered_map<std::string, std::string> m_strings;
    std::unordered_map<std::string, std::vector<uint8_t>> m_values;
};

/**
 * @brief Result of model inference
 */
class InferenceResult {
public:
    /**
     * @brief Constructor
     */
    InferenceResult();
    
    /**
     * @brief Check if inference was successful
     * 
     * @return True if successful, false otherwise
     */
    bool IsSuccessful() const;
    
    /**
     * @brief Set success status
     * 
     * @param success Success status
     */
    void SetSuccess(bool success);
    
    /**
     * @brief Set error message
     * 
     * @param errorMessage Error message
     */
    void SetErrorMessage(const std::string& errorMessage);
    
    /**
     * @brief Get error message
     * 
     * @return Error message
     */
    const std::string& GetErrorMessage() const;
    
    /**
     * @brief Add tensor output
     * 
     * @param name Output tensor name
     * @param data Pointer to output data
     * @param shape Shape of the output tensor
     * @param dataType Data type of the output tensor
     */
    void AddTensor(const std::string& name, void* data, const std::vector<int64_t>& shape, const std::string& dataType);
    
    /**
     * @brief Add string output
     * 
     * @param name Output name
     * @param value String value
     */
    void AddString(const std::string& name, const std::string& value);
    
    /**
     * @brief Add numeric output
     * 
     * @param name Output name
     * @param value Numeric value
     */
    template<typename T>
    void AddValue(const std::string& name, T value);
    
    /**
     * @brief Get all output names
     * 
     * @return Vector of output names
     */
    std::vector<std::string> GetOutputNames() const;
    
    /**
     * @brief Get tensor data
     * 
     * @param name Tensor name
     * @return Pointer to tensor data
     */
    void* GetTensorData(const std::string& name) const;
    
    /**
     * @brief Get tensor shape
     * 
     * @param name Tensor name
     * @return Shape of the tensor
     */
    std::vector<int64_t> GetTensorShape(const std::string& name) const;
    
    /**
     * @brief Get tensor data type
     * 
     * @param name Tensor name
     * @return Data type of the tensor
     */
    std::string GetTensorDataType(const std::string& name) const;
    
    /**
     * @brief Get string value
     * 
     * @param name Output name
     * @return String value
     */
    std::string GetString(const std::string& name) const;
    
    /**
     * @brief Get numeric value
     * 
     * @param name Output name
     * @return Numeric value
     */
    template<typename T>
    T GetValue(const std::string& name) const;

private:
    bool m_success;
    std::string m_errorMessage;
    
    struct TensorInfo {
        void* data;
        std::vector<int64_t> shape;
        std::string dataType;
    };
    
    std::unordered_map<std::string, TensorInfo> m_tensors;
    std::unordered_map<std::string, std::string> m_strings;
    std::unordered_map<std::string, std::vector<uint8_t>> m_values;
};

/**
 * @brief Interface for AI models
 * 
 * This interface defines the basic operations that all AI models
 * must implement. Different model backends (ONNX, TensorFlow, etc.)
 * can be implemented by deriving from this interface.
 */
class IAIModel {
public:
    /**
     * @brief Initialize the model
     * 
     * @param config Model configuration
     * @return True if initialization was successful, false otherwise
     */
    virtual bool Initialize(const ModelConfig& config) = 0;
    
    /**
     * @brief Run inference on the model
     * 
     * @param inputs Input data for inference
     * @return Result of inference
     */
    virtual InferenceResult RunInference(const InferenceInputs& inputs) = 0;
    
    /**
     * @brief Run inference asynchronously
     * 
     * @param inputs Input data for inference
     * @param callback Callback function to be called when inference is complete
     * @return Request ID for the asynchronous inference
     */
    virtual uint32_t RunInferenceAsync(const InferenceInputs& inputs, 
                                      std::function<void(const InferenceResult&)> callback) = 0;
    
    /**
     * @brief Update the model
     * 
     * @param deltaTime Time elapsed since last update
     */
    virtual void Update(float deltaTime) = 0;
    
    /**
     * @brief Get model information
     * 
     * @return Model information as a string
     */
    virtual std::string GetModelInfo() const = 0;
    
    /**
     * @brief Virtual destructor
     */
    virtual ~IAIModel() = default;
};

} // namespace AI
} // namespace Engine
