# Aprendizado: lobao (tiktok)

Regras aprendidas nos vídeos deste perfil (@lobaoooauauau). O Claude lê isto antes de produzir e acrescenta uma linha datada quando algo é aprovado, corrigido ou rende bem (ou mal) na rede.

- 22/12/2026: formato "Você é..." montado no motor comum src/pecas/voce (kit.tsx + motor.tsx; um mundo.tsx por vídeo, modelo voce-presente). Narração: py -3.11 scripts/preparar-voce.py <projeto>. Personagem grande, com rosto, nunca tapado; título grande por etapa; CTA nos ~4 s finais. 5 primeiros vídeos prontos (presente, mensagem, sangue, raio de sol, latinha), ainda sem resultado de rede.
- 23/12/2026: +3 jornadas (Pix, tartaruga recém-nascida, fogo de Réveillon), sem resultado de rede ainda. Técnica: registrar a peça em src/pecas/registro.ts (sem isso a cena sai preta) e conferir com scripts/folha-tempos.mjs; objetos de apoio atrás do personagem (z menor) para não tapar o rosto.
- 24/12/2026: +2 jornadas (mala despachada, bolha de champanhe), sem resultado de rede ainda. Técnica: líquido transparente sobre fundo escuro deixa o personagem marrom/cinza (usar fundo da cor do líquido); personagem dentro de avião precisa de z na frente da fuselagem.
- 25/12/2026: +2 jornadas (arroz da ceia, banhista na corrente de retorno), sem resultado de rede ainda. Técnica: ao mandar a câmera para longe, usar chaves relativas ('g') e pôr uma chave lateral quando ela troca da frente para trás, senão atravessa o personagem. Disco C: quase cheio: conferir espaço antes de renderizar (~400 MB por vídeo).
