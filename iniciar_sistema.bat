@echo off
set "APP_DIR=C:\Users\Renan Ramos\Documents\WebApp Pneus"
set "BACKEND_DIR=%APP_DIR%\backend"
set "PYTHON_EXE=%BACKEND_DIR%\.venv\Scripts\python.exe"
set "PORT=5173"

cd /d "%BACKEND_DIR%"

powershell.exe -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if %errorlevel%==0 exit /b 0

if not exist "%PYTHON_EXE%" (
    echo Python do ambiente virtual nao encontrado:
    echo "%PYTHON_EXE%"
    exit /b 1
)

"%PYTHON_EXE%" -m uvicorn main:app --host 0.0.0.0 --port 5173
