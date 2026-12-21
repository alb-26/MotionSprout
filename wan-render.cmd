@echo off
cd /d "%~dp0"
py -3 wan.py render
if errorlevel 1 echo Check the error above. First run wan-setup.cmd with internet access.
pause
