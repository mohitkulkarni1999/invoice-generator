@echo off
echo ========================================
echo  Restarting Backend Server
echo ========================================
echo.

echo Stopping any running Node processes...
taskkill /F /IM node.exe 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Backend stopped successfully.
    timeout /t 2 /nobreak >nul
) else (
    echo No backend process was running.
)

echo.
echo Starting backend server...
start "Invoice Backend" cmd /k "npm run dev"

echo.
echo ========================================
echo  Backend server is starting...
echo  Check the new window for status
echo ========================================
echo.
pause
