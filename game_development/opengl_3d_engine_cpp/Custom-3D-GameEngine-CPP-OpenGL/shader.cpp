#include "rendering/shader/shader.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <vector>
#include <GL/glew.h>

namespace Engine {
namespace Rendering {

// Shader implementation
Shader::Shader()
    : m_id(0), m_type(ShaderType::Vertex) {
}

Shader::~Shader() {
    if (m_id != 0) {
        glDeleteShader(m_id);
        m_id = 0;
    }
}

bool Shader::LoadFromSource(const std::string& source, ShaderType type) {
    // Convert shader type to OpenGL type
    GLenum glType;
    switch (type) {
        case ShaderType::Vertex:
            glType = GL_VERTEX_SHADER;
            break;
        case ShaderType::Fragment:
            glType = GL_FRAGMENT_SHADER;
            break;
        case ShaderType::Geometry:
            glType = GL_GEOMETRY_SHADER;
            break;
        case ShaderType::Compute:
            glType = GL_COMPUTE_SHADER;
            break;
        case ShaderType::TessControl:
            glType = GL_TESS_CONTROL_SHADER;
            break;
        case ShaderType::TessEvaluation:
            glType = GL_TESS_EVALUATION_SHADER;
            break;
        default:
            std::cerr << "Unknown shader type" << std::endl;
            return false;
    }
    
    // Create shader
    m_id = glCreateShader(glType);
    if (m_id == 0) {
        std::cerr << "Failed to create shader" << std::endl;
        return false;
    }
    
    // Set shader source
    const char* sourcePtr = source.c_str();
    glShaderSource(m_id, 1, &sourcePtr, nullptr);
    
    // Compile shader
    glCompileShader(m_id);
    
    // Check compilation status
    GLint status;
    glGetShaderiv(m_id, GL_COMPILE_STATUS, &status);
    if (status == GL_FALSE) {
        // Get error message
        GLint logLength;
        glGetShaderiv(m_id, GL_INFO_LOG_LENGTH, &logLength);
        std::vector<char> log(logLength);
        glGetShaderInfoLog(m_id, logLength, nullptr, log.data());
        
        // Print error message
        std::cerr << "Failed to compile shader: " << log.data() << std::endl;
        
        // Delete shader
        glDeleteShader(m_id);
        m_id = 0;
        
        return false;
    }
    
    m_type = type;
    return true;
}

bool Shader::LoadFromFile(const std::string& filename, ShaderType type) {
    // Open file
    std::ifstream file(filename);
    if (!file) {
        std::cerr << "Failed to open shader file: " << filename << std::endl;
        return false;
    }
    
    // Read file
    std::stringstream buffer;
    buffer << file.rdbuf();
    
    // Load from source
    return LoadFromSource(buffer.str(), type);
}

// ShaderProgram implementation
ShaderProgram::ShaderProgram()
    : m_id(0), m_linked(false) {
    m_id = glCreateProgram();
    if (m_id == 0) {
        std::cerr << "Failed to create shader program" << std::endl;
    }
}

ShaderProgram::~ShaderProgram() {
    if (m_id != 0) {
        glDeleteProgram(m_id);
        m_id = 0;
    }
}

bool ShaderProgram::AttachShader(const Shader& shader) {
    if (!shader.IsValid()) {
        std::cerr << "Cannot attach invalid shader" << std::endl;
        return false;
    }
    
    glAttachShader(m_id, shader.GetId());
    m_attachedShaders.push_back(shader.GetId());
    
    return true;
}

bool ShaderProgram::Link() {
    glLinkProgram(m_id);
    
    // Check link status
    GLint status;
    glGetProgramiv(m_id, GL_LINK_STATUS, &status);
    if (status == GL_FALSE) {
        // Get error message
        GLint logLength;
        glGetProgramiv(m_id, GL_INFO_LOG_LENGTH, &logLength);
        std::vector<char> log(logLength);
        glGetProgramInfoLog(m_id, logLength, nullptr, log.data());
        
        // Print error message
        std::cerr << "Failed to link shader program: " << log.data() << std::endl;
        
        return false;
    }
    
    // Detach shaders after linking
    for (uint32_t shaderId : m_attachedShaders) {
        glDetachShader(m_id, shaderId);
    }
    m_attachedShaders.clear();
    
    m_linked = true;
    return true;
}

void ShaderProgram::Use() const {
    if (IsValid()) {
        glUseProgram(m_id);
    }
}

void ShaderProgram::SetUniform(const std::string& name, int value) {
    GLint location = GetUniformLocation(name);
    if (location != -1) {
        glUniform1i(location, value);
    }
}

void ShaderProgram::SetUniform(const std::string& name, float value) {
    GLint location = GetUniformLocation(name);
    if (location != -1) {
        glUniform1f(location, value);
    }
}

void ShaderProgram::SetUniform(const std::string& name, const glm::vec2& value) {
    GLint location = GetUniformLocation(name);
    if (location != -1) {
        glUniform2fv(location, 1, &value[0]);
    }
}

void ShaderProgram::SetUniform(const std::string& name, const glm::vec3& value) {
    GLint location = GetUniformLocation(name);
    if (location != -1) {
        glUniform3fv(location, 1, &value[0]);
    }
}

void ShaderProgram::SetUniform(const std::string& name, const glm::vec4& value) {
    GLint location = GetUniformLocation(name);
    if (location != -1) {
        glUniform4fv(location, 1, &value[0]);
    }
}

void ShaderProgram::SetUniform(const std::string& name, const glm::mat3& value) {
    GLint location = GetUniformLocation(name);
    if (location != -1) {
        glUniformMatrix3fv(location, 1, GL_FALSE, &value[0][0]);
    }
}

void ShaderProgram::SetUniform(const std::string& name, const glm::mat4& value) {
    GLint location = GetUniformLocation(name);
    if (location != -1) {
        glUniformMatrix4fv(location, 1, GL_FALSE, &value[0][0]);
    }
}

int ShaderProgram::GetUniformLocation(const std::string& name) const {
    if (!IsValid()) {
        return -1;
    }
    
    return glGetUniformLocation(m_id, name.c_str());
}

// ShaderManager implementation
ShaderManager::ShaderManager() {
}

ShaderManager::~ShaderManager() {
    Clear();
}

ShaderProgram* ShaderManager::LoadProgram(const std::string& name, 
                                        const std::string& vertexFile, 
                                        const std::string& fragmentFile, 
                                        const std::string& geometryFile) {
    // Check if program already exists
    auto it = m_programs.find(name);
    if (it != m_programs.end()) {
        return it->second.get();
    }
    
    // Create shader program
    auto program = std::make_unique<ShaderProgram>();
    
    // Load vertex shader
    Shader vertexShader;
    if (!vertexShader.LoadFromFile(vertexFile, ShaderType::Vertex)) {
        std::cerr << "Failed to load vertex shader: " << vertexFile << std::endl;
        return nullptr;
    }
    
    // Load fragment shader
    Shader fragmentShader;
    if (!fragmentShader.LoadFromFile(fragmentFile, ShaderType::Fragment)) {
        std::cerr << "Failed to load fragment shader: " << fragmentFile << std::endl;
        return nullptr;
    }
    
    // Attach shaders
    program->AttachShader(vertexShader);
    program->AttachShader(fragmentShader);
    
    // Load geometry shader if provided
    if (!geometryFile.empty()) {
        Shader geometryShader;
        if (!geometryShader.LoadFromFile(geometryFile, ShaderType::Geometry)) {
            std::cerr << "Failed to load geometry shader: " << geometryFile << std::endl;
            return nullptr;
        }
        
        program->AttachShader(geometryShader);
    }
    
    // Link program
    if (!program->Link()) {
        std::cerr << "Failed to link shader program: " << name << std::endl;
        return nullptr;
    }
    
    // Store program
    ShaderProgram* programPtr = program.get();
    m_programs[name] = std::move(program);
    
    return programPtr;
}

ShaderProgram* ShaderManager::LoadProgramFromSource(const std::string& name, 
                                                  const std::string& vertexSource, 
                                                  const std::string& fragmentSource, 
                                                  const std::string& geometrySource) {
    // Check if program already exists
    auto it = m_programs.find(name);
    if (it != m_programs.end()) {
        return it->second.get();
    }
    
    // Create shader program
    auto program = std::make_unique<ShaderProgram>();
    
    // Load vertex shader
    Shader vertexShader;
    if (!vertexShader.LoadFromSource(vertexSource, ShaderType::Vertex)) {
        std::cerr << "Failed to load vertex shader from source" << std::endl;
        return nullptr;
    }
    
    // Load fragment shader
    Shader fragmentShader;
    if (!fragmentShader.LoadFromSource(fragmentSource, ShaderType::Fragment)) {
        std::cerr << "Failed to load fragment shader from source" << std::endl;
        return nullptr;
    }
    
    // Attach shaders
    program->AttachShader(vertexShader);
    program->AttachShader(fragmentShader);
    
    // Load geometry shader if provided
    if (!geometrySource.empty()) {
        Shader geometryShader;
        if (!geometryShader.LoadFromSource(geometrySource, ShaderType::Geometry)) {
            std::cerr << "Failed to load geometry shader from source" << std::endl;
            return nullptr;
        }
        
        program->AttachShader(geometryShader);
    }
    
    // Link program
    if (!program->Link()) {
        std::cerr << "Failed to link shader program: " << name << std::endl;
        return nullptr;
    }
    
    // Store program
    ShaderProgram* programPtr = program.get();
    m_programs[name] = std::move(program);
    
    return programPtr;
}

ShaderProgram* ShaderManager::GetProgram(const std::string& name) const {
    auto it = m_programs.find(name);
    if (it != m_programs.end()) {
        return it->second.get();
    }
    
    return nullptr;
}

bool ShaderManager::RemoveProgram(const std::string& name) {
    auto it = m_programs.find(name);
    if (it != m_programs.end()) {
        m_programs.erase(it);
        return true;
    }
    
    return false;
}

void ShaderManager::Clear() {
    m_programs.clear();
}

} // namespace Rendering
} // namespace Engine
