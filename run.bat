@echo off
rem Builds, then starts the website at http://localhost:8080/board
cd /d "%~dp0"
call build.bat
if errorlevel 1 exit /b %errorlevel%
java -cp out com.byahero.Main
if errorlevel 1 (
    echo.
    echo [ERROR] Server failed to start.
    echo If port 8080 is already in use, close the old ByaHero window or run: taskkill /F /IM java.exe
    pause
    exit /b 1
)
