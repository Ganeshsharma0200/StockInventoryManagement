@echo off
setlocal

:: Set paths
set BIN_DIR=..\build\bin\Debug
set ENGINE_EXE=EngineDemo.exe

:: Check if executable exists
if not exist %BIN_DIR%\%ENGINE_EXE% (
    echo Building project first...
    call build.bat
    if errorlevel 1 goto error
)

:: Run the engine
echo Starting engine...
%BIN_DIR%\%ENGINE_EXE%
goto end

:error
echo Failed to start engine
exit /b 1

:end
exit /b 0
