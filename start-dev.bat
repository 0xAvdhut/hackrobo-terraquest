@echo off
echo Starting Matrix Recon Unit Test Development Environment...
echo.

echo [1/2] Starting Flask Server (Port 5000)...
start "Flask Server" cmd /k "cd /d %~dp0 && python server.py"

echo [2/2] Starting Next.js Frontend (Port 3000)...
start "Next.js Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo Both servers are starting...
echo Flask Server: http://localhost:5000
echo Next.js Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
