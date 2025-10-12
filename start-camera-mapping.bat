@echo off
echo Starting Camera Mapping System...
echo.

echo Starting Python server...
start "Camera Mapping Server" cmd /k "python camera_mapping_server.py"

echo Waiting 3 seconds for server to start...
timeout /t 3 /nobreak >nul

echo Starting Next.js frontend...
start "Frontend" cmd /k "npm run dev"

echo.
echo Both servers are starting...
echo - Python server: http://localhost:5000
echo - Frontend: http://localhost:3000
echo.
echo Press any key to exit this window...
pause >nul
