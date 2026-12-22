@echo off
setlocal
cd /d "%~dp0"
node -e "require('node:sqlite')" >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 LTS from https://nodejs.org/ then reopen Start-Windows.cmd
 pause
 exit /b 1
)
echo PU Waly - Local preview. Never share the owner token.
node backend/local.mjs --open
pause
