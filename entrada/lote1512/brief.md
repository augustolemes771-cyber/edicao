# Lote lote1512 (15/12/2026) — brief comum para os agentes (um vídeo por agente)
<!-- MODELO (02/12/2026). O principal copia para entrada/<lote>/brief.md, troca lote1512/15/12/2026 e acrescenta só o que for
     específico do lote (ex.: planos de uma sessão interrompida, refs já baixadas). Regras e comandos ficam na regras-lote.md:
     não duplique regra aqui. Agente de edição = modelo Opus (agente editor-ad); verificação = Fable. -->

Projeto em C:/Users/vanus/edicao-painel (Windows; motor de ADs em Python/ffmpeg, não Remotion). Git Bash pela ferramenta Bash,
sempre `export PYTHONIOENCODING=utf8` E `export PATH="/c/Users/vanus/AppData/Local/Programs/Python/Python311:/c/Users/vanus/AppData/Local/Programs/Python/Python311/Scripts:$PATH"`
(o `python` padrão virou o 3.13 em 10/12, sem numpy/OpenCV: conferir-ad, rosto-topo, fotos-criadora e máscaras falham nele). Texto em português. Não pergunte nada: decida, registre e anote no relatório.
Anote a HORA DE INÍCIO agora; ela vai no relatório (medição do lote).

## Leia antes de começar (nesta ordem)
1. `entrada/lote1512/brief-<p>.md` — regras gerais (regras do usuário 1-12, passo a passo, clipe, som, fotos/headline) + só os
   blocos do SEU formato. Se faltar o arquivo, leia `biblioteca/temas/edicao-simples/regras-lote.md` inteiro.
2. `entrada/lote1512/ficha-<p>.txt` — copy, coluna EDITOR, `FORMATO`, `CHECKLIST`, `HEADLINE em N linhas`, `MARCA (copy) | PASTA`
   (`<-- DIVERGE` = B-roll da marca FALADA), `2 PERSONAGENS`/`OUTRA PARTE DO MESMO AD`, `DIAGNÓSTICO` (áudio × vídeo, fotos da
   criadora no Drive, refs locais). Formato detectado errado: `python scripts/formato-ad.py --brief <ficha> --formato a,b`.

Arquivos: bruto `public/projetos/<p>/bruto.mov` (30 fps), transcrição `src/projetos/<p>/transcricao.json`, plano
`src/projetos/<p>/plano-ad.json`. `literal.json`, `silencios.json` e `rosto.json` já foram gerados pelo `lote.py adiantar`
(menos 2 personagens/partes). Plano já existente de sessão interrompida: refaça a análise. Final com 0 bytes = lixo: remonte.

## Fluxo de um AD (detalhes e campos na regras-lote, "Passo a passo")
1. `python scripts/ads-literal.py <p>` → leia cada `REPETIÇÃO SUSPEITA a-b s` e confirme com
   `python scripts/whisper-janela.py <p> A B` (tempos já absolutos no bruto; não some offset). Tomada errada → `cortar`, fica a
   ÚLTIMA; anáfora e frases paralelas da copy ficam (`manter`). `TOMADA ENGOLIDA a-b s` → `cortar` ou corrigir a transcrição
   ANTES do 1º montar. Se a detecção cortar a anáfora: `semRegravacao: true` e corte à mão.
2. Folha de quadros do bruto (`ffmpeg ... fps=1/3,scale=160:-1,tile=8x4`) e LER: ela mostra o produto? (mostra = sem B-roll).
3. `plano-ad.json` (mantenha `rostoY`/`olhosY`), com `_roteiro`, `_copy` e, se preciso, `_avisos` e `_pendenciasUsuario`.
4. `python scripts/rosto-topo.py <p>` se houver tela dividida.
5. `python scripts/montar-ads.py <p> --so-cortes`: nada da copy pode sair; **toda linha AVISO resolvida ou justificada no
   relatório**; código 2 = checar-plano com FALHA (corrija ou justifique em `_avisos`).
6. Render SEMPRE pela fila: `python scripts/gpu-vez.py -- python scripts/montar-ads.py <p>`.
7. **PORTÃO OBRIGATÓRIO**: `python scripts/conferir-ad.py <p> --transcrever` e LEIA `out/conferir/<p>-folha.jpg`.
   - Código 0 = APROVADO. Código 1 = REPROVADO: corrija pelo "como corrigir" e rode de novo, no máximo 2 remontagens; depois
     termine como REPROVADO-JUSTIFICADO com cada reprova e o motivo. AVISO = citar (`copy-nao-gravada` nunca é motivo de remontar).
   - Não rode o montar-ads depois do render final (gera `ass-velho`); se rodou, remonte e confira de novo.
   - Não apague palavras do transcricao.json para passar (o portão compara com `transcricao-orig.json`).
   - O portão não mede formato das duplas, roteiro cumprido nem conteúdo da headline: isso é com você, pela folha.
   - Sem laudo aprovado DESTE final o `lote.py entregar` não entrega.
8. Relatório (curto): comece por `python scripts/conferir-ad.py <p> --relatorio`; acrescente HORA DE INÍCIO e FIM, o CHECKLIST da
   ficha copiado com o que foi feito ou por que não em cada item, cortes de tomada (tempo no bruto + texto), se mostra o produto,
   `_pendenciasUsuario` e AVISOs com DESTAQUE para o que fugiu do roteiro/ref ou faltou.

## Formatos (o brief-<p>.md já traz o bloco do seu; aqui só o atalho)
- **Duplas (2 lados gravados)**: `duplas-medir.py` (rascunho) → config sem `mascaraDe` (+ `mascaraR` se a mão cobre) →
  `duplas-lado.py <config> --checar` até código 0 → `gpu-vez.py -- python scripts/duplas-lado.py <config> --mascaras` → LER a folha
  e os stills → retranscrever o bruto novo. Avisos "AVISAR O USUÁRIO" de `duplas.json` vão no relatório. `--permitir-*` só com motivo.
- **Tela cheia alternada** ("toda a tela", "takes diferentes"): trims do original na ordem da conversa, sem duplas-lado.
- **Um lado só gravado**: como gravado + `_pendenciasUsuario` segundo-lado.
- **Clipe da ref**: mesmo clipe e mesmo trecho da ref, crop só do clipe, `audio: true` quando a ref toca com som, sai quando ela
  volta a falar (`ateFala`), recorte com `-c:a aac`.
- **Efeito sonoro sem pausa gravada**: `sons` modo mistura, volume ~0,3, por baixo da fala; nunca quadro parado/câmera lenta.
- **Fotos/headline**: foto da criadora confirmada em `public/projetos/<p>/fotos/folha.jpg`; envelhecer só local
  (`fotos-criadora.py <p> --envelhecer`); Vanessa = cansada; headline com o MESMO nº de linhas da ficha.

## Limites (PC compartilhado com ~12 agentes)
- Escreva só em `src/projetos/<p>/*`, `public/projetos/<p>/*`, `public/projetos/mk-<p>*/*`, `src/projetos/rev-<p>/*`, `out/<p>-*`,
  `out/still-<p>-*`, `out/conferir/<p>*`, `entrada/lote1512/<p>-*`. NÃO mexa em `scripts/`, `index.ts`, `registro.ts`, outros projetos.
  Não entregue no Drive (o principal entrega).
- Whisper só pela fila (ads-literal, transcrever.mjs, whisper-janela.py, conferir-ad.py já usam; à mão:
  `python scripts/vaga.py whisper -- <cmd>`); uma transcrição por vez no seu projeto; nunca `SEM_GPU`. "esperando vaga do whisper
  (3/3 ocupadas, PIDs ...)" é normal: espere, não mate nem relance.
- Placa só pela fila (`gpu-vez.py`); no máximo 2 ffmpeg pesados seus ao mesmo tempo; PC limitado a 90% de CPU e 95% de RAM.
- Lição nova que vale para os próximos: `python scripts/aprendizado.py add "<lição>" --regras <seção|nenhuma>` (ou anote no relatório
  para o principal registrar).

## Específico do lote 1512
- Lote de 15/12: 9 vídeos, SÓ da Lívia (08 12 01/02/04/05/06 e 10 12 01/02/03/04). Nada de outras criadoras.
- **MESMOS ROTEIROS já editados e aprovados em 14/12 com outras criadoras. Copie a solução, não reinvente** (scripts, TTS, PNGs, recortes de ref, caixas), adaptando só os TEMPOS ao bruto da Lívia, medidos pela energia e pelos quadros:
  - li-0812-01 <- fe-0812-ad01 / la-0812-ad01; li-0812-02 <- fe-0812-ad02 / la-0812-ad02; li-0812-04 <- fe-0812-ad04 / la-0812-ad04; li-0812-05 <- fe-0812-ad05 / v0812-ad05; li-0812-06 <- fe-0812-ad06 / v0812-ad06
  - li-1012-01 <- fe-1012-ad01 / v1012-ad01; li-1012-02 <- fe-1012-ad02 / v1012-ad02; li-1012-03 <- fe-1012-ad03 / v1012-ad03; li-1012-04 <- fe-1012-ad04 / v1012-ad04
  Leia `src/projetos/<modelo>/plano-ad.json` (e `ia.json`, `lista.json`), `out/<modelo>-*.py` e `public/projetos/<modelo>/`. Copie os arquivos para os nomes do SEU projeto; não escreva nos modelos.
- ADs 08 12 (ranking): sem legenda e sem headline; as partes em azul da copy (gancho "N suplementos..." e os NOMES dos itens) na voz IA edge-tts pt-BR-FranciscaNeural misturada no bruto (`out/<modelo>-ia.py`); lista numerada à esquerda entrando na fala da IA (`out/<modelo>-lista.py` sobre `-final-base.mp4`), com o nº de linhas do roteiro (4 nos ADs 01/02/04, 3 nos 05/06); posição que não cubra o rosto dela nem o produto. Compare a fala da Lívia com a copy: ela pode ter deixado pausa curta para a IA, medir. Gancho sem clipe calado suficiente: siga o campo `insercao` (clipe calado dela), nunca quadro congelado. Medir a fala dela e a IA com ebur128.
- Produto: 02 mostra o pote e 06 mostra o pote verde (confira nos quadros; mostra = sem B-roll). 01 parece mostrar algo escuro perto de 72-76 s: CONFIRA em quadro grande. 04 e 05 parecem não mostrar (confira): B-roll SEM FUNDO, como nos modelos. 10 12 01 mostra o conta-gotas rosa; 02/03/04: confira nos quadros.
- ADs 10 12: legenda `"estiloLegenda": "pop"` como nos modelos; as 3 imagens/clipes nos 3 "assim" emendados, sem pausa muda.
- Tomadas a conferir (whisper-janela): li-0812-02 "Tá saindo bem mais em ponto do que comprar..." recomeçada; li-1012-01 "Então, olha só essas quatro coisas que aconteceram comigo" recomeçada com "a mãe da minha amiga"; li-1012-02 a transcrição alucina "O magnésio, o magnésio..." no "E quarto": o trecho FOI falado, transcreva em janelas curtas e refaça a transcrição dali antes de editar; li-1012-03 "E o pior, tudo." recomeçada; li-1012-04 "que é uma forma muito mais prática, que é uma forma..." e "É só apertar... aqui embaixo" (confira).
- Nomes errados do Whisper ("que é lato" = quelato/treonato, "Soul Fit" = Soufit, "formativa" = forma ativa, "porta-comprimentos", "betilada"): corrija a grafia na transcrição onde houver legenda.
- Sem música em nenhum.
- Pendência padrão dos 08 12: a voz IA Francisca (mesma `_pendenciasUsuario` dos modelos, bloqueia false).
- (10/12) Legenda pedida "branca com borda preta e marcação vermelha" (ou regra 2, vermelho padrão): ponha `"estiloLegenda": "vermelho"` no plano; o montar-ads sem o campo sai preta com amarelo.
- B-roll "sem fundo": se só houver foto com fundo de estúdio, recorte (scripts/recortar.py ou rembg do venv-recorte) antes de usar.
- Se `rosto.json` faltar, rode `python scripts/rosto-legenda.py <p>` com o PATH acima.
- Legenda adiantada LOCAL (regra de 10/12): meça janela a janela pela energia e corrija todo trecho > 0,3 s (a frase inteira); alinhamento forçado (MMS_FA, receita out/lo-1012-1-alinhar.py) é o caminho aprovado.
- Palavra bipada: texto censurado também na legenda (11/12). Foto da criadora = foto REAL do Drive; sem foto, pendência que bloqueia (11/12).
- (14/12, verificador reprovou la-0812-ad06) ANTES do portão, meça TODO início e fim de palavra com s/f/x/ch encostado num corte de pausa (razão >4,5 kHz, blocos de 20 ms) e ponha `manter` começando 0,03 s antes do ataque; o verificador reprova /s/ com só 30-50 ms.
- (14/12, verificador reprovou fe-1012-ad04) Com tela dividida/B-roll modo topo, rode SEMPRE `python scripts/rosto-topo.py <p>` antes do render (o plano precisa de olhosY/rostoY; sem eles o crop padrão corta o rosto e o portão não acusa). LEIA um quadro da tela dividida: olhos ~300 px abaixo da emenda. Fim de palavra fraco (vogal a -35/-45 dB, ex. "eixo") também é comido pelo corte de pausa: medir 80-400 Hz nos fins de palavra encostados em corte.
- (14/12, verificador) A seta do CTA pode cobrir a 1ª letra da legenda ("INK AQUI", "Ó APERTAR"): LEIA 2 quadros do CTA com seta+legenda e afaste uma da outra. Depois de emenda de partes, a legenda da parte anterior não pode sobrar sobre a boca da parte seguinte.
