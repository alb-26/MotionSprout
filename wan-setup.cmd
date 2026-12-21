@echo off
cd /d "%~dp0"
echo Downloads approximately 4.2 GB of model files and the CPU runtime.
py -3 wan.py setup
if errorlevel 1 echo Setup failed. Check the message above.
pause
