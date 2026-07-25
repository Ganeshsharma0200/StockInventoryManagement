#include "RealAvatar.h"

#include <algorithm>

void RealAvatar::Initialize(const Config& config)
{
    scale_ = config.avatarScale;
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

    warning_ = "Real model loaded";
    TryLoadAnimations({modelPath, "assets/idle.glb", "assets/talking.glb", "assets/walk.glb", "assets/wave.glb"});
}

void RealAvatar::Update(float dt, AppState state)
{
    if (!loaded_) {
        return;
    }

    SelectAnimation(state);
    if (currentAnimation_ < 0 || currentAnimation_ >= static_cast<int>(animations_.size())) {
        return;
    }

    ModelAnimation* anim = animations_[currentAnimation_];
    if (!anim || anim->frameCount <= 0) {
        return;
    }

    frameTimer_ += dt * 24.0f;
    while (frameTimer_ >= 1.0f) {
        currentFrame_ = (currentFrame_ + 1) % anim->frameCount;
        frameTimer_ -= 1.0f;
    }
    UpdateModelAnimation(model_, *anim, currentFrame_);
}

void RealAvatar::Draw() const
{
    if (!loaded_) {
        return;
    }

    DrawModelEx(model_, position_, Vector3{0.0f, 1.0f, 0.0f}, rotationY_, Vector3{scale_, scale_, scale_}, WHITE);
}

void RealAvatar::HandleInput()
{
    if (IsKeyDown(KEY_EQUAL) || IsKeyDown(KEY_KP_ADD)) {
        scale_ += 0.01f;
    }
    if (IsKeyDown(KEY_MINUS) || IsKeyDown(KEY_KP_SUBTRACT)) {
        scale_ = std::max(0.05f, scale_ - 0.01f);
    }
    if (IsKeyDown(KEY_A)) {
        rotationY_ -= 90.0f * GetFrameTime();
    }
    if (IsKeyDown(KEY_D)) {
        rotationY_ += 90.0f * GetFrameTime();
    }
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
        warning_ += TextFormat(" | animations: %i", static_cast<int>(animations_.size()));
    }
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
