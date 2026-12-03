@echo off
setlocal
set ROOT_DIR=%~dp0..
echo Running Breakup Department test suites from %ROOT_DIR%
call npm --prefix "%ROOT_DIR%\server" test
if %ERRORLEVEL% neq 0 exit /b %ERRORLEVEL%
