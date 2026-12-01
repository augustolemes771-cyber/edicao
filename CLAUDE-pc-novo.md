# edicao-painel — contexto para continuar o trabalho

> **Aviso:** as conversas deste projeto vieram de **dois outros PCs**: `C:\Users\MVM\edicao-painel` e `C:\Users\Administrator\edicao-painel`.
> Quando foram migradas, os arquivos do projeto **ainda não estavam neste PC**. Em 28/11/2026 ~23:46 apareceu aqui uma cópia do código
> (`scripts/`, `src/`, `biblioteca/`, `.git`, `entrada/` até `lote2411`), mas **sem** `entrada/lote2711`, sem as mídias de `public/projetos/`
> e sem `out/`; o `git` também não está instalado. Confira com o usuário antes de editar. O `CLAUDE.md` da raiz é o do repositório.
> Transcrições: `C:\Users\vanus\.claude\projects\C--Users-vanus-edicao-painel\` (b49bd5af = PC MVM, 27/11; as outras 27 = PC Administrator,
> 27/10 a 24/11). Memórias do PC Administrator copiadas em `...\C--Users-vanus-edicao-painel\memory\`.
> Caminhos abaixo são relativos à raiz do projeto. Nos comandos antigos aparece `/c/Users/MVM/...` ou `/c/Users/Administrator/...`
> (Git Bash); aqui use `/c/Users/vanus/edicao-painel`.

## O que é
"Painel" local de edição de vídeos verticais curtos (Reels/TikTok) sobre um projeto **Remotion** (Node/TypeScript), com chat do Claude,
Studio, player com linha do tempo, abas Mídias/Prévias e render. Usado para:
- **Lotes de ADs/UGC das criadoras** (tema `edicao-simples`): vídeos brutos no Google Drive, editados seguindo o roteiro (copy) de cada
  criadora (produtos: Rejuvex, Mounjarin Psyllium, Covitta/magnésio, Soldiers, Alivo/Alívio Life, Composto Meno, Revita, Creatina Soufit,
  NAC Nação Verde/Always Fit, Fit Hair, Melão de São Caetano...). Hoje é o uso principal.
- **Entrevistas/depoimentos** de mentorias de TikTok Shop (Danilow, MVM, Raposão etc.) com motions 3D, ganchos e CTA.
- **Vídeos 100% em motion** com narração (tema `motions`): avião de 400 t, gota de água, mistério do farol.
- **Tema `metadados`**: repostagem em massa de vídeos do TikTok (limpar metadados + CTA final).
- Temas existentes em `biblioteca/temas/`: 2710-1, aleatorios, depoimentos, edicao-simples, entrevista, lifestyle, metadados, motions, noticias.

## Stack e máquina
- Remotion + `three` (3D low-poly; HDRI de estúdio e modelos CC0 do Poly Haven para objetos mais realistas desde 08/11).
- Lotes de ADs montados em **ffmpeg/NVENC** por `scripts/montar-ads.py` (plano `src/projetos/<p>/plano-ad.json` + legenda ASS), sem Remotion.
- Transcrição **Whisper local (CUDA)** via `scripts/fila-transcricao.mjs`. ElevenLabs não é usado para transcrever.
- Narração: `scripts/narrar.py` com **edge-tts** (voz **Antonio Neural**, +12%, tempo exato por palavra) ou áudio do ElevenLabs v3 que o usuário
  gera e envia (com tags de interpretação). VoiceStudio foi avaliado e descartado (04/11).
- Python, Git Bash + PowerShell 5.1. PC Administrator: 12 núcleos, RTX 3050, 16 GB RAM, disco C: quase sempre apertado.
- GPU: no máximo 2 jobs NVENC ao mesmo tempo (mais que isso trava a placa). Recorte de pessoa: `scripts/mascara_rvm.py` em
  `~/.cache/edicao/venv-recorte` (modelo `~/.cache/edicao/rvm.onnx`).
- Git: o painel sincroniza sozinho a cada ~20 s (merge, não rebase, desde 05/11); branch do painel `claude/upbeat-pascal-lv0g2w`.
  Mídia (`*.mp4`, `*.mov`, `*.mp3`, `public/projetos/`) não vai para o git.

## Scripts e caminhos importantes
- `node scripts/contexto.mjs <projeto>` — imprime contexto do projeto/tema; a sessão começa com ele e responde só "pronto". Às vezes o pedido
  vem em `.painel/pedido.txt`.
- `npm run novo -- <p> --vertical` (ou `node scripts/novo.mjs`) — cria `src/projetos/<p>` (mídia em `public/projetos/<p>/`) e registra em
  `index.ts`/`registro.ts`/`tema.json` (o bug de CRLF no registro foi corrigido em 31/10).
- `npx tsx scripts/qualidade.ts <p>`, `npm run conferir -- <p>` e `npx tsc --noEmit` — checagens obrigatórias antes de render.
- `npm run still -- <p> --quadro|--em` — still leve (não usar `npx remotion still`); máx. 1 still por efeito novo.
- `npm run render -- <p>` / `scripts/render-job.mjs` — render final (padrão 4K; `escalaFinal` para sair na resolução do vídeo; `CONC` = núcleos;
  `HW=0` codifica na CPU se o FFmpeg cair). Prévias usam a cópia leve (`scripts/proxy.mjs`, `_leve/video.mp4`), 2,3x mais rápidas.
- `scripts/sincronia.ts` — confere fala x efeitos em todo render final (só avisa; em 09/11 quebrava ao carregar fontes fora do navegador).
- `scripts/capacidade.mjs` — quantos agentes o PC aguenta (o `contexto.mjs` imprime). `scripts/pausas-energia.mjs` — pausas pela energia da voz.
- `scripts/montar-ads.py <p>` — monta AD do plano; saída `out/<p>-final.mp4`. `scripts/rosto-topo.py`, `scripts/pausas-fala.py` — preparação.
- `biblioteca/temas/<tema>/aprendizado.md` — **regras e lições de cada tema; ler antes de editar**. Skill geral: `.claude/skills/editar-video/SKILL.md`.
  Skills extras instaladas no PC Administrator (`~/.claude/skills/`): watch, reel-style-clone, motion-*, blender-*, sound-design, video-qa etc.
- `entrada/loteDDMM/` — uma pasta por lote (copiar scripts do lote anterior trocando `loteXXXX` via sed): `arvore.py` (varre o Drive ->
  `arvore.tsv`), `lista.py`/`lista.tsv`, `baixar.sh`, `incremental2.sh`, `secoes.py` + `comparar.py` (casa vídeo com seção do roteiro por
  trigramas), `corrigir-nomes.py`, `gerar-planos.py` (= gp-head + gp-corpo + gp-tail), `montar.sh`, `rev-transc.sh` + `rev-repet.py` +
  `rev-cortar.py`, `entregar.py`/`subir.sh`, `pasta-drive.txt`, `rot/` (roteiros). Último lote: `entrada/lote2711` (feito no PC MVM).
- `entrada/lote-meta/` (processa.sh, lote.py, cta.py) — tema metadados.
- Drive das criadoras (pasta compartilhada, id `1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0`), no PC via atalho:
  `G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/<Criadora>/...`. Entregas (desde 29/11) no Drive
  "CONTAS A POSTAR(ttk)" (id `1GS8xOQVKTP7joNbHeRMjsu-XINq_G3zK`, atalho `G:/.shortcut-targets-by-id/1GS8xOQVKTP7joNbHeRMjsu-XINq_G3zK/CONTAS A POSTAR(ttk)`);
  `augusto/` guarda só os lotes até 27/11.
  Renders avulsos iam para `G:\My Drive\edição\painel\videos\`; pasta "viagem" (id `1shSfRoZ1sdgYQpo6HHS6HqcyqYkZSRQv`) para entrevistas/depoimentos.
- Roteiros = Google Docs exportados: `https://docs.google.com/document/d/<id>/export?format=md` (Fernanda
  `1ZaEzlo1pGu7pARzhRQPrr5ItaZmU_wZQdRq3GaWCZZY`, Lorena `1BnvzdswfCtrBvnRllhHefNhsp18YoTjlG2HMSImMQ-Q`, Vanessa `1QyszigyZAjJulFQEwYnURmbv3wYVIJKo2WbvlB8jJHg`).
- Conector Google Drive do Claude: só sobe arquivos até 10 MB e, desde 24/11, não move pastas que não criou. Solução: copiar pelo Google Drive
  para desktop (G:) e mover lá, usando o **atalho da pasta das criadoras no Meu Drive** (criado pelo usuário em 24/11). Conferir depois que o
  Drive sincronizou (em 14/11 o Drive desfez uma movimentação e o relatório saiu errado).
- Referências do TikTok: yt-dlp costuma ser bloqueado; usar tikwm ou ssstik.io (o que a equipe usa) antes de substituir por outra imagem.

## Fluxo de um lote de ADs (edicao-simples)
1. Criar `entrada/loteDDMM`, copiar scripts do lote anterior, rodar `arvore.py` e listar pendentes (fora de `augusto/`, `EDITADOS`,
   `PRODUTOS`, `COPIES`, `DENNER`). Varrer **todas** as criadoras; pastas "FEITO" também se editam (regra de 16/11).
2. Baixar roteiros e vídeos; `novo.mjs` por projeto; `incremental2.sh` em background (converter 2 por vez + transcrever + medir rosto).
3. Casar cada vídeo com a seção do roteiro; corrigir nomes do Whisper; ver por folha de quadros se a criadora mostra o produto
   (se não mostra: foto do produto em tela dividida "topo"; sem foto na pasta PRODUTOS: quadro branco "PRODUTO AQUI").
4. Dividir entre agentes (Sonnet) por criadora; gerar planos, preparar, montar (2 por vez), conferir quadros, texto e duração áudio=vídeo.
5. Revisão: retranscrever finais, cortar repetições/gaguejadas com `rev-cortar.py`, remontar.
6. Varredura final do Drive (nada pode ficar para trás) e entrega em `CONTAS A POSTAR(ttk)/<Criadora>/videos prontos/<pasta do vídeo>/`
   (regra de 29/11, sem pasta de lote; `scripts/entrega.py` acha a pasta da criadora) com o original e o editado lado a lado (pasta original inteira movida; vídeo solto ganha pasta com o próprio nome). Editado: `<Criadora> <nome original>.mp4`.
7. Registrar lições datadas em `aprendizado.md`.
- Padrão do AD: cortar respiração/pausas pelo nível da fala, **1,1x**, legenda (estilo do tema/roteiro), seta laranja apontando o botão do CTA
  até o fim, palavras proibidas mudas (ex.: "retenção", "pochete"), áudio normalizado.
- Formato **"duplas / 2 personagens"**: respostas em tela cheia + pessoa da pergunta recortada (RVM) ao lado, congelada (`entrada/lote2711/duplas27.py`).
  Variante "criadora dos dois lados da tela" (gravou as 2 cenas): recortar e juntar, como no projeto `amigow`.
- Nomes de projeto: `fe-2111-ad04` (Fernanda), `lo-2411-1` (Lorena), `v2211-ad05a/b` (Vanessa), `la-`, `li-`, `ma-`, `mk-<p>` (máscaras), `rev-<p>` (revisão).

## Regras de edição aprendidas (Remotion/motion)
- Nenhum efeito/animação pode ser cortado antes de concluir; textos 3D precisam assentar antes da cena sair; nada saindo da tela ou desalinhado.
- Sem a animação de círculo com partículas. Grade reta (cor do fundo) em motions de tela inteira. Cada vídeo com efeitos e gancho próprios
  (não reaproveitar 100%); cenários que mostrem o que é dito; "dopamina constante", sem trecho parado; cortes só para dinamizar, não para
  tirar informação (entrevistas podem passar de 1 min).
- Grafias: **Danilow**, **TikTok Shop**, "Método Lucrando com Lives" (diferente de MVM), "M4".
- Sincronia: o Whisper erra até ~1 s; quando o usuário diz que algo está fora da fala, o usuário está certo — conferir no quadro do render.
- Vídeo 100% motion: um mapa/cenário único e contínuo (o `gota-1` rápido foi reprovado por 4 cenários soltos e cortes secos).
  Modelos: base nova em Opus médio, cenas em Sonnet médio, simples em Sonnet baixo; Opus alto só quando o usuário pedir qualidade.
- iPhone HDR (HLG): converter para SDR no `montar.py`. Player do painel não aceita `getInputProps()` (derrubava o player).
- Tema metadados: tirar metadados do TikTok (vid, vid_md5, aigc_info, encoder), nova data de criação, cartão final de 3,5 s "O link da loja
  oficial está nos comentários 👇"; saída em pasta "pronto <pasta original>"; pular pastas com "edit"/"pronto"; manter HEVC; sem cortes nem 1,1x.

## Histórico (datas locais aproximadas)
- 27/10 — teste rápido ("responda só: ok").
- 29/10 — lifestyle-1: versão com "R$ 10 milhões" + pergunta do Danilo; trilha tirada do render da tarde; correção de travadas/tela preta
  nas transições (`VideoEditado.tsx`); legenda animada; cor mais viva; render enviado à pasta "viagem" do Drive.
- 30/10 — entrevista-3 (v3, v5, v7, v11, v12, v14): continuação vinda de outro PC; agentes em paralelo; título 3D com brilho; revisões amplas.
- 31/10 — entrevista-3: auditoria de efeitos cortados e renders finais 1080p dos 6.
- 31/10 — depoimento-3-1 a 3-4 (render 540x960, sincronia por DTW, `scripts/sincronia.ts`, push no git); referencias-ig-1 (avião de 400 t,
  motion low-poly, voz Antonio, 720p/1080p); gota-1 (reprovado, refeito "impecável" sem prazo, com vigia para desligar o PC).
- 01/11 — gota-1: render final com todos os núcleos e legenda para Instagram.
- 02/11 — depoimento-4-1 a 4-3 (grata, IMG_2592, WhatsApp); player do painel sem tela preta; finais na pasta "viagem".
- 03/11 — historia-2: mistério "Ilha do Boto Branco" (farol, nomes trocadilho do folclore), 2.5D, voz ElevenLabs, final de 60,8 s; ideias de vídeos de caminhões.
- 05/11 — teste-felipao / ADs da Vanessa (Drive "auto editor felipe"): primeira tentativa caiu no limite; o usuário mandou parar e apagar tudo.
- 05/11 — otimizações do painel (sync git, cópia leve nas prévias, `-vn`, stills sem copiar 9 GB, máximo de agentes); ADs da Vanessa
  cronometrados: 7 vídeos em ~20 min via `montar-ads.py`, depois corrigidos à risca do roteiro (Drive `vanessa-ads`).
- 08/11 — 2-entre (Laura) e 2-entre-2 (Marcos e Erick) separados de uma entrevista; 3D mais realista; skills conferidas. tiktok-shop-lives só iniciado.
- 09/11 — renders finais 1080p de 2-entre e 2-entre-2.
- 14/11 — Lívia e Mariana: 10 ADs (o usuário moveu manualmente para a pasta "livia e mariana" do Drive).
- 15/11 — lote 15/11: 35 ADs em 1h08, `augusto/15-11-2026 21h03`.
- 16/11 — correções do lote 15/11 (FEITO, pasta inteira, respiração, 1,1x, por criadora) + 32 novos: 67 vídeos.
- 18/11 — regra da frase repetida; original+editado lado a lado; lote 18/11: 23 vídeos em `augusto/18-11-2026 12h10`.
- 18/11 — tema metadados (projeto 2k): 920 vídeos de 8 perfis processados e postos em pastas "pronto ..." no Drive.
- 23-24/11 — amigow: estilo copiado da pasta "criativo ref" (CREATOR TESTE), 4 criativos em 4K na pasta "teste 1".
- 24/11 — lote 24/11: 29 vídeos em `augusto/24-11-2026 12h18`; mover pastas só funcionou pelo atalho no G:.
- 27/11 (PC MVM, sessão b49bd5af) — lote 27/11 (`entrada/lote2711`): 22 arquivos -> **19 finais**, entregues em `augusto/27-11-2026 08h03/`:
  - Fernanda 21/11 AD04-07 e 22/11 AD01-07 (B-roll em tela dividida; AD04 com som de ronco `ronco.py`; 22/11 AD05-07 em duplas).
  - Lorena 24.11 1-4: 1-3 sem legenda (roteiro pede); 4 com headline estilo TikTok (tarja preta + última linha amarela).
  - Vanessa 22/11 AD04-07: AD04 com B-roll Alivo Life; AD05-07 duplas (vieram em 2 partes; AD07 tinha 6 respostas, entraram 4).
  - Código: `montar-ads.py` ganhou `"semLegenda": true` e `headline.linhas` (estilos ASS `HlPreta`/`HlAmarela`); novos `duplas27.py`,
    `ronco.py`, `falas.py`, `mostra.sh`. Correções Whisper: Regivex/Reguex/Rejivex -> Rejuvex; "vício" -> "viço"; "composto menu" -> "Composto Meno".
  - Problemas: falta de RAM na transcrição (fila com `--paralelo 1 --porjob 0.3 --limite 0.98`); TaskStop não mata loop no Windows (matar por PID);
    `lista.py` quebrou com nomes novos ("22/11/AD01.mov", "AD 05 - 1/2").

## Preferências e regras do usuário
- Sempre responder em **português do Brasil**, curto e direto; economizar créditos: poucas mensagens, avisar só quando estiver pronto.
- Lotes e pedidos de "vídeo pronto": ir **até o fim sem perguntar nada**, sem aprovação intermediária (storyboard etc.); se o render falhar,
  resolver sozinho e avisar só no fim. Varredura final obrigatória ("não deixar nenhum pra trás").
- Seguir o roteiro **à risca** (tela dividida, fotos/vídeos de referência, headline, "sem legenda"...), sem entregar versão parcial; informar
  o tempo gasto do pedido até o final. Nunca trocar uma referência por outra sem avisar com destaque.
- Se a criadora repetir uma frase, tirar a anterior e deixar a última (exceto repetição proposital da copy). Cortar erros/gaguejadas.
- **Modo Studio**: não renderizar sem o usuário pedir (fora do fluxo de lote combinado). Quando pedir render rápido, usar todos os núcleos.
- Usar o máximo de agentes em paralelo que o PC aguenta (`capacidade.mjs`), cada um nos próprios arquivos; só o principal renderiza.
- Não criar nem usar `<Criadora>/EDITADOS` (substituído em 18/11 e reforçado em 24/11); entregar em `CONTAS A POSTAR(ttk)/<Criadora>/videos prontos/` (29/11).
- Denner não é criador: não editar os vídeos dele (29/11).
- Nada de commit/push sem pedido. Não enviar informação privada a serviços externos. Apagar arquivos pode exigir permissão — pedir.

## Estado atual e pendências
- Lote 27/11 concluído e entregue (PC MVM). Nenhuma tarefa de edição em aberto.
- **Foto envelhecida da Lorena** (roteiro 24.11 4): não estava no Drive; se vier, inserir e reentregar `lo-2411-4`.
- Lote 24/11: as 42 mudanças de pasta foram feitas pelo G:, mas a sincronização final não foi conferida na conversa — vale checar no Drive.
- Possíveis continuações: historia-2 parte 2 (a partir das teorias dos comentários); `scripts/sincronia.ts` falhando ao carregar fontes.
- **Disco C:** ficou com 3-6 GB livres em vários lotes; liberar espaço (cache `~/.cache/edicao/*.wav`, brutos de lotes entregues, temporários de
  render) antes do próximo lote — pedir permissão ao usuário.
- Próximo lote: criar `entrada/loteDDMM` copiando de `entrada/lote2711` (trazer do PC MVM; aqui só há até `lote2411`), ajustar `lista.py`
  para nomes novos, seguir o fluxo acima.
- Neste PC: instalar/verificar git, Node, Python, ffmpeg com NVENC, Whisper local (CUDA), edge-tts e `~/.cache/edicao` (venv-recorte, rvm.onnx);
  conferir se o `G:` (Google Drive para desktop) tem o atalho da pasta das criadoras.
