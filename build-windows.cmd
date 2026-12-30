@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Node.js 22 LTS or newer is required. & pause & exit /b 1)
where cargo >nul 2>&1 || (echo Rust MSVC toolchain is required. & pause & exit /b 1)
call npm ci
if errorlevel 1 goto failed
call npm run desktop:build
if errorlevel 1 goto failed
echo.
echo Installer is in src-tauri\target\release\bundle\nsis\
pause
exit /b 0
:failed
echo Build failed. Check the errors above and README prerequisites.
pause
exit /b 1
