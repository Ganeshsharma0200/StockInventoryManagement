cmake_minimum_required(VERSION 3.15)
project(AdvancedGameEngine VERSION 0.1.0)

# Global settings
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Options
option(AGE_ENABLE_AI "Enable AI features" ON)
option(AGE_ENABLE_TESTS "Enable testing" ON)
option(AGE_ENABLE_TOOLS "Enable engine tools" ON)

# Core engine library
add_library(AGECore)
target_include_directories(AGECore PUBLIC 
    $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
    $<INSTALL_INTERFACE:include>
)

# Add modules
add_subdirectory(src/core)
add_subdirectory(src/ai)
add_subdirectory(src/rendering)
add_subdirectory(src/physics)

# Tests if enabled
if(AGE_ENABLE_TESTS)
    enable_testing()
    add_subdirectory(tests)
endif()

# Print status messages
message(STATUS "Project: ${PROJECT_NAME}")
message(STATUS "C++ Standard: ${CMAKE_CXX_STANDARD}")
message(STATUS "Build type: ${CMAKE_BUILD_TYPE}")

# Create run target
add_executable(EngineDemo src/main.cpp)
target_link_libraries(EngineDemo PRIVATE AGECore)

# Run configuration
set_target_properties(EngineDemo PROPERTIES
    VS_DEBUGGER_WORKING_DIRECTORY "${CMAKE_SOURCE_DIR}"
    RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin"
)
