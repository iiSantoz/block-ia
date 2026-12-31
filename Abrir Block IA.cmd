@echo off
title Block IA
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Falta o Node.js. Instale em https://nodejs.org e abra este arquivo de novo.
  pause
  exit /b 1
)
if not exist node_modules call npm install
rem navegador.local guarda o caminho do navegador desta maquina; sem ele, abre no padrao
if exist navegador.local set /p BROWSER=<navegador.local
call npm run dev -- --open
pause
