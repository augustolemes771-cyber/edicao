# Dupla (2 avatares) no começo: o bruto mostra cada avatar em um take; a outra avatar entra recortada (máscara RVM), parada, no mesmo lugar.
# Uso: python entrada/lote2911/dupla-intro.py <p> <fim_intro> <marrom_ref_t> <branca_ref_t> <seg1:cor,seg2:cor...>  (cor = quem aparece no take)
import subprocess, sys, os
p, fim, tm, tb = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
cortes = [float(x) for x in sys.argv[5].split(',')]  # limites dos takes; o 1º take é marrom, alterna
d = f'public/projetos/{p}'
orig = f'{d}/bruto-semdupla.mov'
if not os.path.exists(orig): os.replace(f'{d}/bruto.mov', orig)
def cut(nome, t):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',orig,'-ss',str(t),'-i',f'{d}/mascara-ini.mp4','-filter_complex',
        '[1:v]format=gray[m];[0:v][m]alphamerge,format=rgba[o]','-map','[o]','-frames:v','1',f'{d}/{nome}.png'],check=True)
cut('recorte-marrom', tm); cut('recorte-branca', tb)
lim = [0.0] + cortes + [fim]
mar = [(lim[i], lim[i+1]) for i in range(0, len(lim)-1) if i % 2 == 0]   # takes da marrom -> branca entra
bra = [(lim[i], lim[i+1]) for i in range(0, len(lim)-1) if i % 2 == 1]   # takes da branca -> marrom entra
en = lambda L: '+'.join(f"between(t,{a:.3f},{b:.3f})" for a, b in L)
fc = f"[0:v][1:v]overlay=enable='{en(bra)}'[x];[x][2:v]overlay=enable='{en(mar)}',format=yuv420p[v]"
subprocess.run(['ffmpeg','-v','error','-y','-i',orig,'-i',f'{d}/recorte-marrom.png','-i',f'{d}/recorte-branca.png','-filter_complex',fc,
    '-map','[v]','-map','0:a','-c:v','libx264','-crf','14','-preset','fast','-r','30','-c:a','copy',f'{d}/bruto.mov'],check=True)
print('ok')
