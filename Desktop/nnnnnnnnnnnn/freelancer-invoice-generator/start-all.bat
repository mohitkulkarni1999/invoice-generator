@echo off
echo.
echo =====================================================
echo  Starting Freelancer Invoice Generator (Full Stack)
echo =====================================================
echo.

REM Start Backend in new window
echo Starting Backend Server...
start "Invoice Generator - Backend" cmd /k "cd backend && start-dev.bat"

REM Wait 3 seconds
timeout /t 3 /nobreak > nul

REM Start Frontend in new window
echo Starting Frontend Server...
start "Invoice Generator - Frontend" cmd /k "cd frontend && start-dev.bat"

echo.
echo =====================================================
echo  Both servers are starting in separate windows
echo =====================================================
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:3000
echo =====================================================
echo.
echo Press any key to exit this window...
pause > nul
