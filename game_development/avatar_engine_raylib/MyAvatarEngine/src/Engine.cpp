#include "Engine.h"

#include "raylib.h"

bool Engine::Initialize()
{
    config_ = LoadConfig("data/config.json");

    SetConfigFlags(config_.desktopMode ? (FLAG_WINDOW_RESIZABLE | FLAG_WINDOW_UNDECORATED) : FLAG_WINDOW_RESIZABLE);
    InitWindow(config_.windowWidth, config_.windowHeight, "MyAvatarEngine");
    if (!IsWindowReady()) {
        return false;
    }

    SetTargetFPS(config_.targetFps);
    InitAudioDevice();
    ApplyDesktopMode();

    camera_.Initialize(config_);
    dummyAvatar_.Initialize(config_);
    realAvatar_.Initialize(config_);
    useRealAvatar_ = config_.useRealAvatar && realAvatar_.IsLoaded();
    audio_.Initialize(config_.voicePath.c_str());
    lipSync_.Load("data/lipsync.json");

    SetState(AppState::Idle);
    running_ = true;
    return true;
}

void Engine::Run()
{
    while (running_ && !WindowShouldClose()) {
        const float dt = GetFrameTime();
        HandleInput();
        Update(dt);
        Draw();
    }
}

void Engine::Shutdown()
{
    realAvatar_.Shutdown();
    audio_.Shutdown();

    if (IsAudioDeviceReady()) {
        CloseAudioDevice();
    }
    if (IsWindowReady()) {
        CloseWindow();
    }
}

void Engine::HandleInput()
{
    if (IsKeyPressed(KEY_ESCAPE)) {
        running_ = false;
    }
    if (IsKeyPressed(KEY_I)) {
        SetState(AppState::Idle);
    }
    if (IsKeyPressed(KEY_L)) {
        SetState(AppState::Listening);
    }
    if (IsKeyPressed(KEY_H)) {
        SetState(AppState::Thinking);
    }
    if (IsKeyPressed(KEY_T)) {
        SetState(AppState::Talking);
    }
    if (IsKeyPressed(KEY_W)) {
        SetState(AppState::Waving);
    }
    if (IsKeyPressed(KEY_G)) {
        SetState(AppState::Walking);
    }
    if (IsKeyPressed(KEY_P)) {
        PlayVoice();
    }
    if (IsKeyPressed(KEY_M)) {
        useRealAvatar_ = !useRealAvatar_;
        if (useRealAvatar_ && !realAvatar_.IsLoaded()) {
            useRealAvatar_ = false;
        }
    }
    if (IsKeyPressed(KEY_K) && useRealAvatar_) {
        realAvatar_.ToggleAnimations();
    }
    if (IsKeyPressed(KEY_B) && useRealAvatar_) {
        realAvatar_.ToggleRig();
    }

    camera_.Update();
    if (useRealAvatar_) {
        realAvatar_.HandleInput(camera_.GetCamera());
    }
}

void Engine::Update(float dt)
{
    stateTime_ += dt;

    if (audio_.IsVoicePlaying()) {
        if (state_ != AppState::Talking) {
            SetState(AppState::Talking);
        }
    } else if (state_ == AppState::Talking && stateTime_ > 5.0f) {
        SetState(AppState::Idle);
    }

    if (state_ == AppState::Thinking && stateTime_ > 3.0f) {
        SetState(AppState::Idle);
    }
    if (state_ == AppState::Waving && stateTime_ > 4.0f) {
        SetState(AppState::Idle);
    }

    const bool mouthActive = audio_.IsVoicePlaying() || state_ == AppState::Talking;
    const float mouthOpen = lipSync_.MouthOpen(audio_.VoiceTime(), mouthActive, GetTime());
    animation_.Update(dt, state_, mouthOpen);
    dummyAvatar_.Update(animation_);
    realAvatar_.Update(dt, state_);

    ui_.Update(
        state_,
        "Dummy avatar alive: idle, listen, think, talk, wave, walk",
        BuildWarningText(),
        useRealAvatar_,
        realAvatar_.IsLoaded(),
        realAvatar_.BoneCount(),
        realAvatar_.AnimationsEnabled() ? realAvatar_.CurrentAnimationName() : "static",
        realAvatar_.CurrentFrame());
}

void Engine::Draw()
{
    renderer_.BeginFrame();
    renderer_.Begin3D(camera_.GetCamera(), config_.showGrid);
    if (useRealAvatar_ && realAvatar_.IsLoaded()) {
        realAvatar_.Draw(camera_.GetCamera());
    } else {
        dummyAvatar_.Draw();
    }
    renderer_.End3D();
    ui_.Draw(audio_.StatusText());
    renderer_.EndFrame();
}

void Engine::PlayVoice()
{
    SetState(AppState::Talking);
    audio_.PlayVoice();
}

void Engine::SetState(AppState state)
{
    state_ = state;
    stateTime_ = 0.0f;
    animation_.SetState(state);
}

void Engine::ApplyDesktopMode()
{
    if (!config_.desktopMode) {
        return;
    }

    SetWindowState(FLAG_WINDOW_TOPMOST);
    SetWindowPosition(80, 80);
}

std::string Engine::BuildWarningText() const
{
    std::string warning = config_.warning;
    if (!realAvatar_.Warning().empty()) {
        if (!warning.empty()) warning += " | ";
        warning += realAvatar_.Warning();
    }
    return warning;
}
