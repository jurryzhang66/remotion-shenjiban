@echo off
title Remotion Studio
cd /d "%~dp0"
echo ============================================
echo   Remotion Studio starting...
echo   Dir: %CD%
echo   Browser: http://localhost:5273
echo   Press Ctrl+C to stop
echo ============================================
echo.
call npm run dev
echo.
echo Studio stopped. Press any key to close...
pause >nul
