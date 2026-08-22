@echo off
chcp 65001 >nul
title Informe de Servicio — servidor local
cd /d "%~dp0"

echo ============================================================
echo   INFORME DE SERVICIO - MODO PORTABLE (Windows)
echo ============================================================
echo.

if exist "dist\index.html" goto servir
echo [!] No se encontro la carpeta "dist" con la aplicacion compilada.
echo     Si tienes el proyecto completo, ejecuta primero:
echo         npm install
echo         npm run build
echo.
pause
exit /b 1

:servir
echo Abriendo la aplicacion en tu navegador...
start "" "http://localhost:4173"
echo.
echo   Servidor local : http://localhost:4173
echo   Cierra esta ventana para detener la aplicacion.
echo   Consejo: dentro de la app pulsa "Instalar app" para tenerla
echo   en el menu Inicio de Windows.
echo.

where npx >nul 2>nul
if %errorlevel%==0 (
  npx --yes serve dist -l 4173
  goto fin
)

where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 4173 --directory dist
  goto fin
)

echo [!] No se encontro Node.js (npx) ni Python en este equipo.
echo     Instala Node.js LTS desde https://nodejs.org y vuelve a
echo     ejecutar este archivo.
echo.
pause
exit /b 1

:fin
