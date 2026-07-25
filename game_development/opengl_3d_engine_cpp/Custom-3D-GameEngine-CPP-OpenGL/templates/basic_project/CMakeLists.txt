cmake_minimum_required(VERSION 3.15)
project(GameProject)

# Find engine package
find_package(AdvancedGameEngine REQUIRED)

# Project settings
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Source files
file(GLOB_RECURSE SOURCE_FILES 
    "src/*.cpp"
    "src/*.h"
)

# Create executable
add_executable(${PROJECT_NAME} ${SOURCE_FILES})

# Link engine
target_link_libraries(${PROJECT_NAME} PRIVATE 
    AdvancedGameEngine::Engine
    AdvancedGameEngine::AI
)

# Enable AI features
target_compile_definitions(${PROJECT_NAME} PRIVATE
    ENGINE_ENABLE_AI=1
    ENGINE_AI_GPU_ACCELERATION=1
)
