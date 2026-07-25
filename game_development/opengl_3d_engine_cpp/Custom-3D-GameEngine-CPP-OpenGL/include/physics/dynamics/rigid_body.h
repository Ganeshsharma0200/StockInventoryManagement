#pragma once

#include <string>
#include <vector>
#include <memory>
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>
#include "physics/collision/collision_shape.h"

namespace Engine {
namespace Physics {

/**
 * @brief Body type enumeration
 */
enum class BodyType {
    Static,
    Dynamic,
    Kinematic
};

/**
 * @brief Rigid body class
 * 
 * This class represents a rigid body in the physics simulation.
 * It can be affected by forces, collisions, and constraints.
 */
class RigidBody {
public:
    /**
     * @brief Constructor
     * 
     * @param shape Collision shape
     * @param mass Mass of the body (0 for static bodies)
     * @param type Body type
     */
    RigidBody(std::shared_ptr<CollisionShape> shape, float mass, BodyType type = BodyType::Dynamic);
    
    /**
     * @brief Destructor
     */
    ~RigidBody();
    
    /**
     * @brief Get body type
     * 
     * @return Body type
     */
    BodyType GetType() const { return m_type; }
    
    /**
     * @brief Set body type
     * 
     * @param type Body type
     */
    void SetType(BodyType type);
    
    /**
     * @brief Get mass
     * 
     * @return Mass of the body
     */
    float GetMass() const { return m_mass; }
    
    /**
     * @brief Set mass
     * 
     * @param mass Mass of the body
     */
    void SetMass(float mass);
    
    /**
     * @brief Get position
     * 
     * @return Position of the body
     */
    glm::vec3 GetPosition() const;
    
    /**
     * @brief Set position
     * 
     * @param position Position of the body
     */
    void SetPosition(const glm::vec3& position);
    
    /**
     * @brief Get rotation
     * 
     * @return Rotation of the body as a quaternion
     */
    glm::quat GetRotation() const;
    
    /**
     * @brief Set rotation
     * 
     * @param rotation Rotation of the body as a quaternion
     */
    void SetRotation(const glm::quat& rotation);
    
    /**
     * @brief Get transform
     * 
     * @return Transform matrix of the body
     */
    glm::mat4 GetTransform() const;
    
    /**
     * @brief Set transform
     * 
     * @param transform Transform matrix of the body
     */
    void SetTransform(const glm::mat4& transform);
    
    /**
     * @brief Get linear velocity
     * 
     * @return Linear velocity of the body
     */
    glm::vec3 GetLinearVelocity() const;
    
    /**
     * @brief Set linear velocity
     * 
     * @param velocity Linear velocity of the body
     */
    void SetLinearVelocity(const glm::vec3& velocity);
    
    /**
     * @brief Get angular velocity
     * 
     * @return Angular velocity of the body
     */
    glm::vec3 GetAngularVelocity() const;
    
    /**
     * @brief Set angular velocity
     * 
     * @param velocity Angular velocity of the body
     */
    void SetAngularVelocity(const glm::vec3& velocity);
    
    /**
     * @brief Apply force
     * 
     * @param force Force to apply
     * @param relativePosition Position relative to the center of mass
     */
    void ApplyForce(const glm::vec3& force, const glm::vec3& relativePosition = glm::vec3(0.0f));
    
    /**
     * @brief Apply impulse
     * 
     * @param impulse Impulse to apply
     * @param relativePosition Position relative to the center of mass
     */
    void ApplyImpulse(const glm::vec3& impulse, const glm::vec3& relativePosition = glm::vec3(0.0f));
    
    /**
     * @brief Apply torque
     * 
     * @param torque Torque to apply
     */
    void ApplyTorque(const glm::vec3& torque);
    
    /**
     * @brief Apply torque impulse
     * 
     * @param torqueImpulse Torque impulse to apply
     */
    void ApplyTorqueImpulse(const glm::vec3& torqueImpulse);
    
    /**
     * @brief Get collision shape
     * 
     * @return Collision shape
     */
    std::shared_ptr<CollisionShape> GetShape() const { return m_shape; }
    
    /**
     * @brief Set collision shape
     * 
     * @param shape Collision shape
     */
    void SetShape(std::shared_ptr<CollisionShape> shape);
    
    /**
     * @brief Get friction
     * 
     * @return Friction coefficient
     */
    float GetFriction() const { return m_friction; }
    
    /**
     * @brief Set friction
     * 
     * @param friction Friction coefficient
     */
    void SetFriction(float friction);
    
    /**
     * @brief Get restitution
     * 
     * @return Restitution coefficient
     */
    float GetRestitution() const { return m_restitution; }
    
    /**
     * @brief Set restitution
     * 
     * @param restitution Restitution coefficient
     */
    void SetRestitution(float restitution);
    
    /**
     * @brief Get linear damping
     * 
     * @return Linear damping coefficient
     */
    float GetLinearDamping() const { return m_linearDamping; }
    
    /**
     * @brief Set linear damping
     * 
     * @param damping Linear damping coefficient
     */
    void SetLinearDamping(float damping);
    
    /**
     * @brief Get angular damping
     * 
     * @return Angular damping coefficient
     */
    float GetAngularDamping() const { return m_angularDamping; }
    
    /**
     * @brief Set angular damping
     * 
     * @param damping Angular damping coefficient
     */
    void SetAngularDamping(float damping);
    
    /**
     * @brief Get internal body pointer
     * 
     * @return Internal body pointer
     */
    void* GetInternalBody() const { return m_internalBody; }
    
    /**
     * @brief Set internal body pointer
     * 
     * @param body Internal body pointer
     */
    void SetInternalBody(void* body) { m_internalBody = body; }
    
    /**
     * @brief Check if body is active
     * 
     * @return True if body is active, false otherwise
     */
    bool IsActive() const;
    
    /**
     * @brief Set body active state
     * 
     * @param active Whether to activate or deactivate the body
     */
    void SetActive(bool active);
    
    /**
     * @brief Set user data
     * 
     * @param userData User data pointer
     */
    void SetUserData(void* userData) { m_userData = userData; }
    
    /**
     * @brief Get user data
     * 
     * @return User data pointer
     */
    void* GetUserData() const { return m_userData; }

private:
    std::shared_ptr<CollisionShape> m_shape;
    float m_mass;
    BodyType m_type;
    float m_friction;
    float m_restitution;
    float m_linearDamping;
    float m_angularDamping;
    void* m_internalBody;
    void* m_userData;
};

} // namespace Physics
} // namespace Engine
