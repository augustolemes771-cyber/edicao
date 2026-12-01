# le-2711-ad01: duplas (ref ssstik.io_1795437802040). Avatar 1 (blusa branca, recortada, à direita) pergunta; avatar 2 (marrom, tela cheia, à esquerda) responde.
# Adaptado de entrada/lote2711/duplas27.py: mesmo arquivo para tudo, fundo marrom só a partir da cena marrom (bgDe), textos fixos.
import json, os, subprocess
os.chdir('C:/Users/vanus/edicao-painel')
p = 'le-2711-ad01'; d = f'public/projetos/{p}'
fa = f'{d}/bruto-original.mov'; masc = f'public/projetos/mk-{p}/mascara.mp4'
Z = 1.2
# (qa, qb, ra0, rb0, bgDe, texto pergunta, (q0,q1), texto resposta)
pares = [(0.0, 5.0, 7.53, 13.06, 5.95, 'Eu tomo creatina normal e você?', (0.64, 3.88), 'Eu tomo a creatina 100% pura, sem sabor, sem corante e sem adoçante.'),
         (15.5, 19.3, 20.9, 22.0, 19.75, 'E qual a diferença?', (16.51, 17.89), 'Eu vou explicar.')]
resto = 24.95
padA, padD = 0.3, 0.55
S = 'scale=1080:1920,setsar=1'
BG = f'scale={int(1080*Z)}:{int(1920*Z)},crop=1080:1920:{int(1080*(Z-1))}:{int(1920*(Z-1))}'
g, pv, pa = [], [], []
palavras = []; novo_t = 0.0
def espalha(txt, t0, t1, base):
    w = txt.split(); dd = (t1 - t0) / len(w)
    for k, t in enumerate(w):
        palavras.append({'text': ' ' + t, 'startMs': int((base + k * dd) * 1000), 'endMs': int((base + (k + 1) * dd) * 1000)})
for i, (qa, qb, ra0, rb0, bg, tq, (q0, q1), tr) in enumerate(pares):
    ra, rb = ra0 - padA, rb0 + padD
    dq, dr = qb - qa, rb - ra
    da = max(bg, ra - dq); dfim = ra
    fr = dq - (dfim - da)
    pad = f',tpad=start_duration={fr:.3f}:start_mode=clone' if fr > 0.01 else ''
    g.append(f'[1:v]trim={da:.3f}:{dfim:.3f},setpts=PTS-STARTPTS,{S},fps=30,{BG}{pad}[fq{i}]')
    g.append(f'[1:v]trim={ra:.3f}:{rb:.3f},setpts=PTS-STARTPTS,{S},fps=30,{BG}[fr{i}]')
    g.append(f'[fq{i}][fr{i}]concat=n=2:v=1:a=0[fd{i}]')
    g.append(f'[0:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,{S},fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,format=rgba[pv{i}]')
    g.append(f'[2:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,scale=1080:1920,fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,format=gray,boxblur=1:1[pm{i}]')
    g.append(f'[pv{i}][pm{i}]alphamerge,scale=iw*{Z}:ih*{Z}[pr{i}]')
    g.append(f'[fd{i}][pr{i}]overlay=x=250:y=H-h:shortest=1,format=yuv420p[v{i}]')
    g.append(f'[0:a]atrim={qa:.3f}:{qb:.3f},asetpts=PTS-STARTPTS[aq{i}];[1:a]atrim={ra:.3f}:{rb:.3f},asetpts=PTS-STARTPTS[ar{i}];[aq{i}][ar{i}]concat=n=2:v=0:a=1[a{i}]')
    pv.append(f'[v{i}]'); pa.append(f'[a{i}]')
    espalha(tq, q0, q1, novo_t + (q0 - qa)); novo_t += dq
    espalha(tr, ra0, rb0, novo_t + (ra0 - ra)); novo_t += dr
g.append(f'[1:v]trim=start={resto:.3f},setpts=PTS-STARTPTS,{S},fps=30,format=yuv420p[vz];[1:a]atrim=start={resto:.3f},asetpts=PTS-STARTPTS[az]')
seq = ''.join(v + a for v, a in zip(pv + ['[vz]'], pa + ['[az]']))
g.append(f'{seq}concat=n={len(pv) + 1}:v=1:a=1[v][a]')
WB = json.load(open(f'src/projetos/{p}/transcricao.json', encoding='utf-8')) if not os.path.exists(f'src/projetos/{p}/transcricao-orig.json') else json.load(open(f'src/projetos/{p}/transcricao-orig.json', encoding='utf-8'))
if not os.path.exists(f'src/projetos/{p}/transcricao-orig.json'): json.dump(WB, open(f'src/projetos/{p}/transcricao-orig.json', 'w', encoding='utf-8'), ensure_ascii=False)
for w in WB:
    if w['startMs'] / 1000 >= 24.6:
        palavras.append({**w, 'startMs': int(max(0, novo_t + w['startMs'] / 1000 - resto) * 1000), 'endMs': int((novo_t + w['endMs'] / 1000 - resto) * 1000)})
os.makedirs('out/ass', exist_ok=True)
open(f'out/ass/{p}-duplas.txt', 'w').write(';\n'.join(g))
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', fa, '-i', fa, '-i', masc, '-/filter_complex', f'out/ass/{p}-duplas.txt',
                    '-map', '[v]', '-map', '[a]', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '18', '-g', '15', '-bf', '0',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-f', 'mp4', f'{d}/bruto.tmp'])
if r.returncode: print('ERRO'); raise SystemExit(1)
os.replace(f'{d}/bruto.tmp', f'{d}/bruto.mov')
json.dump(palavras, open(f'src/projetos/{p}/transcricao.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok; gancho até', round(novo_t, 2), 's', len(palavras), 'palavras')
