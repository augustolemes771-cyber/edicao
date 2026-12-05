# Lote lote0412 (04/12/2026) — brief comum para os agentes (um vídeo por agente)
<!-- MODELO (02/12/2026). O principal copia para entrada/<lote>/brief.md, troca lote0412/04/12/2026 e acrescenta só o que for
     específico do lote (ex.: planos de uma sessão interrompida, refs já baixadas). Regras e comandos ficam na regras-lote.md:
     não duplique regra aqui. Agente de edição = modelo Opus (agente editor-ad); verificação = Fable. -->

Projeto em C:/Users/vanus/edicao-painel (Windows; motor de ADs em Python/ffmpeg, não Remotion). Git Bash pela ferramenta Bash,
sempre `export PYTHONIOENCODING=utf8`. Texto em português. Não pergunte nada: decida, registre e anote no relatório.
Anote a HORA DE INÍCIO agora; ela vai no relatório (medição do lote).

## Leia antes de começar (nesta ordem)
1. `entrada/lote0412/brief-<p>.md` — regras gerais (regras do usuário 1-12, passo a passo, clipe, som, fotos/headline) + só os
   blocos do SEU formato. Se faltar o arquivo, leia `biblioteca/temas/edicao-simples/regras-lote.md` inteiro.
2. `entrada/lote0412/ficha-<p>.txt` — copy, coluna EDITOR, `FORMATO`, `CHECKLIST`, `HEADLINE em N linhas`, `MARCA (copy) | PASTA`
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
  `out/still-<p>-*`, `out/conferir/<p>*`, `entrada/lote0412/<p>-*`. NÃO mexa em `scripts/`, `index.ts`, `registro.ts`, outros projetos.
  Não entregue no Drive (o principal entrega).
- Whisper só pela fila (ads-literal, transcrever.mjs, whisper-janela.py, conferir-ad.py já usam; à mão:
  `python scripts/vaga.py whisper -- <cmd>`); uma transcrição por vez no seu projeto; nunca `SEM_GPU`. "esperando vaga do whisper
  (3/3 ocupadas, PIDs ...)" é normal: espere, não mate nem relance.
- Placa só pela fila (`gpu-vez.py`); no máximo 2 ffmpeg pesados seus ao mesmo tempo; PC limitado a 90% de CPU e 95% de RAM.
- Lição nova que vale para os próximos: `python scripts/aprendizado.py add "<lição>" --regras <seção|nenhuma>` (ou anote no relatório
  para o principal registrar).

## Específico deste lote (04/12: Fernanda 5, Larissa 5, Lívia 3, Lorena 7, Mariana 4 ADs)
- **Regravações**: `lo-0212-4r`, `ma-2211-ad03r` e `la-2211-ad06r` são arquivos NOVOS que a criadora mandou depois que o AD já tinha sido
  entregue (durações diferentes dos antigos). Edite do zero no projeto com "r"; os projetos sem "r" são do lote antigo: não mexa neles.
- **Larissa 22/11 AD 06 Complexo B** (`la-2211-ad06r`, "22 11 AD06 parte II", 156 s): em 03/12 o AD 06 saiu "um lado só" com
  `la-2211-ad06b` (parte I = queixas; bruto em `public/projetos/la-2211-ad06b/bruto.mov`, só LEIA, não escreva lá) porque faltava o lado das
  respostas. Veja pela fala/quadros o que é esta parte II: se for o lado das respostas (+ corpo), monte as duplas com a parte I como
  perguntas (copie o que precisar para `public/projetos/la-2211-ad06r/`) e esta como respostas; se for o AD inteiro regravado, edite só ela.
  Diga no relatório qual foi o caso.
- **Lívia**: `li-1102-1722` é cópia idêntica (byte a byte) de `li-2311-03` (Fit Hair AD 03): NÃO edite `li-1102-1722`. Celular da Lívia
  grava a 47 fps variável; o `preparar` já converteu (`bruto-original.mov` guardado).
- **Fernanda 27/11 AD 04** (`fe-2711-ad04`): casamento fraco com o roteiro (0,34). Confira pela fala qual AD do roteiro da Fernanda
  (`entrada/lote0412/rot/fe.md`) é este antes de editar; se for outro, use a seção certa e diga no relatório.
- Refs que a ficha mostra "sem cópia local": baixe com o comando que a ficha imprime (`node scripts/baixar-drive.mjs ...`) para o SEU projeto.

## Erros que o verificador pegou no lote da manhã (confira ANTES do portão; o portão não pega estes)
1. **Whisper adiantado 0,5-2,5 s nos brutos da Letícia**: palavras caem em silêncio. Se o `--so-cortes` listar muitas "palavras mantidas sem áudio", retemporize pela energia/`whisper-janela` ANTES do 1º render.
2. **Tomada engolida**: o Whisper junta a tomada errada com a boa e estica os tempos. `cortar` sem palavras dentro NÃO corta (o trecho mantido emenda por cima), e cortar pelos tempos errados apaga a frase boa. Meça a energia (fala / "errei" / silêncio / fala), acrescente as palavras da tomada errada no `transcricao.json` com os tempos medidos, retemporize as da boa e só então `cortar`. Depois do `--so-cortes`, a 1ª palavra depois do `|` tem de ser o começo da tomada boa.
3. **Transcreva o FINAL inteiro** em janelas curtas (`python scripts/whisper-janela.py out/<p>-final.mp4 A B`) e procure "errei" e frase dita 2 vezes. O portão aprovou um final com "Errei" audível.
4. **Consoante inicial comida pelo corte de pausa** ("Sua" virou "Tua"): o sopro do S/F/X começa ~0,15 s antes do vozeado; use `manter` desde o início do sopro.
5. **Legenda com palavra inventada** (confiança < 0,2, ex.: "é que") ou fora da fala por ~1 s após retemporização: compare a legenda com a transcrição do final.
6. **Clipe da ref em split**: confira os primeiros quadros do clipe (não pode abrir com outro painel/estado da animação).
7. **Duplas**: cabelo/mão de quem pergunta sobre o rosto de quem responde → `mascaraR`; rosto de quem pergunta fora do quadro nas esperas → `fundo.escala` ~1,15 + recorte x 0. O portão reprova `congelado` no topo quando é só parede lisa: meça a região das pessoas e, se for só isso, termine como REPROVADO-JUSTIFICADO.
