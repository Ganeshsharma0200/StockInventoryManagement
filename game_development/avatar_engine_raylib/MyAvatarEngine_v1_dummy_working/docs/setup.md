# Setup

Install:

- CMake 3.20 or newer
- Visual Studio 2022 with Desktop development with C++
- Git, so CMake can fetch raylib

Build:

```powershell
cd "D:\game engine\MyAvatarEngine"
cmake -S . -B build
cmake --build build --config Release
.\build\Release\MyAvatarEngine.exe
```

The CMake build fetches raylib 5.5 automatically and copies `assets/` and `data/`
next to the executable.
