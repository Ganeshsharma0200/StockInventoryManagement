#pragma once

enum class AppState {
    Idle,
    Listening,
    Thinking,
    Talking,
    Waving,
    Walking
};

const char* ToString(AppState state);
