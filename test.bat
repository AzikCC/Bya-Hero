@echo off
rem Builds, then runs all tests.
cd /d "%~dp0"
call build.bat
if errorlevel 1 exit /b %errorlevel%
java -cp out com.byahero.TestRunner
set "TEST_ERR=%errorlevel%"
echo.
pause
exit /b %TEST_ERR%
