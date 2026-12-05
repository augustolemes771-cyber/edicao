# Fila do Whisper (01/12): 17 whisper-cli ao mesmo tempo (agentes retranscrevendo) somaram 41 GB em 31 GB de RAM e o PC travou
# trocando memória. Este controlador deixa só $vagas rodando (os mais antigos) e PAUSA os outros (NtSuspendProcess, sem matar);
# quando um termina, solta o próximo.
# 02/12 (pedido do usuário: "não use mais que 95% da memória"): além das vagas, vigia a RAM. Acima de $memMax % de uso, pausa
# também os whisper-cli mais novos que estiverem rodando (um por vez) até a memória baixar; só solta um pausado quando o uso
# estiver abaixo de $memMax - 5. Vale para o transcrever.mjs e para o ads-literal, porque os dois chamam o whisper-cli.
# Com um whisper-server de pé (servidor das janelas, ~2,3 GB de VRAM), deixa uma vaga a menos para o whisper-cli.
# Uso: powershell -File scripts/whisper-vez.ps1 [-vagas 3] [-memMax 95]   (fica rodando)
param([int]$vagas = 3, [int]$memMax = 95)
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Pausa {
  [DllImport("ntdll.dll")] public static extern int NtSuspendProcess(IntPtr h);
  [DllImport("ntdll.dll")] public static extern int NtResumeProcess(IntPtr h);
}
'@
function Get-MemUso { $os = Get-CimInstance Win32_OperatingSystem; [int](100 - 100 * $os.FreePhysicalMemory / $os.TotalVisibleMemorySize) }
$pausados = @{}
while ($true) {
  $ps = @(Get-Process whisper-cli -ErrorAction SilentlyContinue | Sort-Object StartTime)
  # whisper-server (scripts/whisper-janela.py) prende ~2,3 GB de VRAM fora desta conta: com ele de pé, 1 vaga a menos (mínimo 1)
  $vagasCli = $vagas; if (Get-Process whisper-server -ErrorAction SilentlyContinue) { $vagasCli = [Math]::Max(1, $vagas - 1) }
  $uso = Get-MemUso
  $i = 0
  foreach ($p in $ps) {
    try {
      if ($i -lt $vagasCli) {
        # dentro das vagas: só solta se a memória permitir (o 1º da fila sempre roda, senão ninguém termina)
        if ($pausados[$p.Id] -and ($i -eq 0 -or $uso -lt ($memMax - 5))) { [void][Pausa]::NtResumeProcess($p.Handle); $pausados.Remove($p.Id); $uso = Get-MemUso }
      } else { if (-not $pausados[$p.Id]) { [void][Pausa]::NtSuspendProcess($p.Handle); $pausados[$p.Id] = $true } }
    } catch {}
    $i++
  }
  # memória estourando: pausa o mais novo que ainda roda (nunca o 1º), um por volta
  if ($uso -ge $memMax -and $ps.Count -gt 1) {
    $rodando = @($ps | Where-Object { -not $pausados[$_.Id] })
    if ($rodando.Count -gt 1) { $v = $rodando[-1]; try { [void][Pausa]::NtSuspendProcess($v.Handle); $pausados[$v.Id] = $true } catch {} }
  }
  foreach ($k in @($pausados.Keys)) { if (-not ($ps | Where-Object Id -eq $k)) { $pausados.Remove($k) } }
  Start-Sleep -Seconds 1
}
