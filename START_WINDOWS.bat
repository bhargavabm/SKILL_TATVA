@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (set "PYTHON=python") else (set "PYTHON=py")
%PYTHON% -c "import http.server" || (echo Install Python 3 to run the localhost demo. & pause & exit /b 1)
start "" http://localhost:8000/index.html
%PYTHON% -m http.server 8000 --bind 127.0.0.1
pause
