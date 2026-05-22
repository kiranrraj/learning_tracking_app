@echo off
:: Check for Administrator privileges
NET SESSION >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo Requesting Administrator privileges to start MongoDB...
    powershell -Command "Start-Process '%~dpnx0' -Verb RunAs"
    exit /b
)

echo Starting MongoDB service...
net start MongoDB
echo.
echo MongoDB service has been started and will run in the background.
pause
