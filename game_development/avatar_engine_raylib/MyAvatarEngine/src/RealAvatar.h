#pragma once

#include "AppState.h"
#include "Config.h"

#include "raylib.h"

#include <algorithm>
#include <string>
#include <vector>

class RealAvatar {
public:
    void Initialize(const Config& config);
    void Update(float dt, AppState state);
    void Draw(const Camera3D& camera) const;
    void HandleInput(const Camera3D& camera);
    void ToggleAnimations();
    void ToggleRig();
    void Shutdown();

    bool IsLoaded() const { return loaded_; }
    bool AnimationsEnabled() const { return animationsEnabled_; }
    bool RigVisible() const { return showRig_; }
    int BoneCount() const { return loaded_ ? std::max(model_.boneCount, static_cast<int>(rigJoints_.size())) : 0; }
    const std::string& Warning() const { return warning_; }
    int AnimationCount() const { return static_cast<int>(animations_.size()); }
    const char* CurrentAnimationName() const;
    int CurrentFrame() const { return currentFrame_; }

private:
    void TryLoadAnimations(const std::vector<std::string>& paths);
    void SelectAnimation(AppState state);
    void BuildBindPoseRig();
    void DrawRig(const Camera3D& camera) const;
    Matrix RigTransformMatrix() const;
    Vector3 RigJointWorldPosition(Vector3 joint) const;
    void SelectRigJointAtMouse(const Camera3D& camera);
    void BeginRigDrag(const Camera3D& camera);
    void UpdateRigDrag(const Camera3D& camera);
    void EndRigDrag();
    bool MousePointOnDragPlane(const Camera3D& camera, Vector3& point) const;
    bool IsRigDescendant(int joint, int root) const;
    void MoveRigBranch(int root, Vector3 worldDelta);

    Model model_{};
    bool loaded_{false};
    std::string warning_{"Real avatar not loaded"};
    Vector3 position_{0.0f, -0.5f, 0.0f};
    Vector3 basePosition_{0.0f, -0.5f, 0.0f};
    float scale_{1.0f};
    float baseScale_{1.0f};
    float rotationX_{-90.0f};
    float rotationY_{0.0f};
    float rotationZ_{0.0f};
    float baseRotationX_{-90.0f};
    float baseRotationY_{0.0f};
    float baseRotationZ_{0.0f};
    bool animationsEnabled_{false};
    bool animationFilesLoaded_{false};
    bool showRig_{true};
    float animationTime_{0.0f};
    float animOffsetY_{0.0f};
    float animOffsetZ_{0.0f};
    float animYaw_{0.0f};
    float animRoll_{0.0f};
    std::vector<ModelAnimation*> animationBlocks_{};
    std::vector<int> animationBlockCounts_{};
    std::vector<ModelAnimation*> animations_{};
    std::vector<std::string> animationNames_{};
    std::vector<Vector3> rigJoints_{};
    std::vector<int> rigParents_{};
    std::vector<bool> rigVisible_{};
    BoundingBox localBounds_{};
    mutable std::vector<Vector2> rigScreenJoints_{};
    mutable bool rigScreenCacheReady_{false};
    int selectedRigJoint_{-1};
    int selectedRigBoneChild_{-1};
    bool draggingRig_{false};
    bool hasDragPoint_{false};
    Vector3 dragPlaneNormal_{0.0f, 0.0f, 1.0f};
    Vector3 dragPlanePoint_{0.0f, 0.0f, 0.0f};
    Vector3 lastDragWorld_{0.0f, 0.0f, 0.0f};
    int currentAnimation_{-1};
    int currentFrame_{0};
    float frameTimer_{0.0f};
};
