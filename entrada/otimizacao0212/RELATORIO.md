# Otimização do processo de edição de ADs — 02/12/2026

Pedido: "faça todos os processos de otimização possíveis para aumentar a velocidade do processo de edição, ler o roteiro com maior
eficiência e tomar melhores decisões da próxima vez, reduzir erros e falhas durante o processo de edição".

## 1. O que deu errado hoje (base medida)

| O quê | Número de hoje |
|---|---|
| Lote 0212e | 24 vídeos, 12 agentes em paralelo, começou 12:04 |
| Whisper travado | ~40 min parados: 14 whisper-cli ao mesmo tempo esgotaram RAM (31 GB) e placa; transcrição caiu para a CPU (~25 min cada) |
| Auditoria dos finais | 27 min, 62 agentes, **23 defeitos confirmados** |
| Correções da auditoria | 55 min, 12 correções; **8 delas foram retemporizar legenda à mão** |
| Vídeos devolvidos por você (reeditar) | 11 vídeos, 70 min |
| Defeitos menores achados de passagem | 40 (15 são legenda adiantada/atrasada/duplicada) |
| Agentes de duplas | 104-112 min por vídeo, contra 92-93 dos vizinhos |

A causa principal: **14 a 16 dos 23 defeitos** vieram do mesmo ponto: o Whisper do bruto erra o tempo das palavras em volta de
regravação e silêncio longo, e isso vai direto para a legenda karaokê e para as emendas. A instrução "meça pela energia e confirme
com whisper-cli" já estava no brief e não impediu nada. A conclusão foi trocar "confira à mão" por scripts com resultado objetivo.

## 2. O que mudou

### Transcrição e recursos do PC
- **Fila única** (`scripts/vaga.py` / `vaga.mjs`): 3 vagas de Whisper e 3 de placa para todos os agentes. Vaga de processo morto é
  liberada sozinha. `gpu-vez.py` agora usa essa fila e não deixa um processo ocupar 2 vagas. Quem espera vê
  "esperando vaga do whisper (3/3 ocupadas, PIDs …)" a cada 30 s.
- `ads-literal.py` e `transcrever.mjs` só pegam a vaga em volta do Whisper. O transcrever espera a placa em vez de cair para a CPU.
- **`scripts/whisper-janela.py <p> A B`**: confere a fala de um trecho do bruto e já devolve os tempos absolutos, com cache. Substitui o
  ffmpeg + whisper-cli improvisado de cada agente.
- **VAD Silero** implementado, mas **desligado** (`COM_VAD=1`). Nos testes acertou mais o tempo (al-1611-ad04: de 27% para 7% de
  palavras com erro acima de 0,4 s), porém **engoliu tomadas repetidas** (al-1611-ad03, al-1311-ad03). Fica para retemporizar
  bruto sem tomada errada.
- O transcrever lista as "palavras suspeitas de alucinação": confiança baixa, palavra curta, dentro de pausa.

### Montagem (`montar-ads.py`, `ads-literal.py`, `checar-plano.py`)
- **Emendas ajustadas pela energia do áudio**: deixa 0,14 s depois da voz e 0,07 s antes. O pedacinho que sobra da tomada errada ("Vo-") sai sozinho.
- Já valiam de rodadas anteriores: rabo de 0,35 s depois da última voz, corte na grade de 1/30 s (a boca não sai de sincronia),
  "ELE ELE" duplicado fora da legenda, placeholder " x" fora, "Legenda por Sônia Ruberti" fora, nomes do dicionário, seta no início
  da frase do CTA.
- **Checagem do plano bloqueia**: com FALHA, o montar-ads sai com código 2 e não monta. Um pedido seu que contraria a regra é
  justificado em `_avisos` e vira aviso.
- `ads-literal`: uma linha `REPETIÇÃO SUSPEITA` por trecho e o alerta novo `TOMADA ENGOLIDA` (o Whisper escreveu a frase uma vez só, mas ela foi dita mais vezes).

### Duplas (2 personagens)
- `duplas-medir.py`: rascunho automático das falas, folgas e esperas.
- `duplas-lado.py --checar`, sem render: **reprova** antes do ffmpeg quem fica parado mais de 0,5 s, espelho e tamanho diferente
  de 1.0. Esses foram os defeitos dos vídeos que você devolveu.
- Câmera lenta interpolada é o padrão (até 6x). Acima de 1,85x o script grava "AVISAR O USUÁRIO".
- Oclusão ("quem responde fica na frente") feita dentro do próprio render com `mascaraR`.
- `--mascaras`: máscara RVM só dos trechos usados, na placa (DirectML), direto do original.
- Folha e 3 fotos por par saem sozinhas depois do render. As cópias improvisadas de hoje foram aposentadas.

### Leitura do roteiro (`lote.py`)
- O `casar` escreve na ficha:
  - **CHECKLIST**: a coluna EDITOR item a item. O agente responde cada item no relatório.
  - **HEADLINE em N linhas**.
  - **MARCA da copy × pasta**, com aviso quando divergem (caso Soldiers × Soufit).
  - **FORMATO**.
  - **2 PERSONAGENS** em 3 classes.
  - **OUTRA PARTE DO MESMO AD**.
  - **DIAGNÓSTICO**: áudio mais curto que o vídeo, fotos da criadora no Drive, refs já baixadas.
- `entrada/<lote>/brief-<p>.md`: cada agente lê as regras gerais mais **só o bloco do formato dele** (`scripts/formato-ad.py`, com
  teste de ouro).
- `lote.py adiantar`: transcrição literal, silêncios e rosto ficam prontos antes dos agentes começarem.
- `lote.py fotos`: índice e folha das fotos da criadora, com a sugestão de qual usar.
- `lote.py perguntas`: junta as pendências (`_pendenciasUsuario`) numa mensagem só para você.
- Dicionário de nomes com 49 regras e testes (`lote_nomes.py --testar`).

### Conferência e entrega
- **Portão `scripts/conferir-ad.py <p> --transcrever`**, obrigatório antes de entregar, leva de 7 a 45 s por vídeo. Mede:
  - arquivo e áudio, rabo e buracos;
  - legenda × fala (reprova só com mais de 1,0 s de diferença);
  - palavra falada sem legenda;
  - nome errado na tela e frase repetida;
  - copy cortada × copy não gravada;
  - seta, imagem congelada, rosto tampado.

  Também gera uma folha de quadros só dos momentos suspeitos.
- `lote.py entregar` só entrega com o laudo **deste** arquivo final. Confere a cópia no Drive (tamanho + duração) e apaga a cópia
  truncada sem mover o original. Toda entrega fica registrada em `out/conferir/entregas.jsonl`.
- Teste do portão nos 27 finais de hoje (`out/conferir/tabela-0212.txt`): 15 reprovados e 12 aprovados.
  - Reprovou os vídeos com legenda fora da fala que a auditoria confirmou: al-1311-ad01, al-1511-ad01, al-1511-ad02.
  - Pegou 3 defeitos reais de legenda que a auditoria não tinha confirmado: la-2211-ad01, ad02, ad03.
  - Parte das reprovas é só retranscrição velha (rodar `--transcrever`).

### Regras e brief
- `biblioteca/temas/edicao-simples/regras-lote.md` foi reorganizada por formato: simples, duplas, clipe da ref, efeito sonoro,
  fotos e headline, entrega. Cada regra ocupa uma linha, com a data da sua correção entre parênteses. Passou de 164 para 120 linhas.
- **Modelo de brief** novo: `biblioteca/temas/edicao-simples/brief-modelo.md`. Portão obrigatório, horário de início e fim no
  relatório, fila do Whisper, duplas com `--checar`.
- `aprendizado.md` continua como histórico e ganhou a entrada de 02/12 com tudo acima.
- O SKILL e o CLAUDE.md foram atualizados só nos comandos que mudaram.
- Regra dos reeditados registrada: o nome do arquivo é o pedido; entrega em `reeditados/<nome>/`; a pasta em `reeditar` é apagada.

## 3. Ganho esperado (estimativas; medir no próximo lote)

| Ponto | Hoje | Esperado | Por quê |
|---|---|---|---|
| Whisper travado | ~40 min | 0 | Fila única de 3 vagas cobre todos os caminhos, inclusive whisper-cli à mão |
| Conferir uma janela do bruto | improvisado, offset somado à mão | 2-4 s por janela (cache depois) | `whisper-janela.py` |
| Início de cada agente | transcrição literal na fila | instantâneo | `lote.py adiantar` roda antes |
| Defeitos de legenda/emenda que chegam à auditoria | 14-16 de 23 | bem menos (meta: metade) | o portão reprova no próprio agente; a meta não foi medida ainda |
| Rodada de correções | 55 min | menor, proporcional aos defeitos que passarem | defeitos corrigidos antes da entrega |
| Duplas | 104-112 min | perto dos 92 min dos vídeos simples | rascunho automático, `--checar` sem render, máscara só dos trechos (com máscaras prontas o gancho saiu em 18-19 min) |
| Reclamações de duplas devolvidas (espelho, por cima, congelado) | 7 em 3 vídeos devolvidos | 0 sem aviso | o checador reprova antes do render |

Os números de defeitos são **meta**, não medição. No próximo lote:
- lançar os editores por workflow, para ter o tempo de cada um;
- cada relatório traz início e fim;
- comparar a auditoria com os 23 defeitos de hoje.

## 4. O que ficou adiado e por quê

- **`formato-duplas.py`** (decidir sozinho lado a lado × corte alternado × tela cheia e gerar o config): adiado.
  - Hoje, com as regras de 01-02/12, nenhum agente errou o formato.
  - As 26 fichas de duplas usam só 3 refs. A decisão é uma tabela de 3 linhas mais uma frase do EDITOR, e já está no `casar` e na regra 11.
  - A detecção automática erraria justamente os casos difíceis: resposta aos 87 s de um bruto de 295 s, 6 respostas para 4 queixas,
    duas pessoas no centro.
  - O ganho de tempo é de 5-10 min, não 20-30.
  - Pode ser refeito depois, com escopo menor.
- **"Rode o script e obedeça" no lugar da conferência manual pela energia**: aplicado em parte.
  - Aplicado: o passo 8 virou o portão, e a janela do Whisper virou `whisper-janela.py`.
  - Ficou como estava: o agente ainda confirma cada suspeita do `ads-literal`. O motivo é que o `ads-literal` ainda não imprime o
    `cortar` pronto, e no teste retrospectivo alguns vídeos com defeito já corrigido saíram aprovados, o que não dá para separar
    com segurança.
  - A seção de duplas continua medindo pela energia.
  - Fica para quando o `ads-literal` sugerir o corte e o teste nos 24 vídeos de hoje passar.
- **VAD como padrão**: não. Ele engole tomadas repetidas, e pegar a tomada errada é justamente a função do `ads-literal`.
- **Servidor de Whisper persistente** (`whisper-janela.py --rapido`, ~0,6 s): só experimental. Deu resultados diferentes para a
  mesma janela em 3 de 8 testes.
- **`ads-literal --aplicar`**, que cortaria sozinho: fora. Corte cego derruba autocorreção legítima da criadora (caso fe-2611-ad07).

## 5. Como usar (resumo)

Principal, no começo do lote:
```
export PYTHONIOENCODING=utf8
python scripts/lote.py tudo --lote <lote>          # fichas, brief-<p>.md, fotos, literal/silêncios/rosto
cp biblioteca/temas/edicao-simples/brief-modelo.md entrada/<lote>/brief.md   # trocar <LOTE> e a data
```
Cada agente (Opus), por vídeo:
```
python scripts/ads-literal.py <p>                  # REPETIÇÃO SUSPEITA / TOMADA ENGOLIDA
python scripts/whisper-janela.py <p> A B           # confirma uma janela do bruto
python scripts/montar-ads.py <p> --so-cortes       # todo AVISO resolvido ou justificado
python scripts/gpu-vez.py -- python scripts/montar-ads.py <p>
python scripts/conferir-ad.py <p> --transcrever    # 0 = aprovado; ler out/conferir/<p>-folha.jpg
python scripts/conferir-ad.py <p> --relatorio
```
Duplas:
```
python scripts/duplas-medir.py <p> --q <orig-a> --r <orig-b> --pares N
python scripts/duplas-lado.py <config> --checar
python scripts/gpu-vez.py -- python scripts/duplas-lado.py <config> --mascaras
```
Fim do lote:
```
python scripts/lote.py perguntas                   # pendências numa mensagem só
python scripts/lote.py entregar --seco             # confere; depois sem --seco
```
Outros: `python scripts/vaga.py --estado` (quem ocupa as filas), `python scripts/formato-ad.py --teste`,
`python scripts/lote_nomes.py --testar`, `python entrada/otimizacao0212/tabela-portao.py` (regressão do portão),
`python scripts/aprendizado.py add "<lição>" --regras <seção|nenhuma>`.
