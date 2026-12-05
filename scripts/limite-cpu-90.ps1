# Limite de uso para sobrar para o sistema (pedido do usuÃ¡rio 01/12: "limite o uso a 95%"). A cada 2 s, os processos pesados da
# ediÃ§Ã£o (ffmpeg, python, whisper-cli, node) ficam com 30 das 32 linhas do processador e prioridade abaixo do normal (~94%).
# Uso: powershell -File scripts/limite-cpu.ps1   (fica rodando; pare com Stop-Process no PID dele)
$n = [Environment]::ProcessorCount; $livres = 3
$mask = [IntPtr]([long]([math]::Pow(2, $n - $livres) - 1))
while ($true) {
  Get-Process ffmpeg, ffprobe, python, whisper-cli, node -ErrorAction SilentlyContinue | ForEach-Object {
    try { if ($_.ProcessorAffinity -ne $mask) { $_.ProcessorAffinity = $mask }
          if ($_.PriorityClass -ne 'BelowNormal') { $_.PriorityClass = 'BelowNormal' } } catch {}
  }
  Start-Sleep -Seconds 2
}

