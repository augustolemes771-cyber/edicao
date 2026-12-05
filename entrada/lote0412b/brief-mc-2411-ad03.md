# Brief de mc-2411-ad03 (gerado por scripts/formato-ad.py; formato: duplas)

# Regras do lote de ADs das criadoras (resumo vigente para agentes; histórico completo em aprendizado.md)
<!-- regras sincronizadas até 2026-12-02 -->
<!-- Lição nova: python scripts/aprendizado.py add "<texto>" --regras <seção|nenhuma> (escreve no aprendizado.md e aqui). -->
<!-- Estrutura usada por scripts: "## Regras do usuário" numeradas 1-12 (formato-ad.py repete 5, 6, 9, 10, 11 pelo número) e
     "## Formatos especiais" com bullets "- **Título**" (formato-ad.py só põe no brief-<p>.md o bullet do formato detectado).
     Não renumere as regras nem troque esses títulos sem mexer no scripts/formato-ad.py. -->

Cada agente edita os SEUS vídeos do começo ao fim e só escreve nos arquivos deles (`src/projetos/<p>/*`, `public/projetos/<p>/*`,
`public/projetos/mk-<p>*/*`, `src/projetos/rev-<p>/*`, `out/<p>-*`, `out/still-<p>-*`, `entrada/<lote>/<p>-*`). Não mexa em `scripts/`,
`index.ts`, `registro.ts` nem em projetos de outros. Não entregue no Drive (o principal entrega). Não pergunte: decida, registre e anote
no relatório. Texto em português. Datas entre parênteses = quando o usuário deu ou corrigiu a regra.

## Regras do usuário (não negociáveis, todo AD)
1. **Roteiro à risca**: faça tudo o que a seção do AD pede (coluna EDITOR, headline, "sem legenda", tela dividida, clipe/foto da ref, som, duplas) e nada a mais (sem zoom, efeito, cartela); nunca troque uma referência por outra sem avisar com destaque; instruções genéricas ("formato das legendas", "seta apontando", "se tiver o produto mostra") = o padrão (10/11).
2. **Padrão do AD** (o montar-ads já faz): corta respiração/pausas pelo nível da fala (16/11), **1,1x** (16/11), legenda `vermelho` no meio abaixo do queixo (12/11), seta laranja do CTA até o fim, áudio normalizado.
3. **Tomada errada sai, fica a última** ("fala a mesma frase 2 vezes" = erro, 23/11); anáfora proposital da copy fica; gaguejada e palavra cortada saem; corte só ENTRE frases, nunca no meio da palavra (11/11); frases PARALELAS da copy ("não tô usando maquiagem / não tô usando filtro") não são regravação: proteja com `manter` (02/12).
4. **B-roll do produto só quando a criadora NÃO mostra o produto** em nenhuma parte; conferir por quadros do bruto na fala do produto e no fim; o frasco conta-gotas rosa é o Composto Meno (13/11, 26/11).
5. **Tela dividida só quando o roteiro diz "tela dividida" ou a ref mostra**; "coloca essa foto aqui" sem tela dividida = foto PEQUENA no canto, como na ref (`fotos` modo `canto`, box [40, 300, 330, 440]); clipe da ref: ver seção "Com clipe da ref" (01/12).
6. **Palavra proibida** que o roteiro manda mutar ("retenção", "pochete") → `mutar`, medindo a palavra no bruto (`mudosBruto`) (14/11).
7. **Nomes e erros do Whisper**: dicionário único `biblioteca/temas/edicao-simples/nomes.json` (aplicado pelo `lote.py preparar`/`scripts/lote_nomes.py` e pelo montar-ads); leia `src/projetos/<p>/nomes-suspeitas.txt` (JUNTOU/SUSPEITA) e corrija só essas na transcrição; nome novo errado = entrada no nomes.json com exemplo + `python scripts/lote_nomes.py --testar`; o Whisper também inventa "Legenda por Sônia Ruberti" no fim e espalha palavras em silêncio longo (confira com `whisper-janela.py`, passo 2) (13/11, 02/12).
8. **Marca = a que a criadora FALA**, não a do nome da pasta (`MARCA ... <-- DIVERGE` na ficha; fotos e notas em `marcas.json`) (02/12).
9. **Foto da criadora** ("foto dela envelhecida, no drive") = da pasta INTEIRA dela no Drive (raiz e .HEIC), envelhecida LOCALMENTE, nunca a selfie crua nem serviço externo; **Vanessa: "antes" = CANSADA (só olhos + tom), nunca envelhecida**; receitas na seção "Com fotos e headline" (01/12, 02/12).
10. **Efeito sonoro da ref sem pausa gravada**: o som roda JUNTO com a fala, misturado por baixo (volume ~0,3), a partir do fim da frase do gancho; nunca abrir pausa com quadro parado ou câmera lenta; o recorte do som não pode trazer a voz do criador da ref (02/12).
11. **"2 personagens" no roteiro ≠ duplas-lado automático**: 2 lados gravados → duplas-lado; "tela cheia/takes diferentes" → trims em tela cheia; um lado só gravado → como gravado + pendência (01/12, 02/12).
12. **Pendências para o usuário**: material que não permite cumprir o roteiro (foto inexistente, segundo lado, pausa, áudio truncado, frase não gravada) vai em `"_pendenciasUsuario": [{"tipo": "foto-criadora|foto-produto|segundo-lado|pausa-som|audio-bruto|copy-nao-gravada|desvio-ref", "pediu", "temos", "fez", "pergunta": "... [opção A] [opção B]", "bloqueia": false}]` no plano-ad.json; trocar canto/tamanho não é pendência; o principal junta com `lote.py perguntas` (02/12).
- (04/12) (lote 0412) Palavra mutada com piii: o mudo do Whisper cai na palavra VIZINHA (fe-2711-ad05: o bipe ficou em 'maior' e 'vilão' audível; o editor e o portão aprovaram, só o verificador pegou). Medir a palavra pela energia (pausa antes, vale depois) e conferir o final em janelas curtas dos dois lados do bipe; o Whisper 'completa' a palavra censurada pelo contexto, então janela que começa logo depois do bipe é a prova. O portão reprova audio-buraco nos mudos pedidos (fe-2711-ad01, 'gordura' 4x): justificado, --forcar.

## Passo a passo — AD simples (todo AD passa por aqui; Git Bash na raiz, `export PYTHONIOENCODING=utf8`)
Checklist curto: brief + ficha → ads-literal → whisper-janela nas suspeitas → folha do bruto → plano → `--so-cortes` (AVISOs) → render pela fila → `conferir-ad.py --transcrever` + folha → relatório com o CHECKLIST.
1. **Ler** `entrada/<lote>/brief-<p>.md` (estas regras + só os blocos do formato detectado) e `entrada/<lote>/ficha-<p>.txt`: copy, coluna EDITOR, `FORMATO`, `CHECKLIST`, `HEADLINE em N linhas`, `MARCA`, `2 PERSONAGENS`/`OUTRA PARTE DO MESMO AD`, `DIAGNÓSTICO`. Formato detectado errado: `python scripts/formato-ad.py --brief <ficha> --formato a,b`.
2. **Tomadas**: `python scripts/ads-literal.py <p>` (instantâneo: `lote.py adiantar` já gerou literal/silencios/rosto). Leia cada `REPETIÇÃO SUSPEITA a-b s` (`--pares` mostra os pares) e confirme com `python scripts/whisper-janela.py <p> A B` (tempos JÁ absolutos no bruto, cache; `--rapido` só para varrer). Tomada errada → `cortar` [[início da frase errada, início do recomeço]].
3. **`TOMADA ENGOLIDA a-b s`** (literal com ≥ 5 palavras a mais que a transcrição) vai para `cortar` ou a transcrição é corrigida ali ANTES do 1º montar; nunca montar com janela engolida mantida (02/12).
4. **Whisper à mão** só pela fila: `python scripts/vaga.py whisper -- <whisper-cli ...>`; nunca `ffmpeg -ss` + whisper-cli improvisado, nunca `SEM_GPU`, uma transcrição por vez por projeto; "esperando vaga do whisper (3/3 ocupadas)" é normal, não mate (02/12).
5. **Produto**: `ffmpeg -v error -y -i public/projetos/<p>/bruto.mov -vf "fps=1/3,scale=160:-1,tile=8x4" -frames:v 1 out/<p>-folha.jpg` e LEIA a imagem (regra 4).
6. **Plano** `src/projetos/<p>/plano-ad.json` (tempos no BRUTO, em s; mantenha `rostoY`/`olhosY`):
   - `_roteiro` ("Criadora: DD/MM AD NN - Produto (mostra: sem B-roll | não mostra: B-roll); extras"), `_copy` (texto da copy), `_avisos` (justificativas), `_pendenciasUsuario`.
   - `cortar`, `manter` (pausa/palavra que tem de ficar), `semRegravacao: true` só se a anáfora for cortada por engano (aí corte as tomadas à mão), `mutar`/`mudosBruto`, `velocidade`, `legendaY`, `semLegenda`, `estiloLegenda`, `seta` (s do bruto).
   - Mídia: `produto`, `fotos`, `split`, `fundo`, `sons`, `headline` (ver seções de formato abaixo).
7. **Rosto na tela dividida**: `python scripts/rosto-topo.py <p>` (pausas-fala e rosto-legenda só de novo se o bruto mudou).
8. **Cortes sem render**: `python scripts/montar-ads.py <p> --so-cortes`: nada da copy pode sair; confira a lista de regravações (frases paralelas → `manter`), a costura de cada `cortar`, `emendas:`, a seta e `palavras mantidas sem áudio` (transcrição deslocada: retemporize). **Toda linha `AVISO` é resolvida ou justificada no relatório** (02/12).
9. **Código 2 do montar-ads** = `checar-plano` com FALHA sem justificativa ou `--plano` inexistente: corrija; pedido legítimo do usuário que contraria o checador → explique em `_avisos`/`_roteiro` (F1/F2/F5/F6 viram aviso; F3 arquivo sem áudio continua FALHA) (02/12).
10. **Render SEMPRE pela fila da placa**: `python scripts/gpu-vez.py -- python scripts/montar-ads.py <p>` → `out/<p>-final.mp4`.
11. **Portão**: `python scripts/conferir-ad.py <p> --transcrever` (0 aprovado, 1 reprovado, 2 arquivo inválido) → `out/conferir/<p>.json` + `out/conferir/<p>-folha.jpg`; LEIA a folha (legenda, rosto, B-roll/foto/split, headline, seta, duplas).
12. **REPROVA** = corrigir pelo "como corrigir" e rodar de novo, no máximo 2 remontagens; depois REPROVADO-JUSTIFICADO com cada reprova e o motivo. **AVISO** = citar no relatório; `copy-nao-gravada` é sempre aviso ao usuário, nunca motivo para remontar.
13. **`ass-velho`** = o montar-ads rodou depois do render final (--checar, --so-cortes com plano mudado, teste): remonte o final e rode o portão de novo; a entrega exige laudo DESTE arquivo.
14. Não apague palavras do `transcricao.json` para passar (o portão compara com `transcricao-orig.json`; grafia é livre). Legenda só reprova com desvio > 1,0 s; 0,6-1,0 s em trecho longo é aviso (Whisper do rev erra até ~1 s).
15. **Relatório**: comece por `python scripts/conferir-ad.py <p> --relatorio`; acrescente início/fim (hora), o CHECKLIST da ficha copiado com o que foi feito ou por que não em cada item, os cortes de tomada (tempo + texto), `_pendenciasUsuario` e AVISOs com destaque.
- O montar-ads faz sozinho desde 02/12 (não repita à mão): rabo de 0,35 s depois da última voz (congela se o bruto acaba antes), emenda 0,14 s depois / 0,07 s antes da voz pela energia, fragmento órfão da tomada errada fora, corte na grade de 1/30 s, duplicata da emenda (ELE ELE) e placeholder ` x` fora da legenda (AVISO de lacuna = tomada não transcrita → `cortar`), "Legenda por Sônia Ruberti" fora, nomes do nomes.json, seta no início da frase do CTA (sem palavra-chave: AVISO e `seta` no plano).
- Desligar uma correção para comparar: `--desligar grade,rabo,emendas,grafia,reposicionar,duplicata,seta,lixo,checar-plano,regerar` ou `semEmendas`/`semRabo`/`semGrade`/`semGrafia` no plano.
- Última palavra comida pelo corte de pausas perto do fim do bruto: `manter [[fim_da_fala-0.3, fim_da_fala+0.7]]` (02/12).
- VAD Silero (`COM_VAD=1 node scripts/transcrever.mjs ...` / `ads-literal.py --refazer --vad`) é experimental: melhora o tempo (al-1611-ad04 27% → 7% de palavras com erro > 0,4 s) mas engole tomadas repetidas; use só para retemporizar bruto SEM tomada errada (02/12).
- `transcrever.mjs` lista `palavra suspeita de alucinação` (confiança < 0,2, < 0,2 s, dentro de pausa): confira e corte (02/12).
- (04/12) (lote 0412) Fim do vídeo: palavra solta depois da última frase ('Começa!' em lo-0412-4) com o Whisper esticando a anterior fez o 'você' final sair cortado na vogal (portão só deu aviso rabo 0,00 s). Medir a última palavra pela energia, cortar só a sobra e manter o silêncio depois dela como rabo.

## Com clipe da ref (tela dividida / "coloca esse vídeo")
- Tela dividida com clipe: `split` [{de, ate, video, inicio, loop, audio?}], só quando o roteiro pede ou a ref mostra (01/12).
- Use o MESMO clipe que está em cima na ref e só no trecho em que a ref mostra a tela dividida (meça os cortes da ref) (02/12).
- Crop só da região do clipe: sem a tarja de texto da ref e sem o corpo do apresentador (02/12).
- Clipe que na ref toca COM o próprio som (Simpsons, "vídeo do especialista") = `"audio": true`, toca antes da fala e sai quando a criadora volta a falar (`"ateFala": true` + `manter` na pausa) (11/11, 02/12).
- Recorte da ref SEMPRE com `-c:a aac`; `audio` apontando para arquivo sem áudio é ERRO; clipe mudo sobre pausa mantida exige `audio`/`sons`/`"mudoOk": true` (02/12).
- Confira a entrada: nenhum quadro do criador da ref aparece antes do clipe (02/12).
- Refs: procure cópia em `public/projetos/*/ref-*.mp4` (`find public/projetos -iname "*<id>*"`; a ficha mostra em DIAGNÓSTICO); senão tikwm/ssstik (yt-dlp é bloqueado) ou `node scripts/baixar-drive.mjs`; guarde em `public/projetos/<p>/ref-<id>.mp4`.

## Com efeito sonoro
- Som da ref sem pausa gravada: `sons` [{de, arquivo, dur|ate, volume: 0.3, modo: "mistura"}] começando no fim da frase do gancho (regra 10, 02/12).
- Imagem travada (quadro parado) durante efeito sonoro é defeito (02/12).
- Pum/ronco de boca: use o som limpo de `public/projetos/v3011-ad02/ref-1.mp4` (0-0,5 s) ou o CC0 Freesound 183551; o demucs não separa esse som da voz (02/12).
- whisper-cli ouvindo palavras no arquivo do efeito = tem voz do criador da ref dentro: refaça o recorte (02/12).
- Som misturado com música/voz da ref: demucs (`~/.cache/edicao/venv-demucs`, `--two-stems=vocals`, use o no_vocals) (22/11).
- Ao refazer bruto.mov a partir do original, o start_time do áudio se perde: meça o onset da voz pela energia e compense com adelay (02/12).

## Com fotos e headline
- B-roll do produto: `produto` [{de, ate, img, modo:"topo"}] na frase da 1ª menção (até ~9 s) e do CTA (link/carrinho/clica) ao fim (regra 4).
- Fotos de produto: `.painel/mcf/ref/` ou Drive `CONTAS(FELIPE EDITAR)/PRODUTOS`; copie para `public/projetos/<p>/`; sem foto: link do roteiro ou loja oficial + aviso (12/11, 14/11).
- Foto pequena no canto não pode tampar o rosto: confira 0,3/1,5/2,5/3,8 s e, se tampar, use o canto de cima à direita [710, 120, 330, 440] (02/12).
- Foto da criadora: `lote.py fotos` já deixou `public/projetos/<p>/fotos/{indice.json,folha.jpg}` + sugestão `foto-criadora.jpg`; CONFIRA na folha quem é (pode ser terceiro); sem foto no Drive = `_pendenciasUsuario` foto-criadora (02/12).
- Envelhecer: `python scripts/fotos-criadora.py <p> --envelhecer` (grade suave pela fila da placa; nunca sobrescreve `<slug>-envelhecida.jpg`) ou `scripts/envelhecer.py` (venv-ia, força 0,28-0,33) (01/12, 02/12).
- Vanessa "cansada": foto original do Drive + SD CANSADA só na região dos olhos + saturação 0,84/brilho 0,96; nunca o rosto inteiro (02/12).
- O checar-plano exige "envelhecid" no nome quando o roteiro pede envelhecida: pedido diferente do usuário → `_avisos` + `--forcar` (02/12).
- Headline: `{"texto", "de", "ate"}` ou estilo TikTok `{"linhas": [...], "de", "ate", "y"}` (tarjas pretas, última amarela).
- Headline com o MESMO nº de linhas da ficha (`HEADLINE em N linhas`), sem quebrar nem juntar (al-1511-ad04) (02/12).
- Headline "formato da ref ssstik.io_1789378895428" = caixa BRANCA no topo, texto PRETO caixa alta, Arial Bold ~62 px, box [24,170,1032,276]: gere `headline.png` com PIL e use `fotos` modo `canto` (02/12).
- Com clipe da ref em cima, a headline não pode sumir antes do pedido (lo-2711-2) (02/12).
- "Sem legenda" = `"semLegenda": true` (seta e B-roll continuam) (27/11).
- (04/12) (lote 0412) PNG transparente (produto sem fundo, headline com emoji) não passa pelo montar-ads: render em -final-base.mp4 e sobrepor depois (out/<p>-sobrepor.py, lo-0212-7/lo-0212-5); remontar exige refazer a sobreposição. Fotos novas em .painel/mcf/ref: zencial-ghk*, nac-alwaysfit* (a antiga tinha sumido). Sem foto do Magnésio Active 7 da Revita Beauty.

## Entrega (só o principal)
- Preparar o lote: `python scripts/lote.py tudo --lote <lote>` (listar, copiar, roteiros, preparar, casar, fotos, adiantar); o casar gera fichas, `brief-<p>.md`, `duplas.tsv` e avisa lição sem etiqueta no aprendizado.
- Pastas "FEITO"/"feito" também se editam; varrer o Drive inteiro das criadoras antes de fechar o lote (16/11); Denner não é criador: não editar.
- Perguntas: `python scripts/lote.py perguntas` → `entrada/<lote>/perguntas.md`; cole no fim da mensagem ao usuário, uma vez (02/12).
- Entregar: `python scripts/lote.py entregar [--seco] [--reter] [--forcar] [p ...]`; só com `out/conferir/<p>.json` aprovado e deste final (mtime/tamanho); confere a cópia no Drive (tamanho + duração; truncada é apagada) e registra em `out/conferir/entregas.jsonl` (02/12).
- Destino: Drive "CONTAS A POSTAR(ttk)" `<Criadora>/videos prontos/<nome do final>/` com o final e o original; nada novo em `augusto/` (29/11).
- A pasta de origem que fica vazia depois de mover o original é apagada (`apagar_origem_vazia`; nunca a pasta da criadora) (02/12).
- **Reeditados**: vídeo devolvido em `videos prontos/reeditar/<nome>/` → o nome do arquivo é o pedido de correção; corrija, entregue em `videos prontos/reeditados/<nome>/` como `<nome>.mp4` + original e, conferido, apague a pasta em reeditar (02/12).
- Fluxo da reedição: diagnóstico → correção → verificador → reeditados (02/12).
- PC: 90% de CPU e 95% de RAM (`scripts/limite-cpu-90.ps1`, `scripts/whisper-vez.ps1 -vagas 3 -memMax 95`); filas: `python scripts/vaga.py --estado` (02/12).

## Regras do SEU formato (duplas)

### duplas
(repete a regra do usuário 11) 11. **"2 personagens" no roteiro ≠ duplas-lado automático**: 2 lados gravados → duplas-lado; "tela cheia/takes diferentes" → trims em tela cheia; um lado só gravado → como gravado + pendência (01/12, 02/12).
- **Duplas / 2 personagens** (lado a lado; refs ssstik.io_1795437802040 e 1795281074632; regras de 01/12 e 02/12)
  - É uma CONVERSA: as duas LADO A LADO, o mais perto possível SEM uma cobrir a outra, nem com a mão (01/12).
  - Recorte no lugar gravado, sem espelhar, em TAMANHO REAL (escala 1.0; 0,8 ficou "muito pequena") (24/11, 02/12); se as duas foram gravadas no centro, empurre o recorte para fora até sobrar a cabeça ou amplie o fundo 1,2-1,25x (01/12).
  - NINGUÉM CONGELA: quem responde roda o trecho CONTÍNUO logo antes da própria fala (`idleR`), quem perguntou continua rodando calada depois da pergunta (`idleQ`); nada de vai-e-volta nem pedaço de outro momento (01/12).
  - Espera gravada curta = câmera lenta INTERPOLADA do trecho contínuo (padrão do duplas-lado, até 6x); acima de 1,85x o script grava "AVISAR O USUÁRIO" em `src/projetos/<p>/duplas.json`: copie no relatório (02/12).
  - Uma fala depois da outra, sem sobrepor (≥ 0,15 s entre elas) (01/12).
  - 0) Rascunho: `python scripts/duplas-medir.py <p> --q <orig-a> [--r <orig-b>] --pares N [--texto]` (tomadas, falas pela energia, folgas, esperas) → `entrada/rascunhos/<p>-duplas.rascunho.json`; troque os textos pelos da copy e confira com `--stills` (02/12).
  - 1) Config SEM `mascaraDe`, com `"mascara": "public/projetos/mk-<p>/mascara.mp4"` e, se a mão de quem pergunta passa por cima de quem responde, `"mascaraR": "public/projetos/mk-<p>r/mascara.mp4"` (quem responde fica na frente; confira antes de quem é a mão) (02/12). Modelos: `entrada/lote0212d/li-2211-05-duplas.json` (2 arquivos), `entrada/correcao0112/lo-2311-1.json` (1 arquivo).
  - 2) `python scripts/duplas-lado.py <config> --checar` até código 0 (sem ffmpeg): REPROVA congelamento > 0,5 s, espelho, escala ≠ 1.0, máscara que não cobre o trecho; `--permitir-congelamento|espelho|escala "motivo"` só com o motivo no relatório (02/12).
  - 3) `python scripts/gpu-vez.py -- python scripts/duplas-lado.py <config> --mascaras` gera o RVM só dos trechos usados (DirectML, direto do original), renderiza e grava `out/still-<p>-duplas-folha.jpg` + 3 stills por par: LEIA (lado, cobertura, mão, saída de quadro, copo de vidro) (02/12).
  - Antes do render: `--stills a,b,c` / `--folha`; teste sem tocar no bruto: `--saida out/teste/<p>.mp4`; diagnóstico: `--so-grafo`; bruto antigo: `--sem-suave` (02/12).
  - Corpo depois do gancho: `restoFonte` "Q", `restoTrechos` [[a, b|null], ...]; par com resposta só em close: `"soPergunta": true` (02/12).
  - Copo de vidro na frente de quem pergunta mostra o cenário de quem responde: `scripts/mascara_vidro.py public/projetos/mk-<p>r --config <duplas.json> --stats` e `"mascaraR"` apontando para `mascara-vidro.mp4` (opt-in, 02/12).
  - Depois do bruto novo: retranscrever (`ELEVENLABS_API_KEY= node scripts/transcrever.mjs <p> public/projetos/<p>/bruto.mov`), palavras do gancho = `duplas-gancho.json`, plano com `manter [[0, gancho]]` e `semRegravacao: true`, refazer `ads-literal.py <p> --refazer`, `pausas-fala.py`, `rosto-legenda.py`.
  - Ficaram só para `--stats`: `entrada/lote0212d/oclusao.py` e `entrada/reeditar0212/oclusao-trechos.py`; as cópias duplas-lado-suave/trechos foram aposentadas (02/12).

## Índice (detecção é por palavra-chave e pode errar)
Se o EDITOR/linhas soltas pedem um destes e o bloco não está acima, leia em biblioteca/temas/edicao-simples/regras-lote.md: tela-cheia-alternada -> 2 personagens em TELA CHEIA; clipe-ref -> regra 5; fundo -> Vídeo de fundo; headline -> regras gerais; sem-legenda -> regras gerais; foto -> regra 9; envelhecida -> regra 9; som -> Ronco/som na pausa; mutar -> regra 6.

## Ficha

PROJETO: mc-2411-ad03
ARQUIVO DA CRIADORA: Maria Clara/CONTA 01/24 11/AD 03
ROTEIRO: entrada/lote0412b/rot/mc.md (e .html), seção [258] (casada pela fala, 0.65)
TÍTULO: AD 03 - Fit Hair
FORMATO (detectado por palavra-chave; regras dele em entrada/lote0412b/brief-mc-2411-ad03.md): duplas
2 PERSONAGENS NO ROTEIRO: conferir no bruto se há 2 lados gravados (lado a lado = duplas-lado) ou um só (sem duplas-lado, ver Maria Clara 22/11 em aprendizado) ou falas em tela cheia (regras-lote)
MARCA (copy): Always Fit (foto .painel/mcf/ref/complexo-b-alwaysfit.jpg), Fit Hair (foto .painel/mcf/ref/fit-hair.jpg) | PASTA/TÍTULO: Fit Hair
NOTA Always Fit: kit Always Fit não é o NAC da Nação Verde.

LINHAS DO AD (headline, ref, instruções soltas):
  Ref: [ssstik.io_1795437802040.mp4](https://drive.google.com/file/d/1JDhWmK1vq3vlO6pjmIXhMTrlYcIMM5lx/view?usp=sharing)

TABELA:
  COPY: Copy: Eu tomo biotina e você? Eu tomo o Fit Hair, com 6 ativos essenciais numa cápsula só. E qual a diferença? Vou explicar. Ele reúne ferro, zinco, cobre, cisteína, biotina e B12 metilada, os nutrientes que o seu cabelo precisa de dentro pra fora. Isso não é só pra quem toma biotina e não vê resultado. Se você passa ampola, máscara e shampoo e o cabelo continua indo pro ralo do mesmo jeito, é falta de nutrição completa. Cabelo não depende só de biotina, depende de várias peças trabalhando juntas. O ferro participa do transporte de oxigênio até a raiz. O zinco apoia a firmeza do fio. A cisteína é o aminoácido que forma a fibra do cabelo, ou seja, a matéria-prima. E a B12 metilada é a forma ativa, que o corpo aproveita melhor. O Fit Hair auxilia a nutrição do fio, apoia cabelo, pele e unhas, e ainda traz vitamina C, vitamina E e o complexo B completo. Mas o problema é que, se você for comprar cada ativo separado, vai ficar muito caro e vai ter que tomar pote por pote, cápsula o dia inteiro. E é justamente por isso que eu tomo esse aqui. Tudo junto, sem enrolação e sem fórmula complicada. E ainda por cima é prático: Ele é da Always Fit, uma marca bem avaliada, com vários depoimentos de quem já comprou, e o produto segue as normas da Anvisa. O único problema é que ele está tão viralizado que o estoque não está dando conta. Mas, se o link ainda estiver aparecendo aqui embaixo pra você, significa que ainda restam algumas unidades.
  EDITOR: PARA CRIADORES E EDITOR Criadora: Grave o vídeo onde for melhor pra você, pode ser no carro, cozinha, área externa, quarto, etc. Só se atente com o cenário de fundo (não pode ser só uma parede branco, por exemplo) Criadora: Veja a ref. vídeo de duplas EDITOR: Siga o modelo da ref. onde o avatar 1 da direita e o avatar 2 é o da esquerda Criadora: Avatar 1, falando com um comprimido na mão ( deve ser branco)veja a ref. Criadora: Avatar 2, falando com um comprimido na mão (não pode ser branco)veja a ref. Criadora: Avatar 1. Criadora: Avatar 2. Criadora: Avatar 2 falando com um comprimido na mão mostrando pra câmera obviamente. Neste momento não precisa seguir a ref. só o que eu estou escrevendo aqui Criadora: Se tiver o produto, mostra ele nessa parte EDITOR: Se a criadora não tiver o produto coloca um B-rol do produto aqui, tela dividida EDITOR: Seta apontando para o botão laranja deixar até o final do vídeo.


CHECKLIST (responda item a item no relatório: feito / não feito e por quê; [padrão] = o montar-ads já faz):
  1. [padrão] Criadora: Grave o vídeo onde for melhor pra você, pode ser no carro, cozinha, área externa, quarto, etc. Só se atente com o cenário de fundo (não pode ser só uma parede branco, por exemplo)
  2. Criadora: Veja a ref. vídeo de duplas
  3. EDITOR: Siga o modelo da ref. onde o avatar 1 da direita e o avatar 2 é o da esquerda
  4. Criadora: Avatar 1, falando com um comprimido na mão ( deve ser branco)veja a ref.
  5. Criadora: Avatar 2, falando com um comprimido na mão (não pode ser branco)veja a ref.
  6. Criadora: Avatar 1.
  7. Criadora: Avatar 2.
  8. Criadora: Avatar 2 falando com um comprimido na mão mostrando pra câmera obviamente. Neste momento não precisa seguir a ref. só o que eu estou escrevendo aqui
  9. [padrão] Criadora: Se tiver o produto, mostra ele nessa parte
  10. [padrão] EDITOR: Se a criadora não tiver o produto coloca um B-rol do produto aqui, tela dividida
  11. [padrão] EDITOR: Seta apontando para o botão laranja deixar até o final do vídeo.

DIAGNÓSTICO (gerado pelo lote.py casar):
  REFS/ARQUIVOS CITADOS (cópia local, se já existe):
    ssstik.io_1795437802040.mp4: public/projetos/li-2311-03/ref-1795437802040.mp4
