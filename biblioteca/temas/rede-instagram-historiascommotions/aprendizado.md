# Aprendizado: historias augusto (instagram)

Regras aprendidas nos vídeos deste perfil (@historiascommotions). O Claude lê isto antes de produzir e acrescenta uma linha datada quando algo é aprovado, corrigido ou rende bem (ou mal) na rede.

- 2026-12-23: 5 vídeos em capítulos 3D (trégua de Natal, gorila invisível, dança de 1518, Petrov, lago Nyos), ainda sem retorno da rede. Na produção: narração em 45 a 58 s pede voz de +12% a +24%; conferir o último quadro do render (saiu vazio em 2 de 5, quebrando a emenda).
- 2026-12-24: Apollo 8 (apollo-1968), 5 capítulos, 54,7 s, voz +18%; ainda sem retorno da rede. Na produção: Lua de perto estoura no branco (usar brilho 0.62 e luz lateral); conferir se toda âncora T usada nos cenários existe (nome errado vira NaN e o objeto some sem erro); o src/projetos/index.ts estava vazio (0 bytes) e foi restaurado do git antes de criar.
- 2026-12-25: melado de Boston (50 s) e roubo da Mona Lisa (49 s), 5 capítulos, voz +22%; sem retorno da rede. Na produção: base comum em src/projetos/hist-comum (ui.tsx e preparar.py); âncora b.at com palavra repetida pega a 1ª ocorrência (usar a frase); casas a mais de 5 m do eixo ficam fora do quadro vertical; papel claro estoura no bloom (cor 0.27).
