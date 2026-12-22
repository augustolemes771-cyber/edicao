@echo off
if /i "%~1"=="oculto" goto painel
if /i "%~1"=="janela" goto painel
if not exist "%~dp0scripts\abrir-oculto.vbs" goto painel
rem Jeito normal: abre com a janela preta escondida. Registro em .painel\logs.
rem Para ver a janela ou o registro: "Painel - Ver janela e registro.bat".
rem Para abrir com a janela aparecendo: "Painel - Instalar e Abrir.bat" janela
start "" wscript.exe "%~dp0scripts\abrir-oculto.vbs"
exit
:semgit
echo Nao consegui instalar o Git. Instale em https://git-scm.com e abra este arquivo de novo.
set "CODIGO=11"
goto fim
:semnode
echo Nao consegui instalar o Node. Instale em https://nodejs.org e abra este arquivo de novo.
set "CODIGO=12"
goto fim
:falha
echo Nao consegui baixar o painel. Veja a mensagem acima.
set "CODIGO=13"
goto fim
:avisar
rem Aviso visivel na tela, sem parar a abertura (so quando a janela esta escondida).
if defined OCULTO start "" wscript.exe "%~dp0scripts\abrir-oculto.vbs" aviso %1
exit /b 0
rem As linhas de pontos deixam o trecho seguinte na mesma posicao da versao anterior deste arquivo:
rem uma janela aberta antes da troca continua lendo daqui quando o painel dela termina.
rem ....................................................................................
rem ....................................................................................
rem ....................................................................................
rem ....................................................................................
rem ....................................................................................
rem ....................................................................................
rem ....................................................................................
rem ..............................................................................
rem .....
if not errorlevel 1 exit
goto fim
:painel
chcp 65001 >nul
title Painel de Edicao
set "OCULTO="
set "CODIGO=0"
set "JANELA="
if /i "%~1"=="oculto" set "OCULTO=1"
rem Escondido: o que precisa de voce (instalar programa, entrar na conta) abre numa janela propria, visivel.
if defined OCULTO set "JANELA=start "Painel de Edicao" /wait cmd /c"
if defined OCULTO set "GIT_TERMINAL_PROMPT=0"
set "PASTA=%USERPROFILE%\edicao-painel"
set "PATH=%PATH%;C:\Program Files\Git\cmd;C:\Program Files\nodejs;%APPDATA%\npm"
where git >nul 2>&1
if errorlevel 1 (
  echo Instalando o Git...
  call :avisar programa
  %JANELA% winget install -e --id Git.Git --silent --accept-package-agreements --accept-source-agreements
)
where node >nul 2>&1
if errorlevel 1 (
  echo Instalando o Node.js...
  call :avisar programa
  %JANELA% winget install -e --id OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements
)
set "PATH=%PATH%;C:\Program Files\Git\cmd;C:\Program Files\nodejs;%APPDATA%\npm"
where git >nul 2>&1
if errorlevel 1 goto semgit
where node >nul 2>&1
if errorlevel 1 goto semnode
if not exist "%PASTA%\.git" (
  echo Baixando o painel...
  call :avisar baixar
  git clone -b claude/upbeat-pascal-lv0g2w https://github.com/augustolemes771-cyber/edicao.git "%PASTA%"
)
if not exist "%PASTA%\.git" goto falha
cd /d "%PASTA%"
git checkout claude/upbeat-pascal-lv0g2w
git pull --ff-only --autostash
powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\Painel de Edicao.lnk'); $s.TargetPath=$env:SystemRoot+'\System32\wscript.exe'; $s.Arguments=[char]34+'%PASTA%\scripts\abrir-oculto.vbs'+[char]34; $s.IconLocation=$env:SystemRoot+'\System32\imageres.dll,-68'; $s.WorkingDirectory='%PASTA%'; $s.Save()" >nul 2>&1
rem Avisa so quando ha o que instalar: primeira vez ou lista de componentes diferente da ultima instalacao.
set "INSTALADO=%PASTA%\.painel\logs\package-instalado.json"
if not exist "%PASTA%\.painel\logs" mkdir "%PASTA%\.painel\logs"
set "INSTALAR="
if not exist node_modules set "INSTALAR=1"
fc /b package.json "%INSTALADO%" >nul 2>&1
if errorlevel 1 set "INSTALAR=1"
if defined INSTALAR echo Instalando componentes, pode demorar alguns minutos...
if defined INSTALAR call :avisar componentes
rem Sempre confere as dependencias (Remotion, terminal embutido...): se nada mudou, o npm termina em segundos.
call npm install --no-audit --no-fund
if errorlevel 1 (echo AVISO: a instalacao dos componentes terminou com erro.) else copy /y package.json "%INSTALADO%" >nul
where claude >nul 2>&1
if errorlevel 1 (
  echo Instalando o Claude Code...
  call :avisar programa
  call npm i -g @anthropic-ai/claude-code
)
call claude auth status >nul 2>&1
if errorlevel 1 (
  echo Entre na sua conta do Claude. O navegador vai abrir...
  call :avisar login
  if defined OCULTO (%JANELA% claude auth login) else call claude auth login
)
echo.
if defined OCULTO goto servir
echo Abrindo o painel. Nao feche esta janela enquanto estiver editando.
node scripts\supervisor.mjs
goto fim
:servir
echo Abrindo o painel com a janela escondida.
(
  echo PAINEL DE EDICAO LIGADO
  echo.
  echo Fechar esta janela DESLIGA o painel.
  echo As mensagens ficam no registro: .painel\logs
) >con
set "PAINEL_JANELA_OCULTA=1"
node scripts\supervisor.mjs
set "CODIGO=%ERRORLEVEL%"
:fim
if defined OCULTO exit %CODIGO%
echo.
pause
