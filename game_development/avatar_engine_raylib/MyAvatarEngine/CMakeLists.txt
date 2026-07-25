cmake_minimum_required(VERSION 3.20)

project(MyAvatarEngine VERSION 0.1.0 LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include(FetchContent)

set(BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(BUILD_GAMES OFF CACHE BOOL "" FORCE)

FetchContent_Declare(
    raylib
    GIT_REPOSITORY https://github.com/raysan5/raylib.git
    GIT_TAG 5.5
)
FetchContent_MakeAvailable(raylib)

add_executable(MyAvatarEngine
    src/main.cpp
    src/AnimationController.cpp
    src/AudioSystem.cpp
    src/CameraSystem.cpp
    src/Config.cpp
    src/DummyAvatar.cpp
    src/Engine.cpp
    src/LipSync.cpp
    src/RealAvatar.cpp
    src/Renderer.cpp
    src/UI.cpp
)

target_include_directories(MyAvatarEngine PRIVATE src)
target_link_libraries(MyAvatarEngine PRIVATE raylib)

if (WIN32)
    target_compile_definitions(MyAvatarEngine PRIVATE PLATFORM_DESKTOP)
endif()

add_custom_command(TARGET MyAvatarEngine POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        ${CMAKE_CURRENT_SOURCE_DIR}/assets
        $<TARGET_FILE_DIR:MyAvatarEngine>/assets
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        ${CMAKE_CURRENT_SOURCE_DIR}/data
        $<TARGET_FILE_DIR:MyAvatarEngine>/data
    COMMAND ${CMAKE_COMMAND} -E make_directory
        ${CMAKE_CURRENT_SOURCE_DIR}/release
    COMMAND ${CMAKE_COMMAND} -E copy
        $<TARGET_FILE:MyAvatarEngine>
        ${CMAKE_CURRENT_SOURCE_DIR}/release/MyAvatarEngine.exe
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        ${CMAKE_CURRENT_SOURCE_DIR}/assets
        ${CMAKE_CURRENT_SOURCE_DIR}/release/assets
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        ${CMAKE_CURRENT_SOURCE_DIR}/data
        ${CMAKE_CURRENT_SOURCE_DIR}/release/data
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        ${CMAKE_CURRENT_SOURCE_DIR}/README.txt
        ${CMAKE_CURRENT_SOURCE_DIR}/release/README.txt
)
