# Lote 01/12 — instruções comuns a todos os agentes

Você edita AD(s) de criadoras de UGC (vídeo vertical, talking head) num motor ffmpeg já pronto. Raiz do projeto:
`C:/Users/vanus/edicao-painel` (Windows; use o Bash = Git Bash, com `export PYTHONIOENCODING=utf8`; caminhos com barra normal).

1. LEIA PRIMEIRO, INTEIRO: `biblioteca/temas/edicao-simples/regras-lote.md` (regras do usuário e passo a passo; valem acima de tudo).
2. Para cada projeto seu: a ficha `entrada/lote0112/ficha-<p>.txt` traz a seção do roteiro casada (copy + coluna EDITOR + refs).
   Bruto em `public/projetos/<p>/bruto.mov`, transcrição em `src/projetos/<p>/transcricao.json` (já com nomes corrigidos).
3. Roteiro à risca: faça tudo que a seção pede e nada além. Tela dividida SÓ quando o roteiro disser "tela dividida" ou a ref mostrar
   (B-roll do produto em tela dividida é pedido padrão quando a criadora NÃO mostra o produto). "Coloca essa foto aqui" sem dizer tela
   dividida = foto pequena no canto (`fotos` modo "canto", ver regras). Refs/links do roteiro: baixe (Drive: 
   `curl -sL -o <arq> "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`; TikTok: tikwm/ssstik) para
   `public/projetos/<p>/ref-*.mp4` e OLHE a ref (folha de quadros) antes de decidir o formato.
4. "Sem legenda" no roteiro = `"semLegenda": true`. Headline: copie o texto exato e o estilo da ref (ver regras).
5. Montar SEMPRE pela fila da placa: `python scripts/gpu-vez.py -- python scripts/montar-ads.py <p>`. Não rode render do Remotion.
6. Só escreva nos SEUS arquivos (`src/projetos/<p>/*`, `public/projetos/<p>/*`, `out/<p>-*`, `out/still-<p>*`, `src/projetos/rev-<p>/*`,
   `entrada/lote0112/<p>-*`). NÃO edite `scripts/` (se achar um bug num script, contorne e conte no relatório). NÃO entregue no Drive,
   NÃO faça git commit. Não pergunte nada: decida e anote.
7. Confira o final (passo 8 das regras): vídeo = áudio, folha de quadros lida por você, retranscrição sem tomada repetida.
8. Relatório final CURTO (até 10 linhas por vídeo): projeto, AD, o que o roteiro pedia e o que foi feito, cortes de tomada errada,
   avisos (referência que não deu para baixar, foto que faltou, dúvida que você decidiu sozinho). Diga o caminho do final.
