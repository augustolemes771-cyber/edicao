# Brief de le-1312-sup05 (Letícia, suplementos 13/12, AD 05 - Magnésio Active 7 da Revita Beauty)

Fonte: entrada/lote1612/ficha-le-1312-sup05.txt + biblioteca/temas/edicao-simples/regras-lote.md (formato: simples, com B-roll do produto sem fundo).
Modelo seguido: le-1212-ad04 (mesmo AD, mesma criadora, aprovado pelo verificador).

## O que a ficha pede e a decisão
- Copy: tudo gravado; 3 tomadas erradas cortadas (fica a última): "Muitas dessas versões mais baratas, errei." (bruto 63,76-66,62),
  "E essa é uma forma... Errei." (74,00-75,95), "escolher só pelo preço, gente." (101,30-103,74).
- Legenda: formato da captura 2026-12-04 114837 (branca, borda preta, marcação vermelha) = estiloLegenda "vermelho", no meio abaixo do queixo.
- Roupa (pedido à criadora): gancho de roupa normal (blusa marrom, 0-7 s) e parte de especialista com camisa social clara listrada: atendido.
- Produto: a criadora não mostra o pote em nenhum quadro (folha a cada 3 s e a 2 fps em 120-129 s) -> B-roll do pote SEM FUNDO
  (magnesio-active-7-sem-fundo.png), sem tela dividida, canto de cima à direita, de "esse produto aqui" (bruto 121,21 s; final 93,13 s,
  mesmo quadro da troca da legenda) até o fim. Sobreposto com alfa depois do montar-ads (out/le-1312-sup05-sobrepor.py).
- Seta laranja apontando para o botão, do CTA ("Já deixei o link aqui embaixo", final 127,8 s) até o fim.
- Headline: o roteiro não pede -> sem headline.
- Música (regra 13): produto físico (cápsulas) -> sem música no criativo; ficha e ref não pedem música ->
  `_musica` = "Espresso - Sabrina Carpenter" (a mesma dos outros ADs do Magnésio Active 7 do lote 1612), só no nome do arquivo.
- Padrão: cortes de pausa pela fala, 1,1x, áudio normalizado.

## Técnica
- Transcrição: grafia ("porta-comprimidos", "num pote só"), alinhamento forçado MMS_FA (Whisper adiantado, mediana 0,38 s).
- silencios.json refeito (receita le-1212-ad04) + manter nas bordas que comiam /s/ ("dentes", "Só", "Se ele") e o fim de "gente".
- Bruto convertido para 30 fps pelo principal: áudio idêntico ao anterior (correlação 0,99998, deslocamento 0), transcrição válida.
- Render pela fila: `python scripts/gpu-vez.py -- python scripts/montar-ads.py le-1312-sup05 --saida out/le-1312-sup05-final-base.mp4`
  e `python scripts/gpu-vez.py -- python out/le-1312-sup05-sobrepor.py` -> out/le-1312-sup05-final.mp4.
- Remontar exige refazer a sobreposição e o portão.
