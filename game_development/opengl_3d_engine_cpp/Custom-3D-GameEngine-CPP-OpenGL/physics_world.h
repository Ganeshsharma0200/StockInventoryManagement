#pragma once

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>
#include "physics/dynamics/rigid_body.h"
#include "physics/collision/collision_shape.h"

namespace Engine {
namespace Physics {

/**
 * @brief Collision detection mode enumeration
 */
enum class CollisionDetectionMode {
    Discrete,
    Continuous
};

/**
 * @brief Collision filter flags
 */
enum class CollisionFilterFlag {
    None = 0,
    StaticFilter = 1,
    KinematicFilter = 2,
    DebrisFilter = 4,
    SensorTrigger = 8,
    CharacterFilter = 16,
    AllFilter = -1
};

/**
 * @brief Collision callback interface
 */
class CollisionCallback {
public:
    /**
     * @brief Virtual destructor
     */
    virtual ~CollisionCallback() = default;
    
    /**
     * @brief Called when a collision begins
     * 
     * @param bodyA First body involved in the collision
     * @param bodyB Second body involved in the collision
     * @param contactPoint Contact point in world space
     * @param contactNormal Contact normal pointing from bodyA to bodyB
     */
    virtual void OnCollisionEnter(RigidBody* bodyA, RigidBody* bodyB, 
                                 const glm::vec3& contactPoint, 
                                 const glm::vec3& contactNormal) = 0;
    
    /**
     * @brief Called when a collision persists
     * 
     * @param bodyA First body involved in the collision
     * @param bodyB Second body involved in the collision
     * @param contactPoint Contact point in world space
     * @param contactNormal Contact normal pointing from bodyA to bodyB
     */
    virtual void OnCollisionStay(RigidBody* bodyA, RigidBody* bodyB, 
                               const glm::vec3& contactPoint, 
                               const glm::vec3& contactNormal) = 0;
    
    /**
     * @brief Called when a collision ends
     * 
     * @param bodyA First body involved in the collision
     * @param bodyB Second body involved in the collision
     */
    virtual void OnCollisionExit(RigidBody* bodyA, RigidBody* bodyB) = 0;
    
    /**
     * @brief Called when a trigger collision begins
     * 
     * @param bodyA First body involved in the collision
     * @param bodyB Second body involved in the collision
     */
    virtual void OnTriggerEnter(RigidBody* bodyA, RigidBody* bodyB) = 0;
    
    /**
     * @brief Called when a trigger collision persists
     * 
     * @param bodyA First body involved in the collision
     * @param bodyB Second body involved in the collision
     */
    virtual void OnTriggerStay(RigidBody* bodyA, RigidBody* bodyB) = 0;
    
    /**
     * @brief Called when a trigger collision ends
     * 
     * @param bodyA First body involved in the collision
     * @param bodyB Second body involved in the collision
     */
    virtual void OnTriggerExit(RigidBody* bodyA, RigidBody* bodyB) = 0;
};

/**
 * @brief Physics world class
 * 
 * This class manages the physics simulation, including rigid bodies,
 * collision detection, and constraints.
 */
class PhysicsWorld {
public:
    /**
     * @brief Constructor
     * 
     * @param gravity Gravity vector
     */
    explicit PhysicsWorld(const glm::vec3& gravity = glm::vec3(0.0f, -9.81f, 0.0f));
    
    /**
     * @brief Destructor
     */
    ~PhysicsWorld();
    
    /**
     * @brief Update the physics simulation
     * 
     * @param deltaTime Time step
     * @param maxSubSteps Maximum number of sub-steps
     */
    void Update(float deltaTime, int maxSubSteps = 1);
    
    /**
     * @brief Add a rigid body to the world
     * 
     * @param body Rigid body to add
     */
    void AddRigidBody(std::shared_ptr<RigidBody> body);
    
    /**
     * @brief Remove a rigid body from the world
     * 
     * @param body Rigid body to remove
     */
    void RemoveRigidBody(std::shared_ptr<RigidBody> body);
    
    /**
     * @brief Get all rigid bodies in the world
     * 
     * @return Vector of rigid bodies
     */
    std::vector<std::shared_ptr<RigidBody>> GetRigidBodies() const;
    
    /**
     * @brief Set gravity
     * 
     * @param gravity Gravity vector
     */
    void SetGravity(const glm::vec3& gravity);
    
    /**
     * @brief Get gravity
     * 
     * @return Gravity vector
     */
    glm::vec3 GetGravity() const;
    
    /**
     * @brief Set collision detection mode
     * 
     * @param mode Collision detection mode
     */
    void SetCollisionDetectionMode(CollisionDetectionMode mode);
    
    /**
     * @brief Get collision detection mode
     * 
     * @return Collision detection mode
     */
    CollisionDetectionMode GetCollisionDetectionMode() const;
    
    /**
     * @brief Perform a ray cast
     * 
     * @param from Ray start point
     * @param to Ray end point
     * @param hitBody Pointer to store the hit body
     * @param hitPoint Pointer to store the hit point
     * @param hitNormal Pointer to store the hit normal
     * @return True if the ray hit something, false otherwise
     */
    bool RayCast(const glm::vec3& from, const glm::vec3& to, 
                RigidBody** hitBody = nullptr, 
                glm::vec3* hitPoint = nullptr, 
                glm::vec3* hitNormal = nullptr);
    
    /**
     * @brief Register a collision callback
     * 
     * @param callback Collision callback
     */
    void RegisterCollisionCallback(CollisionCallback* callback);
    
    /**
     * @brief Unregister a collision callback
     * 
     * @param callback Collision callback
     */
    void UnregisterCollisionCallback(CollisionCallback* callback);
    
    /**
     * @brief Set collision filter
     * 
     * @param bodyA First body
     * @param bodyB Second body
     * @param collide Whether the bodies should collide
     */
    void SetCollisionFilter(RigidBody* bodyA, RigidBody* bodyB, bool collide);
    
    /**
     * @brief Get internal world pointer
     * 
     * @return Internal world pointer
     */
    void* GetInternalWorld() const { return m_internalWorld; }

private:
    /**
     * @brief Process collision callbacks
     */
    void ProcessCollisionCallbacks();

private:
    void* m_internalWorld;
    void* m_dispatcher;
    void* m_broadphase;
    void* m_solver;
    void* m_collisionConfiguration;
    
    std::vector<std::shared_ptr<RigidBody>> m_rigidBodies;
    std::vector<CollisionCallback*> m_collisionCallbacks;
    
    CollisionDetectionMode m_collisionDetectionMode;
    
    struct CollisionPair {
        RigidBody* bodyA;
        RigidBody* bodyB;
        
        bool operator==(const CollisionPair& other) const {
            return (bodyA == other.bodyA && bodyB == other.bodyB) ||
                   (bodyA == other.bodyB && bodyB == other.bodyA);
        }
    };
    
    struct CollisionPairHash {
        size_t operator()(const CollisionPair& pair) const {
            size_t h1 = std::hash<void*>{}(pair.bodyA);
            size_t h2 = std::hash<void*>{}(pair.bodyB);
            return h1 ^ (h2 << 1);
        }
    };
    
    std::unordered_map<CollisionPair, bool, CollisionPairHash> m_currentCollisions;
    std::unordered_map<CollisionPair, bool, CollisionPairHash> m_previousCollisions;
};

} // namespace Physics
} // namespace Engine
