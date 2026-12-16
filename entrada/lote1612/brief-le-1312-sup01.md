# Brief de le-1312-sup01 (Letícia, suplementos 13/12, AD 01 = Mounjarin Psyllium)

Regras: biblioteca/temas/edicao-simples/regras-lote.md (todas) + skill editar-video. Ficha: entrada/lote1612/ficha-le-1312-sup01.txt.
Formato: AD simples + "Com fotos e headline" + "Com efeito sonoro" (ronco da ref). Mesmo roteiro e mesmos arquivos de
fe-1212-ad01 / v1212-ad01 (ref ssstik.io_1796772710815, captura de tela 2026-12-07 215912).

## Decisões
- Bruto: 128 s, criadora de frente, 1 tomada (ads-literal: só a repetição paralela da copy "me ajudou... Ele me ajudou").
  Original 47 fps tremido; convertido para 30 fps pela sessão principal (bruto-original.mov guardado).
- Corte: "Amiga," do início (fora da copy); pausas e respiração pelo nível da fala; 1,1x; bordas medidas com manter.
- Legenda: vermelho padrão abaixo do queixo; tempos por alinhamento forçado MMS_FA (Whisper adiantava até 2,9 s no gancho).
- Headline "Gases que cheiram 🥚🥚 podres!" 1 linha, caixa vermelha, acima da cabeça, 0-3,0 s.
- Foto 1 (intestino) + ronco da ref (sem voz) a partir do fim de "ronca assim?", na pausa gravada em que ela aponta pra cima:
  foto 3,1 s, som 3,0 s (0,3 na pausa; 0,12 por baixo de "E as suas", regra 10).
- Foto 2 (barriga estufada) maior, na pausa depois de "marcam assim?" em que ela aponta: 2,3 s (máx. 3 s). Sem tela dividida.
- Produto: ela não mostra o pote -> B-roll Mounjarin Psyllium etron SEM FUNDO flutuando, canto de cima à direita, 5 s a partir
  de "Mounjarin" (sobreposição com alfa: out/le-1312-sup01-sobrepor.py).
- Seta laranja do CTA de "Então, se o link" até o fim; legenda do CTA deslocada para a direita onde a seta tapava a 1ª letra
  (out/le-1312-sup01-montar.py, roda o montar-ads sem alterá-lo).
- Música (regra 13): produto físico -> sem trilha; roteiro/ref não pedem; _musica "Espresso - Sabrina Carpenter" (a do lote).

## Montagem (pela fila da placa)
    python scripts/gpu-vez.py -- python out/le-1312-sup01-montar.py --saida out/le-1312-sup01-final-base.mp4
    python scripts/gpu-vez.py -- python out/le-1312-sup01-sobrepor.py      # -> out/le-1312-sup01-final.mp4
    python scripts/conferir-ad.py le-1312-sup01 --transcrever
