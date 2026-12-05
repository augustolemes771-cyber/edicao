# Lote 0212e (02/12/2026) — brief comum para os agentes (um vídeo por agente)

> Histórico do lote 0212e. Para os próximos lotes use o modelo `biblioteca/temas/edicao-simples/brief-modelo.md` (fluxo de 02/12 noite: whisper-janela, portão conferir-ad obrigatório, duplas com --checar/--mascaras).

Projeto Remotion/ffmpeg em C:/Users/vanus/edicao-painel (Windows). Use Git Bash pela ferramenta Bash, sempre com
`export PYTHONIOENCODING=utf8`. Texto em português. Não pergunte nada: decida e anote no relatório.

LEIA INTEIROS antes de começar: `biblioteca/temas/edicao-simples/regras-lote.md` (regras do usuário, não negociáveis, e o passo
a passo) e a ficha do seu vídeo em `entrada/lote0212e/ficha-<projeto>.txt` (copy + coluna EDITOR da seção casada do roteiro).

Arquivos do vídeo: bruto em `public/projetos/<p>/bruto.mov` (já a 30 fps), transcrição em `src/projetos/<p>/transcricao.json`,
plano em `src/projetos/<p>/plano-ad.json`. Se o plano JÁ EXISTE, foi escrito por uma sessão interrompida hoje de manhã: NÃO confie
nele; refaça a análise (ads-literal, folha de quadros, conferir cada `cortar` pela energia/whisper-cli na janela) e corrija.
Finais `out/<p>-final.mp4` com 0 bytes são lixo dessa sessão: remonte.

Padrão de todo AD (o montar-ads já faz): corta respiração/pausas, 1,1x, legenda `vermelho` no meio (abaixo do queixo), seta
laranja do CTA até o fim, áudio normalizado. "Formato das legendas igual ao desse vídeo" = o padrão. Só o que o roteiro pede a mais.
B-roll do produto (foto em tela dividida `produto` modo "topo") SÓ se a criadora NÃO mostra o produto: confira em quadros grandes
do bruto na fala do produto e no CTA (gestos com a mão/comprimido não contam como mostrar o frasco). Fotos: `.painel/mcf/ref/`
(alivo-life.png, composto-meno.jpg, covitta-magnesio.jpg, creatina-soldiers.jpg, creatina-soufit.png, melatonina.webp,
mounjar-natural.png, mounjarin-psyllium.webp, nac-nacaoverde.png, rejuvex-ultra.png, revita-complexo-b.webp...). Copie para a
pasta do projeto. B-roll na frase da 1ª menção (até ~9 s) e do CTA ("link"/"clica") ao fim.
Tomada errada (frase repetida por erro, palavra cortada, "ah, meu Deus") sai, fica a ÚLTIMA; anáfora da copy fica; só cortar
ENTRE frases. O Whisper do bruto engole repetições e estica palavras por cima do silêncio: meça pela energia (silencedetect /
astats) e confirme com whisper-cli na janela. Se a detecção automática cortar a anáfora, `semRegravacao: true` e corte à mão.

Passos: `python scripts/ads-literal.py <p>` → folha de quadros do bruto (ffmpeg fps=1/3 tile) e LER a imagem → plano-ad.json
(mantenha rostoY/olhosY se existirem) → `python scripts/rosto-topo.py <p>`; `python scripts/pausas-fala.py <p>`;
`python scripts/rosto-legenda.py <p>` → `python scripts/montar-ads.py <p> --so-cortes` (nada da copy pode sair; toda linha AVISO
resolvida ou justificada no relatório; `TOMADA ENGOLIDA` do ads-literal vai para `cortar` antes) → montar SEMPRE
pela fila da placa: `python scripts/gpu-vez.py -- python scripts/montar-ads.py <p>` → conferir com o PORTÃO:
`python scripts/conferir-ad.py <p> --transcrever` (retranscreve o final pela fila e mede ffprobe, áudio/rabo, legenda × fala, nome
errado, frase repetida, copy cortada × não gravada, seta, congelado, rosto tampado). REPROVA = corrigir (cada uma imprime "como
corrigir") e rodar de novo, no máximo 2 remontagens; depois, REPROVADO-JUSTIFICADO com o motivo de cada reprova no relatório.
AVISO = citar no relatório (`copy-nao-gravada` é aviso ao usuário, nunca motivo para remontar). LEIA a folha
`out/conferir/<p>-folha.jpg` (legenda, rosto, B-roll/foto/split, headline, seta, duplas sem ninguém congelado). Não apague palavras
do transcricao.json para passar (o portão compara com transcricao-orig.json). Relatório: comece por
`python scripts/conferir-ad.py <p> --relatorio`. Pausa que come palavra dita baixo: `manter` [[a, b]] no bruto.

Refs do TikTok (quando precisar ver a ref): já pode haver cópia em `public/projetos/*/ref-*.mp4` (`find public/projetos -iname "*<id>*"`);
senão baixe por tikwm/ssstik (yt-dlp costuma ser bloqueado) e guarde em `public/projetos/<p>/ref-<id>.mp4`. Arquivos do Google
Drive (fotos "Captura de tela", refs em .mp4): `node scripts/baixar-drive.mjs` (leia o cabeçalho) ou `scripts/drive.mjs`.

Limites: escreva só em `src/projetos/<p>/*`, `public/projetos/<p>/*`, `public/projetos/mk-<p>*/*`, `src/projetos/rev-<p>/*`,
`out/<p>-*`, `out/still-<p>-*`, `entrada/lote0212e/<p>-*`. NÃO mexa em `scripts/`, `index.ts`, `registro.ts`, nem em outros
projetos. Não entregue no Drive (o principal entrega). Outros agentes rodam em paralelo (gpu-vez cuida da fila da placa); o PC
está limitado a 90%: não abra mais de 2 ffmpeg pesados ao mesmo tempo. WHISPER: só UMA transcrição por vez no seu projeto
(ads-literal, transcrever.mjs do bruto ou do final), nunca em paralelo; o PC serializa 3 whisper-cli no total e pausa os outros,
então a sua pode demorar alguns minutos na fila: espere, não mate nem relance, e NUNCA use a CPU (SEM_GPU).

Relatório final curto: projeto, o que o roteiro pedia e o que foi feito, cortes de tomada errada (tempos no bruto + texto), se
mostra o produto, duração final, avisos (com DESTAQUE para o que fugiu do roteiro/ref ou faltou).

## Duplas / 2 personagens (quando o EDITOR diz "2 personagens" / "duplas" / "avatar 1 e 2")
Siga a seção "Duplas / 2 personagens" do regras-lote (correções de 01/12 e 02/12) com `scripts/duplas-lado.py <config>` (leia o
cabeçalho; modelo de campos: `entrada/lote0212d/li-2211-05-duplas.json` = queixas num arquivo e respostas noutro,
`entrada/correcao0112/lo-2311-1.json` = tudo no mesmo arquivo). Guarde os originais (`orig-a.mov`/`orig-b.mov`) e meça perguntas e
respostas pela ENERGIA. Fluxo (02/12 noite):
0. `python scripts/duplas-medir.py <p> --q <orig-a> [--r <orig-b>] --pares N` mede tomadas, falas (energia), folgas (>= 0,35 s) e
   esperas candidatas e grava um RASCUNHO (`entrada/rascunhos/<p>-duplas.rascunho.json`): LEIA a tabela, troque os textos pelos da
   copy, confira com `--stills` se ela fica no lugar e calada na espera. Aviso de espera curta vai com destaque no relatório.
1. Escreva o config SEM `mascaraDe`, com `"mascara": "public/projetos/mk-<p>/mascara.mp4"` (e `"mascaraR": "public/projetos/mk-<p>r/
   mascara.mp4"` se a mão de quem pergunta passa por cima de quem responde: a oclusão é feita no grafo, sem oclusao.py).
2. `python scripts/duplas-lado.py <config> --checar` até dar código 0 (segundos, sem ffmpeg): mostra por par a câmera lenta, o que
   CONGELA, pausas entre falas e emendas com salto. REPROVADO = não renderiza. Não use `--permitir-*` por reflexo: falta de espera é
   resolvida pela câmera lenta INTERPOLADA (padrão, até 6x) ou trocando de formato (tela cheia alternada, regra 01/12); `--permitir-*
   "motivo"` só com o motivo escrito no relatório.
3. `python scripts/gpu-vez.py -- python scripts/duplas-lado.py <config> --mascaras`: gera as máscaras RVM só dos trechos usados
   (direto do original, sem cortar mk-<p>/bruto.mov; refaz sozinho se idleQ/idleR mudarem), renderiza o bruto e gera a FOLHA do
   gancho + 3 stills por par: LEIA a folha (lado, cobertura, mão, saída de quadro, copo de vidro mostrando o cenário). Para ver um
   instante antes do render: `--stills a,b,c` ou `--folha` (um passe só). Teste sem mexer no bruto: `--saida out/teste/<p>.mp4`.
4. Avisos "AVISAR O USUÁRIO" (lenta > 1,85x) ficam gravados em `src/projetos/<p>/duplas.json` ("avisos"): copie no relatório.
Recorte em TAMANHO REAL (escala 1.0), sem espelhar, no lugar gravado; lado a lado o mais perto possível SEM um cobrir o outro.
Depois: retranscrever o bruto novo (`ELEVENLABS_API_KEY= node scripts/transcrever.mjs <p> public/projetos/<p>/bruto.mov`), trocar as
palavras do gancho pelas de `duplas-gancho.json`, plano com `manter: [[0, gancho]]` e `semRegravacao: true`, B-roll só se não mostra.

## Novidades de 02/12 (otimização; valem para os próximos lotes)
- A ficha tem agora: `CHECKLIST` (coluna EDITOR item a item), `HEADLINE em N linhas` (use exatamente essas linhas), `MARCA (copy) | PASTA/TÍTULO`
  (`<-- DIVERGE` = B-roll da marca que ela FALA), `2 PERSONAGENS ...`, `OUTRA PARTE DO MESMO AD` (um agente só para as partes) e
  `DIAGNÓSTICO` (áudio mais curto que o vídeo, imagens da criadora no Drive, refs já baixadas com o caminho local).
- "2 personagens" no roteiro ≠ duplas-lado automaticamente: (1) 2 lados gravados → duplas-lado (seção acima); (2) tela cheia/takes
  diferentes → trims em tela cheia; (3) um lado só → como gravado, sem duplas-lado, e pendência (regras-lote 11).
- `literal.json`, `silencios.json` e `rosto.json` já foram gerados pelo `lote.py adiantar` (menos 2 personagens/partes). Rode o
  `ads-literal.py <p>` assim mesmo (instantâneo) e LEIA as suspeitas; depois de trocar o bruto (duplas), refaça os três.
- Material que não permite cumprir o roteiro: `_pendenciasUsuario` no plano-ad.json (regras-lote 12), não pergunte.
- Relatório: copie o CHECKLIST da ficha e escreva ao lado de cada item o que foi feito ou por que não.
- `FORMATO` na ficha + `entrada/<lote>/brief-<p>.md` (regras gerais + só os blocos do seu formato: duplas, tela cheia alternada,
  clipe da ref, fundo, headline, sem legenda, foto, som, mutar). A detecção é por palavra-chave: se o EDITOR pede algo que o brief
  não trouxe, o índice no fim do brief diz onde ler.
- Foto DA CRIADORA: `public/projetos/<p>/fotos/indice.json` + `folha.jpg` (todas as imagens da pasta dela no Drive, HEIC convertido,
  rosto medido) e a sugestão em `public/projetos/<p>/foto-criadora.jpg` — CONFIRA na folha quem é. Sem foto no Drive: pendência.
  Gerar envelhecida: `python scripts/fotos-criadora.py <p> --envelhecer` (grade suave; nunca sobrescreve <slug>-envelhecida.jpg).
