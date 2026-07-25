#include "RealAvatar.h"

#include "raymath.h"
#include "rlgl.h"

#include <algorithm>
#include <cmath>

namespace {
float ClampScale(float scale)
{
    return std::clamp(scale, 1.0f, 120.0f);
}

Matrix TransformToMatrix(const Transform& transform)
{
    Matrix scale = MatrixScale(transform.scale.x, transform.scale.y, transform.scale.z);
    Matrix rotate = QuaternionToMatrix(transform.rotation);
    Matrix translate = MatrixTranslate(transform.translation.x, transform.translation.y, transform.translation.z);
    return MatrixMultiply(MatrixMultiply(scale, rotate), translate);
}

float RigRadiusForScale(float scale)
{
    if (scale <= 0.0f) return 0.02f;
    return std::clamp(0.035f / scale, 0.00008f, 0.02f);
}

float RigPickRadiusPixels(float scale)
{
    return std::clamp(scale * 1.2f, 80.0f, 220.0f);
}

float DistanceToScreenSegment(Vector2 point, Vector2 a, Vector2 b)
{
    const Vector2 ab = Vector2Subtract(b, a);
    const Vector2 ap = Vector2Subtract(point, a);
    const float lengthSq = Vector2DotProduct(ab, ab);
    if (lengthSq <= 0.0001f) {
        return Vector2Distance(point, a);
    }

    const float t = std::clamp(Vector2DotProduct(ap, ab) / lengthSq, 0.0f, 1.0f);
    const Vector2 closest{a.x + ab.x * t, a.y + ab.y * t};
    return Vector2Distance(point, closest);
}

void DrawRigBone(Vector3 parent, Vector3 child, float radius, Color fill, Color wire)
{
    const float length = Vector3Distance(parent, child);
    if (length < 0.00001f) {
        return;
    }

    const float baseRadius = std::min(radius * 2.8f, length * 0.25f);
    const float tipRadius = radius * 0.55f;
    DrawCylinderEx(parent, child, baseRadius, tipRadius, 8, fill);
    DrawCylinderWiresEx(parent, child, baseRadius, tipRadius, 8, wire);
}

void AddRigJoint(std::vector<Vector3>& joints, std::vector<int>& parents, Vector3 joint, int parent)
{
    joints.push_back(joint);
    parents.push_back(parent);
}

void UpdateRigVisibility(
    const BoundingBox& bounds,
    const std::vector<Vector3>& joints,
    std::vector<bool>& visible)
{
    visible.clear();
    if (joints.empty()) {
        return;
    }

    const Vector3 center{
        (bounds.min.x + bounds.max.x) * 0.5f,
        (bounds.min.y + bounds.max.y) * 0.5f,
        (bounds.min.z + bounds.max.z) * 0.5f
    };
    const float spanX = bounds.max.x - bounds.min.x;
    const float spanY = bounds.max.y - bounds.min.y;
    const float spanZ = bounds.max.z - bounds.min.z;
    const float maxBodyDistance = std::max({spanX, spanY, spanZ, 0.01f}) * 20.0f;

    int visibleCount = 0;
    for (const Vector3& joint : joints) {
        const bool isVisible = Vector3Distance(joint, center) <= maxBodyDistance;
        visible.push_back(isVisible);
        if (isVisible) {
            ++visibleCount;
        }
    }

    if (visibleCount < 2) {
        std::fill(visible.begin(), visible.end(), true);
    }
}

void BuildFallbackRigFromBounds(
    const BoundingBox& bounds,
    std::vector<Vector3>& joints,
    std::vector<int>& parents)
{
    const float spans[3]{
        bounds.max.x - bounds.min.x,
        bounds.max.y - bounds.min.y,
        bounds.max.z - bounds.min.z
    };
    const float mins[3]{bounds.min.x, bounds.min.y, bounds.min.z};
    const float centers[3]{
        (bounds.min.x + bounds.max.x) * 0.5f,
        (bounds.min.y + bounds.max.y) * 0.5f,
        (bounds.min.z + bounds.max.z) * 0.5f
    };

    int heightAxis = 0;
    if (spans[1] > spans[heightAxis]) heightAxis = 1;
    if (spans[2] > spans[heightAxis]) heightAxis = 2;

    int widthAxis = heightAxis == 0 ? 1 : 0;
    for (int axis = 0; axis < 3; ++axis) {
        if (axis != heightAxis && spans[axis] > spans[widthAxis]) {
            widthAxis = axis;
        }
    }

    int depthAxis = 3 - heightAxis - widthAxis;
    const float height = std::max(spans[heightAxis], 0.01f);
    const float width = std::max(spans[widthAxis], height * 0.36f);

    auto makeJoint = [&](float widthOffset, float heightRatio, float depthOffset = 0.0f) {
        float values[3]{centers[0], centers[1], centers[2]};
        values[widthAxis] = centers[widthAxis] + widthOffset;
        values[heightAxis] = mins[heightAxis] + height * heightRatio;
        values[depthAxis] = centers[depthAxis] + depthOffset;
        return Vector3{values[0], values[1], values[2]};
    };

    const float shoulderOffset = width * 0.36f;
    const float elbowOffset = width * 0.58f;
    const float wristOffset = width * 0.72f;
    const float hipOffset = width * 0.18f;
    const float kneeOffset = width * 0.16f;
    const float ankleOffset = width * 0.14f;

    joints.clear();
    parents.clear();
    AddRigJoint(joints, parents, makeJoint(0.0f, 0.18f), -1);              // hips
    AddRigJoint(joints, parents, makeJoint(0.0f, 0.45f), 0);               // spine
    AddRigJoint(joints, parents, makeJoint(0.0f, 0.66f), 1);               // chest
    AddRigJoint(joints, parents, makeJoint(0.0f, 0.78f), 2);               // neck
    AddRigJoint(joints, parents, makeJoint(0.0f, 0.90f), 3);               // head

    AddRigJoint(joints, parents, makeJoint(-shoulderOffset, 0.66f), 2);    // left shoulder
    AddRigJoint(joints, parents, makeJoint(-elbowOffset, 0.61f), 5);       // left elbow
    AddRigJoint(joints, parents, makeJoint(-wristOffset, 0.58f), 6);       // left hand
    AddRigJoint(joints, parents, makeJoint(shoulderOffset, 0.66f), 2);     // right shoulder
    AddRigJoint(joints, parents, makeJoint(elbowOffset, 0.61f), 8);        // right elbow
    AddRigJoint(joints, parents, makeJoint(wristOffset, 0.58f), 9);        // right hand

    AddRigJoint(joints, parents, makeJoint(-hipOffset, 0.18f), 0);         // left hip
    AddRigJoint(joints, parents, makeJoint(-kneeOffset, 0.08f), 11);       // left knee
    AddRigJoint(joints, parents, makeJoint(-ankleOffset, 0.01f), 12);      // left foot
    AddRigJoint(joints, parents, makeJoint(hipOffset, 0.18f), 0);          // right hip
    AddRigJoint(joints, parents, makeJoint(kneeOffset, 0.08f), 14);        // right knee
    AddRigJoint(joints, parents, makeJoint(ankleOffset, 0.01f), 15);       // right foot
}

bool RigMatchesModelBounds(const BoundingBox& bounds, const std::vector<Vector3>& joints)
{
    if (joints.size() < 2) {
        return false;
    }

    Vector3 rigMin = joints[0];
    Vector3 rigMax = joints[0];
    for (const Vector3& joint : joints) {
        rigMin.x = std::min(rigMin.x, joint.x);
        rigMin.y = std::min(rigMin.y, joint.y);
        rigMin.z = std::min(rigMin.z, joint.z);
        rigMax.x = std::max(rigMax.x, joint.x);
        rigMax.y = std::max(rigMax.y, joint.y);
        rigMax.z = std::max(rigMax.z, joint.z);
    }

    const Vector3 modelCenter{
        (bounds.min.x + bounds.max.x) * 0.5f,
        (bounds.min.y + bounds.max.y) * 0.5f,
        (bounds.min.z + bounds.max.z) * 0.5f
    };
    const Vector3 rigCenter{
        (rigMin.x + rigMax.x) * 0.5f,
        (rigMin.y + rigMax.y) * 0.5f,
        (rigMin.z + rigMax.z) * 0.5f
    };

    const float modelSpan = std::max({
        bounds.max.x - bounds.min.x,
        bounds.max.y - bounds.min.y,
        bounds.max.z - bounds.min.z,
        0.01f
    });
    const float rigSpan = std::max({
        rigMax.x - rigMin.x,
        rigMax.y - rigMin.y,
        rigMax.z - rigMin.z,
        0.01f
    });

    return rigSpan <= modelSpan * 8.0f && Vector3Distance(rigCenter, modelCenter) <= modelSpan * 8.0f;
}
}

void RealAvatar::Initialize(const Config& config)
{
    scale_ = config.avatarScale;
    baseScale_ = config.avatarScale;
    animationsEnabled_ = config.enableRealAnimations;
    warning_.clear();

    std::string modelPath = config.characterPath;
    if (!FileExists(modelPath.c_str())) {
        if (FileExists("assets/character.gltf")) {
            modelPath = "assets/character.gltf";
        } else {
            warning_ = "Missing real model: " + config.characterPath;
            return;
        }
    }

    model_ = LoadModel(modelPath.c_str());
    loaded_ = model_.meshCount > 0;
    if (!loaded_) {
        warning_ = "Failed to load model: " + modelPath;
        return;
    }

    BoundingBox bounds = GetModelBoundingBox(model_);
    localBounds_ = bounds;
    const float height = bounds.max.y - bounds.min.y;
    if (height > 0.001f) {
        baseScale_ = ClampScale(config.avatarScale * (2.6f / height));
        scale_ = baseScale_;
        const float centerX = (bounds.min.x + bounds.max.x) * 0.5f;
        const float centerZ = (bounds.min.z + bounds.max.z) * 0.5f;
        position_ = Vector3{
            -centerX * scale_,
            -0.55f - bounds.min.y * scale_,
            -centerZ * scale_
        };
        basePosition_ = position_;
    } else {
        baseScale_ = ClampScale(config.avatarScale * 80.0f);
        scale_ = baseScale_;
        position_ = Vector3{0.0f, -0.55f, 0.0f};
        basePosition_ = position_;
    }

    rotationX_ = baseRotationX_;
    rotationY_ = baseRotationY_;
    rotationZ_ = baseRotationZ_;

    TryLoadAnimations({modelPath, "assets/idle.glb", "assets/talking.glb", "assets/walk.glb", "assets/wave.glb"});
    BuildBindPoseRig();
    warning_ = TextFormat(
        "Real model loaded static | bounds %.4f x %.4f x %.4f | scale %.2f | rig joints %i | K anim test",
        bounds.max.x - bounds.min.x,
        height,
        bounds.max.z - bounds.min.z,
        scale_,
        static_cast<int>(rigJoints_.size()));
    if (!animations_.empty()) {
        warning_ += TextFormat(" | animations loaded: %i | K toggles test", static_cast<int>(animations_.size()));
    }
}

void RealAvatar::Update(float dt, AppState state)
{
    if (!loaded_ || !animationsEnabled_) {
        animOffsetY_ = 0.0f;
        animOffsetZ_ = 0.0f;
        animYaw_ = 0.0f;
        animRoll_ = 0.0f;
        return;
    }

    SelectAnimation(state);
    animationTime_ += dt;
    frameTimer_ += dt * 24.0f;
    while (frameTimer_ >= 1.0f) {
        currentFrame_ = (currentFrame_ + 1) % 120;
        frameTimer_ -= 1.0f;
    }

    animOffsetY_ = std::sin(animationTime_ * 2.0f) * 0.035f;
    animOffsetZ_ = 0.0f;
    animYaw_ = 0.0f;
    animRoll_ = 0.0f;

    if (state == AppState::Walking) {
        animOffsetY_ = std::fabs(std::sin(animationTime_ * 6.0f)) * 0.07f;
        animOffsetZ_ = std::sin(animationTime_ * 3.0f) * 0.08f;
        animYaw_ = std::sin(animationTime_ * 6.0f) * 4.0f;
    } else if (state == AppState::Talking) {
        animOffsetY_ = std::sin(animationTime_ * 8.0f) * 0.025f;
        animYaw_ = std::sin(animationTime_ * 5.0f) * 2.5f;
    } else if (state == AppState::Waving) {
        animRoll_ = std::sin(animationTime_ * 7.0f) * 5.0f;
        animYaw_ = std::sin(animationTime_ * 4.0f) * 4.0f;
    } else if (state == AppState::Thinking) {
        animRoll_ = std::sin(animationTime_ * 2.0f) * 4.0f;
    } else if (state == AppState::Listening) {
        animYaw_ = std::sin(animationTime_ * 2.0f) * 3.0f;
    }
}

void RealAvatar::Draw(const Camera3D& camera) const
{
    if (!loaded_) {
        return;
    }

    rlPushMatrix();
    rlTranslatef(position_.x, position_.y + animOffsetY_, position_.z + animOffsetZ_);
    rlRotatef(rotationX_, 1.0f, 0.0f, 0.0f);
    rlRotatef(rotationY_ + animYaw_, 0.0f, 1.0f, 0.0f);
    rlRotatef(rotationZ_ + animRoll_, 0.0f, 0.0f, 1.0f);
    rlScalef(scale_, scale_, scale_);
    DrawModel(model_, Vector3{0.0f, 0.0f, 0.0f}, 1.0f, WHITE);
    if (showRig_) {
        DrawRig(camera);
    }
    rlPopMatrix();
}

void RealAvatar::HandleInput(const Camera3D& camera)
{
    const float dt = GetFrameTime();
    const float moveSpeed = 2.0f * dt;
    const float verticalSpeed = 1.5f * dt;

    if (IsKeyDown(KEY_EQUAL) || IsKeyDown(KEY_KP_ADD)) {
        scale_ = std::min(400.0f, scale_ * (1.0f + 1.8f * dt));
    }
    if (IsKeyDown(KEY_MINUS) || IsKeyDown(KEY_KP_SUBTRACT)) {
        scale_ = std::max(0.01f, scale_ * (1.0f - 1.8f * dt));
    }
    if (IsKeyDown(KEY_A)) {
        rotationY_ -= 90.0f * dt;
    }
    if (IsKeyDown(KEY_D)) {
        rotationY_ += 90.0f * dt;
    }

    if (IsKeyDown(KEY_KP_4)) {
        position_.x -= moveSpeed;
    }
    if (IsKeyDown(KEY_KP_6)) {
        position_.x += moveSpeed;
    }
    if (IsKeyDown(KEY_KP_8)) {
        position_.z -= moveSpeed;
    }
    if (IsKeyDown(KEY_KP_2)) {
        position_.z += moveSpeed;
    }
    if (IsKeyDown(KEY_KP_7)) {
        position_.y += verticalSpeed;
    }
    if (IsKeyDown(KEY_KP_9)) {
        position_.y -= verticalSpeed;
    }
    if (IsKeyDown(KEY_KP_1)) {
        rotationY_ -= 120.0f * dt;
    }
    if (IsKeyDown(KEY_KP_3)) {
        rotationY_ += 120.0f * dt;
    }
    if (IsKeyDown(KEY_PAGE_UP)) {
        rotationX_ += 120.0f * dt;
    }
    if (IsKeyDown(KEY_PAGE_DOWN)) {
        rotationX_ -= 120.0f * dt;
    }
    if (IsKeyDown(KEY_INSERT)) {
        rotationZ_ -= 120.0f * dt;
    }
    if (IsKeyDown(KEY_DELETE)) {
        rotationZ_ += 120.0f * dt;
    }
    if (IsKeyPressed(KEY_HOME) || IsKeyPressed(KEY_KP_5)) {
        scale_ = baseScale_;
        position_ = basePosition_;
        rotationX_ = baseRotationX_;
        rotationY_ = baseRotationY_;
        rotationZ_ = baseRotationZ_;
    }
    if (showRig_ && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
        SelectRigJointAtMouse(camera);
        BeginRigDrag(camera);
    }
    if (showRig_ && draggingRig_ && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) {
        UpdateRigDrag(camera);
    }
    if (draggingRig_ && IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) {
        EndRigDrag();
    }
}

void RealAvatar::ToggleAnimations()
{
    if (animations_.empty()) {
        warning_ = "No real animations loaded";
        animationsEnabled_ = false;
        return;
    }

    animationsEnabled_ = !animationsEnabled_;
    currentFrame_ = 0;
    frameTimer_ = 0.0f;
    warning_ = animationsEnabled_ ? "Safe real animation ON | no skeleton deformation" : "Real animation OFF | static model";
}

void RealAvatar::ToggleRig()
{
    showRig_ = !showRig_;
    warning_ = showRig_
        ? TextFormat("Rig ON | joints: %i | model bones: %i | skeleton debug only", static_cast<int>(rigJoints_.size()), model_.boneCount)
        : "Rig OFF";
}

void RealAvatar::Shutdown()
{
    for (int i = 0; i < static_cast<int>(animationBlocks_.size()); ++i) {
        UnloadModelAnimations(animationBlocks_[i], animationBlockCounts_[i]);
    }
    animationBlocks_.clear();
    animationBlockCounts_.clear();
    animations_.clear();
    if (loaded_) {
        UnloadModel(model_);
        loaded_ = false;
    }
}

const char* RealAvatar::CurrentAnimationName() const
{
    if (currentAnimation_ < 0 || currentAnimation_ >= static_cast<int>(animationNames_.size())) {
        return "static";
    }
    return animationNames_[currentAnimation_].c_str();
}

void RealAvatar::TryLoadAnimations(const std::vector<std::string>& paths)
{
    if (animationFilesLoaded_) {
        return;
    }

    for (const std::string& path : paths) {
        if (!FileExists(path.c_str())) {
            continue;
        }

        int count = 0;
        ModelAnimation* loadedAnimations = LoadModelAnimations(path.c_str(), &count);
        if (!loadedAnimations || count <= 0) {
            continue;
        }

        animationBlocks_.push_back(loadedAnimations);
        animationBlockCounts_.push_back(count);
        for (int i = 0; i < count; ++i) {
            animations_.push_back(&loadedAnimations[i]);
            animationNames_.push_back(GetFileNameWithoutExt(path.c_str()));
        }
    }

    if (!animations_.empty()) {
        currentAnimation_ = 0;
    }
    animationFilesLoaded_ = true;
}

void RealAvatar::SelectAnimation(AppState state)
{
    if (animations_.empty()) {
        currentAnimation_ = -1;
        return;
    }

    const char* desired = "idle";
    if (state == AppState::Talking) desired = "talking";
    if (state == AppState::Walking) desired = "walk";
    if (state == AppState::Waving) desired = "wave";

    for (int i = 0; i < static_cast<int>(animationNames_.size()); ++i) {
        if (animationNames_[i].find(desired) != std::string::npos) {
            if (currentAnimation_ != i) {
                currentAnimation_ = i;
                currentFrame_ = 0;
                frameTimer_ = 0.0f;
            }
            return;
        }
    }

    currentAnimation_ = 0;
}

void RealAvatar::BuildBindPoseRig()
{
    rigJoints_.clear();
    rigParents_.clear();
    rigVisible_.clear();

    if (!loaded_) {
        return;
    }

    if (model_.boneCount > 0 && model_.bindPose && model_.bones) {
        for (int i = 0; i < model_.boneCount; ++i) {
            AddRigJoint(rigJoints_, rigParents_, model_.bindPose[i].translation, model_.bones[i].parent);
        }
    } else if (!animations_.empty() && animations_[0] && animations_[0]->boneCount > 0 &&
        animations_[0]->bones && animations_[0]->framePoses && animations_[0]->framePoses[0]) {
        const ModelAnimation* animation = animations_[0];
        for (int i = 0; i < animation->boneCount; ++i) {
            AddRigJoint(rigJoints_, rigParents_, animation->framePoses[0][i].translation, animation->bones[i].parent);
        }
    }

    if (!RigMatchesModelBounds(localBounds_, rigJoints_)) {
        BuildFallbackRigFromBounds(localBounds_, rigJoints_, rigParents_);
    }

    UpdateRigVisibility(localBounds_, rigJoints_, rigVisible_);
}

Matrix RealAvatar::RigTransformMatrix() const
{
    const Matrix scale = MatrixScale(scale_, scale_, scale_);
    const Matrix rotateX = MatrixRotateX(rotationX_ * DEG2RAD);
    const Matrix rotateY = MatrixRotateY((rotationY_ + animYaw_) * DEG2RAD);
    const Matrix rotateZ = MatrixRotateZ((rotationZ_ + animRoll_) * DEG2RAD);
    const Matrix translate = MatrixTranslate(position_.x, position_.y + animOffsetY_, position_.z + animOffsetZ_);

    Matrix transform = MatrixMultiply(scale, rotateX);
    transform = MatrixMultiply(transform, rotateY);
    transform = MatrixMultiply(transform, rotateZ);
    transform = MatrixMultiply(transform, translate);
    return transform;
}

Vector3 RealAvatar::RigJointWorldPosition(Vector3 joint) const
{
    return Vector3Transform(joint, RigTransformMatrix());
}

void RealAvatar::SelectRigJointAtMouse(const Camera3D& camera)
{
    if (rigJoints_.empty()) {
        selectedRigJoint_ = -1;
        selectedRigBoneChild_ = -1;
        warning_ = "Rig click: no joints";
        return;
    }

    const Vector2 mouse = GetMousePosition();
    const float pickRadius = RigPickRadiusPixels(scale_);
    int bestJoint = -1;
    int bestBoneChild = -1;
    float bestDistance = pickRadius;

    for (int i = 0; i < static_cast<int>(rigJoints_.size()); ++i) {
        if (i < static_cast<int>(rigVisible_.size()) && !rigVisible_[static_cast<size_t>(i)]) {
            continue;
        }

        const Vector3 world = RigJointWorldPosition(rigJoints_[static_cast<size_t>(i)]);
        const Vector2 screen = (rigScreenCacheReady_ && i < static_cast<int>(rigScreenJoints_.size()))
            ? rigScreenJoints_[static_cast<size_t>(i)]
            : GetWorldToScreen(world, camera);
        const float distance = Vector2Distance(mouse, screen);
        if (distance <= bestDistance) {
            bestDistance = distance;
            bestJoint = i;
            bestBoneChild = -1;
        }

        const int parent = i < static_cast<int>(rigParents_.size()) ? rigParents_[static_cast<size_t>(i)] : -1;
        if (parent >= 0 && parent < static_cast<int>(rigJoints_.size())) {
            if (parent < static_cast<int>(rigVisible_.size()) && !rigVisible_[static_cast<size_t>(parent)]) {
                continue;
            }

            const Vector3 parentWorld = RigJointWorldPosition(rigJoints_[static_cast<size_t>(parent)]);
            const Vector2 parentScreen = (rigScreenCacheReady_ && parent < static_cast<int>(rigScreenJoints_.size()))
                ? rigScreenJoints_[static_cast<size_t>(parent)]
                : GetWorldToScreen(parentWorld, camera);
            const float boneDistance = DistanceToScreenSegment(mouse, parentScreen, screen);
            if (boneDistance <= bestDistance) {
                bestDistance = boneDistance;
                bestJoint = i;
                bestBoneChild = i;
            }
        }
    }

    selectedRigJoint_ = bestJoint;
    selectedRigBoneChild_ = bestBoneChild;
    warning_ = bestJoint >= 0
        ? TextFormat("Rig selected: joint %i%s | attached pick OK", bestJoint, bestBoneChild >= 0 ? " bone" : "")
        : "Rig click missed | click yellow joint/green bone";
}

void RealAvatar::BeginRigDrag(const Camera3D& camera)
{
    draggingRig_ = false;
    hasDragPoint_ = false;
    if (selectedRigJoint_ < 0 || selectedRigJoint_ >= static_cast<int>(rigJoints_.size())) {
        return;
    }

    dragPlanePoint_ = RigJointWorldPosition(rigJoints_[static_cast<size_t>(selectedRigJoint_)]);
    dragPlaneNormal_ = Vector3Normalize(Vector3Subtract(camera.position, camera.target));
    if (Vector3Length(dragPlaneNormal_) <= 0.0001f) {
        dragPlaneNormal_ = Vector3{0.0f, 0.0f, 1.0f};
    }

    Vector3 point{};
    if (MousePointOnDragPlane(camera, point)) {
        lastDragWorld_ = point;
        draggingRig_ = true;
        hasDragPoint_ = true;
        warning_ = TextFormat("Dragging rig joint %i | move mouse, release to drop", selectedRigJoint_);
    }
}

void RealAvatar::UpdateRigDrag(const Camera3D& camera)
{
    if (!draggingRig_ || selectedRigJoint_ < 0 || selectedRigJoint_ >= static_cast<int>(rigJoints_.size())) {
        return;
    }

    Vector3 point{};
    if (!MousePointOnDragPlane(camera, point)) {
        return;
    }

    if (!hasDragPoint_) {
        lastDragWorld_ = point;
        hasDragPoint_ = true;
        return;
    }

    const Vector3 worldDelta = Vector3Subtract(point, lastDragWorld_);
    if (Vector3Length(worldDelta) > 0.000001f) {
        MoveRigBranch(selectedRigJoint_, worldDelta);
        dragPlanePoint_ = Vector3Add(dragPlanePoint_, worldDelta);
        warning_ = TextFormat("Dragging rig joint %i | branch moved", selectedRigJoint_);
    }
    lastDragWorld_ = point;
}

void RealAvatar::EndRigDrag()
{
    if (draggingRig_) {
        warning_ = selectedRigJoint_ >= 0
            ? TextFormat("Rig joint %i moved | drag complete", selectedRigJoint_)
            : "Rig drag complete";
    }
    draggingRig_ = false;
    hasDragPoint_ = false;
}

bool RealAvatar::MousePointOnDragPlane(const Camera3D& camera, Vector3& point) const
{
    const Ray ray = GetMouseRay(GetMousePosition(), camera);
    const float denom = Vector3DotProduct(ray.direction, dragPlaneNormal_);
    if (std::fabs(denom) <= 0.00001f) {
        return false;
    }

    const float distance = Vector3DotProduct(Vector3Subtract(dragPlanePoint_, ray.position), dragPlaneNormal_) / denom;
    if (distance < 0.0f) {
        return false;
    }

    point = Vector3Add(ray.position, Vector3Scale(ray.direction, distance));
    return true;
}

bool RealAvatar::IsRigDescendant(int joint, int root) const
{
    if (joint == root) {
        return true;
    }

    int parent = joint >= 0 && joint < static_cast<int>(rigParents_.size())
        ? rigParents_[static_cast<size_t>(joint)]
        : -1;
    int guard = 0;
    while (parent >= 0 && parent < static_cast<int>(rigParents_.size()) && guard < static_cast<int>(rigParents_.size())) {
        if (parent == root) {
            return true;
        }
        parent = rigParents_[static_cast<size_t>(parent)];
        ++guard;
    }
    return false;
}

void RealAvatar::MoveRigBranch(int root, Vector3 worldDelta)
{
    if (root < 0 || root >= static_cast<int>(rigJoints_.size())) {
        return;
    }

    const Matrix inverseTransform = MatrixInvert(RigTransformMatrix());
    const Vector3 rootWorld = RigJointWorldPosition(rigJoints_[static_cast<size_t>(root)]);
    const Vector3 movedRootLocal = Vector3Transform(Vector3Add(rootWorld, worldDelta), inverseTransform);
    const Vector3 localDelta = Vector3Subtract(movedRootLocal, rigJoints_[static_cast<size_t>(root)]);

    for (int i = 0; i < static_cast<int>(rigJoints_.size()); ++i) {
        if (IsRigDescendant(i, root)) {
            rigJoints_[static_cast<size_t>(i)] = Vector3Add(rigJoints_[static_cast<size_t>(i)], localDelta);
        }
    }
    rigScreenCacheReady_ = false;
}

void RealAvatar::DrawRig(const Camera3D& camera) const
{
    if (rigJoints_.empty()) {
        rigScreenCacheReady_ = false;
        return;
    }

    rigScreenJoints_.assign(rigJoints_.size(), Vector2{0.0f, 0.0f});
    const Matrix drawTransform = rlGetMatrixTransform();
    for (int i = 0; i < static_cast<int>(rigJoints_.size()); ++i) {
        const Vector3 world = Vector3Transform(rigJoints_[static_cast<size_t>(i)], drawTransform);
        rigScreenJoints_[static_cast<size_t>(i)] = GetWorldToScreen(world, camera);
    }
    rigScreenCacheReady_ = true;

    rlDisableDepthTest();
    for (int i = 0; i < static_cast<int>(rigJoints_.size()); ++i) {
        if (i < static_cast<int>(rigVisible_.size()) && !rigVisible_[static_cast<size_t>(i)]) {
            continue;
        }

        const Vector3 joint = rigJoints_[static_cast<size_t>(i)];
        const float radius = RigRadiusForScale(scale_);
        const bool selectedJoint = i == selectedRigJoint_;
        DrawSphere(joint, radius * (selectedJoint ? 2.4f : 1.35f), selectedJoint ? RED : Color{255, 235, 70, 255});

        const int parent = i < static_cast<int>(rigParents_.size()) ? rigParents_[static_cast<size_t>(i)] : -1;
        if (parent >= 0 && parent < static_cast<int>(rigJoints_.size())) {
            if (parent < static_cast<int>(rigVisible_.size()) && !rigVisible_[static_cast<size_t>(parent)]) {
                continue;
            }
            const bool selectedBone = i == selectedRigBoneChild_;
            DrawRigBone(
                rigJoints_[static_cast<size_t>(parent)],
                joint,
                selectedBone ? radius * 1.55f : radius,
                selectedBone ? Color{255, 80, 80, 245} : Color{120, 230, 190, 245},
                selectedBone ? Color{80, 0, 0, 255} : Color{10, 30, 26, 255});
        }
    }
    rlEnableDepthTest();
}
