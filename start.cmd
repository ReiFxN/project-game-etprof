@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to run this game.
  echo Install it from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)

set OPEN=1
node serve.js 8080
pause