# Aprendizado: Festa / DJ

Regras aprendidas nos vídeos deste tema. O Claude lê isto antes de editar e acrescenta uma linha datada quando o usuário aprova ou corrige algo.


- 2026-12-21 (festa-2112-0122): aftermovie de DJ = vídeo base cortado na grade (montar.py) + remix (mix.py, transições de DJ) + peças por cima em batidas; DJ em ~65% do tempo, sem legenda, texto só o nome (GABRIEL ALLVES, dois L) e a logo do evento.
- 2026-12-21 (festa-2112-0122): peça que usa mix-blend "screen" precisa de dados.mistura=true na cena, senão o fundo preto fica opaco.
- 2026-12-21 (festa-2112-0122): REPROVADO o pacote ouro/prata (coroa, confete metálico, lasers dourados, nome cromado, poeira, equalizador, ondas): 'muito anos 80, nada jovem'. A animação da logo do evento foi aprovada. Festa = linguagem de edit jovem atual (recorte com contorno neon, rastros, figurinha, rabiscos animados, tela dividida, cores elétricas).
- 2026-12-21 (festa-2112-1841): pedido de trailer cinematográfico (1 min): abertura lenta e escura, subida, virada com nome em 3D atrás do DJ, mais galera, rampas de velocidade; sem cenas repetidas e sem DJ distraído.
- 2026-12-21 (festa-2112-1841): não usar faixas pretas de cinema (nem em trailer): tela cheia. Neste vídeo, o cliente não quer a pessoa de cabelo cacheado com cordão de cruz.
- 2026-12-21 (festa-2112-1841): enquanto a versão nova é gerada, o player fica na última completa; codificar sempre em arquivo separado e trocar só quando pronto.
- 2026-12-21 (festa-2112-1841): legenda de música na abertura = UMA palavra por vez no centro, sincronizada (letra pedida ao cliente, não confiar no Whisper). Transição "entrar pela mesa" = janela redonda recortada só no jog, a outra cena já atrás, a câmera passa por dentro (nada surgindo de um ponto).
- 2026-12-21 (festa-2112-1841): contorno de cabelo de referência não vale para o plano todo sem encaixe; manter o recorte próprio enquanto estiver bom, trocar seco (sem mistura) e reposicionar o contorno na cabeça quadro a quadro; conferir ampliado cada quadro da troca.
- 2026-12-21 (festa-2112-1841): parar a tarefa não encerra o render; conferir o processo render-job pelo id.
