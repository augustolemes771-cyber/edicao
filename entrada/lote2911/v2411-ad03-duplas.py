# v2411-ad03: dupla (Av1 verde = perguntas recortada/espelhada à direita, Av2 amarela = respostas) + corpo sem as tomadas erradas.
# Adaptado de entrada/lote2711/duplas27.py (cópia própria: resposta/pergunta diferentes por par e corpo em vários trechos).
import json, os, subprocess
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
p = 'v2411-ad03'
d = f'public/projetos/{p}'
orig = f'{d}/bruto-original.mov'
if not os.path.exists(orig): os.replace(f'{d}/bruto.mov', orig)
masc = f'public/projetos/mk-{p}/mascara.mp4'
esc = 1.0  # tamanho real (mesma câmera), empurrada para a borda direita (regra de 24/11)
S = 'scale=1080:1920,setsar=1'
padA, padD = 0.3, 0.3
# (qa, qb, ra0, rb0): pergunta verde [qa,qb]; resposta amarela fala em [ra0, rb0]
pares = [(17.85, 20.19, 87.43, 92.30), (31.85, 33.40, 129.48, 130.30)]
corpo = [(158.95, 202.85), (217.95, 228.72), (253.40, 295.35)]
g, pv, pa = [], [], []
ant_rb = 0
for i, (qa, qb, ra0, rb0) in enumerate(pares):
    ra, rb = ra0 - padA, rb0 + padD
    dq, dr = qb - qa, rb - ra
    da = max(ant_rb, ra - dq); dfim = ra
    fr = dq - (dfim - da)
    pad = f',tpad=start_duration={fr:.3f}:start_mode=clone' if fr > 0.01 else ''
    g.append(f'[1:v]trim={da:.3f}:{dfim:.3f},setpts=PTS-STARTPTS,{S},fps=30{pad}[fq{i}]')
    g.append(f'[1:v]trim={ra:.3f}:{rb:.3f},setpts=PTS-STARTPTS,{S},fps=30[fr{i}]')
    g.append(f'[fq{i}][fr{i}]concat=n=2:v=1:a=0[fd{i}]')
    g.append(f'[0:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,{S},fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,hflip,format=rgba[pv{i}]')
    g.append(f'[2:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,scale=1080:1920,fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,hflip,format=gray,boxblur=1:1[pm{i}]')
    g.append(f'[pv{i}][pm{i}]alphamerge,scale=iw*{esc}:ih*{esc}[pr{i}]')
    g.append(f'[fd{i}][pr{i}]overlay=x=W-w+400:y=H-h:shortest=1,format=yuv420p[v{i}]')
    g.append(f'[0:a]atrim={qa:.3f}:{qb:.3f},asetpts=PTS-STARTPTS[aq{i}];[1:a]atrim={ra:.3f}:{rb:.3f},asetpts=PTS-STARTPTS[ar{i}];[aq{i}][ar{i}]concat=n=2:v=0:a=1[a{i}]')
    pv.append(f'[v{i}]'); pa.append(f'[a{i}]')
    ant_rb = rb
for k, (a, b) in enumerate(corpo):
    g.append(f'[1:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS,{S},fps=30,format=yuv420p[cv{k}];[1:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[ca{k}]')
    pv.append(f'[cv{k}]'); pa.append(f'[ca{k}]')
seq = ''.join(v + a for v, a in zip(pv, pa))
g.append(f'{seq}concat=n={len(pv)}:v=1:a=1[v][a]')
os.makedirs('out/ass', exist_ok=True)
open(f'out/ass/{p}-duplas.txt', 'w').write(';\n'.join(g))
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', orig, '-i', orig, '-i', masc, '-/filter_complex', f'out/ass/{p}-duplas.txt',
                    '-map', '[v]', '-map', '[a]', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '18', '-g', '15', '-bf', '0',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-f', 'mp4', f'{d}/bruto.tmp'])
if r.returncode: print('ERRO'); raise SystemExit(1)
os.replace(f'{d}/bruto.tmp', f'{d}/bruto.mov')
print('ok')
