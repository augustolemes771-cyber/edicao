# Receita: AD texto + música, sem fala (le-1312-ad01..05, lote 1412)

Feita no le-1312-ad01 (14/12). O montar-ads/conferir-ad não servem: o montar-ads corta pelo nível da FALA, acelera 1,1x e queima
legenda; o conferir-ad transcreve e compara com a copy (sem fala = reprova certa, e o Whisper alucina "Amém"/"Legenda por...").

## Passos
1. NÃO copie o script: rode o mesmo `out/le-1312-ad01-texto-musica.py` com parâmetros (só lê/escreve arquivos do `--proj`):
   `python scripts/gpu-vez.py -- python out/le-1312-ad01-texto-musica.py --proj <p> --de A --ate B --musica <mp3> [--mus-de 0]
   --linhas "linha 1|linha 2" --emoji "✨"` (sem emoji: `--emoji ""`). Músicas em `public/projetos/le-1312-musicas/`:
   ad02/ad04 = `som-lumaburle.mp3`, ad03/ad05 = `luxury.mp3`. Saída: `out/<p>-final.mp4`, `out/<p>-headline.png`, `out/<p>-seta.ass`.
2. Escolha dos 15 s: `python out/le-1312-ad01-movimento.py public/projetos/<p>/bruto.mov` (vel., tremida e nitidez por segundo
   + melhores janelas de 15 s) e LEIA a folha do bruto (`fps=1,scale=180:-1,tile=8x4`) e uma folha a 4 qps dos 4 s finais:
   termine num plano nítido, prefira o movimento que o roteiro pede (ad01: pan lento esq.->dir. = 0-15 s).
3. Headline (estilo ref-lumaburle, quadros lidos): uma frase, minúsculas como no roteiro, branca, sem caixa, Segoe UI BOLD,
   2 linhas centradas (quebre perto do meio), fonte calculada sozinha para a linha mais longa ocupar ~79% da largura
   (`--largura 0.79`; ref = 440/540; ad01 deu 48 px, 831 px = 77%), centro do bloco em y=495/1920, entrelinha 1,26 x fonte,
   emoji colorido (seguiemj, PNG transparente) no fim da 2ª linha; sombra dupla (larga suave + curta) para ler em fundo claro.
   Antes do render: `... --png-so` e sobreponha num quadro do bruto para conferir legibilidade.
4. Seta: a MESMA do montar-ads (forma ASS, laranja &H00168CFF, contorno branco, x 150, pulsa 1430/1470 a cada 0,4 s),
   do 0 ao fim (sem fala não há CTA; o roteiro pede até o final).
5. Som: áudio original fora; música a partir de `MUS_DE` (LUXURY tem energia igual desde 0 s), fade-in 0,05 s, fade-out 0,8 s,
   `loudnorm I=-14 TP=-1.5 LRA=11`, 48 kHz AAC 192k. Vídeo: 1080x1920, 30 fps, h264_nvenc p5 cq 20, sem metadados.
6. Render pela fila (comando do passo 1, ~5 s).
7. Conferência própria (no lugar do portão): ffprobe (1080x1920, 30/1, nb_frames = 30 x dur, 1 faixa de áudio aac 48k);
   `ebur128=peak=true` (I -14 +-1, true peak <= -1,5); `silencedetect n=-45dB:d=0.3` e `freezedetect/blackdetect` vazios;
   correlação de envelope (RMS 50 ms) final x música > 0,9 e final x áudio original ~0; folha do final 1 qps com tempo
   (texto em todos os quadros, seta em todos, sem legenda) e quadro cheio do início e do fim. Sem laudo do conferir-ad:
   o principal entrega com essa conferência citada (avisar o verificador).
8. `src/projetos/<p>/plano-ad.json` só como registro (`_formato`, `_roteiro`, `_copy`, `trecho`, `musica`, `_pendenciasUsuario`
   musicas-nao-baixadas). ad05: a criadora gravou diferente (sem temperos para repor): edite o que gravou e cite no relatório.
