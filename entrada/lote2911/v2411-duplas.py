# Duplas do lote 29/11 (Vanessa 24/11 AD 01 e AD 02). Variante do entrada/lote2711/duplas27.py: perguntas, respostas e CORPO podem
# vir de arquivos diferentes (AD 02: perguntas e respostas no "-1", corpo no "-2"); espera da resposta escolhida a dedo (trecho
# em que ela esta parada); a cena inteira do gancho sai ESPELHADA (roteiro: avatar 1 a direita, avatar 2 a esquerda; nos brutos a
# pessoa 1 esta a esquerda e a 2 a direita); legenda das perguntas/respostas = texto fixo espalhado na fala medida pela energia.
# Uso: python entrada/lote2911/v2411-duplas.py <projeto>   (config em entrada/lote2911/v2411-duplas-<p>.json)
import json, os, shutil, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
p = sys.argv[1]
cfg = json.load(open(f'entrada/lote2911/v2411-duplas-{p}.json', encoding='utf8'))
d = f'public/projetos/{p}'
A, R, C = cfg['arqPerguntas'], cfg['arqRespostas'], cfg['arqCorpo']
if not os.path.exists(f'{d}/bruto-original.mov'): shutil.copy(f'{d}/bruto.mov', f'{d}/bruto-original.mov')
if not os.path.exists(f'src/projetos/{p}/transcricao-original.json'): shutil.copy(f'src/projetos/{p}/transcricao.json', f'src/projetos/{p}/transcricao-original.json')
def src(q):
    return f'public/projetos/{q}/bruto-original.mov' if (q == p or os.path.exists(f'public/projetos/{q}/bruto-original.mov')) else f'public/projetos/{q}/bruto.mov'
def trans(q):
    f = f'src/projetos/{q}/transcricao-original.json'
    return json.load(open(f if os.path.exists(f) else f'src/projetos/{q}/transcricao.json', encoding='utf-8'))
fa, fr_, fc = src(A), src(R), src(C)
masc = f'public/projetos/mk-{p}/mascara.mp4'
padA, padD = cfg.get('folgaAntes', 0.3), cfg.get('folgaDepois', 0.55)
pares, resto = cfg['pares'], cfg['resto']
S = 'scale=1080:1920,setsar=1'
g, pv, pa = [], [], []
ant_rb = 0
novo_t = 0.0; palavras = []
def espalha(txt, t0, t1):
    ws = txt.split(); pesos = [len(w) + 2 for w in ws]; tot = sum(pesos); t = t0; out = []
    for w, pe in zip(ws, pesos):
        out.append({'text': ' ' + w, 'startMs': int(t * 1000), 'endMs': int((t + (t1 - t0) * pe / tot) * 1000)})
        t += (t1 - t0) * pe / tot
    return out
for i, par in enumerate(pares):
    qa, qb, ra0, rb0 = par['qa'], par['qb'], par['ra0'], par['rb0']
    ra, rb = ra0 - padA, rb0 + padD
    if i + 1 < len(pares): rb = min(rb, pares[i + 1]['ra0'] - padA - 0.05)
    dq, dr = qb - qa, rb - ra
    if 'espera' in par: da = par['espera']; dfim = da + dq
    else: da = max(ant_rb, ra - dq); dfim = ra
    fr = dq - (dfim - da)
    pad = f',tpad=start_duration={fr:.3f}:start_mode=clone' if fr > 0.01 else ''
    g.append(f'[1:v]trim={da:.3f}:{dfim:.3f},setpts=PTS-STARTPTS,{S},fps=30{pad}[fq{i}]')
    g.append(f'[1:v]trim={ra:.3f}:{rb:.3f},setpts=PTS-STARTPTS,{S},fps=30[fr{i}]')
    g.append(f'[fq{i}][fr{i}]concat=n=2:v=1:a=0[fd{i}]')
    g.append(f'[0:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,{S},fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,format=rgba[pv{i}]')
    g.append(f'[2:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,scale=1080:1920,fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,format=gray,boxblur=1:1[pm{i}]')
    g.append(f'[pv{i}][pm{i}]alphamerge[pr{i}]')
    g.append(f'[fd{i}][pr{i}]overlay=x=0:y=0:shortest=1,hflip,format=yuv420p[v{i}]')
    g.append(f'[0:a]atrim={qa:.3f}:{qb:.3f},asetpts=PTS-STARTPTS[aq{i}];[1:a]atrim={ra:.3f}:{rb:.3f},asetpts=PTS-STARTPTS[ar{i}];[aq{i}][ar{i}]concat=n=2:v=0:a=1[a{i}]')
    pv.append(f'[v{i}]'); pa.append(f'[a{i}]')
    palavras += espalha(par['qtxt'], novo_t + par['q0'] - qa, novo_t + par['q1'] - qa)
    novo_t += dq
    palavras += espalha(par['rtxt'], novo_t + ra0 - ra, novo_t + rb0 - ra)
    novo_t += dr
    ant_rb = rb
g.append(f'[3:v]trim=start={resto:.3f},setpts=PTS-STARTPTS,{S},fps=30,format=yuv420p[vz];[3:a]atrim=start={resto:.3f},asetpts=PTS-STARTPTS[az]')
seq = ''.join(v + a for v, a in zip(pv + ['[vz]'], pa + ['[az]']))
g.append(f'{seq}concat=n={len(pv) + 1}:v=1:a=1[v][a]')
WC = trans(C)
for rt in cfg.get('corpoRetemp', []):  # [a, b, S, E]: palavras do whisper que comecam em [a,b) espalhadas na fala medida [S,E]
    idx = [k for k, w in enumerate(WC) if rt[0] <= w['startMs'] / 1000 < rt[1]]
    novas = espalha(' '.join(WC[k]['text'].strip() for k in idx), rt[2], rt[3])
    for k, nw in zip(idx, novas): WC[k] = {**WC[k], 'startMs': nw['startMs'], 'endMs': nw['endMs']}
for w in WC:
    if w['startMs'] / 1000 >= resto - 0.05:
        palavras.append({**w, 'startMs': int((novo_t + w['startMs'] / 1000 - resto) * 1000), 'endMs': int((novo_t + w['endMs'] / 1000 - resto) * 1000)})
os.makedirs('out/ass', exist_ok=True)
open(f'out/ass/{p}-duplas.txt', 'w').write(';\n'.join(g))
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', fa, '-i', fr_, '-i', masc, '-i', fc, '-/filter_complex', f'out/ass/{p}-duplas.txt',
                    '-map', '[v]', '-map', '[a]', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '18', '-g', '15', '-bf', '0',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-f', 'mp4', f'{d}/bruto.tmp'])
if r.returncode: print(p, 'ERRO'); sys.exit(1)
os.replace(f'{d}/bruto.tmp', f'{d}/bruto.mov')
json.dump(palavras, open(f'src/projetos/{p}/transcricao.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'gancho': round(novo_t, 2), 'fimGancho': round(novo_t, 2), 'resto': resto, 'deslocamento': round(novo_t - resto, 3)}, open(f'src/projetos/{p}/duplas.json', 'w'))
print(p, 'duplas ok; gancho ate', round(novo_t, 2), 's;', len(palavras), 'palavras; deslocamento', round(novo_t - resto, 3))
