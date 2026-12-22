@echo off
start "Registro do Painel de Edicao" powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\registro-painel.ps1"
exit
