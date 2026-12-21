# Roda scripts/montar-ads.py SEM alterá-lo, trocando só a legenda do estilo "vermelho" para o formato pedido pelo EDITOR
# (captura "letras brancas bordas pretas e marcação azul"): caixa azul (RGB 24,96,198) e fonte sans pesada (Arial Black).
# Mesma receita do lo-1212-1 / ma-1612-ad04 (mesmo AD do Complexo B). O conferir-ad lê o .ass igual ao estilo "vermelho".
# Uso: python out/le-1612-ad01-montar-azul.py <projeto> [args do montar-ads]
import os, sys
arq = 'C:/Users/vanus/edicao-painel/scripts/montar-ads.py'
src = open(arq, encoding='utf-8').read()
a1 = 'Style: Verm,Anton,66,'
a2 = 'Style: VermCaixa,Anton,66,&H003A20E8,&H003A20E8,&H003A20E8,'
assert a1 in src and a2 in src, 'estilo Verm/VermCaixa mudou no montar-ads.py: revise o invólucro'
src = src.replace(a1, 'Style: Verm,Arial Black,62,').replace(a2, 'Style: VermCaixa,Arial Black,62,&H00C66018,&H00C66018,&H00C66018,')
sys.argv = [arq] + sys.argv[1:]
exec(compile(src, arq, 'exec'), {'__file__': arq, '__name__': '__main__'})
