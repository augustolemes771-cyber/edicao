# Brief de v0812-ad03 (gerado por scripts/formato-ad.py; formato: sem-legenda)

# Regras do lote de ADs das criadoras (resumo vigente para agentes; histórico completo em aprendizado.md)
<!-- regras sincronizadas até 2026-12-09 -->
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
- (11/12) (lote 1112, lo-0812-6) palavra bipada (piii) sai censurada também na legenda (ex.: 'infl@mado', 'inch@da'): o editor de lo-0812-6 deixou 'INFLAMADO' escrito durante o bipe e só o verificador pegou. Trocar o texto da palavra no transcricao.json antes do render.
- (11/12) (lote 1112, Maria Clara Blessy/PDRN) REGRA DO USUÁRIO: vídeo da criadora sem roteiro (story espontâneo, casamento ~0,0 com o doc) se edita assim mesmo: edição simples (cortes de pausa/tomada, 1,1x) com legenda simples (vermelho padrão), sem headline nem efeitos; partes '(1)'/'(2)' do mesmo story juntas num vídeo; _copy = a própria fala.
- (11/12) (11/12, lo-0812-6) REGRA DO USUÁRIO: 'foto da criadora' (cansada/envelhecida) tem que ser uma FOTO de verdade dela, não um quadro tirado do próprio vídeo. Sem foto no Drive: pendência que bloqueia a entrega (o vídeo fica retido até chegar a foto). E: copy-nao-gravada pequena (ex.: 'você é assim também?') pode ficar sem pedir regravação.
- (11/12) (reedição 11/12, la-0512-ad02 e v0212-ad05) quando a criadora aponta ('esse produto aqui, ó'), a foto/B-roll do produto vai para o lado do quadro para onde o dedo aponta, como se vê NO VÍDEO (a câmera frontal espelha). Conferir nos quadros desse trecho, antes do render, que foto e dedo estão do mesmo lado.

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
- (04/12) (lote 0412b) Gancho/diálogo gravado LONGE do celular (~10 dB mais baixo, ruído de fundo): o corte de pausas come palavras e o Whisper põe palavras em silêncios (mc-2411-ad01/02/03). Proteger a fala com manter, cortar só o silêncio provado (energia 150-1500 Hz + sibilantes >4 kHz, whisper-janela num WAV sem o trecho); se a diferença for grande, ganho só no trecho do bruto (volume eval=frame, -c:v copy -copyts, bruto-orig.mov guardado). Conferir sempre o 'Escuta só'/consoantes curtas no final: o verificador pegou 'Escuta só' virando 'Isso só' (mc-2411-ad05).
- (04/12) (lote 0412b) Recomeço dentro de fala sem pausa ('Então, adivinha. Deixa eu adivinhar'): é tomada errada, cortar a palavra trocada; o montar estende o trecho até palavra seguinte - 0,02 s, então retemporize o início da palavra cortada no vale de energia. O lote.py adiantar nem sempre gera rosto.json: rode scripts/rosto-legenda.py antes do 1º render se faltar (senão legenda-tampa-rosto). produto.de deve cair no início do grupo de legenda seguinte, senão a legenda fica uns quadros no meio da tela sobre a boca na entrada da tela dividida.
- (11/12) (lote 1112, fe-0711-ad03/ad04) Depois de retemporizar a transcrição pela energia, o 'CORTES DE TOMADA' do conferir-ad.py --relatorio usa os tempos do transcricao-orig.json e lista como corte palavras que estão no final (Whisper adiantado para dentro da pausa): conferir na transcrição do final (rev-<p>) antes de relatar como corte.
- (11/12) (lote 1112, la-0412-ad01 e lo-0812-6) frase-repetida falsa do conferir-ad: quando a criadora acrescenta uma palavra ('com', 'o') a duas frases DIFERENTES da copy que têm o mesmo pedaço ('aquela vontade de', 'meu corpo tava'), o bloco de 4 palavras aparece 2x na fala e 0-1x na copy. Não é tomada: conferir com whisper-janela que cada ocorrência segue para o seu complemento, justificar em _avisos e pedir o verificador para o aceito_por_principal.
- (11/12) (lote 1112, lo-0912-3; antes lo-0912-1/6) legenda-sincronia falsa no gancho com pausa gravada longa (ronco/efeito): o Whisper do portão estica palavras para dentro da pausa. Prova: energia na banda de voz do final + whisper-janela no bruto; justificar em _avisos e pedir o verificador. Também: conferir-ad.py quebra com KeyError 'dur' quando um item de sons usa 'ate' (usar 'dur').
- (11/12) (lote 1112, fe-0711-ad06) volume do bipe (piii) não se copia de outro projeto: o mesmo piii.wav com volume 7 deu -18,5 dB num vídeo e -5 dB noutro (13 dB acima da fala). Medir o bipe no final e deixar perto do nível da fala.
- (11/12) (lote 1112, fe-0711-ad05) energia só em 120-4000 Hz não mostra o /s/: o 'ss' de 'essa' pareceu pausa e virou um falso 'gaguejo', e o corte comeu a sílaba. Antes de cortar gaguejo ou pausa no meio de palavra com s/f/x, medir a razão de energia acima de 4,5 kHz sobre 150-1500 Hz (blocos de 20 ms).
- (11/12) (reedição 11/12, lo-0812-2; antes lo-0812-3) 'início muito lento' = fotos do gancho de 3 s com manter nas pausas mudas em que ela só aponta. Não usar manter para segurar foto: encadear as fotos (cada uma entra no gesto/palavra e sai quando entra a próxima, ~0,7-0,9 s) e deixar o silêncio sair. Ao aumentar foto de canto, crescer a caixa para cima, não para baixo (senão cobre a testa).
- (11/12) (reed1112) Tomada falsa que o Whisper ENGOLE numa cópia só (lo-0812-4: 'E o pior, você pode estar com...' parada e recomeçada; o transcricao.json tinha uma frase só espalhada pelas duas tomadas, o ads-literal não acusou e a edição e a reedição do gancho deixaram passar; só o verificador ouviu). Sinal: legenda 0,5-1,4 s adiantada por vários segundos depois de uma pausa no meio da frase. Confirmar com whisper-janela em janelas curtas + energia; o 'cortar' só tira PALAVRAS: se a tomada falsa não está na transcrição, insira as palavras dela (tempos pela energia) para o cortar valer, e retemporize a tomada boa e o que vem depois até voltar a bater.
- (11/12) (reedição 11/12, v0712-ad06 'áudio atrasado') o celular pode parar a IMAGEM antes do fim e o som continuar (buraco de 5,7 s). O lote.py converter() espalhava os quadros pela duração e a imagem atrasava até 4,6 s. Corrigido: com buraco > 0,5 s entre quadros converte no tempo real (fps=30) e avisa; o trecho sem imagem precisa de cobertura (foto do produto) + pendência. Auditoria de 11/12: só esse vídeo tinha buraco.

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
- Foto "cansada/exausta" de qualquer criadora: o SD img2img TROCA O ROSTO ("o rosto da foto não tem nada a ver com ela", CORREÇÃO DO USUÁRIO em reedição, 03/12). Fazer edição local sobre a foto REAL, sem IA: olheiras, pálpebra sombreada, pele opaca/pálida, lábios com menos cor, saturação -17%, contraste -8% (receita `entrada/reeditar0212/cansar-la-2611-ad06.py`); crop na proporção do topo, sem distorcer.
- O checar-plano exige "envelhecid" no nome quando o roteiro pede envelhecida: pedido diferente do usuário → `_avisos` + `--forcar` (02/12).
- Headline: `{"texto", "de", "ate"}` ou estilo TikTok `{"linhas": [...], "de", "ate", "y"}` (tarjas pretas, última amarela).
- Headline com o MESMO nº de linhas da ficha (`HEADLINE em N linhas`), sem quebrar nem juntar (al-1511-ad04) (02/12).
- Headline "formato da ref ssstik.io_1789378895428" = caixa BRANCA no topo, texto PRETO caixa alta, Arial Bold ~62 px, box [24,170,1032,276]: gere `headline.png` com PIL e use `fotos` modo `canto` (02/12).
- Com clipe da ref em cima, a headline não pode sumir antes do pedido (lo-2711-2) (02/12).
- "Sem legenda" = `"semLegenda": true` (seta e B-roll continuam) (27/11).
- (04/12) (lote 0412) PNG transparente (produto sem fundo, headline com emoji) não passa pelo montar-ads: render em -final-base.mp4 e sobrepor depois (out/<p>-sobrepor.py, lo-0212-7/lo-0212-5); remontar exige refazer a sobreposição. Fotos novas em .painel/mcf/ref: zencial-ghk*, nac-alwaysfit* (a antiga tinha sumido). Sem foto do Magnésio Active 7 da Revita Beauty.
- (08/12) Foto de produto no Drive pode estar SEM extensão (PRODUTOS/'magnesio active 7' é um JPEG): listar a pasta PRODUTOS inteira, não só *.jpg/png, antes de dizer que não há foto. Magnésio Active 7 da Revita Beauty: .painel/mcf/ref/magnesio-active7.jpg (não usar a foto do Revita Complexo B).

## Entrega (só o principal)
- Preparar o lote: `python scripts/lote.py tudo --lote <lote>` (listar, copiar, roteiros, preparar, casar, fotos, adiantar); o casar gera fichas, `brief-<p>.md`, `duplas.tsv` e avisa lição sem etiqueta no aprendizado.
- Pastas "FEITO"/"feito" também se editam; varrer o Drive inteiro das criadoras antes de fechar o lote (16/11); Denner não é criador: não editar.
- Perguntas: `python scripts/lote.py perguntas` → `entrada/<lote>/perguntas.md`; cole no fim da mensagem ao usuário, uma vez (02/12).
- Entregar: `python scripts/lote.py entregar [--seco] [--reter] [--forcar] [p ...]`; só com `out/conferir/<p>.json` aprovado e deste final (mtime/tamanho); confere a cópia no Drive (tamanho + duração; truncada é apagada) e registra em `out/conferir/entregas.jsonl` (02/12).
- Destino: Drive "CONTAS A POSTAR(ttk)" `<Criadora>/videos prontos/<nome do final>/` com o final e o original; nada novo em `augusto/` (29/11).
- A pasta de origem que fica vazia depois de mover o original é apagada (`apagar_origem_vazia`; nunca a pasta da criadora) (02/12).
- **Reeditados**: vídeo devolvido em `videos prontos/reeditar/<nome>/` → o pedido de correção está em `o que refazer.txt` na pasta (reprovado pela tela "Revisar vídeos"; ler inteiro) ou, nas pastas antigas, no nome do arquivo editado; corrija tudo, entregue em `videos prontos/reeditados/<nome>/` como `<nome>.mp4` + original (sem o .txt) e, conferido, apague a pasta em reeditar (02/12, 08/12). Aprovados vão para `<Criadora>/aprovados/<nome>/`: não mexer (08/12).
- Fluxo da reedição: diagnóstico → correção → verificador → reeditados (02/12).
- **Aprender com cada reprovação (REGRA DO USUÁRIO, 09/12)**: para cada correção de reedição, decida se o erro foi só daquele vídeo (material da criadora, pedido específico) ou é um erro que pode se repetir em outros. Se pode se repetir, registre a regra que evita o erro com `python scripts/aprendizado.py add "<o que fazer, com o caso entre parênteses>" --regras <seção deste arquivo>` (nunca `nenhuma` para erro que se repete) ANTES de entregar. Na mensagem ao usuário, uma linha por vídeo: "Regra nova: ..." ou "Só deste vídeo: ...".
- Partes de um AD em pastas diferentes ("AD 06 - Parte II" dentro da pasta do AD 07): o `lote.py entregar` só junta partes da mesma pasta; entregar à mão com o original junto do final certo (03/12).
- Final que sumiu de "videos prontos" depois da entrega pode ter sido movido pela equipe (ex.: `<Criadora>/facebook`, `aprovados`): procurar o nome no CONTAS A POSTAR inteiro antes de achar que falta (03/12).
- PC: 90% de CPU e 95% de RAM (`scripts/limite-cpu-90.ps1`, `scripts/whisper-vez.ps1 -vagas 3 -memMax 95`); filas: `python scripts/vaga.py --estado` (02/12).
- (08/12) REGRA DO USUÁRIO: reprova do portão que o verificador independente comprovou ser alarme falso pode ser entregue sem perguntar. Registrar em out/conferir/<p>.json o campo aceito_por_principal com o motivo e a evidência (o laudo tem de ser deste final) e rodar lote.py entregar; citar no relatório. Sem verificação independente continua bloqueado.
- (09/12) Arquivo SOLTO em videos prontos/reeditar (a equipe move só o vídeo, renomeado com o erro, sem a pasta e sem o original; Lorena 08.12 1/2/4 e Vanessa 02 12 AD 05 / 05 12 AD 04): o nome do arquivo é o pedido; o vídeo é achado pelo TAMANHO igual ao out/<p>-final.mp4 deste PC (nome entregue em out/conferir/entregas.jsonl) e o original é public/projetos/<p>/bruto-orig.mov ou bruto.mov. Entregar em reeditados/<nome>/ como <nome>.mp4 + original copiado do projeto e apagar o arquivo solto. A tela Revisar vídeos já mostra esses arquivos e, ao aprovar ou reprovar, cria a pasta <nome>/ certa.

## Regras do SEU formato (sem-legenda)

### sem-legenda
"Sem legenda" = `"semLegenda": true` no plano-ad (seta e B-roll continuam).

## Índice (detecção é por palavra-chave e pode errar)
Se o EDITOR/linhas soltas pedem um destes e o bloco não está acima, leia em biblioteca/temas/edicao-simples/regras-lote.md: tela-cheia-alternada -> 2 personagens em TELA CHEIA; duplas -> Duplas / 2 personagens; clipe-ref -> regra 5; fundo -> Vídeo de fundo; headline -> regras gerais; foto -> regra 9; envelhecida -> regra 9; som -> Ronco/som na pausa; mutar -> regra 6.

## Ficha

PROJETO: v0812-ad03
ARQUIVO DA CRIADORA: Vanessa Aranha/08 12 26/08 12 - AD 03.mov
ROTEIRO: entrada/lote1212/rot/v.md (e .html), seção [331] (casada pela fala, 0.59)
TÍTULO: AD 03 - Complexo B da Revita
FORMATO (detectado por palavra-chave; regras dele em entrada/lote1212/brief-v0812-ad03.md): sem-legenda
MARCA (copy): Revita Complexo B (foto .painel/mcf/ref/revita-complexo-b.webp) | PASTA/TÍTULO: Revita Complexo B

LINHAS DO AD (headline, ref, instruções soltas):
  REF: [ssstik.io_1796567627913.mp4](https://drive.google.com/file/d/1c2qhAWtVkf9XPG7Uh5yMo1SaTG6rwmIq/view?usp=sharing)

TABELA:
  COPY: Copy: 4 vitaminas que toda mulher que vive cansada precisa conhecer antes de comprar mais uma B12 de farmácia. Opa, vem comigo! Vitamina B6, nota 4. Contribuiu pro metabolismo de proteínas, carboidratos e gorduras e ajudou a imunidade. Mas sozinha ela não deu conta, e foi por isso que eu vivia frustrada: tomava vitamina solta e continuava acordando cansada mesmo dormindo 8 horas. Vitamina B9, nota 3. É o metilfolato, a forma ativa da B9. Ajuda na formação das células vermelhas do sangue e na síntese de aminoácidos, e deu aquela sensação de corpo mais no eixo. Vitamina B7, top 2. Atua na manutenção da pele, do cabelo e das mucosas. Foi a que fez eu sentir que meu corpo tava sendo cuidado por dentro, e não só por fora. Vitamina B12, top 1. É a metilcobalamina, a forma ativa da B12, a que o corpo consegue reconhecer e absorver. Contribui pro metabolismo energético reduzindo o cansaço e a fadiga. Foi a que mais pesou na minha rotina de quem vivia sem energia, sem ânimo pra nada. Só que comprar tudo isso separado, uma B6 num pote, B9 em outro, B12 em outro, sai mais de R$200 por mês. E você ainda vira um porta-comprimidos ambulante. Por isso eu peguei o Complexo B Revita Beauty. Com apenas 1 cápsula por dia, depois da refeição principal, ele junta todas as 8 vitaminas do complexo B no mesmo pote. A B9 e a B12 vêm na forma ativa. Cada pote tem 60 cápsulas e dura 2 meses. E ainda não tem glúten. Tá saindo bem mais em conta comprar por aqui do que em farmácia. E se você quiser ficar tranquila por mais tempo, tem o kit de 2 e de 3 potes. É produto original, pronta entrega e envio rápido. Clica no link aqui embaixo e cai direto na página do produto, com a ficha completa. Se o link tiver aparecendo aí no cantinho da tela, deu sorte, viu? Ainda tem estoque, e o estoque voa todo dia. Clica e garante o seu antes que acabe.
  EDITOR: PARA CRIADORES E EDITOR Criadora: Grave o vídeo de jaleco branco ou blusa branca, igual como está na ref. Sentada de frente pra câmera EDITOR: Sem headline e sem legendas. Tudo que tiver de azul quem fala é a IA EDITOR: Cria uma voz na Ia que irá falar isso Criadora: Tudo que tiver de preto você fala, de AZUL NÃO EDITOR: Cria uma voz na Ia que irá falar isso EDITOR: Coloque a Vitamina B6 na nota 4, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)e a vitamina b6 fica em quarto, não precisa colocar imagem, só colocar a palavra escrita “VITAMINA B6” Criadora: Faz o 4 com a mão e segue falando, veja a ref. EDITOR: Coloque vitamina b9 na nota 3, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)a vitamina b9 fica em terceiro, não precisa colocar imagem, só colocar a palavra escrita “VITAMINA B9” Criadora: Faz o 3 com a mão e segue falando, veja a ref. EDITOR: Coloque vitamina B7 na nota 2, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)a vitamina B7 fica em segundo, não precisa colocar imagem, só colocar a palavra escrita “ VITAMINA B7” Criadora: Faz o 2 com a mão e segue falando, veja a ref. EDITOR: Coloque a vitamina B12 na nota 1, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)a vitamina b12 fica em primeiro, não precisa colocar imagem, só colocar a palavra escrita “VITAMINA B12” Criadora: Faz o 1 com a mão e segue falando, veja a ref. Criadora: Se tiver o produto, mostra ele nessa parte EDITOR: Se a criadora não tiver o produto coloca um B-rol do produto aqui sem fundo EDITOR: Seta apontando para o botão laranja deixar até o final do vídeo.


CHECKLIST (responda item a item no relatório: feito / não feito e por quê; [padrão] = o montar-ads já faz):
  1. Criadora: Grave o vídeo de jaleco branco ou blusa branca, igual como está na ref. Sentada de frente pra câmera
  2. EDITOR: Sem headline e sem legendas. Tudo que tiver de azul quem fala é a IA
  3. EDITOR: Cria uma voz na Ia que irá falar isso
  4. Criadora: Tudo que tiver de preto você fala, de AZUL NÃO
  5. EDITOR: Cria uma voz na Ia que irá falar isso
  6. EDITOR: Coloque a Vitamina B6 na nota 4, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)e a vitamina b6 fica em quarto, não precisa colocar imagem, só colocar a palavra escrita “VITAMINA B6”
  7. Criadora: Faz o 4 com a mão e segue falando, veja a ref.
  8. EDITOR: Coloque vitamina b9 na nota 3, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)a vitamina b9 fica em terceiro, não precisa colocar imagem, só colocar a palavra escrita “VITAMINA B9”
  9. Criadora: Faz o 3 com a mão e segue falando, veja a ref.
  10. EDITOR: Coloque vitamina B7 na nota 2, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)a vitamina B7 fica em segundo, não precisa colocar imagem, só colocar a palavra escrita “ VITAMINA B7”
  11. Criadora: Faz o 2 com a mão e segue falando, veja a ref.
  12. EDITOR: Coloque a vitamina B12 na nota 1, pois você irá colocar no vídeo um lista como essa aqui da imagem [Captura de tela 2026-12-06 114539.png](https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing)a vitamina b12 fica em primeiro, não precisa colocar imagem, só colocar a palavra escrita “VITAMINA B12”
  13. Criadora: Faz o 1 com a mão e segue falando, veja a ref.
  14. [padrão] Criadora: Se tiver o produto, mostra ele nessa parte
  15. [padrão] EDITOR: Se a criadora não tiver o produto coloca um B-rol do produto aqui sem fundo
  16. [padrão] EDITOR: Seta apontando para o botão laranja deixar até o final do vídeo.

DIAGNÓSTICO (gerado pelo lote.py casar):
  IMAGENS NA PASTA DA CRIADORA NO DRIVE: nenhuma. Se o EDITOR pede foto DA CRIADORA: gerar do quadro e DESTACAR (_pendenciasUsuario tipo foto-criadora). "Captura de tela" com link = baixar o link.
  REFS/ARQUIVOS CITADOS (cópia local, se já existe):
    ssstik.io_1796567627913.mp4: public/projetos/lo-0712-1/ref-1796567627913.mp4
    Captura de tela 2026-12-06 114539.png: sem cópia local -> node scripts/baixar-drive.mjs "https://drive.google.com/file/d/1VmzneQXR2dP-jvpcCLnqVtlRxSteTf2L/view?usp=sharing" public/projetos/v0812-ad03
