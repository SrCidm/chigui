@echo off
rem Starts the app. Add "all" to start the optional cloud backend too: start.bat all
chcp 65001 >nul
cd /d "%~dp0"

where bun >nul 2>nul || (echo Bun is missing. Install it from https://bun.sh & pause & exit /b 1)

if /i not "%~1"=="all" goto app
if not exist backend\.env (echo backend\.env is missing. Copy backend\.env.example and fill it in. & pause & exit /b 1)
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
if not exist backend\venv %PY% -m venv backend\venv || (echo Python 3.11 or newer is missing. & pause & exit /b 1)
backend\venv\Scripts\python -m pip install -q -r backend\requirements.txt || (pause & exit /b 1)
start "Chigui API" /d "%~dp0backend" cmd /k "venv\Scripts\python -m uvicorn app.main:app --reload --port 8000"
echo API: http://localhost:8000/docs

:app
cd frontend
call bun install || (pause & exit /b 1)
echo App: http://localhost:3000
call bun run dev
