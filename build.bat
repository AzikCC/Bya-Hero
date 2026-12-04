@echo off
rem Compiles the app and the tests into a clean "out" folder.
cd /d "%~dp0"
if exist out rmdir /s /q out
mkdir out
if exist sources.txt del sources.txt
for /r src %%f in (*.java) do call :add "%%~f"
for /r test %%f in (*.java) do call :add "%%~f"
javac -encoding UTF-8 -d out @sources.txt
set "BUILD_ERR=%errorlevel%"
if exist sources.txt del sources.txt
if not "%BUILD_ERR%"=="0" (
    echo.
    echo [ERROR] Build failed! Check the errors above.
    pause
    exit /b %BUILD_ERR%
)
echo Build OK!
exit /b 0

:add
set "p=%~1"
setlocal enabledelayedexpansion
set "p=!p:\=/!"
echo "!p!">> sources.txt
endlocal
goto :eof
