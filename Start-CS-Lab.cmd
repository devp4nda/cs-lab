@echo off
setlocal
cd /d "%~dp0"
title C/S Lab - Local Preview

if not exist "%~dp0serve.mjs" goto incomplete
if not exist "%~dp0dist\index.html" goto incomplete

set "CSLAB_NODE="
for /f "delims=" %%N in ('where.exe node.exe 2^>nul') do if not defined CSLAB_NODE set "CSLAB_NODE=%%N"
if not defined CSLAB_NODE if exist "%ProgramFiles%\nodejs\node.exe" set "CSLAB_NODE=%ProgramFiles%\nodejs\node.exe"
if not defined CSLAB_NODE if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "CSLAB_NODE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not defined CSLAB_NODE if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "CSLAB_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not defined CSLAB_NODE goto missingnode

echo Starting C/S Lab...
echo Your browser will open when the app is ready.
echo.
"%CSLAB_NODE%" "%~dp0serve.mjs" --open
if errorlevel 1 goto failed
exit /b 0

:incomplete
echo The C/S Lab files are incomplete.
echo Extract the entire production ZIP before running this launcher.
echo Keep Start-CS-Lab.cmd, serve.mjs, and the dist folder together.
goto failed

:missingnode
echo Node.js was not found on this computer.
echo Install Node.js 18 or newer from https://nodejs.org and try again.
echo The future hosted app does not require Node.js.

:failed
echo.
echo Please share the message above if the app still does not open.
pause
exit /b 1
