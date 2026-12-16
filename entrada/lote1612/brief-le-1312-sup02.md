# Brief de le-1312-sup02 (Letícia, suplementos 13/12, AD 02 - Mounjar Natural)

Ficha: `entrada/lote1612/ficha-le-1312-sup02.txt` (seção 100 de `entrada/lote1612/rot/le.md`).
Regras: `biblioteca/temas/edicao-simples/regras-lote.md` (1-13 e lições de 04/12 a 14/12). Formatos: fotos + headline, efeito sonoro, B-roll sem fundo.

## Material
- Bruto: `public/projetos/le-1312-sup02/bruto.mov` (convertido para 30 fps pelo principal em 16/12; original em `bruto-original.mov`). 143,7 s, criadora de frente; cozinha até ~37 s (story andando) e sofá depois.
- Produto: a criadora NÃO mostra o pote em nenhum quadro (folha a cada 3 s e folha 2 fps de 74-90 s) -> B-roll.
- Ref ssstik.io_1796772710815 (cópia em `public/projetos/le-1312-sup02/ref-1796772710815.mp4`): foto 1 = intestino desenhado (1,2-3,7 s, canto de cima à esquerda, com ronco de estômago); foto 2 = barriga marcando a camiseta (5,4-6,9 s).
- Captura da headline: `headline-ref.png` (tarja vermelha, texto branco negrito, 1 linha).

## Decisões
| Pedido da ficha | Decisão |
|---|---|
| Headline "Gases que cheiram 🥚🥚 podres!" no formato da captura, só nos 3 primeiros segundos, acima da cabeça | `headline.png` (PIL: tarja vermelha, Arial Bold branco, ovos em emoji colorido Segoe UI Emoji), `fotos` canto box [40,200,1000,109], de 0 a 3,75 s do bruto (= 0-3,0 s do final). |
| Foto 1 da ref (não tela dividida) junto com o barulho de estômago, 3 s foto e áudio | `foto1-intestino.png` recortada da ref (2,5 s), canto box [40,330,330,440] no lado em que ela aponta para cima, de 'ronca' (2,62 s) até 'camisetas' (≈2,8 s no final). Ronco: `ronco-estomago.wav` = ref 1,58-3,82 s (criador calado), demucs no_vocals, esticado para 3,3 s (3,0 s no final). Mantidos 0,9 s da pausa gravada depois de 'ronca assim' para o ronco soar sozinho; por baixo da fala em volume baixo (regra 10). |
| Foto 2 da ref, no máx. 3 s, um pouco grande, sem tela dividida | `foto2-barriga.png` (ref 6,2 s), box [30,290,380,470] (maior que a 1), em 'camisetas marcam assim' (≈2,4 s). |
| B-roll do produto sem fundo branco, sem tela dividida, mockup flutuando, 5 s | Pote Mounjar Natural sem fundo (PNG com alfa já usado em lo-1012-3; foto oficial `.painel/mcf/ref/mounjar-natural.png`), à direita (lado da mão), 270 px, leve balanço vertical ±14 px; de 'esse Mounjar aqui' por 5,0 s; sobreposto depois do montar-ads (`out/le-1312-sup02-sobrepor.py`). |
| Seta apontando para o botão laranja até o fim | padrão do montar-ads, desde 'Então, se o link' (95,7 s do final). Vírgulas de grafia no CTA para a seta não cobrir letras (regra 14/12). |
| Música | Não pedida. Produto físico (suplemento) = sem música no criativo (regra 13): `_produtoFisico: true`, `_musica: "Espresso - Sabrina Carpenter"` (a usada nos outros ADs de produto físico do lote) só para o nome do arquivo. |
| Legenda | padrão `vermelho`, meio abaixo do queixo. |

## Tomadas e transcrição
- Tomadas erradas com "Errei." falado: 18,10-22,50 ('Olha, eu não posso te culpar. Errei.') e 93,00-101,35 ('que forma um gel ... equilíbrio... Errei.'). Fica a última.
- TOMADA ENGOLIDA 90-115 s corrigida com o literal.json antes do 1º montar (`out/le-1312-sup02-corrigir.py`); grafia Psyllium/garcínia/feno-grego.
- Whisper adiantado até 2,2 s: alinhamento forçado MMS_FA (`out/le-1312-sup02-alinhar.py`, `aplicar-alinhado.py`).
- Bordas dos cortes de pausa medidas (`out/le-1312-sup02-buracos.py`): 22 `manter` para /s/ finais, finais fracos e ataques.

## Render
`python scripts/gpu-vez.py -- python scripts/montar-ads.py le-1312-sup02 --saida out/le-1312-sup02-final-base.mp4`
`python scripts/gpu-vez.py -- python out/le-1312-sup02-sobrepor.py` -> `out/le-1312-sup02-final.mp4`
`python scripts/conferir-ad.py le-1312-sup02 --transcrever`
