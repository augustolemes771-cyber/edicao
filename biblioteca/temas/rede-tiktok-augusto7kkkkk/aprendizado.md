# Aprendizado: augusto7kkkkk (tiktok)

Regras aprendidas nos vídeos deste perfil (@augusto7kkkkk). O Claude lê isto antes de produzir e acrescenta uma linha datada quando algo é aprovado, corrigido ou rende bem (ou mal) na rede.

- 22/12/2026: série "TE CONTARAM ERRADO" (mito x verdade). Kit em src/pecas/mito: `serie.tsx` (cenas como dados), `edit-base.ts` (cena começa na frase falada), `objetos.tsx`, `scripts/preparar-mito.py` (narração +6% fica em 65 a 75 s) e `scripts/folha-tempos.mjs` (folha de conferência). Projeto novo precisa entrar em src/projetos/index.ts E em src/pecas/registro.ts, senão a tela sai preta. Ainda não há resultado de rede para comparar.
- 23/12/2026: 3 vídeos (mito-aranha, mito-einstein, mito-muralha). O prefixo das peças (serie/mitoEdit) tem de ser único no projeto todo: 'mm' já era do mito-morango e a muralha saiu com os desenhos do morango, sem erro de tsc nem do conferir. Só a folha de quadros (scripts/folha-tempos.mjs) mostrou. Ainda sem resultado de rede.
- 24/12/2026: 5 vídeos (mito-bateria, mito-raio, mito-manga, mito-cerebro, mito-napoleao). Layout: título de 2 linhas vai até y ~560, então desenho alto começa abaixo de 620; placas não passam de x 940 nem de y 1220 (a legenda cobre). Ainda sem resultado de rede.
- 25/12/2026: 2 vídeos (mito-acucar, mito-piscina). Número falado como "Em 1995" sai como UMA palavra na transcrição e a âncora falha no conferir: separar em duas no transcricao.json. Texto solto na arte abaixo de y 1220 some atrás da legenda. Ainda sem resultado de rede.
