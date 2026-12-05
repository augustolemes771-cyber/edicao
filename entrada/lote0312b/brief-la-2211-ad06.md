# Brief de la-2211-ad06 (gerado por scripts/formato-ad.py; formato: headline, foto)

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

## Regras do SEU formato (headline, foto)

### headline
Headline: o MESMO nº de linhas da ficha (`HEADLINE em N linhas`), sem quebrar nem juntar (al-1511-ad04 saiu em 3 com 2 na ficha).
Estilo pela ref citada; enquanto houver clipe da ref em cima, a headline não pode sumir antes do pedido (lo-2711-2).

### foto
(repete a regra do usuário 9) 9. **Foto da criadora** ("foto dela envelhecida, no drive") = da pasta INTEIRA dela no Drive (raiz e .HEIC), envelhecida LOCALMENTE, nunca a selfie crua nem serviço externo; **Vanessa: "antes" = CANSADA (só olhos + tom), nunca envelhecida**; receitas na seção "Com fotos e headline" (01/12, 02/12).
Foto DA CRIADORA: a ficha lista em DIAGNÓSTICO as imagens da pasta inteira dela no Drive; sem nenhuma = `_pendenciasUsuario` foto-criadora (regra 12).

## Índice (detecção é por palavra-chave e pode errar)
Se o EDITOR/linhas soltas pedem um destes e o bloco não está acima, leia em biblioteca/temas/edicao-simples/regras-lote.md: tela-cheia-alternada -> 2 personagens em TELA CHEIA; duplas -> Duplas / 2 personagens; clipe-ref -> regra 5; fundo -> Vídeo de fundo; sem-legenda -> regras gerais; envelhecida -> regra 9; som -> Ronco/som na pausa; mutar -> regra 6.

## Ficha

PROJETO: la-2211-ad06
ARQUIVO DA CRIADORA: LARISSA/comprasdalari/22 11/22 11 AD 07  - Composto Meno/AD 06 - Parte II
ROTEIRO: entrada/lote0312b/rot/la1.md (e .html), seção [210] (casada pela fala, 0.00)
TÍTULO: AD 02 - Trans Resveratrol
FORMATO (detectado por palavra-chave; regras dele em entrada/lote0312b/brief-la-2211-ad06.md): headline, foto
OUTRA PARTE DO MESMO AD: la-2211-ad07 (AD 07 - Parte I)
NÃO EDITE AS PARTES SEPARADAS: um agente só (o de la-2211-ad07), orig-a = la-2211-ad07 (AD 07 - Parte I), orig-b = la-2211-ad06 (AD 06 - Parte II); confirme pelo áudio quem pergunta e quem responde.
MARCA (copy): (a copy não cita marca do marcas.json) | PASTA/TÍTULO: Composto Meno

LINHAS DO AD (headline, ref, instruções soltas):
  HEADLINE: Porque ficamos doentes?
  Criativo Ref: [https://drive.google.com/file/d/11sRi8BNweuw-_48QIZRzzmcZeMNgcuLG/view?usp=sharing](https://drive.google.com/file/d/11sRi8BNweuw-_48QIZRzzmcZeMNgcuLG/view?usp=sharing)

TABELA:
  COPY: Copy: Porque mesmo sendo estressadas as mulheres japonesas continuam com energia de sobra e parecem mais jovens mesmo depois dos 50 anos? Isso aqui pode me causar um problema, mas eu vou revelar pra você. Por causa da indústria, muitas pessoas acreditam que elas precisam gastar uma fortuna pra conseguir ter mais energia, proteger o corpo do envelhecimento e cuidar da saúde do coração. Mas e se eu te falar que existe um ingrediente natural que te ajuda a ter mais disposição no dia a dia, proteger as suas células do envelhecimento, melhorar a saúde do seu coração e ainda te dar mais vitalidade pra fazer tudo que você precisa? E esse ingrediente é o trans-resveratrol. Ele ajuda a proteger o corpo dos radicais livres, que são aquelas coisinhas que envelhecem a gente por dentro. Ele também melhora a circulação do sangue, te dá mais energia e disposição pra viver o seu dia sem aquele cansaço. Só que o único problema é que se você for comprar um resveratrol de qualidade separado, você vai gastar uma fortuna. Eu encontrei esse Trans-Resveratrol aqui no TikTok e ele tá muito viralizado. Eu dei uma estudada na fórmula e também na empresa e eu descobri que é uma empresa muito segura e nós podemos confiar. E na sua fórmula você vai encontrar trans-resveratrol com 98% de pureza tudo de origem vegetal. E ele tem um preço excelente e tá disponível aqui no TikTok Shop com entrega bem rápida. Eu consegui o link dele com desconto, se você quiser eu vou deixar nesse carrinho laranja, é só você apertar aqui e já garantir o seu Trans-Resveratrol na oferta. E se você comprar o kit você ainda garante um super desconto, o que é muito legal. Então aperte no carrinho laranja aqui abaixo, já pegue o seu Trans-Resveratrol, comece a cuidar de você, porque você merece esse cuidado.
  EDITOR: PARA CRIADORES E EDITOR Criadora: Grave dentro do carro e com o celular parado te gravando de frente é só seguir o criativo de ref. FELIPE: Headline e legendas nesse formato aqui [ssstik.io_@dani.shop_1775650774806.mp4](https://drive.google.com/file/d/1dubJLluKxms8bH4e-FpA5K0StvrNjayd/view?usp=sharing) Tem quer tela dividida no começo e coloca essa foto aqui [Captura de tela 2026-04-09 103013.png](https://drive.google.com/file/d/1hZyG6VfbAS1EquPBS0jzb8a14Vayc8DW/view?usp=sharing) é basicamente o mesmo formato desse vídeo aqui [ssstik.io_@dani.shop_1775650774806.mp4](https://drive.google.com/file/d/1dubJLluKxms8bH4e-FpA5K0StvrNjayd/view?usp=sharing) Criadora: Se tiver o produto, mostra ele nessa parte FELIPE: Se a criadora não tiver o produto, coloca o B-rol FELIPE: Seta apontando para o botão laranja deixar até o final do vídeo.


CHECKLIST (responda item a item no relatório: feito / não feito e por quê; [padrão] = o montar-ads já faz):
  1. Criadora: Grave dentro do carro e com o celular parado te gravando de frente é só seguir o criativo de ref. FELIPE: Headline e legendas nesse formato aqui [ssstik.io_@dani.shop_1775650774806.mp4](https://drive.google.com/file/d/1dubJLluKxms8bH4e-FpA5K0StvrNjayd/view?usp=sharing) Tem quer tela dividida no começo e coloca essa foto aqui [Captura de tela 2026-04-09 103013.png](https://drive.google.com/file/d/1hZyG6VfbAS1EquPBS0jzb8a14Vayc8DW/view?usp=sharing) é basicamente o mesmo formato desse vídeo aqui [ssstik.io_@dani.shop_1775650774806.mp4](https://drive.google.com/file/d/1dubJLluKxms8bH4e-FpA5K0StvrNjayd/view?usp=sharing)
  2. [padrão] Criadora: Se tiver o produto, mostra ele nessa parte FELIPE: Se a criadora não tiver o produto, coloca o B-rol FELIPE: Seta apontando para o botão laranja deixar até o final do vídeo.
  HEADLINE em 1 linha(s), uma por linha, sem quebrar nem juntar: 1) Porque ficamos doentes?

DIAGNÓSTICO (gerado pelo lote.py casar):
  IMAGENS NA PASTA DA CRIADORA NO DRIVE (29; a foto pedida pode ser de terceiro — confira; HEIC: ffmpeg -i x.HEIC -frames:v 1 x.jpg):
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 10.19.09.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 10.21.58.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 10.28.01.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 10.30.00.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 10.43.20.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 10.43.25.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 11.00.55.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 11.25.05.jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 11.25.06 (1).jpeg
    G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)/LARISSA/imagens larissa/WhatsApp Image 2026-05-06 at 11.25.06 (2).jpeg
    ... e mais 19
  REFS/ARQUIVOS CITADOS (cópia local, se já existe):
    https://drive.google.com/file/d/11sRi8BNweuw-_48QIZRzzmcZeMNgcuLG/view?usp=sharing: sem cópia local -> node scripts/baixar-drive.mjs "https://drive.google.com/file/d/11sRi8BNweuw-_48QIZRzzmcZeMNgcuLG/view?usp=sharing" public/projetos/la-2211-ad06
    ssstik.io_@dani.shop_1775650774806.mp4: sem cópia local -> node scripts/baixar-drive.mjs "https://drive.google.com/file/d/1dubJLluKxms8bH4e-FpA5K0StvrNjayd/view?usp=sharing" public/projetos/la-2211-ad06
    Captura de tela 2026-04-09 103013.png: sem cópia local -> node scripts/baixar-drive.mjs "https://drive.google.com/file/d/1hZyG6VfbAS1EquPBS0jzb8a14Vayc8DW/view?usp=sharing" public/projetos/la-2211-ad06
