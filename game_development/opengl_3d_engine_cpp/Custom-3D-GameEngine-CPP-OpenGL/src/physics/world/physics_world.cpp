#include "physics/world/physics_world.h"
#include <iostream>
#include <algorithm>
#include <bullet/btBulletDynamicsCommon.h>

namespace Engine {
namespace Physics {

class BulletCollisionCallback : public btCollisionWorld::ContactResultCallback {
public:
    BulletCollisionCallback(PhysicsWorld* world) : m_world(world) {}
    
    btScalar addSingleResult(btManifoldPoint& cp, 
                            const btCollisionObjectWrapper* colObj0Wrap,
                            int partId0, 
                            int index0, 
                            const btCollisionObjectWrapper* colObj1Wrap,
                            int partId1, 
                            int index1) override {
        // Get rigid bodies
        btRigidBody* btBodyA = btRigidBody::upcast(colObj0Wrap->getCollisionObject());
        btRigidBody* btBodyB = btRigidBody::upcast(colObj1Wrap->getCollisionObject());
        
        if (btBodyA && btBodyB) {
            // Get our rigid body wrappers
            RigidBody* bodyA = static_cast<RigidBody*>(btBodyA->getUserPointer());
            RigidBody* bodyB = static_cast<RigidBody*>(btBodyB->getUserPointer());
            
            if (bodyA && bodyB) {
                // Store collision pair
                PhysicsWorld::CollisionPair pair;
                pair.bodyA = bodyA;
                pair.bodyB = bodyB;
                
                // Add to current collisions
                m_world->m_currentCollisions[pair] = true;
            }
        }
        
        return 0;
    }
    
private:
    PhysicsWorld* m_world;
};

PhysicsWorld::PhysicsWorld(const glm::vec3& gravity)
    : m_internalWorld(nullptr),
      m_dispatcher(nullptr),
      m_broadphase(nullptr),
      m_solver(nullptr),
      m_collisionConfiguration(nullptr),
      m_collisionDetectionMode(CollisionDetectionMode::Discrete) {
    
    // Create collision configuration
    btDefaultCollisionConfiguration* collisionConfiguration = new btDefaultCollisionConfiguration();
    m_collisionConfiguration = collisionConfiguration;
    
    // Create dispatcher
    btCollisionDispatcher* dispatcher = new btCollisionDispatcher(collisionConfiguration);
    m_dispatcher = dispatcher;
    
    // Create broadphase
    btDbvtBroadphase* broadphase = new btDbvtBroadphase();
    m_broadphase = broadphase;
    
    // Create solver
    btSequentialImpulseConstraintSolver* solver = new btSequentialImpulseConstraintSolver();
    m_solver = solver;
    
    // Create dynamics world
    btDiscreteDynamicsWorld* dynamicsWorld = new btDiscreteDynamicsWorld(
        dispatcher, broadphase, solver, collisionConfiguration);
    m_internalWorld = dynamicsWorld;
    
    // Set gravity
    dynamicsWorld->setGravity(btVector3(gravity.x, gravity.y, gravity.z));
}

PhysicsWorld::~PhysicsWorld() {
    // Remove all rigid bodies
    for (auto& body : m_rigidBodies) {
        if (body) {
            btRigidBody* btBody = static_cast<btRigidBody*>(body->GetInternalBody());
            if (btBody) {
                btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
                dynamicsWorld->removeRigidBody(btBody);
            }
        }
    }
    
    m_rigidBodies.clear();
    
    // Delete dynamics world
    delete static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
    
    // Delete solver
    delete static_cast<btSequentialImpulseConstraintSolver*>(m_solver);
    
    // Delete broadphase
    delete static_cast<btDbvtBroadphase*>(m_broadphase);
    
    // Delete dispatcher
    delete static_cast<btCollisionDispatcher*>(m_dispatcher);
    
    // Delete collision configuration
    delete static_cast<btDefaultCollisionConfiguration*>(m_collisionConfiguration);
    
    m_internalWorld = nullptr;
    m_solver = nullptr;
    m_broadphase = nullptr;
    m_dispatcher = nullptr;
    m_collisionConfiguration = nullptr;
}

void PhysicsWorld::Update(float deltaTime, int maxSubSteps) {
    if (m_internalWorld) {
        // Store previous collisions
        m_previousCollisions = m_currentCollisions;
        m_currentCollisions.clear();
        
        // Step simulation
        btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
        dynamicsWorld->stepSimulation(deltaTime, maxSubSteps);
        
        // Detect collisions
        BulletCollisionCallback callback(this);
        dynamicsWorld->performDiscreteCollisionDetection();
        
        int numManifolds = dynamicsWorld->getDispatcher()->getNumManifolds();
        for (int i = 0; i < numManifolds; i++) {
            btPersistentManifold* contactManifold = dynamicsWorld->getDispatcher()->getManifoldByIndexInternal(i);
            const btCollisionObject* obA = contactManifold->getBody0();
            const btCollisionObject* obB = contactManifold->getBody1();
            
            // Get our rigid body wrappers
            RigidBody* bodyA = static_cast<RigidBody*>(obA->getUserPointer());
            RigidBody* bodyB = static_cast<RigidBody*>(obB->getUserPointer());
            
            if (bodyA && bodyB) {
                // Store collision pair
                CollisionPair pair;
                pair.bodyA = bodyA;
                pair.bodyB = bodyB;
                
                // Add to current collisions
                m_currentCollisions[pair] = true;
            }
        }
        
        // Process collision callbacks
        ProcessCollisionCallbacks();
    }
}

void PhysicsWorld::AddRigidBody(std::shared_ptr<RigidBody> body) {
    if (!body) {
        return;
    }
    
    // Check if body is already in the world
    auto it = std::find(m_rigidBodies.begin(), m_rigidBodies.end(), body);
    if (it != m_rigidBodies.end()) {
        return;
    }
    
    // Add to internal world
    if (m_internalWorld) {
        btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
        btRigidBody* btBody = static_cast<btRigidBody*>(body->GetInternalBody());
        
        if (btBody) {
            dynamicsWorld->addRigidBody(btBody);
        }
    }
    
    // Add to our list
    m_rigidBodies.push_back(body);
}

void PhysicsWorld::RemoveRigidBody(std::shared_ptr<RigidBody> body) {
    if (!body) {
        return;
    }
    
    // Remove from internal world
    if (m_internalWorld) {
        btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
        btRigidBody* btBody = static_cast<btRigidBody*>(body->GetInternalBody());
        
        if (btBody) {
            dynamicsWorld->removeRigidBody(btBody);
        }
    }
    
    // Remove from our list
    auto it = std::find(m_rigidBodies.begin(), m_rigidBodies.end(), body);
    if (it != m_rigidBodies.end()) {
        m_rigidBodies.erase(it);
    }
    
    // Remove from collision maps
    for (auto it = m_currentCollisions.begin(); it != m_currentCollisions.end();) {
        const CollisionPair& pair = it->first;
        if (pair.bodyA == body.get() || pair.bodyB == body.get()) {
            it = m_currentCollisions.erase(it);
        } else {
            ++it;
        }
    }
    
    for (auto it = m_previousCollisions.begin(); it != m_previousCollisions.end();) {
        const CollisionPair& pair = it->first;
        if (pair.bodyA == body.get() || pair.bodyB == body.get()) {
            it = m_previousCollisions.erase(it);
        } else {
            ++it;
        }
    }
}

std::vector<std::shared_ptr<RigidBody>> PhysicsWorld::GetRigidBodies() const {
    return m_rigidBodies;
}

void PhysicsWorld::SetGravity(const glm::vec3& gravity) {
    if (m_internalWorld) {
        btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
        dynamicsWorld->setGravity(btVector3(gravity.x, gravity.y, gravity.z));
    }
}

glm::vec3 PhysicsWorld::GetGravity() const {
    if (m_internalWorld) {
        btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
        btVector3 gravity = dynamicsWorld->getGravity();
        return glm::vec3(gravity.x(), gravity.y(), gravity.z());
    }
    
    return glm::vec3(0.0f);
}

void PhysicsWorld::SetCollisionDetectionMode(CollisionDetectionMode mode) {
    m_collisionDetectionMode = mode;
    
    if (m_internalWorld) {
        btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
        
        switch (mode) {
            case CollisionDetectionMode::Discrete:
                dynamicsWorld->getDispatchInfo().m_dispatchFunc = btDispatcherInfo::DISPATCH_DISCRETE;
                break;
            case CollisionDetectionMode::Continuous:
                dynamicsWorld->getDispatchInfo().m_dispatchFunc = btDispatcherInfo::DISPATCH_CONTINUOUS;
                break;
        }
    }
}

CollisionDetectionMode PhysicsWorld::GetCollisionDetectionMode() const {
    return m_collisionDetectionMode;
}

bool PhysicsWorld::RayCast(const glm::vec3& from, const glm::vec3& to, 
                         RigidBody** hitBody, 
                         glm::vec3* hitPoint, 
                         glm::vec3* hitNormal) {
    if (!m_internalWorld) {
        return false;
    }
    
    btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
    
    btVector3 btFrom(from.x, from.y, from.z);
    btVector3 btTo(to.x, to.y, to.z);
    
    btCollisionWorld::ClosestRayResultCallback rayCallback(btFrom, btTo);
    
    dynamicsWorld->rayTest(btFrom, btTo, rayCallback);
    
    if (rayCallback.hasHit()) {
        if (hitBody) {
            const btCollisionObject* btHitBody = rayCallback.m_collisionObject;
            *hitBody = static_cast<RigidBody*>(btHitBody->getUserPointer());
        }
        
        if (hitPoint) {
            const btVector3& btHitPoint = rayCallback.m_hitPointWorld;
            *hitPoint = glm::vec3(btHitPoint.x(), btHitPoint.y(), btHitPoint.z());
        }
        
        if (hitNormal) {
            const btVector3& btHitNormal = rayCallback.m_hitNormalWorld;
            *hitNormal = glm::vec3(btHitNormal.x(), btHitNormal.y(), btHitNormal.z());
        }
        
        return true;
    }
    
    return false;
}

void PhysicsWorld::RegisterCollisionCallback(CollisionCallback* callback) {
    if (callback) {
        auto it = std::find(m_collisionCallbacks.begin(), m_collisionCallbacks.end(), callback);
        if (it == m_collisionCallbacks.end()) {
            m_collisionCallbacks.push_back(callback);
        }
    }
}

void PhysicsWorld::UnregisterCollisionCallback(CollisionCallback* callback) {
    if (callback) {
        auto it = std::find(m_collisionCallbacks.begin(), m_collisionCallbacks.end(), callback);
        if (it != m_collisionCallbacks.end()) {
            m_collisionCallbacks.erase(it);
        }
    }
}

void PhysicsWorld::SetCollisionFilter(RigidBody* bodyA, RigidBody* bodyB, bool collide) {
    if (!bodyA || !bodyB || !m_internalWorld) {
        return;
    }
    
    btRigidBody* btBodyA = static_cast<btRigidBody*>(bodyA->GetInternalBody());
    btRigidBody* btBodyB = static_cast<btRigidBody*>(bodyB->GetInternalBody());
    
    if (!btBodyA || !btBodyB) {
        return;
    }
    
    btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
    
    if (collide) {
        // Enable collision
        btBodyA->setIgnoreCollisionCheck(btBodyB, false);
    } else {
        // Disable collision
        btBodyA->setIgnoreCollisionCheck(btBodyB, true);
    }
}

void PhysicsWorld::ProcessCollisionCallbacks() {
    if (m_collisionCallbacks.empty()) {
        return;
    }
    
    // Process collision enter and stay events
    for (const auto& pair : m_currentCollisions) {
        const CollisionPair& collisionPair = pair.first;
        
        // Check if this is a new collision
        bool isNewCollision = m_previousCollisions.find(collisionPair) == m_previousCollisions.end();
        
        // Get collision info
        RigidBody* bodyA = collisionPair.bodyA;
        RigidBody* bodyB = collisionPair.bodyB;
        
        // Check if either body is a trigger
        bool isTrigger = false;
        
        if (bodyA && bodyA->GetInternalBody()) {
            btRigidBody* btBodyA = static_cast<btRigidBody*>(bodyA->GetInternalBody());
            if (btBodyA->getCollisionFlags() & btCollisionObject::CF_NO_CONTACT_RESPONSE) {
                isTrigger = true;
            }
        }
        
        if (!isTrigger && bodyB && bodyB->GetInternalBody()) {
            btRigidBody* btBodyB = static_cast<btRigidBody*>(bodyB->GetInternalBody());
            if (btBodyB->getCollisionFlags() & btCollisionObject::CF_NO_CONTACT_RESPONSE) {
                isTrigger = true;
            }
        }
        
        // Get contact info
        glm::vec3 contactPoint(0.0f);
        glm::vec3 contactNormal(0.0f);
        
        if (!isTrigger && m_internalWorld) {
            btDiscreteDynamicsWorld* dynamicsWorld = static_cast<btDiscreteDynamicsWorld*>(m_internalWorld);
            
            int numManifolds = dynamicsWorld->getDispatcher()->getNumManifolds();
            for (int i = 0; i < numManifolds; i++) {
                btPersistentManifold* contactManifold = dynamicsWorld->getDispatcher()->getManifoldByIndexInternal(i);
                const btCollisionObject* obA = contactManifold->getBody0();
                const btCollisionObject* obB = contactManifold->getBody1();
                
                if ((obA->getUserPointer() == bodyA && obB->getUserPointer() == bodyB) ||
                    (obA->getUserPointer() == bodyB && obB->getUserPointer() == bodyA)) {
                    
                    if (contactManifold->getNumContacts() > 0) {
                        const btManifoldPoint& pt = contactManifold->getContactPoint(0);
                        
                        btVector3 btContactPoint = pt.getPositionWorldOnA();
                        contactPoint = glm::vec3(btContactPoint.x(), btContactPoint.y(), btContactPoint.z());
                        
                        btVector3 btContactNormal = pt.m_normalWorldOnB;
                        contactNormal = glm::vec3(btContactNormal.x(), btContactNormal.y(), btContactNormal.z());
                        
                        break;
                    }
                }
            }
        }
        
        // Notify callbacks
        for (CollisionCallback* callback : m_collisionCallbacks) {
            if (isTrigger) {
                if (isNewCollision) {
                    callback->OnTriggerEnter(bodyA, bodyB);
                } else {
                    callback->OnTriggerStay(bodyA, bodyB);
                }
            } else {
                if (isNewCollision) {
                    callback->OnCollisionEnter(bodyA, bodyB, contactPoint, contactNormal);
                } else {
                    callback->OnCollisionStay(bodyA, bodyB, contactPoint, contactNormal);
                }
            }
        }
    }
    
    // Process collision exit events
    for (const auto& pair : m_previousCollisions) {
        const CollisionPair& collisionPair = pair.first;
        
        // Check if this collision has ended
        if (m_currentCollisions.find(collisionPair) == m_currentCollisions.end()) {
            // Get collision info
            RigidBody* bodyA = collisionPair.bodyA;
            RigidBody* bodyB = collisionPair.bodyB;
            
            // Check if either body is a trigger
            bool isTrigger = false;
            
            if (bodyA && bodyA->GetInternalBody()) {
                btRigidBody* btBodyA = static_cast<btRigidBody*>(bodyA->GetInternalBody());
                if (btBodyA->getCollisionFlags() & btCollisionObject::CF_NO_CONTACT_RESPONSE) {
                    isTrigger = true;
                }
            }
            
            if (!isTrigger && bodyB && bodyB->GetInternalBody()) {
                btRigidBody* btBodyB = static_cast<btRigidBody*>(bodyB->GetInternalBody());
                if (btBodyB->getCollisionFlags() & btCollisionObject::CF_NO_CONTACT_RESPONSE) {
                    isTrigger = true;
                }
            }
            
            // Notify callbacks
            for (CollisionCallback* callback : m_collisionCallbacks) {
                if (isTrigger) {
                    callback->OnTriggerExit(bodyA, bodyB);
                } else {
                    callback->OnCollisionExit(bodyA, bodyB);
                }
            }
        }
    }
}

} // namespace Physics
} // namespace Engine
