# Brief le-1212-sala (Letícia, 12/12, AD 01 = sala, luminária 3 tons)

Sem ficha do casar: roteiro passado pela sessão principal (texto da criadora/editora, à risca).

## Roteiro
- Texto na tela do começo ao fim: "você mudou a energia da sua sala com uma única luminária 💫" (uma frase, letra pequena, centralizada).
- Sem fala. Texto na tela + música (som da ref ou uma das 3 de teste: Self Aware - Temper City; Silver Spoon - Marcus Quilley;
  som original - SAMORIM).
- Corte em 15 s da gravação de 31,5 s, com: (1) escuro, mão toca e acende; (2) troca dos 3 tons; (3) close na luminária acesa;
  (4) plano aberto iluminado só por ela. O resto não entra.
- Seta apontando para o carrinho laranja até o final.

## Bruto
- public/projetos/le-1212-sala/bruto.mov: 3840x2160 com rotação -90 (vertical 2160x3840), 30 fps CFR, 945 quadros, 31,5 s, SDR bt709.
- Áudio: ambiente quase mudo (-43,5 LUFS; só um estalo no último segundo). Nenhuma fala.
- Quadros lidos (1 qps e 4 qps): escuro 0-2,2 s; mão 2,2-3,2; acende quente 3,25; quente com câmera subindo 4-13; mão 13,75;
  fria 15,25; neutra 16,0; apagada 16,75-17,25; quente 17,5; close 18,0-19,3; afasta para o plano aberto 19,5-22,5; reaproxima 22,5-31.

## Decisões
- Trechos do bruto: 0,4-6,0 s + 13,0-22,4 s = 15,0 s, 1,0x (a sequência pedida vai de ~2 s a ~22 s: não cabe numa janela contínua
  de 15 s; corte seco entre dois planos quentes parecidos). Fica de fora: 0-0,4, 6,0-13,0 e 22,4-31,5 s.
- Headline: estilo da ref de texto na tela da Letícia (ref-lumaburle, o mesmo dos le-1312 aprovados): branca, sem caixa,
  minúsculas, Segoe UI Bold 54 px, 2 linhas centradas ("você mudou a energia da sua sala" / "com uma única luminária 💫"),
  sombra dupla, do 0 ao fim. Centro em y=760 (a ref usa 495, mas ali cobria o anel de luz na troca de tons).
- Emoji 💫 (U+1F4AB): a Segoe UI Bold não tem; vai colorido pela Segoe UI Emoji (seguiemj.ttf, conferido no cmap e no quadro).
  Texto do roteiro mantido sem troca.
- Seta: a padrão do lote (laranja, contorno branco, x 150, pulsando entre y 1430 e 1470, apontando para baixo), de 0:00 a 0:15.
  A sessão principal pediu o canto inferior direito ("sacolinha"); mantive o padrão porque é o que o montar-ads e os le-1312 aprovados
  usam para o "carrinho laranja" (a âncora laranja do produto no TikTok fica embaixo à esquerda; a coluna da direita é curtir/comentar).
  Para o canto direito: `python scripts/gpu-vez.py -- python out/le-1212-sala-texto.py --seta-lado direita` (x 750, mesma altura).
- Música: nenhuma das 3 faixas nem o som da ref existem no repositório; e a regra 13 do regras-lote (produto físico, 15/12) proíbe
  trilha no criativo. Final sem música, com o ambiente original no nível natural (sem loudnorm: subiria o chiado ~30 dB).
  `_musica` = "Self Aware - Temper City" (1ª de teste) para o nome do arquivo; pendência para o usuário confirmar.
- Sem legenda, sem grafia, sem B-roll (a criadora mostra o produto o tempo todo).
- Montagem: out/le-1212-sala-texto.py (variante da receita entrada/lote1412/le-1312-receita-texto-musica.md com vários trechos e
  sem música), render pela fila da placa (scripts/gpu-vez.py). O montar-ads e o conferir-ad não servem para vídeo sem fala.
