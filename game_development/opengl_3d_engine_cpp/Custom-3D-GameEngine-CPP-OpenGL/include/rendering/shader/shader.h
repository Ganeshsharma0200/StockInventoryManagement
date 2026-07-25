#pragma once

#include <string>
#include <vector>
#include <memory>
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>

namespace Engine {
namespace Rendering {

/**
 * @brief Shader type enumeration
 */
enum class ShaderType {
    Vertex,
    Fragment,
    Geometry,
    Compute,
    TessControl,
    TessEvaluation
};

/**
 * @brief Shader class for GPU programs
 * 
 * This class represents a shader program that runs on the GPU.
 * It can be compiled from source code and used for rendering.
 */
class Shader {
public:
    /**
     * @brief Constructor
     */
    Shader();
    
    /**
     * @brief Destructor
     */
    ~Shader();
    
    /**
     * @brief Load shader from source code
     * 
     * @param source Source code
     * @param type Shader type
     * @return True if loading was successful, false otherwise
     */
    bool LoadFromSource(const std::string& source, ShaderType type);
    
    /**
     * @brief Load shader from file
     * 
     * @param filename File path
     * @param type Shader type
     * @return True if loading was successful, false otherwise
     */
    bool LoadFromFile(const std::string& filename, ShaderType type);
    
    /**
     * @brief Get shader ID
     * 
     * @return Shader ID
     */
    uint32_t GetId() const { return m_id; }
    
    /**
     * @brief Get shader type
     * 
     * @return Shader type
     */
    ShaderType GetType() const { return m_type; }
    
    /**
     * @brief Check if shader is valid
     * 
     * @return True if shader is valid, false otherwise
     */
    bool IsValid() const { return m_id != 0; }

private:
    uint32_t m_id;
    ShaderType m_type;
};

/**
 * @brief Shader program class
 * 
 * This class represents a complete shader program that combines
 * multiple shader stages (vertex, fragment, etc.) into a single program.
 */
class ShaderProgram {
public:
    /**
     * @brief Constructor
     */
    ShaderProgram();
    
    /**
     * @brief Destructor
     */
    ~ShaderProgram();
    
    /**
     * @brief Attach a shader to the program
     * 
     * @param shader Shader to attach
     * @return True if attachment was successful, false otherwise
     */
    bool AttachShader(const Shader& shader);
    
    /**
     * @brief Link the shader program
     * 
     * @return True if linking was successful, false otherwise
     */
    bool Link();
    
    /**
     * @brief Use the shader program
     */
    void Use() const;
    
    /**
     * @brief Get program ID
     * 
     * @return Program ID
     */
    uint32_t GetId() const { return m_id; }
    
    /**
     * @brief Check if program is valid
     * 
     * @return True if program is valid, false otherwise
     */
    bool IsValid() const { return m_id != 0 && m_linked; }
    
    /**
     * @brief Set uniform value (int)
     * 
     * @param name Uniform name
     * @param value Uniform value
     */
    void SetUniform(const std::string& name, int value);
    
    /**
     * @brief Set uniform value (float)
     * 
     * @param name Uniform name
     * @param value Uniform value
     */
    void SetUniform(const std::string& name, float value);
    
    /**
     * @brief Set uniform value (vec2)
     * 
     * @param name Uniform name
     * @param value Uniform value
     */
    void SetUniform(const std::string& name, const glm::vec2& value);
    
    /**
     * @brief Set uniform value (vec3)
     * 
     * @param name Uniform name
     * @param value Uniform value
     */
    void SetUniform(const std::string& name, const glm::vec3& value);
    
    /**
     * @brief Set uniform value (vec4)
     * 
     * @param name Uniform name
     * @param value Uniform value
     */
    void SetUniform(const std::string& name, const glm::vec4& value);
    
    /**
     * @brief Set uniform value (mat3)
     * 
     * @param name Uniform name
     * @param value Uniform value
     */
    void SetUniform(const std::string& name, const glm::mat3& value);
    
    /**
     * @brief Set uniform value (mat4)
     * 
     * @param name Uniform name
     * @param value Uniform value
     */
    void SetUniform(const std::string& name, const glm::mat4& value);
    
    /**
     * @brief Get uniform location
     * 
     * @param name Uniform name
     * @return Uniform location, or -1 if not found
     */
    int GetUniformLocation(const std::string& name) const;

private:
    uint32_t m_id;
    bool m_linked;
    std::vector<uint32_t> m_attachedShaders;
};

/**
 * @brief Shader manager class
 * 
 * This class manages shader programs and provides functionality
 * for loading, caching, and accessing shaders.
 */
class ShaderManager {
public:
    /**
     * @brief Constructor
     */
    ShaderManager();
    
    /**
     * @brief Destructor
     */
    ~ShaderManager();
    
    /**
     * @brief Load shader program from files
     * 
     * @param name Program name
     * @param vertexFile Vertex shader file
     * @param fragmentFile Fragment shader file
     * @param geometryFile Geometry shader file (optional)
     * @return Pointer to the loaded shader program, or nullptr if loading failed
     */
    ShaderProgram* LoadProgram(const std::string& name, 
                              const std::string& vertexFile, 
                              const std::string& fragmentFile, 
                              const std::string& geometryFile = "");
    
    /**
     * @brief Load shader program from source code
     * 
     * @param name Program name
     * @param vertexSource Vertex shader source
     * @param fragmentSource Fragment shader source
     * @param geometrySource Geometry shader source (optional)
     * @return Pointer to the loaded shader program, or nullptr if loading failed
     */
    ShaderProgram* LoadProgramFromSource(const std::string& name, 
                                        const std::string& vertexSource, 
                                        const std::string& fragmentSource, 
                                        const std::string& geometrySource = "");
    
    /**
     * @brief Get shader program by name
     * 
     * @param name Program name
     * @return Pointer to the shader program, or nullptr if not found
     */
    ShaderProgram* GetProgram(const std::string& name) const;
    
    /**
     * @brief Remove shader program
     * 
     * @param name Program name
     * @return True if program was removed, false otherwise
     */
    bool RemoveProgram(const std::string& name);
    
    /**
     * @brief Clear all shader programs
     */
    void Clear();

private:
    std::unordered_map<std::string, std::unique_ptr<ShaderProgram>> m_programs;
};

} // namespace Rendering
} // namespace Engine
