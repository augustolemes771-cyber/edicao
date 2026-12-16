# Brief le-1312-sup04 (Letícia, suplementos 13/12, AD 04 = Rejuvex Ultra da Life In)

Ficha: entrada/lote1612/ficha-le-1312-sup04.txt (seção 102 de rot/le.md). Regras: biblioteca/temas/edicao-simples/regras-lote.md.
Mesmo roteiro de fe-1212-ad04 (Fernanda) e lo-0912-4 (Lorena), aprovados: mesma montagem (receitas copiadas para out/le-1312-sup04-*).

## O que a ficha pede e a decisão
- Headline "Rosto de m£x£rica velha? Veja isso agora", formato da captura 2026-12-07 215912 (tarja vermelha, texto branco, 1 linha),
  no centro do vídeo como na captura 2026-12-08 211520 (na emenda da tela dividida, y 960), só nos 3 primeiros segundos -> PNG sobreposto 0-3,0 s.
- "Coloca o vídeo que está na parte de cima desse vídeo por 8 segundos" (ssstik.io_1796776329279) enquanto ela aponta pra cima ->
  tela dividida com a ilustração de cima (crop 400:352:88:0, sem áudio) de 0 a 12,55 s do bruto = 0-9,0 s do final (fim da frase
  "acabando com a sua beleza?"; 8 s exatos cortaria a frase).
- Produto: ela não mostra em nenhum quadro -> B-roll mockup do Rejuvex Ultra sem fundo, flutuando, 5 s, sem tela dividida, sem fundo
  branco, a partir de "esse Rejuvex Ultra aqui" (1:18,9-1:23,9 do final), canto de cima à direita.
- Seta para o botão laranja até o fim: padrão do montar-ads, entra em "Então, se o link..." (2:09,4 do final). Legenda vermelha padrão,
  1,1x, cortes de pausa; legenda do CTA desviada da seta.
- Música: suplemento = produto físico (regra 13), sem trilha; roteiro não pede música; _musica = "Espresso - Sabrina Carpenter" (a mesma dos
  outros Rejuvex do lote), pendência não bloqueante para confirmar.

## Bruto
- public/projetos/le-1312-sup04/bruto.mov: 1080x1920, 30 fps CFR (convertido 13:14 pela sessão principal), 175,9 s, uma tomada só com 1 erro
  ("Fica aquela sensação de que... Errei." 36,6-40,7 s -> cortada). Gancho 0-15 s em close com o celular na mão; resto sentada na cadeira.
- Whisper adiantado até 1,7 s -> legenda por alinhamento forçado MMS_FA; "o link" (165,2) e 2º "cabelo" (140,3) são alucinações.

## Arquivos
- Plano: src/projetos/le-1312-sup04/plano-ad.json (_avisos com todas as provas, _pendenciasUsuario).
- Montagem: `python scripts/gpu-vez.py -- python out/le-1312-sup04-montar.py --saida out/le-1312-sup04-final-base.mp4` e
  `python scripts/gpu-vez.py -- python out/le-1312-sup04-sobrepor.py sobrepor` -> out/le-1312-sup04-final.mp4.
  Remontagem: usar ESTES dois (o montar-ads direto perde as correções de legenda, a headline e o pote).
