# Fila do Whisper (01/12): 17 whisper-cli ao mesmo tempo (agentes retranscrevendo) somaram 41 GB em 31 GB de RAM e o PC travou
# trocando memória. Este controlador deixa só $vagas rodando (os mais antigos) e PAUSA os outros (NtSuspendProcess, sem matar);
# quando um termina, solta o próximo. Uso: powershell -File scripts/whisper-vez.ps1 [-vagas 3]   (fica rodando)
param([int]$vagas = 3)
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Pausa {
  [DllImport("ntdll.dll")] public static extern int NtSuspendProcess(IntPtr h);
  [DllImport("ntdll.dll")] public static extern int NtResumeProcess(IntPtr h);
}
'@
$pausados = @{}
while ($true) {
  $ps = Get-Process whisper-cli -ErrorAction SilentlyContinue | Sort-Object StartTime
  $i = 0
  foreach ($p in $ps) {
    try {
      if ($i -lt $vagas) { if ($pausados[$p.Id]) { [void][Pausa]::NtResumeProcess($p.Handle); $pausados.Remove($p.Id) } }
      else { if (-not $pausados[$p.Id]) { [void][Pausa]::NtSuspendProcess($p.Handle); $pausados[$p.Id] = $true } }
    } catch {}
    $i++
  }
  foreach ($k in @($pausados.Keys)) { if (-not ($ps | Where-Object Id -eq $k)) { $pausados.Remove($k) } }
  Start-Sleep -Seconds 1
}
