# Regras do lote de ADs das criadoras (resumo para agentes — vale hoje; histórico completo em aprendizado.md)

Cada agente edita os SEUS vídeos do começo ao fim e só escreve nos arquivos deles (`src/projetos/<p>/*`, `public/projetos/<p>/*`,
`out/<p>-*`, `entrada/<lote>/<p>-*`). Não mexa em `scripts/`, `index.ts`, `registro.ts` nem em projetos de outros. Não entregue no Drive
(o principal entrega). Não pergunte nada: decida e anote no relatório. Texto em português.

## Regras do usuário (não negociáveis)
1. **Roteiro à risca.** Faça tudo o que a seção do AD pede (coluna EDITOR, headline, "sem legenda", tela dividida, vídeo/foto da ref,
   som, duplas). Não acrescente nada que não foi pedido (sem zoom, efeito, cartela). Nunca troque uma referência por outra sem avisar
   com destaque no relatório. Instruções genéricas ("formato das legendas", "seta apontando", "se tiver o produto mostra") são o padrão.
2. **Padrão do AD** (montar-ads já faz): corta respiração/pausas pelo nível da fala, **1,1x**, legenda `vermelho` no meio (abaixo do
   queixo), seta laranja do CTA até o fim, áudio normalizado.
3. **Tomada errada sai, fica a última** ("fala a mesma frase 2 vezes" = erro). Anáfora proposital da copy fica. Gaguejada e palavra
   cortada ("estretar--") saem. Só se corta ENTRE frases, nunca no meio da palavra; folga 0,14 s depois da fala.
4. **B-roll do produto** (foto em tela dividida "topo"): só quando a criadora NÃO mostra o produto. Se ela segura/mostra o produto em
   qualquer parte = sem B-roll. Confira por quadros do bruto na fala do produto e no fim. O frasco conta-gotas rosa é o Composto Meno.
   Fotos: `.painel/mcf/ref/` ou o Drive `G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/PRODUTOS`
   (copie para `public/projetos/<p>/`). Sem foto em lugar nenhum: link de produto do roteiro (TikTok Shop) ou loja oficial; avise.
5. Palavras proibidas que o roteiro mandar mutar (ex.: "retenção", "pochete") → `mutar`, medindo no bruto (`mudosBruto`).
6. Whisper erra nomes: Regivex/Reguex = Rejuvex, Monjarin/Monjair = Mounjarin, piscílio = psyllium, Alasfit/AOSFIT = Always Fit,
   Sofit/Solfit = Soufit, Soudier = Soldiers, "composto menu/menor" = Composto Meno, Covita = Covitta, Alivio Life = Alivo Life.
   O Whisper também inventa "Legenda por Sônia Ruberti" no fim (cortar) e espalha palavras em silêncio longo (retemporizar pela energia).

## Passo a passo por vídeo (na raiz `C:/Users/vanus/edicao-painel`, Git Bash, `export PYTHONIOENCODING=utf8`)
1. Leia a seção do roteiro que o principal indicou (copy + coluna EDITOR) e a transcrição `src/projetos/<p>/transcricao.json`
   (palavras com startMs/endMs, tempo do bruto `public/projetos/<p>/bruto.mov`).
2. `python scripts/ads-literal.py <p>` → repetições/palavras cortadas com tempo NO BRUTO (transcrição ao pé da letra). Confira cada
   suspeita (ouvindo pela energia ou recortando a janela) e ponha a tomada errada em `cortar` [[a, b], ...] (do início da frase errada
   ao início da frase do recomeço). Acentos aparecem quebrados nesse arquivo: normal.
3. Folha de quadros para ver se ela mostra o produto:
   `ffmpeg -v error -y -i public/projetos/<p>/bruto.mov -vf "fps=1/3,scale=160:-1,tile=8x4" -frames:v 1 out/<p>-folha.jpg` e leia a imagem.
4. Escreva `src/projetos/<p>/plano-ad.json` (mantenha `rostoY`/`olhosY` se já existirem). Campos (tempos no BRUTO, em segundos):
   - `_roteiro`: "Criadora: DD/MM AD NN - Produto (mostra o produto: sem B-roll | não mostra: B-roll em tela dividida); extras".
   - `_copy`: o texto da copy (o montar-ads usa para não confundir anáfora com regravação).
   - `produto`: [{de, ate, img, modo:"topo"}] — B-roll: frase da 1ª menção ao produto (até ~9 s) e do CTA (link/carrinho/clica) ao fim.
   - `split`: [{de, ate, video, inicio, loop, audio?}] vídeo da ref em cima (tela dividida); `fotos`: [{de, ate, img, modo:"topo"}].
   - `fundo`: [{de, ate, video, inicio, dur, audio:"troca"|"mistura"}] criadora recortada no canto (precisa de `python scripts/mascara.py <p>`).
   - `headline`: null, ou {"texto", "de", "ate"}, ou estilo TikTok {"linhas": [...], "de", "ate", "y"} (tarjas pretas, última amarela).
   - `semLegenda`: true quando o roteiro diz "sem legenda". `legenda`: "meio". `estiloLegenda`: "vermelho" (ou o que o roteiro pedir).
   - `cortar`, `manter` (pausa que tem que ficar, ex.: para um som), `sons`: [{de, arquivo, dur, volume}], `semRegravacao`: true só
     se a anáfora da copy for cortada por engano (aí corte as tomadas erradas à mão), `mutar`, `mudosBruto`, `legendaY`, `velocidade`.
5. Preparar: `python scripts/rosto-topo.py <p>`; `python scripts/pausas-fala.py <p>`; `python scripts/rosto-legenda.py <p>`.
6. Conferir cortes sem montar: `python scripts/montar-ads.py <p> --so-cortes` (veja se nada da copy saiu e se a tomada errada saiu).
7. Montar SEMPRE pela fila da placa: `python scripts/gpu-vez.py -- python scripts/montar-ads.py <p>` → `out/<p>-final.mp4`.
8. Conferir o final:
   - duração do vídeo = do áudio (`ffprobe -show_entries stream=codec_type,duration`), diferença < 0,1 s;
   - 1 folha de quadros do final (legenda legível, sem tampar o rosto, B-roll/split/headline nos lugares certos, seta no fim);
   - retranscreva o final: `node scripts/transcrever.mjs rev-<p> out/<p>-final.mp4` (com `ELEVENLABS_API_KEY=` vazio e a pasta
     `src/projetos/rev-<p>` criada) e procure frase repetida e palavra cortada que sobrou; se achar, corte e remonte.
9. Relatório final (curto): projeto, AD casado, o que o roteiro pedia e o que foi feito, cortes de tomada errada, pendências/avisos.

## Formatos especiais já resolvidos (copie a solução, não reinvente)
- **Duplas / 2 personagens** (pergunta e resposta, ref ssstik.io_1795281074632): `entrada/lote2711/duplas27.py` (config
  `duplas-<p>.json`), máscara RVM (`scripts/mascara_rvm.py`, venv `~/.cache/edicao/venv-recorte`). Recortada do tamanho real,
  congelada enquanto a outra responde, espelhada se precisar. Respostas marcadas pela energia, não pelo Whisper.
- **Ronco/som na pausa** ("ronca assim?"): `entrada/lote2711/ronco.py <p>` mede a pausa; som com `sons` + `manter`. Sem pausa gravada:
  abrir 2,8 s de imagem congelada (guardar `bruto-sem-pausa.mov`, empurrar a transcrição).
- **Vídeo de fundo com a criadora no canto**: `fundo` + `scripts/mascara.py`; fundo roda até acabar com o áudio dele; legenda sobe
  para y 760 durante o fundo; B-roll só depois do fundo.
- Refs do TikTok: baixe por tikwm/ssstik (yt-dlp costuma ser bloqueado); guarde em `public/projetos/<p>/ref-*.mp4`.
