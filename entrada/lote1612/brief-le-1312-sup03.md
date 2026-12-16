# Brief de le-1312-sup03 (Letícia, suplementos 13/12, AD 03 - Fit Hair / Always Fit)

Ficha: `entrada/lote1612/ficha-le-1312-sup03.txt`. Regras: `biblioteca/temas/edicao-simples/regras-lote.md` (todas as regras do usuário 1-13
e as lições da Letícia de 12/12 e 14/12: fins de palavra fracos e /s/ comidos pelo corte de pausa). Mesmo AD (mesma copy, mesmas
instruções EDITOR) de `fe-1212-ad03` e `lo-0912-214`, aprovados no portão: mesma montagem e mesmos arquivos.

## Formato detectado
headline + tela dividida (foto da ref) + foto de canto + B-roll do produto (mockup flutuando) + seta.

## Decisões
- **Bruto**: convertido pelo principal para 30 fps (original em `bruto-original.mov`); áudio idêntico ao original (correlação 0,99999,
  defasagem 0); rosto.json refeito.
- **Transcrição**: alinhamento forçado MMS_FA (`out/le-1312-sup03-alinhar.py` + `-aplicar-alinhado.py`, receita fe-1212-ad03): o Whisper
  estava até 2,2 s adiantado no gancho e em 'Olha'. Grafia: 'anti-queda' -> 'antiqueda'; 'formativa' -> 'forma' + 'ativa'.
- **Tomada errada engolida pelo Whisper**: 'É um suplemento em cápsulas que tem cisteína, o aminoácido, que é a matéria pré-' (95,84-101,9 s),
  travou em 'pré-'; recomeço completo em 103,65 s (whisper-janela + pausa 101,85-103,65). Palavras inseridas (_inserida) e `cortar [95,80-103,64]`.
- **Repetição suspeita** 80,07-85,88 ('me ajudou' x2) é da copy: mantida.
- **Headline** 'Cabelo ca1ndo? Veja isso agora': tarja vermelha, texto branco, 1 linha (Captura 2026-12-07 215912), centro do vídeo logo
  abaixo da foto de cima (Captura 2026-12-08 211520), de 0 até o início de 'Ou' (~2,9 s do final): só nos primeiros 3 s.
- **Tela dividida** com a 1a foto (colagem) da ref ssstik.io_1796775078797 no mesmo trecho (~2,9 s), enquanto ela aponta pra cima.
- **Foto da mão com cabelo** (Captura 2026-12-08 211310), sem dividir, "um pouco grande" (500 px, canto de cima à esquerda), de 'Ou ele tá
  ficando assim na sua mão?' até o fim de 'mão?' (~2,9 s, máx. 3 s); ela aponta pra cima de novo nesse trecho.
- **Produto**: ela NÃO mostra o pote em nenhum quadro (folhas do bruto) -> B-roll mockup do Fit Hair sem fundo, flutuando (sobe/desce, sombra),
  5 s a partir de 'esse Fit Hair aqui' (82,00 s do bruto), sem tela dividida e sem fundo branco, canto de cima à direita; sobreposto com alfa
  depois do render (`out/le-1312-sup03-sobrepor.py`), porque o montar-ads achata PNG transparente.
- **Seta** do CTA até o fim (montar-ads, frase 'Então, se o link...').
- **Legenda** vermelha padrão abaixo do queixo; 1,1x; corte de pausas com `manter` nas bordas medidas pela energia (`out/le-1312-sup03-bordas.py`).
- **Música (regra 13)**: suplemento = produto físico -> sem música no criativo; o roteiro não pede música;
  `_musica` 'Espresso - Sabrina Carpenter' (a mesma do mesmo AD em fe-1212-ad03).
- **Copy não gravada** (pequena, só aviso): 'indo pro ralo' (ela diz 'o cabelo continua do mesmo jeito?').
- Instruções para a criadora (gravar na cozinha/sala, story com o celular, apontar pra cima): cumpridas no bruto; nada a fazer na edição.
