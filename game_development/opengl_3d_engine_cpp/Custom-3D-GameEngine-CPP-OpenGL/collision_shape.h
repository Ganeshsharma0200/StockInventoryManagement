#pragma once

#include <string>
#include <vector>
#include <memory>
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>

namespace Engine {
namespace Physics {

/**
 * @brief Collision shape type enumeration
 */
enum class CollisionShapeType {
    Box,
    Sphere,
    Capsule,
    Cylinder,
    Cone,
    ConvexHull,
    TriangleMesh,
    HeightField,
    Compound
};

/**
 * @brief Base class for all collision shapes
 */
class CollisionShape {
public:
    /**
     * @brief Constructor
     */
    CollisionShape();
    
    /**
     * @brief Virtual destructor
     */
    virtual ~CollisionShape() = default;
    
    /**
     * @brief Get shape type
     * 
     * @return Shape type
     */
    virtual CollisionShapeType GetType() const = 0;
    
    /**
     * @brief Get shape volume
     * 
     * @return Shape volume
     */
    virtual float GetVolume() const = 0;
    
    /**
     * @brief Get shape local inertia
     * 
     * @param mass Mass of the shape
     * @return Local inertia tensor
     */
    virtual glm::vec3 CalculateLocalInertia(float mass) const = 0;
    
    /**
     * @brief Get internal shape pointer
     * 
     * @return Internal shape pointer
     */
    void* GetInternalShape() const { return m_internalShape; }
    
    /**
     * @brief Set internal shape pointer
     * 
     * @param shape Internal shape pointer
     */
    void SetInternalShape(void* shape) { m_internalShape = shape; }

protected:
    void* m_internalShape;
};

/**
 * @brief Box collision shape
 */
class BoxShape : public CollisionShape {
public:
    /**
     * @brief Constructor
     * 
     * @param halfExtents Half extents of the box
     */
    explicit BoxShape(const glm::vec3& halfExtents);
    
    /**
     * @brief Destructor
     */
    ~BoxShape() override;
    
    /**
     * @brief Get shape type
     * 
     * @return Shape type
     */
    CollisionShapeType GetType() const override { return CollisionShapeType::Box; }
    
    /**
     * @brief Get shape volume
     * 
     * @return Shape volume
     */
    float GetVolume() const override;
    
    /**
     * @brief Get shape local inertia
     * 
     * @param mass Mass of the shape
     * @return Local inertia tensor
     */
    glm::vec3 CalculateLocalInertia(float mass) const override;
    
    /**
     * @brief Get half extents
     * 
     * @return Half extents of the box
     */
    const glm::vec3& GetHalfExtents() const { return m_halfExtents; }

private:
    glm::vec3 m_halfExtents;
};

/**
 * @brief Sphere collision shape
 */
class SphereShape : public CollisionShape {
public:
    /**
     * @brief Constructor
     * 
     * @param radius Radius of the sphere
     */
    explicit SphereShape(float radius);
    
    /**
     * @brief Destructor
     */
    ~SphereShape() override;
    
    /**
     * @brief Get shape type
     * 
     * @return Shape type
     */
    CollisionShapeType GetType() const override { return CollisionShapeType::Sphere; }
    
    /**
     * @brief Get shape volume
     * 
     * @return Shape volume
     */
    float GetVolume() const override;
    
    /**
     * @brief Get shape local inertia
     * 
     * @param mass Mass of the shape
     * @return Local inertia tensor
     */
    glm::vec3 CalculateLocalInertia(float mass) const override;
    
    /**
     * @brief Get radius
     * 
     * @return Radius of the sphere
     */
    float GetRadius() const { return m_radius; }

private:
    float m_radius;
};

/**
 * @brief Capsule collision shape
 */
class CapsuleShape : public CollisionShape {
public:
    /**
     * @brief Constructor
     * 
     * @param radius Radius of the capsule
     * @param height Height of the capsule
     */
    CapsuleShape(float radius, float height);
    
    /**
     * @brief Destructor
     */
    ~CapsuleShape() override;
    
    /**
     * @brief Get shape type
     * 
     * @return Shape type
     */
    CollisionShapeType GetType() const override { return CollisionShapeType::Capsule; }
    
    /**
     * @brief Get shape volume
     * 
     * @return Shape volume
     */
    float GetVolume() const override;
    
    /**
     * @brief Get shape local inertia
     * 
     * @param mass Mass of the shape
     * @return Local inertia tensor
     */
    glm::vec3 CalculateLocalInertia(float mass) const override;
    
    /**
     * @brief Get radius
     * 
     * @return Radius of the capsule
     */
    float GetRadius() const { return m_radius; }
    
    /**
     * @brief Get height
     * 
     * @return Height of the capsule
     */
    float GetHeight() const { return m_height; }

private:
    float m_radius;
    float m_height;
};

/**
 * @brief Collision shape factory
 */
class CollisionShapeFactory {
public:
    /**
     * @brief Create box shape
     * 
     * @param halfExtents Half extents of the box
     * @return Shared pointer to box shape
     */
    static std::shared_ptr<BoxShape> CreateBox(const glm::vec3& halfExtents);
    
    /**
     * @brief Create sphere shape
     * 
     * @param radius Radius of the sphere
     * @return Shared pointer to sphere shape
     */
    static std::shared_ptr<SphereShape> CreateSphere(float radius);
    
    /**
     * @brief Create capsule shape
     * 
     * @param radius Radius of the capsule
     * @param height Height of the capsule
     * @return Shared pointer to capsule shape
     */
    static std::shared_ptr<CapsuleShape> CreateCapsule(float radius, float height);
    
    /**
     * @brief Create shape from mesh
     * 
     * @param vertices Vertex positions
     * @param indices Indices
     * @param convex Whether to create a convex hull or triangle mesh
     * @return Shared pointer to collision shape
     */
    static std::shared_ptr<CollisionShape> CreateFromMesh(const std::vector<glm::vec3>& vertices, 
                                                        const std::vector<uint32_t>& indices, 
                                                        bool convex = false);
};

} // namespace Physics
} // namespace Engine
