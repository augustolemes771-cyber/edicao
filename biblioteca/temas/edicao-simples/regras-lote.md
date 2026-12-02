# Regras do lote de ADs das criadoras (resumo para agentes — vale hoje; histórico completo em aprendizado.md)
<!-- regras sincronizadas até 2026-12-02 -->
<!-- Lição nova: python scripts/aprendizado.py add "<texto>" --regras <seção|nenhuma> (escreve no aprendizado.md e aqui). -->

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
   Frases PARALELAS da copy ("não tô usando maquiagem / não tô usando filtro") não são regravação: confira a lista de regravação do
   `--so-cortes` e proteja com `manter` (Vanessa 26/11 AD 04, devolvido em 02/12).
4. **B-roll do produto** (foto em tela dividida "topo"): só quando a criadora NÃO mostra o produto. Se ela segura/mostra o produto em
   qualquer parte = sem B-roll. Confira por quadros do bruto na fala do produto e no fim. O frasco conta-gotas rosa é o Composto Meno.
   Fotos: `.painel/mcf/ref/` ou o Drive `G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/PRODUTOS`
   (copie para `public/projetos/<p>/`). Sem foto em lugar nenhum: link de produto do roteiro (TikTok Shop) ou loja oficial; avise.
5. **Tela dividida só quando o roteiro diz "tela dividida" ou a ref mostra** (correção de 01/12). "Coloca essa foto aqui" sem dizer
   tela dividida = foto PEQUENA flutuando no canto, como na ref (ref ssstik.io_1795698022902 "Ainda bem que ELE falou isso": foto do
   médico pequena no canto de cima à esquerda) → `fotos` com `"modo": "canto", "box": [40, 300, 330, 440]`. Na dúvida, veja a ref.
6. Palavras proibidas que o roteiro mandar mutar (ex.: "retenção", "pochete") → `mutar`, medindo no bruto (`mudosBruto`).
7. Whisper erra nomes: a lista única fica em `biblioteca/temas/edicao-simples/nomes.json` (aplicada por `scripts/lote_nomes.py`;
   veja com `python scripts/lote_nomes.py --tabela`). Nome novo errado: acrescente lá, com exemplo, e rode `--testar`.
   Depois de rodar, leia `src/projetos/<p>/nomes-suspeitas.txt`: JUNTOU (2 palavras viraram 1 pela copy) e SUSPEITA (palavra fora
   da copy parecida com uma dela, ex.: plantar/plantago, retinal/retinol): confira só essas na legenda; corrija na transcrição.
   O Whisper também inventa "Legenda por Sônia Ruberti" no fim (cortar) e espalha palavras em silêncio longo (retemporizar pela energia).
   O transcrever.mjs avisa `palavra suspeita de alucinação` (confiança < 0,2, < 0,2 s, dentro de pausa): confira e corte. VAD Silero
   (`COM_VAD=1 node scripts/transcrever.mjs ...`, 02/12) melhora o tempo das palavras (al-1611-ad04: 27% → 7% com erro > 0,4 s) mas NÃO é
   padrão: engoliu tomadas repetidas (al-1611-ad03, al-1311-ad03) e não elimina palavra adiantada (al-1511-ad02 ficou com 27%). Ligue só
   para retemporizar a legenda de um bruto SEM tomada errada; a conferência da tomada continua no ads-literal (sem VAD) e na janela.
8. **Marca = a que a criadora FALA** (02/12): a pasta do Drive pode ter a marca errada (Aline 16/11 AD 04 "Soldiers", ela diz Soufit).
   A ficha traz `MARCA (copy) ... | PASTA/TÍTULO ...` e `<-- DIVERGE` quando não batem: o B-roll segue a fala. Foto oficial e notas de
   cada marca (white-label AME SSE = Nação Verde, frasco rosa = Composto Meno): `biblioteca/temas/edicao-simples/marcas.json`.
9. **Foto da criadora** ("foto dela envelhecida, no drive"): procure na pasta INTEIRA da criadora no Drive, raiz incluída e .HEIC
   (`ffmpeg -i x.HEIC -frames:v 1 x.jpg`); a ficha lista as imagens em DIAGNÓSTICO e o `lote.py fotos` já deixou
   `public/projetos/<p>/fotos/{indice.json,folha.jpg}` + sugestão `foto-criadora.jpg` (confira na folha: pode ser foto de terceiro;
   `python scripts/fotos-criadora.py <p> [--envelhecer]` refaz/gera a grade suave sem sobrescrever `<slug>-envelhecida.jpg`). Envelheça LOCALMENTE (`scripts/envelhecer.py`, venv-ia;
   nunca serviço externo) e nunca entregue a selfie crua quando o roteiro pede envelhecida. Foto pequena no canto não pode tampar o
   rosto: confira 0,3/1,5/2,5/3,8 s e, se tampar, passe para o canto de cima à direita ([710, 120, 330, 440]).
   **Vanessa: foto de "antes" = aparência CANSADA, nunca envelhecida** (REGRA DO USUÁRIO 02/12). "Cansada" = só olhos + tom, em cima da
   foto original do Drive (SD CANSADA misturado só na região dos olhos + saturação 0,84/brilho 0,96; nunca o rosto inteiro; receita em
   aprendizado 02/12). Pedido do usuário que contraria o checar-plano ("envelhecid" no nome): `_avisos` no plano + montar com `--forcar`.
10. **Som da ref sem pausa gravada** (REGRA DO USUÁRIO 02/12): o som roda JUNTO com a fala, misturado por baixo (`sons` modo mistura,
   volume ~0,3), começando no fim da frase do gancho; NÃO abrir pausa com quadro parado nem câmera lenta. O recorte do som não pode
   trazer a VOZ do criador da ref (o demucs não separa pum/ronco de boca; whisper-cli ouvindo palavras no recorte = tem voz): use o som
   limpo de `public/projetos/v3011-ad02/ref-1.mp4` (0-0,5 s) ou o CC0 Freesound 183551.
11. **"2 personagens" no roteiro ≠ duplas-lado automaticamente** (02/12): (1) 2 lados gravados → duplas-lado; (2) "tela cheia/takes
   diferentes" → trims em tela cheia; (3) um lado só gravado (Maria Clara 22/11) → como gravado, sem duplas-lado, e pendência. A ficha
   já diz qual parece ser (`2 PERSONAGENS ...`) e se o AD veio em 2 arquivos (`OUTRA PARTE DO MESMO AD` = um agente só para as duas).
12. **Pendências para o usuário** (02/12): não pergunte; quando o material NÃO permite cumprir o roteiro (foto inexistente depois de
   procurar na pasta inteira, segundo lado não gravado, pausa não gravada, áudio do bruto truncado — a ficha avisa —, frase da copy não
   gravada), registre no plano-ad.json `"_pendenciasUsuario": [{"tipo": "foto-criadora|foto-produto|segundo-lado|pausa-som|audio-bruto|copy-nao-gravada|desvio-ref",
   "pediu": "...", "temos": "...", "fez": "...", "pergunta": "... [opção A] [opção B]", "bloqueia": false}]`. Trocar canto/tamanho NÃO é
   pendência. O principal junta tudo com `python scripts/lote.py perguntas` e manda ao usuário uma vez, no fim.

## Passo a passo por vídeo (na raiz `C:/Users/vanus/edicao-painel`, Git Bash, `export PYTHONIOENCODING=utf8`)
1. Leia a seção do roteiro que o principal indicou (copy + coluna EDITOR) e a transcrição `src/projetos/<p>/transcricao.json`
   (palavras com startMs/endMs, tempo do bruto `public/projetos/<p>/bruto.mov`).
   A ficha (`entrada/<lote>/ficha-<p>.txt`) traz também: `CHECKLIST` (a coluna EDITOR item a item), `HEADLINE em N linhas`, `MARCA`,
   `2 PERSONAGENS`/`OUTRA PARTE DO MESMO AD`, `DIAGNÓSTICO` (áudio mais curto que o vídeo, imagens da criadora no Drive, refs já baixadas)
   e `FORMATO`; `entrada/<lote>/brief-<p>.md` = estas regras + só os blocos do formato detectado (`scripts/formato-ad.py`).
2. O `lote.py adiantar` (depois do casar) já gerou `literal.json`, `silencios.json` e `rosto.json` (menos nos projetos de 2 personagens/partes).
   Rode `python scripts/ads-literal.py <p>` normalmente (agora é instantâneo, lê o literal.json) e LEIA as suspeitas; a saída agora é uma linha `REPETIÇÃO SUSPEITA a-b s` por faixa (`--pares` mostra os pares) e, se aparecer
   `TOMADA ENGOLIDA a-b s` (literal com >= 5 palavras a mais que a transcrição), a janela sai no `cortar` ou a transcrição é corrigida
   nela ANTES do 1º montar — nunca montar com janela engolida mantida; refaça o literal com
   `--refazer` só se trocar o bruto. `python scripts/ads-literal.py <p>` → repetições/palavras cortadas com tempo NO BRUTO (transcrição ao pé da letra). Confira cada
   suspeita (ouvindo pela energia ou com `python scripts/whisper-janela.py <p> A B`) e ponha a tomada errada em `cortar` [[a, b], ...]
   (do início da frase errada ao início da frase do recomeço). Acentos aparecem quebrados nesse arquivo: normal.
   **Conferir fala numa janela do bruto = `python scripts/whisper-janela.py <p> A B`** (02/12): tempos JÁ ABSOLUTOS no bruto (não somar
   offset à mão), whisper-cli da placa dentro da fila, ~2-4 s por janela, cache; prefira janelas ≤ 30 s. Nunca mais `ffmpeg -ss` +
   `whisper-cli` improvisado. Se precisar mesmo de um whisper-cli à mão: `python scripts/vaga.py whisper -- <whisper-cli ...>` (fila de
   3 vagas entre todos os agentes; "esperando vaga do whisper" é normal, não mate o processo).
3. Folha de quadros para ver se ela mostra o produto:
   `ffmpeg -v error -y -i public/projetos/<p>/bruto.mov -vf "fps=1/3,scale=160:-1,tile=8x4" -frames:v 1 out/<p>-folha.jpg` e leia a imagem.
4. Escreva `src/projetos/<p>/plano-ad.json` (mantenha `rostoY`/`olhosY` se já existirem). Campos (tempos no BRUTO, em segundos):
   - `_roteiro`: "Criadora: DD/MM AD NN - Produto (mostra o produto: sem B-roll | não mostra: B-roll em tela dividida); extras".
   - `_copy`: o texto da copy (o montar-ads usa para não confundir anáfora com regravação).
   - `produto`: [{de, ate, img, modo:"topo"}] — B-roll: frase da 1ª menção ao produto (até ~9 s) e do CTA (link/carrinho/clica) ao fim.
   - `split`: [{de, ate, video, inicio, loop, audio?}] vídeo da ref em cima (tela dividida); `fotos`: [{de, ate, img, modo:"topo"}].
   - `fundo`: [{de, ate, video, inicio, dur, audio:"troca"|"mistura"}] criadora recortada no canto (precisa de `python scripts/mascara.py <p>`).
   - `headline`: null, ou {"texto", "de", "ate"}, ou estilo TikTok {"linhas": [...], "de", "ate", "y"} (tarjas pretas, última amarela).
     Headline com o MESMO nº de linhas da ficha (`HEADLINE em N linhas`), sem quebrar nem juntar (al-1511-ad04 saiu em 3 com 2 na ficha).
   - `semLegenda`: true quando o roteiro diz "sem legenda". `legenda`: "meio". `estiloLegenda`: "vermelho" (ou o que o roteiro pedir).
   - `cortar`, `manter` (pausa que tem que ficar, ex.: para um som), `sons`: [{de, arquivo, dur, volume}], `semRegravacao`: true só
     se a anáfora da copy for cortada por engano (aí corte as tomadas erradas à mão), `mutar`, `mudosBruto`, `legendaY`, `velocidade`.
5. Preparar: `python scripts/rosto-topo.py <p>` (pausas-fala e rosto-legenda já rodaram no `adiantar`: só rode de novo para mudar
   parâmetros ou se o bruto foi trocado — duplas: rode `pausas-fala.py` e `rosto-legenda.py` depois do duplas-lado).
6. Conferir cortes sem montar: `python scripts/montar-ads.py <p> --so-cortes` (veja se nada da copy saiu e se a tomada errada saiu).
   **Toda linha `AVISO` do montar-ads (e do `--so-cortes`) é resolvida ou justificada no relatório antes do render** (02/12). O
   `--so-cortes` agora também imprime: a costura de cada `cortar` em texto (`no meu | sono. ... | E o`), a seta (`seta em X s ...;
   frase/gatilho/plano/fallback`), o rabo, `emendas:` (folga pela energia e fragmentos órfãos da tomada errada tirados), a lista de
   regravações, `palavras mantidas sem áudio` (transcrição deslocada ali: retemporize) e grava `out/ass/<p>-info.json`.
   O montar-ads faz sozinho desde 02/12 (não repita à mão): rabo de 0,35 s depois da última voz pela energia (sem `manter` no rabo;
   se o bruto acaba antes, congela o último quadro), emenda com 0,14 s depois da voz / 0,07 s antes, corte na grade de 1/30 s (sem
   deriva de lábio), duplicata da emenda fora da legenda (ELE ELE), placeholder ` x` fora da legenda (com AVISO da lacuna: é tomada
   não transcrita → `cortar`), "Legenda por Sônia Ruberti" no fim, nomes do `nomes.json` + junção pela copy ("de malato" → dimalato).
   Campos novos opcionais no plano: `"seta": <s do bruto>` (obrigatório quando aparecer `AVISO: CTA não achado`); em split/fundo
   `"ateFala": true` (sem `ate`/`dur`: o clipe sai no fim da 1ª pausa >= 1 s depois de `de`, isto é, quando ela volta a falar; use
   junto com `manter` na pausa) e `"mudoOk": true` (clipe mudo de propósito); em `sons`, `"ate"` (fim no bruto) no lugar de `dur`.
   ERRO que bloqueia: clipe da ref MUDO sobre pausa mantida sem `audio`/`sons`/`mudoOk`; `audio` apontando para arquivo sem faixa
   de áudio (recorte da ref SEMPRE com `-c:a aac`); `checar-plano` com FALHA (pedido legítimo do usuário que contraria a regra:
   explique em `_avisos`/`_roteiro` e a FALHA vira aviso). Comparar com o comportamento antigo: `--desligar rabo,grade,emendas,...`.
7. Montar SEMPRE pela fila da placa: `python scripts/gpu-vez.py -- python scripts/montar-ads.py <p>` → `out/<p>-final.mp4`.
8. Conferir o final com o PORTÃO (02/12): `python scripts/conferir-ad.py <p> --transcrever` (retranscreve o final pela fila do
   Whisper se preciso e mede tudo em ~20 s: ffprobe, áudio/rabo/buracos, legenda × fala, nome errado na tela, frase repetida,
   copy cortada × não gravada, seta, congelado, rosto tampado). Grava `out/conferir/<p>.json` e `out/conferir/<p>-folha.jpg`.
   - REPROVA = corrigir e rodar de novo (cada reprova imprime "como corrigir"). No máximo 2 remontagens por causa de reprova;
     depois disso termine como REPROVADO-JUSTIFICADO com cada reprova e o motivo no relatório (o principal decide).
   - AVISO = citar no relatório. `copy-nao-gravada` é sempre aviso para o usuário, nunca motivo para remontar.
   - `ass-velho`: o montar-ads rodou (--checar, --so-cortes com plano mudado, render de teste) depois do render do final; legenda e
     seta deixam de ser conferidas. Remonte o final para ele bater com o plano atual e rode o portão de novo.
   - LEIA a folha `out/conferir/<p>-folha.jpg` (quadros nos instantes dos achados, com fala, legenda e caixa do rosto) e anote:
     legenda, rosto, B-roll/foto/split, headline (nº de linhas da ficha), seta e, nas duplas, ninguém congelado. O portão não
     mede formato das duplas, roteiro cumprido nem conteúdo da headline: isso continua com você.
   - Não apague palavras do `transcricao.json` para passar no portão: ele compara com `transcricao-orig.json` (reprova
     `transcricao-editada`). Troca de grafia (regra 7) é livre.
   - RABO: a última palavra da copy tem de estar no final (o corte de pausas come "de novo"/"acabe" perto do fim do bruto):
     `manter [[fim_da_fala-0.3, fim_da_fala+0.7]]`.
   - A entrega (`lote.py entregar`) só sai com `out/conferir/<p>.json` aprovado e do MESMO arquivo final (remontou = confira de novo).
9. Relatório final (curto): comece por `python scripts/conferir-ad.py <p> --relatorio` (projeto, duração, status do portão,
   copy não gravada já em texto para o usuário, seta × CTA, cortes de tomada errada com o texto, headline); acrescente: projeto, AD casado, e o **CHECKLIST da ficha copiado com, ao lado de cada item,
   o que foi feito ou por que não**; pendências (`_pendenciasUsuario`) e avisos com destaque.

## Formatos especiais já resolvidos (copie a solução, não reinvente)
- **2 personagens em TELA CHEIA, takes alternados** (CORREÇÃO DO USUÁRIO 01/12, Fernanda 23/11 AD 04, ref ssstik.io_1795524574041):
  quando o EDITOR diz "pode ocupar toda a tela", "2 personagens em tela cheia mas takes diferentes" ou a ref corta de uma para a
  outra, NÃO use duplas-lado: monte o bruto com trims do original na ordem da conversa (pergunta → resposta → ...), cada fala em
  tela cheia, sem recorte e sem espera (lado a lado com falas gravadas emendadas congela a imagem). Leia o EDITOR e veja a ref antes.
- **Duplas / 2 personagens** (ref ssstik.io_1795437802040 ou 1795281074632; regras do usuário de 01/12 e 02/12, valem sobre o duplas27):
  `python scripts/duplas-lado.py <config>` (leia o cabeçalho do script; modelo de campos: `entrada/correcao0112/lo-2311-1.json`,
  `v2211-ad07.json`). É uma CONVERSA: as duas LADO A LADO, o mais perto possível SEM uma cobrir a outra (nem a mão); recorte no lugar em
  que foi gravado (sem espelhar), ou empurrado para fora da tela até sobrar a cabeça ao lado (`recorte.x`, ou `x` por par); se as duas
  foram gravadas no centro, ampliar o fundo (`fundo` 1,2x + crop, até 1,25x). NINGUÉM CONGELA: quem responde roda o trecho CONTÍNUO
  logo antes da própria fala (`idleR` [[a, ra]]), quem perguntou continua rodando depois da pergunta (`idleQ` [[qb, b]], calada e no
  lugar). Nada de vai-e-volta nem pedaço de outro momento (parece looping). Se a espera gravada é curta, o script estica o trecho com
  câmera lenta INTERPOLADA (minterpolate, padrão desde 02/12, até 6x; aprendizado l.105) e grava "AVISAR O USUÁRIO" em
  `src/projetos/<p>/duplas.json` quando passa de 1,85x (exceção avisada da regra de 01/12): copie no relatório. Uma fala depois da
  outra, sem sobrepor (≥ 0,15 s entre elas). Perguntas e respostas medidas pela ENERGIA (rascunho: `scripts/duplas-medir.py`), conferidas com
  `python scripts/whisper-janela.py <p> A B`.
  **Checador (02/12):** `--checar` (segundos, sem ffmpeg) e todo render passam pelo `scripts/duplas-conferir.py`: REPROVA (código 2,
  nada renderizado) quem fica parado > 0,5 s, espelho, escala ≠ 1.0, máscara que não cobre o trecho usado; AVISA lenta > 1,85x, pausa
  < 0,15 s, emenda com salto de pose. `--permitir-congelamento|espelho|escala "motivo"` só com o motivo no relatório.
  **Máscaras:** config SEM `mascaraDe`, `"mascara": "public/projetos/mk-<p>/mascara.mp4"`; `--mascaras` gera o RVM só dos trechos
  usados direto do original (mascara_rvm.py `--fonte --trechos`, DirectML na placa) e refaz se idle mudar. Se a mão de quem pergunta
  passa por cima de quem responde, quem responde fica NA FRENTE: `"mascaraR": "public/projetos/mk-<p>r/mascara.mp4"` (oclusão no
  grafo; o `entrada/lote0212d/oclusao.py` ficou só para o `--stats`, decidir se há contato); antes, confira de quem é a mão (l.102).
  Copo de vidro na frente de quem pergunta: a máscara RVM não vê vidro e o cenário de quem responde aparece pelo copo — conferir
  na folha (`scripts/mascara_vidro.py`, opt-in).
  **Conferir:** o render gera a FOLHA do gancho + 3 stills por par (`out/still-<p>-duplas-*`): LEIA (lado, cobertura, mão, saída de
  quadro). Antes do render: `--stills a,b,c` / `--folha` (um passe); teste: `--saida out/teste/<p>.mp4` (não toca bruto.mov).
  Corpo: `restoFonte` "Q", `restoTrechos` [[a, b|null], ...]; par com resposta só em close: `"soPergunta": true`.
  Depois: transcrever o bruto novo, gancho = `duplas-gancho.json`, `manter` [0, gancho].
  Recorte do TAMANHO REAL da outra (escala 1.0, medir o rosto nas duas cenas; 0,8 ficou "muito pequena", correção de 24/11 e 02/12).
  Bruto trocado pelo duplas-lado: refaça literal/pausas/rosto (`ads-literal.py <p> --refazer`, `pausas-fala.py`, `rosto-legenda.py`).
- **Ronco/som na pausa** ("ronca assim?"): `entrada/lote2711/ronco.py <p>` mede a pausa; som com `sons` + `manter`. Sem pausa gravada:
  NÃO abrir pausa congelada (regra 10, REGRA DO USUÁRIO 02/12): o som entra misturado por baixo da fala.
- **Vídeo de fundo com a criadora no canto**: `fundo` + `scripts/mascara.py`; fundo roda até acabar com o áudio dele; legenda sobe
  para y 760 durante o fundo; B-roll só depois do fundo.
- Refs do TikTok: baixe por tikwm/ssstik (yt-dlp costuma ser bloqueado); guarde em `public/projetos/<p>/ref-*.mp4`.
