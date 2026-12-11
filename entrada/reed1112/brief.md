# Reedição 11/12/2026 — brief comum (um vídeo por agente)

Fluxo aprovado pelo usuário (02/12, 09/12): DIAGNÓSTICO (assistir ao final atual e à ref: quadros + áudio medidos) → CORREÇÃO só do
que foi pedido → portão → relatório. Um verificador independente confere depois; o principal entrega em
`videos prontos/reeditados/<nome>/`. Não entregue no Drive.

Ambiente, filas (GPU/Whisper), limites de escrita e o portão: siga `entrada/lote1012/brief.md` (troque "lote1012" pelo lote da sua
ficha onde ele falar de ficha/brief). Regras: `biblioteca/temas/edicao-simples/regras-lote.md`.
- Ficha e brief do vídeo: `entrada/<lote>/ficha-<p>.txt` e `brief-<p>.md` (o principal diz qual lote).
- Plano atual: `src/projetos/<p>/plano-ad.json` (guarde uma cópia `plano-ad-antes-reed1112.json` antes de mexer).
- Final atual (o que o usuário viu): `out/<p>-final.mp4`. Se houver `out/<p>-sobrepor.py`/`-final-base.mp4`, o final passa por
  sobreposição depois do montar-ads: rode de novo na mesma ordem.
- Não mude nada que o usuário não pediu. Erro que pode se repetir em outros vídeos: diga no relatório "REGRA NOVA: ..."
  (o principal registra); só deste vídeo: "SÓ DESTE VÍDEO: ...".

Fim: `python scripts/conferir-ad.py <p> --transcrever` (código 0, ou REPROVADO-JUSTIFICADO com medida), leia a folha, e relatório
curto: o diagnóstico (o que estava errado, com tempo e evidência), o que mudou, o portão, REGRA NOVA ou SÓ DESTE VÍDEO, hora de início e fim.
