@echo off
setlocal

:: Create build directory
if not exist build mkdir build
cd build

:: Configure and build
cmake -G "Visual Studio 17 2022" -A x64 ..
if errorlevel 1 goto error

cmake --build . --config Debug
if errorlevel 1 goto error

:: Run the demo
bin\Debug\EngineDemo.exe
goto end

:error
echo Build failed!
exit /b 1

:end
echo Build successful
exit /b 0
