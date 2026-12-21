@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  echo Run setup.cmd first.
  pause
  exit /b 1
)
if "%~1"=="" (
  .venv\Scripts\python.exe motion.py text
) else (
  .venv\Scripts\python.exe motion.py video "%~f1"
)
pause
