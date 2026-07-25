#include "physics/collision/collision_shape.h"
#include <cmath>
#include <iostream>
#include <bullet/btBulletDynamicsCommon.h>

namespace Engine {
namespace Physics {

// CollisionShape implementation
CollisionShape::CollisionShape()
    : m_internalShape(nullptr) {
}

// BoxShape implementation
BoxShape::BoxShape(const glm::vec3& halfExtents)
    : m_halfExtents(halfExtents) {
    // Create Bullet box shape
    btVector3 bulletHalfExtents(halfExtents.x, halfExtents.y, halfExtents.z);
    m_internalShape = new btBoxShape(bulletHalfExtents);
}

BoxShape::~BoxShape() {
    if (m_internalShape) {
        delete static_cast<btBoxShape*>(m_internalShape);
        m_internalShape = nullptr;
    }
}

float BoxShape::GetVolume() const {
    return 8.0f * m_halfExtents.x * m_halfExtents.y * m_halfExtents.z;
}

glm::vec3 BoxShape::CalculateLocalInertia(float mass) const {
    btVector3 inertia(0, 0, 0);
    if (m_internalShape) {
        btBoxShape* boxShape = static_cast<btBoxShape*>(m_internalShape);
        boxShape->calculateLocalInertia(mass, inertia);
    }
    return glm::vec3(inertia.x(), inertia.y(), inertia.z());
}

// SphereShape implementation
SphereShape::SphereShape(float radius)
    : m_radius(radius) {
    // Create Bullet sphere shape
    m_internalShape = new btSphereShape(radius);
}

SphereShape::~SphereShape() {
    if (m_internalShape) {
        delete static_cast<btSphereShape*>(m_internalShape);
        m_internalShape = nullptr;
    }
}

float SphereShape::GetVolume() const {
    return (4.0f / 3.0f) * glm::pi<float>() * m_radius * m_radius * m_radius;
}

glm::vec3 SphereShape::CalculateLocalInertia(float mass) const {
    btVector3 inertia(0, 0, 0);
    if (m_internalShape) {
        btSphereShape* sphereShape = static_cast<btSphereShape*>(m_internalShape);
        sphereShape->calculateLocalInertia(mass, inertia);
    }
    return glm::vec3(inertia.x(), inertia.y(), inertia.z());
}

// CapsuleShape implementation
CapsuleShape::CapsuleShape(float radius, float height)
    : m_radius(radius), m_height(height) {
    // Create Bullet capsule shape
    m_internalShape = new btCapsuleShape(radius, height);
}

CapsuleShape::~CapsuleShape() {
    if (m_internalShape) {
        delete static_cast<btCapsuleShape*>(m_internalShape);
        m_internalShape = nullptr;
    }
}

float CapsuleShape::GetVolume() const {
    // Volume of a capsule = volume of cylinder + volume of two hemispheres
    float cylinderVolume = glm::pi<float>() * m_radius * m_radius * m_height;
    float sphereVolume = (4.0f / 3.0f) * glm::pi<float>() * m_radius * m_radius * m_radius;
    return cylinderVolume + sphereVolume;
}

glm::vec3 CapsuleShape::CalculateLocalInertia(float mass) const {
    btVector3 inertia(0, 0, 0);
    if (m_internalShape) {
        btCapsuleShape* capsuleShape = static_cast<btCapsuleShape*>(m_internalShape);
        capsuleShape->calculateLocalInertia(mass, inertia);
    }
    return glm::vec3(inertia.x(), inertia.y(), inertia.z());
}

// CollisionShapeFactory implementation
std::shared_ptr<BoxShape> CollisionShapeFactory::CreateBox(const glm::vec3& halfExtents) {
    return std::make_shared<BoxShape>(halfExtents);
}

std::shared_ptr<SphereShape> CollisionShapeFactory::CreateSphere(float radius) {
    return std::make_shared<SphereShape>(radius);
}

std::shared_ptr<CapsuleShape> CollisionShapeFactory::CreateCapsule(float radius, float height) {
    return std::make_shared<CapsuleShape>(radius, height);
}

std::shared_ptr<CollisionShape> CollisionShapeFactory::CreateFromMesh(
    const std::vector<glm::vec3>& vertices, 
    const std::vector<uint32_t>& indices, 
    bool convex) {
    
    if (vertices.empty() || indices.empty()) {
        std::cerr << "Cannot create collision shape from empty mesh" << std::endl;
        return nullptr;
    }
    
    if (convex) {
        // Create convex hull shape
        btConvexHullShape* convexShape = new btConvexHullShape();
        
        // Add vertices to convex hull
        for (const auto& vertex : vertices) {
            convexShape->addPoint(btVector3(vertex.x, vertex.y, vertex.z), false);
        }
        
        // Recalculate convex hull
        convexShape->recalcLocalAabb();
        
        // Create custom shape wrapper
        class ConvexHullShape : public CollisionShape {
        public:
            ConvexHullShape() {
                // Note: m_internalShape is set externally
            }
            
            ~ConvexHullShape() override {
                if (m_internalShape) {
                    delete static_cast<btConvexHullShape*>(m_internalShape);
                    m_internalShape = nullptr;
                }
            }
            
            CollisionShapeType GetType() const override { 
                return CollisionShapeType::ConvexHull; 
            }
            
            float GetVolume() const override {
                // Approximation
                btVector3 aabbMin, aabbMax;
                static_cast<btConvexHullShape*>(m_internalShape)->getAabb(
                    btTransform::getIdentity(), aabbMin, aabbMax);
                btVector3 size = aabbMax - aabbMin;
                return size.x() * size.y() * size.z();
            }
            
            glm::vec3 CalculateLocalInertia(float mass) const override {
                btVector3 inertia(0, 0, 0);
                if (m_internalShape) {
                    static_cast<btConvexHullShape*>(m_internalShape)->calculateLocalInertia(
                        mass, inertia);
                }
                return glm::vec3(inertia.x(), inertia.y(), inertia.z());
            }
        };
        
        auto shape = std::make_shared<ConvexHullShape>();
        shape->SetInternalShape(convexShape);
        return shape;
    } else {
        // Create triangle mesh shape
        btTriangleMesh* triangleMesh = new btTriangleMesh();
        
        // Add triangles to mesh
        for (size_t i = 0; i < indices.size(); i += 3) {
            if (i + 2 < indices.size()) {
                const glm::vec3& v0 = vertices[indices[i]];
                const glm::vec3& v1 = vertices[indices[i + 1]];
                const glm::vec3& v2 = vertices[indices[i + 2]];
                
                triangleMesh->addTriangle(
                    btVector3(v0.x, v0.y, v0.z),
                    btVector3(v1.x, v1.y, v1.z),
                    btVector3(v2.x, v2.y, v2.z)
                );
            }
        }
        
        // Create BVH triangle mesh shape
        btBvhTriangleMeshShape* meshShape = new btBvhTriangleMeshShape(triangleMesh, true);
        
        // Create custom shape wrapper
        class TriangleMeshShape : public CollisionShape {
        public:
            TriangleMeshShape(btTriangleMesh* triangleMesh) 
                : m_triangleMesh(triangleMesh) {
                // Note: m_internalShape is set externally
            }
            
            ~TriangleMeshShape() override {
                if (m_internalShape) {
                    delete static_cast<btBvhTriangleMeshShape*>(m_internalShape);
                    m_internalShape = nullptr;
                }
                
                if (m_triangleMesh) {
                    delete m_triangleMesh;
                    m_triangleMesh = nullptr;
                }
            }
            
            CollisionShapeType GetType() const override { 
                return CollisionShapeType::TriangleMesh; 
            }
            
            float GetVolume() const override {
                // Triangle meshes are typically used for static objects
                // Volume calculation is not straightforward
                return 0.0f;
            }
            
            glm::vec3 CalculateLocalInertia(float mass) const override {
                // Triangle meshes are typically used for static objects
                return glm::vec3(0.0f);
            }
            
        private:
            btTriangleMesh* m_triangleMesh;
        };
        
        auto shape = std::make_shared<TriangleMeshShape>(triangleMesh);
        shape->SetInternalShape(meshShape);
        return shape;
    }
}

} // namespace Physics
} // namespace Engine
