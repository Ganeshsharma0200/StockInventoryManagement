@echo off
REM Stock Manager - Quick Setup Script for Windows

echo.
echo =========================================================
echo    Stock Manager - Inventory Management App
echo            Quick Setup Script
echo =========================================================
echo.

REM Check Node.js
echo [*] Checking prerequisites...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [-] Node.js is not installed. Please install Node.js 16+
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo [+] Node.js: %NODE_VERSION%

where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [-] npm is not installed. Please install npm
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo [+] npm: %NPM_VERSION%

REM Check Expo CLI
where expo >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] Expo CLI not found. Installing...
    call npm install -g expo-cli
) else (
    echo [+] Expo CLI installed
)

echo.
echo [*] Installing dependencies...
call npm install

echo.
echo [*] Setting up environment...
if not exist ".env.local" (
    echo [*] Creating .env.local from .env.example...
    copy .env.example .env.local
    echo [+] Created .env.local
    echo.
    echo [!] Please edit .env.local with your Firebase credentials:
    echo    - EXPO_PUBLIC_FIREBASE_API_KEY
    echo    - EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
    echo    - EXPO_PUBLIC_FIREBASE_PROJECT_ID
    echo    - EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
    echo    - EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
    echo    - EXPO_PUBLIC_FIREBASE_APP_ID
) else (
    echo [+] .env.local already exists
)

echo.
echo =========================================================
echo              Setup Complete!
echo =========================================================
echo.
echo Next steps:
echo 1. Edit .env.local with your Firebase credentials
echo 2. Run: npm start
echo 3. Choose platform:
echo    * Press 'a' for Android
echo    * Press 'i' for iOS
echo    * Press 'w' for Web
echo.
echo Documentation:
echo    * README.md - Overview and features
echo    * SETUP.md - Detailed setup guide
echo    * FEATURES.md - Advanced features
echo.
pause
