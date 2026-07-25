#include "rendering/mesh/mesh.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <GL/glew.h>
#include <assimp/Importer.hpp>
#include <assimp/scene.h>
#include <assimp/postprocess.h>

namespace Engine {
namespace Rendering {

// Mesh implementation
Mesh::Mesh()
    : m_vao(0), m_vbo(0), m_ebo(0), m_initialized(false) {
}

Mesh::~Mesh() {
    CleanupBuffers();
}

bool Mesh::LoadFromFile(const std::string& filename) {
    // Use Assimp to load the model
    Assimp::Importer importer;
    const aiScene* scene = importer.ReadFile(filename, 
        aiProcess_Triangulate | 
        aiProcess_GenSmoothNormals | 
        aiProcess_FlipUVs | 
        aiProcess_CalcTangentSpace);
    
    // Check for errors
    if (!scene || scene->mFlags & AI_SCENE_FLAGS_INCOMPLETE || !scene->mRootNode) {
        std::cerr << "Failed to load mesh: " << importer.GetErrorString() << std::endl;
        return false;
    }
    
    // Process the first mesh only for now
    if (scene->mNumMeshes == 0) {
        std::cerr << "No meshes found in file: " << filename << std::endl;
        return false;
    }
    
    const aiMesh* mesh = scene->mMeshes[0];
    
    // Extract vertices
    m_vertices.resize(mesh->mNumVertices);
    for (unsigned int i = 0; i < mesh->mNumVertices; i++) {
        Vertex& vertex = m_vertices[i];
        
        // Position
        vertex.position.x = mesh->mVertices[i].x;
        vertex.position.y = mesh->mVertices[i].y;
        vertex.position.z = mesh->mVertices[i].z;
        
        // Normal
        if (mesh->HasNormals()) {
            vertex.normal.x = mesh->mNormals[i].x;
            vertex.normal.y = mesh->mNormals[i].y;
            vertex.normal.z = mesh->mNormals[i].z;
        }
        
        // Texture coordinates
        if (mesh->mTextureCoords[0]) {
            vertex.texCoord.x = mesh->mTextureCoords[0][i].x;
            vertex.texCoord.y = mesh->mTextureCoords[0][i].y;
        } else {
            vertex.texCoord = glm::vec2(0.0f, 0.0f);
        }
        
        // Tangent
        if (mesh->HasTangentsAndBitangents()) {
            vertex.tangent.x = mesh->mTangents[i].x;
            vertex.tangent.y = mesh->mTangents[i].y;
            vertex.tangent.z = mesh->mTangents[i].z;
            
            vertex.bitangent.x = mesh->mBitangents[i].x;
            vertex.bitangent.y = mesh->mBitangents[i].y;
            vertex.bitangent.z = mesh->mBitangents[i].z;
        }
    }
    
    // Extract indices
    m_indices.clear();
    for (unsigned int i = 0; i < mesh->mNumFaces; i++) {
        const aiFace& face = mesh->mFaces[i];
        for (unsigned int j = 0; j < face.mNumIndices; j++) {
            m_indices.push_back(face.mIndices[j]);
        }
    }
    
    // Initialize OpenGL buffers
    InitBuffers();
    
    return true;
}

bool Mesh::Create(const std::vector<Vertex>& vertices, const std::vector<uint32_t>& indices) {
    m_vertices = vertices;
    m_indices = indices;
    
    // Initialize OpenGL buffers
    InitBuffers();
    
    return true;
}

void Mesh::Bind() const {
    if (m_initialized) {
        glBindVertexArray(m_vao);
    }
}

void Mesh::Unbind() const {
    glBindVertexArray(0);
}

void Mesh::Draw() const {
    if (m_initialized) {
        glBindVertexArray(m_vao);
        glDrawElements(GL_TRIANGLES, static_cast<GLsizei>(m_indices.size()), GL_UNSIGNED_INT, 0);
        glBindVertexArray(0);
    }
}

void Mesh::CalculateTangents() {
    // Skip if no texture coordinates
    if (m_vertices.empty() || m_indices.size() < 3) {
        return;
    }
    
    // Reset tangents and bitangents
    for (auto& vertex : m_vertices) {
        vertex.tangent = glm::vec3(0.0f);
        vertex.bitangent = glm::vec3(0.0f);
    }
    
    // Calculate tangents and bitangents for each triangle
    for (size_t i = 0; i < m_indices.size(); i += 3) {
        Vertex& v0 = m_vertices[m_indices[i]];
        Vertex& v1 = m_vertices[m_indices[i + 1]];
        Vertex& v2 = m_vertices[m_indices[i + 2]];
        
        // Edges of the triangle
        glm::vec3 edge1 = v1.position - v0.position;
        glm::vec3 edge2 = v2.position - v0.position;
        
        // Texture coordinate differences
        glm::vec2 deltaUV1 = v1.texCoord - v0.texCoord;
        glm::vec2 deltaUV2 = v2.texCoord - v0.texCoord;
        
        // Calculate tangent and bitangent
        float f = 1.0f / (deltaUV1.x * deltaUV2.y - deltaUV2.x * deltaUV1.y);
        
        glm::vec3 tangent;
        tangent.x = f * (deltaUV2.y * edge1.x - deltaUV1.y * edge2.x);
        tangent.y = f * (deltaUV2.y * edge1.y - deltaUV1.y * edge2.y);
        tangent.z = f * (deltaUV2.y * edge1.z - deltaUV1.y * edge2.z);
        
        glm::vec3 bitangent;
        bitangent.x = f * (-deltaUV2.x * edge1.x + deltaUV1.x * edge2.x);
        bitangent.y = f * (-deltaUV2.x * edge1.y + deltaUV1.x * edge2.y);
        bitangent.z = f * (-deltaUV2.x * edge1.z + deltaUV1.x * edge2.z);
        
        // Add to vertices
        v0.tangent += tangent;
        v1.tangent += tangent;
        v2.tangent += tangent;
        
        v0.bitangent += bitangent;
        v1.bitangent += bitangent;
        v2.bitangent += bitangent;
    }
    
    // Normalize tangents and bitangents
    for (auto& vertex : m_vertices) {
        vertex.tangent = glm::normalize(vertex.tangent);
        vertex.bitangent = glm::normalize(vertex.bitangent);
    }
    
    // Update buffers
    if (m_initialized) {
        glBindBuffer(GL_ARRAY_BUFFER, m_vbo);
        glBufferData(GL_ARRAY_BUFFER, m_vertices.size() * sizeof(Vertex), m_vertices.data(), GL_STATIC_DRAW);
        glBindBuffer(GL_ARRAY_BUFFER, 0);
    }
}

void Mesh::CalculateNormals() {
    // Skip if no vertices
    if (m_vertices.empty() || m_indices.size() < 3) {
        return;
    }
    
    // Reset normals
    for (auto& vertex : m_vertices) {
        vertex.normal = glm::vec3(0.0f);
    }
    
    // Calculate normals for each triangle
    for (size_t i = 0; i < m_indices.size(); i += 3) {
        uint32_t i0 = m_indices[i];
        uint32_t i1 = m_indices[i + 1];
        uint32_t i2 = m_indices[i + 2];
        
        glm::vec3 v0 = m_vertices[i0].position;
        glm::vec3 v1 = m_vertices[i1].position;
        glm::vec3 v2 = m_vertices[i2].position;
        
        glm::vec3 edge1 = v1 - v0;
        glm::vec3 edge2 = v2 - v0;
        glm::vec3 normal = glm::cross(edge1, edge2);
        
        m_vertices[i0].normal += normal;
        m_vertices[i1].normal += normal;
        m_vertices[i2].normal += normal;
    }
    
    // Normalize normals
    for (auto& vertex : m_vertices) {
        vertex.normal = glm::normalize(vertex.normal);
    }
    
    // Update buffers
    if (m_initialized) {
        glBindBuffer(GL_ARRAY_BUFFER, m_vbo);
        glBufferData(GL_ARRAY_BUFFER, m_vertices.size() * sizeof(Vertex), m_vertices.data(), GL_STATIC_DRAW);
        glBindBuffer(GL_ARRAY_BUFFER, 0);
    }
}

void Mesh::InitBuffers() {
    // Clean up existing buffers
    CleanupBuffers();
    
    // Create VAO
    glGenVertexArrays(1, &m_vao);
    glBindVertexArray(m_vao);
    
    // Create VBO
    glGenBuffers(1, &m_vbo);
    glBindBuffer(GL_ARRAY_BUFFER, m_vbo);
    glBufferData(GL_ARRAY_BUFFER, m_vertices.size() * sizeof(Vertex), m_vertices.data(), GL_STATIC_DRAW);
    
    // Create EBO
    glGenBuffers(1, &m_ebo);
    glBindBuffer(GL_ELEMENT_ARRAY_BUFFER, m_ebo);
    glBufferData(GL_ELEMENT_ARRAY_BUFFER, m_indices.size() * sizeof(uint32_t), m_indices.data(), GL_STATIC_DRAW);
    
    // Set vertex attribute pointers
    // Position
    glEnableVertexAttribArray(0);
    glVertexAttribPointer(0, 3, GL_FLOAT, GL_FALSE, sizeof(Vertex), (void*)offsetof(Vertex, position));
    
    // Normal
    glEnableVertexAttribArray(1);
    glVertexAttribPointer(1, 3, GL_FLOAT, GL_FALSE, sizeof(Vertex), (void*)offsetof(Vertex, normal));
    
    // Texture coordinates
    glEnableVertexAttribArray(2);
    glVertexAttribPointer(2, 2, GL_FLOAT, GL_FALSE, sizeof(Vertex), (void*)offsetof(Vertex, texCoord));
    
    // Tangent
    glEnableVertexAttribArray(3);
    glVertexAttribPointer(3, 3, GL_FLOAT, GL_FALSE, sizeof(Vertex), (void*)offsetof(Vertex, tangent));
    
    // Bitangent
    glEnableVertexAttribArray(4);
    glVertexAttribPointer(4, 3, GL_FLOAT, GL_FALSE, sizeof(Vertex), (void*)offsetof(Vertex, bitangent));
    
    // Unbind VAO
    glBindVertexArray(0);
    
    m_initialized = true;
}

void Mesh::CleanupBuffers() {
    if (m_initialized) {
        glDeleteVertexArrays(1, &m_vao);
        glDeleteBuffers(1, &m_vbo);
        glDeleteBuffers(1, &m_ebo);
        
        m_vao = 0;
        m_vbo = 0;
        m_ebo = 0;
        m_initialized = false;
    }
}

// MeshManager implementation
MeshManager::MeshManager() {
}

MeshManager::~MeshManager() {
    Clear();
}

Mesh* MeshManager::LoadMesh(const std::string& name, const std::string& filename) {
    // Check if mesh already exists
    auto it = m_meshes.find(name);
    if (it != m_meshes.end()) {
        return it->second.get();
    }
    
    // Create mesh
    auto mesh = std::make_unique<Mesh>();
    if (!mesh->LoadFromFile(filename)) {
        std::cerr << "Failed to load mesh: " << filename << std::endl;
        return nullptr;
    }
    
    // Store mesh
    Mesh* meshPtr = mesh.get();
    m_meshes[name] = std::move(mesh);
    
    return meshPtr;
}

Mesh* MeshManager::CreateMesh(const std::string& name, 
                            const std::vector<Mesh::Vertex>& vertices, 
                            const std::vector<uint32_t>& indices) {
    // Check if mesh already exists
    auto it = m_meshes.find(name);
    if (it != m_meshes.end()) {
        return it->second.get();
    }
    
    // Create mesh
    auto mesh = std::make_unique<Mesh>();
    if (!mesh->Create(vertices, indices)) {
        std::cerr << "Failed to create mesh: " << name << std::endl;
        return nullptr;
    }
    
    // Store mesh
    Mesh* meshPtr = mesh.get();
    m_meshes[name] = std::move(mesh);
    
    return meshPtr;
}

Mesh* MeshManager::GetMesh(const std::string& name) const {
    auto it = m_meshes.find(name);
    if (it != m_meshes.end()) {
        return it->second.get();
    }
    
    return nullptr;
}

bool MeshManager::RemoveMesh(const std::string& name) {
    auto it = m_meshes.find(name);
    if (it != m_meshes.end()) {
        m_meshes.erase(it);
        return true;
    }
    
    return false;
}

void MeshManager::Clear() {
    m_meshes.clear();
}

Mesh* MeshManager::CreatePrimitive(const std::string& name, 
                                 const std::string& type, 
                                 const std::unordered_map<std::string, float>& params) {
    // Check if mesh already exists
    auto it = m_meshes.find(name);
    if (it != m_meshes.end()) {
        return it->second.get();
    }
    
    // Create primitive mesh
    std::vector<Mesh::Vertex> vertices;
    std::vector<uint32_t> indices;
    
    if (type == "cube") {
        float size = 1.0f;
        auto it = params.find("size");
        if (it != params.end()) {
            size = it->second;
        }
        
        std::tie(vertices, indices) = CreateCube(size);
    } else if (type == "sphere") {
        float radius = 1.0f;
        int segments = 32;
        int rings = 16;
        
        auto it = params.find("radius");
        if (it != params.end()) {
            radius = it->second;
        }
        
        auto it2 = params.find("segments");
        if (it2 != params.end()) {
            segments = static_cast<int>(it2->second);
        }
        
        auto it3 = params.find("rings");
        if (it3 != params.end()) {
            rings = static_cast<int>(it3->second);
        }
        
        std::tie(vertices, indices) = CreateSphere(radius, segments, rings);
    } else if (type == "plane") {
        float width = 1.0f;
        float height = 1.0f;
        int tilesX = 1;
        int tilesY = 1;
        
        auto it = params.find("width");
        if (it != params.end()) {
            width = it->second;
        }
        
        auto it2 = params.find("height");
        if (it2 != params.end()) {
            height = it2->second;
        }
        
        auto it3 = params.find("tilesX");
        if (it3 != params.end()) {
            tilesX = static_cast<int>(it3->second);
        }
        
        auto it4 = params.find("tilesY");
        if (it4 != params.end()) {
            tilesY = static_cast<int>(it4->second);
        }
        
        std::tie(vertices, indices) = CreatePlane(width, height, tilesX, tilesY);
    } else {
        std::cerr << "Unknown primitive type: " << type << std::endl;
        return nullptr;
    }
    
    // Create mesh
    return CreateMesh(name, vertices, indices);
}

std::pair<std::vector<Mesh::Vertex>, std::vector<uint32_t>> MeshManager::CreateCube(float size) {
    std::vector<Mesh::Vertex> vertices;
    std::vector<uint32_t> indices;
    
    float halfSize = size * 0.5f;
    
    // Define the 8 vertices of the cube
    Mesh::Vertex v0, v1, v2, v3, v4, v5, v6, v7;
    
    // Front face vertices
    v0.position = glm::vec3(-halfSize, -halfSize, halfSize);
    v1.position = glm::vec3(halfSize, -halfSize, halfSize);
    v2.position = glm::vec3(halfSize, halfSize, halfSize);
    v3.position = glm::vec3(-halfSize, halfSize, halfSize);
    
    // Back face vertices
    v4.position = glm::vec3(-halfSize, -halfSize, -halfSize);
    v5.position = glm::vec3(halfSize, -halfSize, -halfSize);
    v6.position = glm::vec3(halfSize, halfSize, -halfSize);
    v7.position = glm::vec3(-halfSize, halfSize, -halfSize);
    
    // Create 24 vertices (6 faces * 4 vertices per face)
    // Front face
    Mesh::Vertex frontV0 = v0;
    Mesh::Vertex frontV1 = v1;
    Mesh::Vertex frontV2 = v2;
    Mesh::Vertex frontV3 = v3;
    
    frontV0.normal = glm::vec3(0.0f, 0.0f, 1.0f);
    frontV1.normal = glm::vec3(0.0f, 0.0f, 1.0f);
    frontV2.normal = glm::vec3(0.0f, 0.0f, 1.0f);
    frontV3.normal = glm::vec3(0.0f, 0.0f, 1.0f);
    
    frontV0.texCoord = glm::vec2(0.0f, 0.0f);
    frontV1.texCoord = glm::vec2(1.0f, 0.0f);
    frontV2.texCoord = glm::vec2(1.0f, 1.0f);
    frontV3.texCoord = glm::vec2(0.0f, 1.0f);
    
    // Back face
    Mesh::Vertex backV0 = v4;
    Mesh::Vertex backV1 = v5;
    Mesh::Vertex backV2 = v6;
    Mesh::Vertex backV3 = v7;
    
    backV0.normal = glm::vec3(0.0f, 0.0f, -1.0f);
    backV1.normal = glm::vec3(0.0f, 0.0f, -1.0f);
    backV2.normal = glm::vec3(0.0f, 0.0f, -1.0f);
    backV3.normal = glm::vec3(0.0f, 0.0f, -1.0f);
    
    backV0.texCoord = glm::vec2(1.0f, 0.0f);
    backV1.texCoord = glm::vec2(0.0f, 0.0f);
    backV2.texCoord = glm::vec2(0.0f, 1.0f);
    backV3.texCoord = glm::vec2(1.0f, 1.0f);
    
    // Left face
    Mesh::Vertex leftV0 = v4;
    Mesh::Vertex leftV1 = v0;
    Mesh::Vertex leftV2 = v3;
    Mesh::Vertex leftV3 = v7;
    
    leftV0.normal = glm::vec3(-1.0f, 0.0f, 0.0f);
    leftV1.normal = glm::vec3(-1.0f, 0.0f, 0.0f);
    leftV2.normal = glm::vec3(-1.0f, 0.0f, 0.0f);
    leftV3.normal = glm::vec3(-1.0f, 0.0f, 0.0f);
    
    leftV0.texCoord = glm::vec2(0.0f, 0.0f);
    leftV1.texCoord = glm::vec2(1.0f, 0.0f);
    leftV2.texCoord = glm::vec2(1.0f, 1.0f);
    leftV3.texCoord = glm::vec2(0.0f, 1.0f);
    
    // Right face
    Mesh::Vertex rightV0 = v1;
    Mesh::Vertex rightV1 = v5;
    Mesh::Vertex rightV2 = v6;
    Mesh::Vertex rightV3 = v2;
    
    rightV0.normal = glm::vec3(1.0f, 0.0f, 0.0f);
    rightV1.normal = glm::vec3(1.0f, 0.0f, 0.0f);
    rightV2.normal = glm::vec3(1.0f, 0.0f, 0.0f);
    rightV3.normal = glm::vec3(1.0f, 0.0f, 0.0f);
    
    rightV0.texCoord = glm::vec2(0.0f, 0.0f);
    rightV1.texCoord = glm::vec2(1.0f, 0.0f);
    rightV2.texCoord = glm::vec2(1.0f, 1.0f);
    rightV3.texCoord = glm::vec2(0.0f, 1.0f);
    
    // Top face
    Mesh::Vertex topV0 = v3;
    Mesh::Vertex topV1 = v2;
    Mesh::Vertex topV2 = v6;
    Mesh::Vertex topV3 = v7;
    
    topV0.normal = glm::vec3(0.0f, 1.0f, 0.0f);
    topV1.normal = glm::vec3(0.0f, 1.0f, 0.0f);
    topV2.normal = glm::vec3(0.0f, 1.0f, 0.0f);
    topV3.normal = glm::vec3(0.0f, 1.0f, 0.0f);
    
    topV0.texCoord = glm::vec2(0.0f, 0.0f);
    topV1.texCoord = glm::vec2(1.0f, 0.0f);
    topV2.texCoord = glm::vec2(1.0f, 1.0f);
    topV3.texCoord = glm::vec2(0.0f, 1.0f);
    
    // Bottom face
    Mesh::Vertex bottomV0 = v4;
    Mesh::Vertex bottomV1 = v5;
    Mesh::Vertex bottomV2 = v1;
    Mesh::Vertex bottomV3 = v0;
    
    bottomV0.normal = glm::vec3(0.0f, -1.0f, 0.0f);
    bottomV1.normal = glm::vec3(0.0f, -1.0f, 0.0f);
    bottomV2.normal = glm::vec3(0.0f, -1.0f, 0.0f);
    bottomV3.normal = glm::vec3(0.0f, -1.0f, 0.0f);
    
    bottomV0.texCoord = glm::vec2(0.0f, 0.0f);
    bottomV1.texCoord = glm::vec2(1.0f, 0.0f);
    bottomV2.texCoord = glm::vec2(1.0f, 1.0f);
    bottomV3.texCoord = glm::vec2(0.0f, 1.0f);
    
    // Add vertices
    vertices = {
        frontV0, frontV1, frontV2, frontV3,
        backV0, backV1, backV2, backV3,
        leftV0, leftV1, leftV2, leftV3,
        rightV0, rightV1, rightV2, rightV3,
        topV0, topV1, topV2, topV3,
        bottomV0, bottomV1, bottomV2, bottomV3
    };
    
    // Add indices (6 faces * 2 triangles per face * 3 indices per triangle)
    indices = {
        // Front face
        0, 1, 2, 0, 2, 3,
        // Back face
        4, 5, 6, 4, 6, 7,
        // Left face
        8, 9, 10, 8, 10, 11,
        // Right face
        12, 13, 14, 12, 14, 15,
        // Top face
        16, 17, 18, 16, 18, 19,
        // Bottom face
        20, 21, 22, 20, 22, 23
    };
    
    return {vertices, indices};
}

std::pair<std::vector<Mesh::Vertex>, std::vector<uint32_t>> MeshManager::CreateSphere(float radius, 
                                                                                    int segments, 
                                                                                    int rings) {
    std::vector<Mesh::Vertex> vertices;
    std::vector<uint32_t> indices;
    
    // Create vertices
    for (int ring = 0; ring <= rings; ring++) {
        float phi = ring * glm::pi<float>() / rings;
        float sinPhi = std::sin(phi);
        float cosPhi = std::cos(phi);
        
        for (int segment = 0; segment <= segments; segment++) {
            float theta = segment * 2.0f * glm::pi<float>() / segments;
            float sinTheta = std::sin(theta);
            float cosTheta = std::cos(theta);
            
            float x = cosTheta * sinPhi;
            float y = cosPhi;
            float z = sinTheta * sinPhi;
            
            Mesh::Vertex vertex;
            vertex.position = glm::vec3(x, y, z) * radius;
            vertex.normal = glm::normalize(glm::vec3(x, y, z));
            vertex.texCoord = glm::vec2(static_cast<float>(segment) / segments, static_cast<float>(ring) / rings);
            
            vertices.push_back(vertex);
        }
    }
    
    // Create indices
    for (int ring = 0; ring < rings; ring++) {
        for (int segment = 0; segment < segments; segment++) {
            uint32_t current = ring * (segments + 1) + segment;
            uint32_t next = current + segments + 1;
            
            indices.push_back(current);
            indices.push_back(next);
            indices.push_back(current + 1);
            
            indices.push_back(current + 1);
            indices.push_back(next);
            indices.push_back(next + 1);
        }
    }
    
    return {vertices, indices};
}

std::pair<std::vector<Mesh::Vertex>, std::vector<uint32_t>> MeshManager::CreatePlane(float width, 
                                                                                   float height, 
                                                                                   int tilesX, 
                                                                                   int tilesY) {
    std::vector<Mesh::Vertex> vertices;
    std::vector<uint32_t> indices;
    
    float halfWidth = width * 0.5f;
    float halfHeight = height * 0.5f;
    
    // Create vertices
    for (int y = 0; y <= tilesY; y++) {
        float yPos = -halfHeight + height * static_cast<float>(y) / tilesY;
        float v = static_cast<float>(y) / tilesY;
        
        for (int x = 0; x <= tilesX; x++) {
            float xPos = -halfWidth + width * static_cast<float>(x) / tilesX;
            float u = static_cast<float>(x) / tilesX;
            
            Mesh::Vertex vertex;
            vertex.position = glm::vec3(xPos, 0.0f, yPos);
            vertex.normal = glm::vec3(0.0f, 1.0f, 0.0f);
            vertex.texCoord = glm::vec2(u, v);
            
            vertices.push_back(vertex);
        }
    }
    
    // Create indices
    for (int y = 0; y < tilesY; y++) {
        for (int x = 0; x < tilesX; x++) {
            uint32_t current = y * (tilesX + 1) + x;
            uint32_t next = current + tilesX + 1;
            
            indices.push_back(current);
            indices.push_back(next);
            indices.push_back(current + 1);
            
            indices.push_back(current + 1);
            indices.push_back(next);
            indices.push_back(next + 1);
        }
    }
    
    return {vertices, indices};
}

} // namespace Rendering
} // namespace Engine
