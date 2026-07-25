#pragma once

#include <string>
#include <vector>
#include <memory>
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>

namespace Engine {
namespace Rendering {

/**
 * @brief Mesh class for 3D geometry
 * 
 * This class represents a 3D mesh with vertices, indices, and attributes.
 * It can be loaded from files or generated procedurally.
 */
class Mesh {
public:
    /**
     * @brief Vertex structure
     */
    struct Vertex {
        glm::vec3 position;
        glm::vec3 normal;
        glm::vec2 texCoord;
        glm::vec3 tangent;
        glm::vec3 bitangent;
    };
    
    /**
     * @brief Constructor
     */
    Mesh();
    
    /**
     * @brief Destructor
     */
    ~Mesh();
    
    /**
     * @brief Load mesh from file
     * 
     * @param filename File path
     * @return True if loading was successful, false otherwise
     */
    bool LoadFromFile(const std::string& filename);
    
    /**
     * @brief Create mesh from data
     * 
     * @param vertices Vertex data
     * @param indices Index data
     * @return True if creation was successful, false otherwise
     */
    bool Create(const std::vector<Vertex>& vertices, const std::vector<uint32_t>& indices);
    
    /**
     * @brief Bind the mesh for rendering
     */
    void Bind() const;
    
    /**
     * @brief Unbind the mesh
     */
    void Unbind() const;
    
    /**
     * @brief Draw the mesh
     */
    void Draw() const;
    
    /**
     * @brief Get vertex count
     * 
     * @return Number of vertices
     */
    size_t GetVertexCount() const { return m_vertices.size(); }
    
    /**
     * @brief Get index count
     * 
     * @return Number of indices
     */
    size_t GetIndexCount() const { return m_indices.size(); }
    
    /**
     * @brief Get vertices
     * 
     * @return Vertex data
     */
    const std::vector<Vertex>& GetVertices() const { return m_vertices; }
    
    /**
     * @brief Get indices
     * 
     * @return Index data
     */
    const std::vector<uint32_t>& GetIndices() const { return m_indices; }
    
    /**
     * @brief Calculate tangents and bitangents
     */
    void CalculateTangents();
    
    /**
     * @brief Calculate normals
     */
    void CalculateNormals();

private:
    /**
     * @brief Initialize OpenGL buffers
     */
    void InitBuffers();
    
    /**
     * @brief Clean up OpenGL buffers
     */
    void CleanupBuffers();

private:
    std::vector<Vertex> m_vertices;
    std::vector<uint32_t> m_indices;
    
    uint32_t m_vao;
    uint32_t m_vbo;
    uint32_t m_ebo;
    
    bool m_initialized;
};

/**
 * @brief Mesh manager class
 * 
 * This class manages meshes and provides functionality
 * for loading, caching, and accessing meshes.
 */
class MeshManager {
public:
    /**
     * @brief Constructor
     */
    MeshManager();
    
    /**
     * @brief Destructor
     */
    ~MeshManager();
    
    /**
     * @brief Load mesh from file
     * 
     * @param name Mesh name
     * @param filename File path
     * @return Pointer to the loaded mesh, or nullptr if loading failed
     */
    Mesh* LoadMesh(const std::string& name, const std::string& filename);
    
    /**
     * @brief Create mesh from data
     * 
     * @param name Mesh name
     * @param vertices Vertex data
     * @param indices Index data
     * @return Pointer to the created mesh, or nullptr if creation failed
     */
    Mesh* CreateMesh(const std::string& name, 
                    const std::vector<Mesh::Vertex>& vertices, 
                    const std::vector<uint32_t>& indices);
    
    /**
     * @brief Get mesh by name
     * 
     * @param name Mesh name
     * @return Pointer to the mesh, or nullptr if not found
     */
    Mesh* GetMesh(const std::string& name) const;
    
    /**
     * @brief Remove mesh
     * 
     * @param name Mesh name
     * @return True if mesh was removed, false otherwise
     */
    bool RemoveMesh(const std::string& name);
    
    /**
     * @brief Clear all meshes
     */
    void Clear();
    
    /**
     * @brief Create primitive mesh
     * 
     * @param name Mesh name
     * @param type Primitive type (e.g., "cube", "sphere", "plane")
     * @param params Additional parameters
     * @return Pointer to the created mesh, or nullptr if creation failed
     */
    Mesh* CreatePrimitive(const std::string& name, 
                         const std::string& type, 
                         const std::unordered_map<std::string, float>& params = {});

private:
    /**
     * @brief Create cube mesh
     * 
     * @param size Cube size
     * @return Mesh data (vertices and indices)
     */
    std::pair<std::vector<Mesh::Vertex>, std::vector<uint32_t>> CreateCube(float size = 1.0f);
    
    /**
     * @brief Create sphere mesh
     * 
     * @param radius Sphere radius
     * @param segments Number of segments
     * @param rings Number of rings
     * @return Mesh data (vertices and indices)
     */
    std::pair<std::vector<Mesh::Vertex>, std::vector<uint32_t>> CreateSphere(float radius = 1.0f, 
                                                                           int segments = 32, 
                                                                           int rings = 16);
    
    /**
     * @brief Create plane mesh
     * 
     * @param width Plane width
     * @param height Plane height
     * @param tilesX Number of tiles in X direction
     * @param tilesY Number of tiles in Y direction
     * @return Mesh data (vertices and indices)
     */
    std::pair<std::vector<Mesh::Vertex>, std::vector<uint32_t>> CreatePlane(float width = 1.0f, 
                                                                          float height = 1.0f, 
                                                                          int tilesX = 1, 
                                                                          int tilesY = 1);

private:
    std::unordered_map<std::string, std::unique_ptr<Mesh>> m_meshes;
};

} // namespace Rendering
} // namespace Engine
