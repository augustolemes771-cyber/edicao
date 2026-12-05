# Projeto edicao

Motor de edição de vídeo em Remotion (canal Mateus Dias). Para editar um vídeo, siga a skill
`.claude/skills/editar-video/SKILL.md`.

- Verificação: `npx tsc --noEmit` e `npm run conferir -- <projeto>` antes de qualquer render.
- Na nuvem, todo `remotion render`/`still` precisa de
  `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell`.
- Vídeos (`*.mp4`, `*.mov`) e mídia de projeto em `public/projetos/` não vão para o git.
- Texto para o usuário em português.
- Pedido de edição feito direto aqui no Claude Code (fora do chat do painel): antes de editar, rode
  `node scripts/contexto.mjs <projeto>` e siga o que ele imprime (preferências do painel, tema, regras aprendidas e
  pendências que o usuário deixou nas imagens do painel). O painel fica só para ver (Studio, Prévias, Mídias) e anotar.
- Ajustes manuais do painel ficam em `src/projetos/ajustes.json` (por projeto: textos e tempos de cenas, câmera, palavras
  da legenda) e valem por cima do edit.ts. Não apague. Cada cena é achada pela chave `tipo@início` calculada pelo edit.ts:
  se você mudar o início ou o tipo de uma cena ajustada, o ajuste deixa de valer; leve o ajuste para o edit.ts e tire do JSON.
- Sessão na nuvem (claude.ai/code, editando pela conversa): a mídia fica só no PC do usuário. Edite com base em
  `transcricao.json`/`silencios.json`, rode `npx tsc --noEmit` e `npx tsx scripts/qualidade.ts <projeto>`, e faça commit e
  push na branch do painel: o painel do usuário puxa sozinho a cada 20 s e o player atualiza. Antes do push, `git pull --rebase`
  (o painel também envia ajustes e transcrições para a mesma branch).
- Lotes de ADs das criadoras (regra de 29/11/2026): os vídeos prontos vão para o Drive "CONTAS A POSTAR(ttk)",
  em `<Criadora>/videos prontos/<nome do final>/` com o final editado e o original. Entregue com `python scripts/lote.py entregar` (usa `scripts/entrega.py`/`pasta_final`; só sai com o laudo
  `out/conferir/<p>.json` aprovado de `python scripts/conferir-ad.py <p> --transcrever`).
  Nada novo vai para `augusto/`. Denner não é criador: não edite os vídeos dele. A pasta de origem que fica vazia depois de
  mover o original é apagada (`apagar_origem_vazia`, regra de 02/12).
- Modelos e créditos (regra do usuário, 02/12/2026): economizar o máximo sem perder qualidade. Sessão principal, auditoria,
  verificação, diagnóstico e qualquer decisão sobre roteiro/ref/imagem: Fable (o modelo da sessão). Edição de um vídeo
  inteiro por agente (ler ficha, plano, montar): Opus. Tarefas mecânicas com receita pronta (remontar, retranscrever, medir
  energia/quadros, copiar para o Drive, renomear, máscara RVM): Sonnet. Use os agentes de `.claude/agents/` (`editor-ad`,
  `executor-mecanico`, `verificador`) ou passe `model` no Agent/Workflow; nunca suba o modelo de uma tarefa mecânica
  "por garantia": a qualidade vem do verificador em Fable, não do executor.
