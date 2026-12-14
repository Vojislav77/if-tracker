@echo off
cd /d "%~dp0"
if exist "release\IF-Tracker-Portable.exe" (
  start "" "release\IF-Tracker-Portable.exe"
  exit /b 0
)
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
)
if not exist "dist-electron\main.js" (
  echo Building application...
  call npm run build
)
start "" /b npm run start:fast
