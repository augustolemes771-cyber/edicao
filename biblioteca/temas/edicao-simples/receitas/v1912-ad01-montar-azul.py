# Roda scripts/montar-ads.py com a legenda "vermelho" trocada para o formato da captura do EDITOR
# (Captura de tela 2026-12-13 105041.png): letras brancas em caixa alta, borda preta, marcação AZUL na palavra falada,
# tipografia sem serifa larga (Arial Black). Não altera o script: troca só os estilos Verm/VermCaixa na memória.
# Uso (pela fila): python scripts/gpu-vez.py -- python out/v1912-ad01-montar-azul.py <projeto> [opções do montar-ads]
import sys, os
RAIZ = 'C:/Users/vanus/edicao-painel'
src_path = os.path.join(RAIZ, 'scripts', 'montar-ads.py')
src = open(src_path, encoding='utf-8').read()
velho_t = 'Style: Verm,Anton,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,1,0,1,3.5,0,5,110,110,0,1'
velho_c = 'Style: VermCaixa,Anton,66,&H003A20E8,&H003A20E8,&H003A20E8,&H00000000,0,0,0,0,100,100,1,0,1,13,0,5,110,110,0,1'
assert velho_t in src and velho_c in src, 'estilos Verm/VermCaixa mudaram no montar-ads.py: revise este script'
AZUL = '&H00E0761C'  # #1C76E0 (BGR), azul da marcação da captura
src = src.replace(velho_t, 'Style: Verm,Arial Black,56,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,4,0,5,90,90,0,1')
src = src.replace(velho_c, f'Style: VermCaixa,Arial Black,56,{AZUL},{AZUL},{AZUL},&H00000000,0,0,0,0,100,100,0,0,1,12,0,5,90,90,0,1')
sys.argv = [src_path] + sys.argv[1:]
os.chdir(RAIZ)
exec(compile(src, src_path, 'exec'), {'__name__': '__main__', '__file__': src_path})
