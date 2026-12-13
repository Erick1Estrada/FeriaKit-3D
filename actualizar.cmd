@echo off
setlocal
cd /d "%~dp0"
rem Este archivo solo actualiza una copia limpia de main. No hace push ni borra archivos.
git rev-parse --is-inside-work-tree >nul 2>&1 || goto fallo
for /f "delims=" %%b in ('git branch --show-current') do set "rama=%%b"
if not "%rama%"=="main" goto pausa
for /f "delims=" %%i in ('git status --porcelain') do goto pausa
git fetch origin main || goto fallo
git merge --ff-only FETCH_HEAD || goto fallo
for /f %%i in ('git rev-parse HEAD') do set "local=%%i"
for /f %%i in ('git rev-parse FETCH_HEAD') do set "remoto=%%i"
if not "%local%"=="%remoto%" goto pausa
echo Version de main comprobada con GitHub:
git log -1 --oneline
pause
exit /b 0
:pausa
echo Revisa tu rama y tus cambios con git status. Abre main limpia y vuelve a intentar.
echo Si tienes commits locales, conserva tu trabajo en una rama y consulta a Erick.
pause
exit /b 1
:fallo
echo No se pudo sincronizar. Verifica que clonaste el repositorio, tu conexion y tus permisos.
pause
exit /b 1
