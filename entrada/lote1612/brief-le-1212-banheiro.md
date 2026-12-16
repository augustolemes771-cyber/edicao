# Brief: le-1212-banheiro (Letícia 12/12, AD 04 = banheiro, luminária 3 tons)

Formato: texto na tela sem fala (receita entrada/lote1412/le-1312-receita-texto-musica.md; regras biblioteca/temas/edicao-simples/regras-lote.md,
regra 1 roteiro à risca, regra 13 produto físico sem música). Não passa pelo montar-ads nem pelo conferir-ad (sem fala).

## Roteiro (à risca)
- Texto na tela do começo ao fim: "você mudou a experiência do seu banho com uma única luminária 💫" (uma frase, letra pequena, centralizada,
  formato da ref). A ref é `public/projetos/le-1312-musicas/ref-lumaburle.mp4`, que tem exatamente esta frase: branca, sem caixa, 2 linhas
  ("você mudou a experiência do seu banho" / "com uma única luminária 💫"), centro do bloco em y 495/1920.
- Sem fala, sem legenda. Música pedida: "original sound - gentle motif".
- Corte nos 15 s (gravação de 32,6 s, 3840x2160 girado = 2160x3840 vertical, 30 fps).
- Seta para o carrinho laranja até o fim.

## Decisões
- **Trecho 0,00-15,00 s do bruto.** Duas tomadas no bruto: A 0-14,93 (aberto da pia -> close -> mão 10,75 -> quente/fria/neutra -> apaga 14,93);
  B 14,93-32,6 (escuro -> acende 15,67 -> close 22-25 -> mão 29 -> fria 29,93 -> neutra 30,87). A sequência pedida (escuro+acende, 3 tons, close,
  aberto) não cabe em 15 s contínuos (acender + 3 tons da B = 15,97 s, e fora de ordem). Ficou a A: 3 tons, close e aberto, ordem da ref. Resto guardado.
- **Música: nenhuma** (regra 13, 15/12: produto físico = sem música no criativo; `_produtoFisico` + `_musica` no plano). Áudio = ambiente original
  sem normalizar (praticamente mudo). Variante para decisão: `out/le-1212-banheiro-commusica.mp4` com `le-1312-musicas/som-lumaburle.mp3`
  (som da própria ref desta frase), loudnorm -14 LUFS.
- **Seta:** a padrão do lote (montar-ads/receita: laranja, contorno branco, x 150, pulsa entre y 1430/1470 a cada 0,4 s, apontando para baixo), do
  0 ao último quadro. O "carrinho laranja" do TikTok Shop em anúncio é a etiqueta laranja do produto no canto INFERIOR ESQUERDO, acima do nome
  do perfil (por isso o padrão do lote fica em x 150). O canto inferior direito tem os botões de compartilhar/disco do som. Mantido o padrão
  (regra 1: instrução genérica = padrão), o mesmo dos le-1312 que tinham o mesmo pedido.
- **Emoji 💫** renderiza (Segoe UI Emoji colorido, PNG com alfa; conferido nos quadros). Texto igual ao roteiro.
- Sem 1,1x, sem zoom, sem efeito.

## Arquivos
- Script: `out/le-1212-banheiro-texto.py` (render: `python scripts/gpu-vez.py -- python out/le-1212-banheiro-texto.py`)
- Final: `out/le-1212-banheiro-final.mp4`; headline `out/le-1212-banheiro-headline.png`; seta `out/le-1212-banheiro-seta.ass`
- Registro: `src/projetos/le-1212-banheiro/plano-ad.json`
