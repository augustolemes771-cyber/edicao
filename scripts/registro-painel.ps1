# Mostra ao vivo o registro do Painel de Edicao. Fechar esta janela NAO desliga o painel.
#   J = mostra ou esconde a janela preta do painel    B = abre o registro no Bloco de Notas    S = sair
param([int]$AlternarJanela = 0, [switch]$SoMostrarCaminho)
$raiz = Split-Path -Parent $PSScriptRoot
$logs = Join-Path $raiz '.painel\logs'

if ($AlternarJanela) {
  # Roda num processo escondido a parte: gruda na janela do painel so para mostrar ou esconder.
  Add-Type -Namespace M4 -Name Jan -MemberDefinition @'
[DllImport("kernel32.dll")] public static extern bool FreeConsole();
[DllImport("kernel32.dll")] public static extern bool AttachConsole(uint pid);
[DllImport("kernel32.dll")] public static extern IntPtr GetConsoleWindow();
[DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
'@
  [void][M4.Jan]::FreeConsole()
  if (-not [M4.Jan]::AttachConsole([uint32]$AlternarJanela)) { exit 2 }
  $h = [M4.Jan]::GetConsoleWindow()
  if ($h -eq [IntPtr]::Zero) { exit 3 }
  if ([M4.Jan]::IsWindowVisible($h)) { [void][M4.Jan]::ShowWindow($h, 0); $r = 11 }
  else {
    # Duas vezes: o Windows ignora o primeiro pedido quando este processo nasceu escondido.
    [void][M4.Jan]::ShowWindow($h, 5); [void][M4.Jan]::ShowWindow($h, 5); [void][M4.Jan]::SetForegroundWindow($h)
    $r = 10
  }
  [void][M4.Jan]::FreeConsole()
  exit $r
}

# De onde veio o painel que esta no ar: do atalho (escondido), do escritorio virtual ou do jeito antigo (janela)?
function Achar-Painel {
  $todos = Get-CimInstance Win32_Process -Filter "Name='node.exe' OR Name='cmd.exe'"
  foreach ($s in ($todos | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match 'scripts[\\/]supervisor\.mjs' })) {
    $pai = $todos | Where-Object { $_.ProcessId -eq $s.ParentProcessId -and $_.Name -eq 'cmd.exe' }
    if ($pai -and $pai.CommandLine -match [regex]::Escape($raiz) -and $pai.CommandLine -match 'oculto') { return @{ tipo = 'oculto'; id = $s.ProcessId } }
    if ($pai) { $antigo = @{ tipo = 'janela'; id = $s.ProcessId } } else { $antigo = @{ tipo = 'escritorio'; id = $s.ProcessId } }
  }
  return $antigo
}

$p = Achar-Painel
$doAtalho = Get-ChildItem $logs -Filter 'painel-*.log' -ErrorAction SilentlyContinue | Sort-Object Name | Select-Object -Last 1
$doEscritorio = Get-Item (Join-Path $env:TEMP 'escritorio-virtual\edicao.log') -ErrorAction SilentlyContinue
$arq = $null
if ($p.tipo -eq 'oculto') { $arq = $doAtalho; $estado = 'O painel esta ligado, com a janela escondida.' }
elseif ($p.tipo -eq 'escritorio') { $arq = $doEscritorio; $estado = 'O painel esta ligado pelo escritorio virtual, sem janela.' }
elseif ($p.tipo -eq 'janela') { $estado = 'O painel esta ligado com a janela preta aparecendo. As mensagens estao nela, nao em arquivo.' }
else { $arq = @($doAtalho, $doEscritorio) | Where-Object { $_ } | Sort-Object LastWriteTime | Select-Object -Last 1; $estado = 'O painel esta desligado. Este e o registro da ultima vez.' }
if ($SoMostrarCaminho) { "$($p.tipo)|$($arq.FullName)"; exit }

$Host.UI.RawUI.WindowTitle = 'Registro do Painel de Edicao'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Write-Host $estado -ForegroundColor Cyan
Write-Host 'Fechar esta janela de registro nao desliga o painel.' -ForegroundColor Cyan
if ($p.tipo -eq 'oculto') { Write-Host 'Teclas: J = mostrar ou esconder a janela do painel | B = Bloco de Notas | S = sair' -ForegroundColor Yellow }
else { Write-Host 'Teclas: B = Bloco de Notas | S = sair' -ForegroundColor Yellow }
if ($arq) { Write-Host "Arquivo: $($arq.FullName)`n" -ForegroundColor DarkGray } else { Write-Host "`nNenhum registro em arquivo ainda. Ele comeca na proxima vez que o painel abrir." }

$leitor = $null
if ($arq) {
  $fs = New-Object IO.FileStream($arq.FullName, 'Open', 'Read', 'ReadWrite, Delete')
  if ($fs.Length -gt 40000) { [void]$fs.Seek(-40000, 'End') }
  $leitor = New-Object IO.StreamReader($fs, [Text.Encoding]::UTF8)
}
while ($true) {
  if ($leitor) { $t = $leitor.ReadToEnd(); if ($t) { Write-Host $t -NoNewline } }
  while ([Console]::KeyAvailable) {
    $k = [Console]::ReadKey($true).Key
    if ($k -eq 'S') { exit }
    if ($k -eq 'B' -and $arq) { Start-Process notepad.exe -ArgumentList "`"$($arq.FullName)`"" }
    if ($k -eq 'J' -and $p.tipo -eq 'oculto') {
      $r = Start-Process powershell.exe -WindowStyle Hidden -Wait -PassThru -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`" -AlternarJanela $($p.id)"
      if ($r.ExitCode -eq 10) { Write-Host "`n[Janela do painel aparecendo. CUIDADO: fechar aquela janela desliga o painel. J esconde de novo.]" -ForegroundColor Yellow }
      elseif ($r.ExitCode -eq 11) { Write-Host "`n[Janela do painel escondida.]" -ForegroundColor Yellow }
      else { Write-Host "`n[Nao consegui mostrar a janela: o painel pode ter sido desligado.]" -ForegroundColor Red }
    }
  }
  Start-Sleep -Milliseconds 400
}
