@echo off
cd /d "%~dp0"
py -3.12 -m venv .venv || goto fail
.venv\Scripts\python.exe -m pip install -r requirements.txt || goto fail
.venv\Scripts\python.exe motion.py setup || goto fail
echo Ready. Open studio.cmd to enter a prompt or drop a video onto it.
pause
exit /b 0
:fail
echo Setup failed. Check Python 3.12 x64, your connection and the error above.
pause
exit /b 1
