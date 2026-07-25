@echo off
setlocal

:: Set up build environment
set BUILD_DIR=..\build
set BUILD_TYPE=Debug

:: Create and enter build directory
if not exist %BUILD_DIR% mkdir %BUILD_DIR%
cd %BUILD_DIR%

:: Generate build files
cmake -G "Visual Studio 17 2022" -A x64 ..
if errorlevel 1 goto error

:: Build the project
cmake --build . --config %BUILD_TYPE%
if errorlevel 1 goto error

echo Build completed successfully
exit /b 0

:error
echo Build failed!
exit /b 1
