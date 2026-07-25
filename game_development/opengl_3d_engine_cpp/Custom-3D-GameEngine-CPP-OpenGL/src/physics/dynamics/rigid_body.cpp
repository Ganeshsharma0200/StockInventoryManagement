#include "physics/dynamics/rigid_body.h"
#include <iostream>
#include <bullet/btBulletDynamicsCommon.h>

namespace Engine {
namespace Physics {

RigidBody::RigidBody(std::shared_ptr<CollisionShape> shape, float mass, BodyType type)
    : m_shape(shape),
      m_mass(mass),
      m_type(type),
      m_friction(0.5f),
      m_restitution(0.0f),
      m_linearDamping(0.0f),
      m_angularDamping(0.0f),
      m_internalBody(nullptr),
      m_userData(nullptr) {
    
    // Create motion state
    btTransform transform;
    transform.setIdentity();
    btDefaultMotionState* motionState = new btDefaultMotionState(transform);
    
    // Calculate local inertia
    btVector3 localInertia(0, 0, 0);
    if (m_mass != 0.0f && m_shape) {
        btCollisionShape* bulletShape = static_cast<btCollisionShape*>(m_shape->GetInternalShape());
        if (bulletShape) {
            bulletShape->calculateLocalInertia(m_mass, localInertia);
        }
    }
    
    // Create rigid body
    btRigidBody::btRigidBodyConstructionInfo rbInfo(
        m_mass,
        motionState,
        static_cast<btCollisionShape*>(m_shape->GetInternalShape()),
        localInertia
    );
    
    rbInfo.m_friction = m_friction;
    rbInfo.m_restitution = m_restitution;
    rbInfo.m_linearDamping = m_linearDamping;
    rbInfo.m_angularDamping = m_angularDamping;
    
    btRigidBody* body = new btRigidBody(rbInfo);
    
    // Set body type
    switch (m_type) {
        case BodyType::Static:
            body->setCollisionFlags(body->getCollisionFlags() | btCollisionObject::CF_STATIC_OBJECT);
            break;
        case BodyType::Dynamic:
            // Default
            break;
        case BodyType::Kinematic:
            body->setCollisionFlags(body->getCollisionFlags() | btCollisionObject::CF_KINEMATIC_OBJECT);
            break;
    }
    
    m_internalBody = body;
    
    // Set user pointer to this
    body->setUserPointer(this);
}

RigidBody::~RigidBody() {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        
        // Delete motion state
        if (body->getMotionState()) {
            delete body->getMotionState();
        }
        
        // Delete rigid body
        delete body;
        m_internalBody = nullptr;
    }
}

void RigidBody::SetType(BodyType type) {
    if (m_type == type) {
        return;
    }
    
    m_type = type;
    
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        
        // Clear flags
        body->setCollisionFlags(body->getCollisionFlags() & 
            ~(btCollisionObject::CF_STATIC_OBJECT | btCollisionObject::CF_KINEMATIC_OBJECT));
        
        // Set new flags
        switch (m_type) {
            case BodyType::Static:
                body->setCollisionFlags(body->getCollisionFlags() | btCollisionObject::CF_STATIC_OBJECT);
                body->setMassProps(0.0f, btVector3(0, 0, 0));
                break;
            case BodyType::Dynamic:
                if (m_mass == 0.0f) {
                    m_mass = 1.0f;
                }
                
                // Calculate local inertia
                btVector3 localInertia(0, 0, 0);
                if (m_shape) {
                    btCollisionShape* bulletShape = static_cast<btCollisionShape*>(m_shape->GetInternalShape());
                    if (bulletShape) {
                        bulletShape->calculateLocalInertia(m_mass, localInertia);
                    }
                }
                
                body->setMassProps(m_mass, localInertia);
                break;
            case BodyType::Kinematic:
                body->setCollisionFlags(body->getCollisionFlags() | btCollisionObject::CF_KINEMATIC_OBJECT);
                body->setMassProps(0.0f, btVector3(0, 0, 0));
                break;
        }
        
        body->updateInertiaTensor();
        body->activate(true);
    }
}

void RigidBody::SetMass(float mass) {
    if (m_mass == mass) {
        return;
    }
    
    m_mass = mass;
    
    if (m_internalBody && m_type == BodyType::Dynamic) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        
        // Calculate local inertia
        btVector3 localInertia(0, 0, 0);
        if (m_shape) {
            btCollisionShape* bulletShape = static_cast<btCollisionShape*>(m_shape->GetInternalShape());
            if (bulletShape) {
                bulletShape->calculateLocalInertia(m_mass, localInertia);
            }
        }
        
        body->setMassProps(m_mass, localInertia);
        body->updateInertiaTensor();
        body->activate(true);
    }
}

glm::vec3 RigidBody::GetPosition() const {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        btTransform transform = body->getWorldTransform();
        btVector3 position = transform.getOrigin();
        return glm::vec3(position.x(), position.y(), position.z());
    }
    
    return glm::vec3(0.0f);
}

void RigidBody::SetPosition(const glm::vec3& position) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        btTransform transform = body->getWorldTransform();
        transform.setOrigin(btVector3(position.x, position.y, position.z));
        body->setWorldTransform(transform);
        
        if (body->getMotionState()) {
            body->getMotionState()->setWorldTransform(transform);
        }
        
        body->activate(true);
    }
}

glm::quat RigidBody::GetRotation() const {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        btTransform transform = body->getWorldTransform();
        btQuaternion rotation = transform.getRotation();
        return glm::quat(rotation.w(), rotation.x(), rotation.y(), rotation.z());
    }
    
    return glm::quat(1.0f, 0.0f, 0.0f, 0.0f);
}

void RigidBody::SetRotation(const glm::quat& rotation) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        btTransform transform = body->getWorldTransform();
        transform.setRotation(btQuaternion(rotation.x, rotation.y, rotation.z, rotation.w));
        body->setWorldTransform(transform);
        
        if (body->getMotionState()) {
            body->getMotionState()->setWorldTransform(transform);
        }
        
        body->activate(true);
    }
}

glm::mat4 RigidBody::GetTransform() const {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        btTransform transform = body->getWorldTransform();
        
        btScalar bulletMatrix[16];
        transform.getOpenGLMatrix(bulletMatrix);
        
        return glm::mat4(
            bulletMatrix[0], bulletMatrix[1], bulletMatrix[2], bulletMatrix[3],
            bulletMatrix[4], bulletMatrix[5], bulletMatrix[6], bulletMatrix[7],
            bulletMatrix[8], bulletMatrix[9], bulletMatrix[10], bulletMatrix[11],
            bulletMatrix[12], bulletMatrix[13], bulletMatrix[14], bulletMatrix[15]
        );
    }
    
    return glm::mat4(1.0f);
}

void RigidBody::SetTransform(const glm::mat4& transform) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        
        btScalar bulletMatrix[16] = {
            transform[0][0], transform[1][0], transform[2][0], transform[3][0],
            transform[0][1], transform[1][1], transform[2][1], transform[3][1],
            transform[0][2], transform[1][2], transform[2][2], transform[3][2],
            transform[0][3], transform[1][3], transform[2][3], transform[3][3]
        };
        
        btTransform btTransform;
        btTransform.setFromOpenGLMatrix(bulletMatrix);
        
        body->setWorldTransform(btTransform);
        
        if (body->getMotionState()) {
            body->getMotionState()->setWorldTransform(btTransform);
        }
        
        body->activate(true);
    }
}

glm::vec3 RigidBody::GetLinearVelocity() const {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        btVector3 velocity = body->getLinearVelocity();
        return glm::vec3(velocity.x(), velocity.y(), velocity.z());
    }
    
    return glm::vec3(0.0f);
}

void RigidBody::SetLinearVelocity(const glm::vec3& velocity) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->setLinearVelocity(btVector3(velocity.x, velocity.y, velocity.z));
        body->activate(true);
    }
}

glm::vec3 RigidBody::GetAngularVelocity() const {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        btVector3 velocity = body->getAngularVelocity();
        return glm::vec3(velocity.x(), velocity.y(), velocity.z());
    }
    
    return glm::vec3(0.0f);
}

void RigidBody::SetAngularVelocity(const glm::vec3& velocity) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->setAngularVelocity(btVector3(velocity.x, velocity.y, velocity.z));
        body->activate(true);
    }
}

void RigidBody::ApplyForce(const glm::vec3& force, const glm::vec3& relativePosition) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->applyForce(
            btVector3(force.x, force.y, force.z),
            btVector3(relativePosition.x, relativePosition.y, relativePosition.z)
        );
        body->activate(true);
    }
}

void RigidBody::ApplyImpulse(const glm::vec3& impulse, const glm::vec3& relativePosition) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->applyImpulse(
            btVector3(impulse.x, impulse.y, impulse.z),
            btVector3(relativePosition.x, relativePosition.y, relativePosition.z)
        );
        body->activate(true);
    }
}

void RigidBody::ApplyTorque(const glm::vec3& torque) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->applyTorque(btVector3(torque.x, torque.y, torque.z));
        body->activate(true);
    }
}

void RigidBody::ApplyTorqueImpulse(const glm::vec3& torqueImpulse) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->applyTorqueImpulse(btVector3(torqueImpulse.x, torqueImpulse.y, torqueImpulse.z));
        body->activate(true);
    }
}

void RigidBody::SetShape(std::shared_ptr<CollisionShape> shape) {
    if (m_shape == shape) {
        return;
    }
    
    m_shape = shape;
    
    if (m_internalBody && m_shape) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        
        // Calculate local inertia
        btVector3 localInertia(0, 0, 0);
        if (m_mass != 0.0f) {
            btCollisionShape* bulletShape = static_cast<btCollisionShape*>(m_shape->GetInternalShape());
            if (bulletShape) {
                bulletShape->calculateLocalInertia(m_mass, localInertia);
            }
        }
        
        body->setCollisionShape(static_cast<btCollisionShape*>(m_shape->GetInternalShape()));
        body->setMassProps(m_mass, localInertia);
        body->updateInertiaTensor();
        body->activate(true);
    }
}

void RigidBody::SetFriction(float friction) {
    if (m_friction == friction) {
        return;
    }
    
    m_friction = friction;
    
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->setFriction(m_friction);
    }
}

void RigidBody::SetRestitution(float restitution) {
    if (m_restitution == restitution) {
        return;
    }
    
    m_restitution = restitution;
    
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->setRestitution(m_restitution);
    }
}

void RigidBody::SetLinearDamping(float damping) {
    if (m_linearDamping == damping) {
        return;
    }
    
    m_linearDamping = damping;
    
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->setDamping(m_linearDamping, m_angularDamping);
    }
}

void RigidBody::SetAngularDamping(float damping) {
    if (m_angularDamping == damping) {
        return;
    }
    
    m_angularDamping = damping;
    
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        body->setDamping(m_linearDamping, m_angularDamping);
    }
}

bool RigidBody::IsActive() const {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        return body->isActive();
    }
    
    return false;
}

void RigidBody::SetActive(bool active) {
    if (m_internalBody) {
        btRigidBody* body = static_cast<btRigidBody*>(m_internalBody);
        if (active) {
            body->activate(true);
        } else {
            body->setActivationState(WANTS_DEACTIVATION);
        }
    }
}

} // namespace Physics
} // namespace Engine
