@echo off
echo === Building sticky-note ===

echo.
echo [1/4] Building frontend...
call npm run build
if %errorlevel% neq 0 goto error

echo.
echo [2/4] Packaging electron...
call npx electron-builder --win --dir
if %errorlevel% neq 0 goto error

echo.
echo [3/4] Fixing exe icons...
call node fix-icons.js
if %errorlevel% neq 0 goto error

echo.
echo [4/4] Building NSIS installer...
call npx electron-builder --win --prepackaged release/win-unpacked
if %errorlevel% neq 0 goto error

echo.
echo === Build complete! ===
echo Installer: release\便签 Setup 1.0.0.exe
goto end

:error
echo.
echo === Build failed! ===
exit /b 1

:end
