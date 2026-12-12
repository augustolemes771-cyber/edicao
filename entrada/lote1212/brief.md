# Lote lote1212 (12/12/2026) — brief comum para os agentes (um vídeo por agente)
<!-- MODELO (02/12/2026). O principal copia para entrada/<lote>/brief.md, troca lote1212/12/12/2026 e acrescenta só o que for
     específico do lote (ex.: planos de uma sessão interrompida, refs já baixadas). Regras e comandos ficam na regras-lote.md:
     não duplique regra aqui. Agente de edição = modelo Opus (agente editor-ad); verificação = Fable. -->

Projeto em C:/Users/vanus/edicao-painel (Windows; motor de ADs em Python/ffmpeg, não Remotion). Git Bash pela ferramenta Bash,
sempre `export PYTHONIOENCODING=utf8` E `export PATH="/c/Users/vanus/AppData/Local/Programs/Python/Python311:/c/Users/vanus/AppData/Local/Programs/Python/Python311/Scripts:$PATH"`
(o `python` padrão virou o 3.13 em 10/12, sem numpy/OpenCV: conferir-ad, rosto-topo, fotos-criadora e máscaras falham nele). Texto em português. Não pergunte nada: decida, registre e anote no relatório.
Anote a HORA DE INÍCIO agora; ela vai no relatório (medição do lote).

## Leia antes de começar (nesta ordem)
1. `entrada/lote1212/brief-<p>.md` — regras gerais (regras do usuário 1-12, passo a passo, clipe, som, fotos/headline) + só os
   blocos do SEU formato. Se faltar o arquivo, leia `biblioteca/temas/edicao-simples/regras-lote.md` inteiro.
2. `entrada/lote1212/ficha-<p>.txt` — copy, coluna EDITOR, `FORMATO`, `CHECKLIST`, `HEADLINE em N linhas`, `MARCA (copy) | PASTA`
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
  `out/still-<p>-*`, `out/conferir/<p>*`, `entrada/lote1212/<p>-*`. NÃO mexa em `scripts/`, `index.ts`, `registro.ts`, outros projetos.
  Não entregue no Drive (o principal entrega).
- Whisper só pela fila (ads-literal, transcrever.mjs, whisper-janela.py, conferir-ad.py já usam; à mão:
  `python scripts/vaga.py whisper -- <cmd>`); uma transcrição por vez no seu projeto; nunca `SEM_GPU`. "esperando vaga do whisper
  (3/3 ocupadas, PIDs ...)" é normal: espere, não mate nem relance.
- Placa só pela fila (`gpu-vez.py`); no máximo 2 ffmpeg pesados seus ao mesmo tempo; PC limitado a 90% de CPU e 95% de RAM.
- Lição nova que vale para os próximos: `python scripts/aprendizado.py add "<lição>" --regras <seção|nenhuma>` (ou anote no relatório
  para o principal registrar).

## Específico do lote 1212
- (10/12) Legenda pedida "branca com borda preta e marcação vermelha" (ou regra 2, vermelho padrão): ponha `"estiloLegenda": "vermelho"` no plano; o montar-ads sem o campo sai preta com amarelo.
- B-roll "sem fundo": se só houver foto com fundo de estúdio, recorte (scripts/recortar.py ou rembg do venv-recorte) antes de usar.
- Projetos com sufixo `r` (v0812-ad01r, v0812-ad02r, lo-0812-7r) são REGRAVAÇÕES de vídeos já entregues (o arquivo voltou ao Drive com
  outra duração): edite do zero pelo roteiro; o projeto antigo sem o `r` só serve de referência do que foi aprovado antes (não mexa nele).
- Se `rosto.json` faltar, rode `python scripts/rosto-legenda.py <p>` com o PATH acima.
- Legenda adiantada LOCAL (regra de 10/12): meça janela a janela pela energia e corrija todo trecho > 0,3 s (a frase inteira).
- Palavra bipada: texto censurado também na legenda (11/12). Foto da criadora = foto REAL do Drive; sem foto, pendência que bloqueia (11/12).
