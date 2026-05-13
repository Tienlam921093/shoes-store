@echo off
REM Language: Windows Batch. Tools/Frameworks/Libraries: PowerShell, Docker Desktop, Node.js, npm.

set SCRIPT_DIR=%~dp0
powershell -ExecutionPolicy Bypass -File "%SCRIPT_DIR%start-demo.ps1"
pause
