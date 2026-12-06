@echo off
rem Author: Zhang Bowen | Student ID: 24001010511 | Date: 2026-11-19
rem One-click start for backend service. Works from any current directory.

chcp 65001 >nul

rem Change to the backend folder next to this script (%~dp0 = script directory)
cd /d "%~dp0backend"

echo ========================================
echo   Homework Backend Service
echo   Command: npm start
echo   URL:     http://localhost:8511/
echo ========================================
echo.

rem Keep consistent with scripts.start in package.json
call npm start

echo.
echo [Service stopped] Press any key to close...
pause
