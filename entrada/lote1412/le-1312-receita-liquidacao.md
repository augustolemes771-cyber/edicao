# Receita de estilo — le-1312-ad07 a ad11 ("liquidação relâmpago", potes de vidro com tampa de bambu)

Feita no le-1312-ad07 (14/12, portão APROVADO). Os ad08-11 seguem IGUAL; só o gancho muda.

## Roteiro
- Vale `entrada/lote1412/le-1312-roteiro.md` (FISICO - LETICIA, 13/12, AD NN), não a ficha (casou Mounjar Natural por engano).
- A criadora MOSTRA o pote o vídeo todo: sem B-roll, sem tela dividida.
- Repetição "esses potes herméticos com tampa de bambu" (gancho + corpo) é a copy: `manter`/fica, não é tomada.

## Headline
- Texto do roteiro, exatamente: `Entrou na mega liquidação` (sem caixa alta forçada, sem emoji), 1 linha.
- Plano: `"headline": {"linhas": ["Entrou na mega liquidação"], "de": 0, "ate": <fim do bruto>, "y": 330}`
  (estilo TikTok do montar-ads: tarja amarela, texto preto, Arial 62), do começo ao fim.
- A ref @funcionalis_ NÃO tem headline nem nenhum texto queimado.

## Legenda
- A ref `public/projetos/le-1312-musicas/ref-funcionalis.mp4` (10,08 s, 1080x1920) foi lida a 2 fps e a cada 6 quadros:
  NENHUM texto na tela (legenda provavelmente automática do app, não vem no arquivo). Sem formato para copiar => padrão do lote:
  `"estiloLegenda": "vermelho"` (Anton branca, contorno preto, palavra falada em caixa vermelha, 3 palavras por tela).
- Posição: `"legendaY": 620` (fixa, logo abaixo da headline). Não há rosto no vídeo; o pote ocupa o meio e o pé da tela e a seta
  fica no canto de baixo à esquerda: a legenda embaixo (1200) cobriria o pote.
- rosto.json destes vídeos pode ter queixo falso (o pote/porta-alho detectado como rosto, valores ~740 px): isso baixa a legenda
  para cima da tampa. Guardar `rosto-orig.json` e zerar o `queixo` inteiro (lista de null) antes do render; conferir no .ass que
  só há `pos(540,620)` (+ `pos(540,330)` da headline).

## Seta
- Padrão do montar-ads (sem `seta` no plano): entra na frase do CTA ("Então, já clica aqui no carrinho laranja") e vai até o fim,
  canto de baixo à esquerda (onde fica o carrinho do TikTok Shop).

## Cortes e tempo
- 1,1x, cortes só de pausa e tomada. O alvo de ~10 s do ref não cabe com a copy gravada (ad07: 24,7 s): não cortar copy; registrar
  em `_avisos`.
- Aparte fora da copy ("tá, amigas?" no ad07) saiu com `cortar` entre frases, emenda medida pela energia.
- Letícia termina palavras baixo: transcrição realinhada por MMS_FA (`out/le-1312-ad07-alinhar.py` + `aplicar-alinhado.py`, trocar P),
  pausas refeitas sem quadro de voz (`out/le-1312-ad07-pausas.py`), buracos (`out/le-1312-ad07-buracos.py`) e bordas de cada
  trecho em blocos de 20 ms (`out/le-1312-ad07-bordas.py`): pôr `manter` 0,03 s antes de /ʒ/ /s/ /m/ que o trecho corta
  (ad07: 'Gente' [0,84, 0,95], /s/ longo de 'silicone' [10,74, 10,92], 'muito' [24,46, 24,56]).
