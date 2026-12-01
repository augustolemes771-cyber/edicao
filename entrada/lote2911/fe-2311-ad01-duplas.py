# Duplas (AD 01/02 Fernanda 23/11): as duas avatares estão no MESMO arquivo, em sequência (pergunta, resposta, pergunta, resposta, corpo).
# Fundo = a avatar que responde (tela cheia); a que pergunta entra RECORTADA (máscara RVM em public/projetos/mk-<p>/mascara.mp4),
# do tamanho real, e fica CONGELADA enquanto a outra responde. "espelhar" vira só a cena do gancho (fica avatar 1 à direita e 2 à esquerda).
# Uso: python entrada/lote2911/fe-2311-ad01-duplas.py <projeto>   (config em entrada/lote2911/<p>-duplas.json)
import json, os, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
p = sys.argv[1]
cfg = json.load(open(f'entrada/lote2911/{p}-duplas.json', encoding='utf8'))
d = f'public/projetos/{p}'
orig = f'{d}/bruto-original.mov'
if not os.path.exists(orig): os.replace(f'{d}/bruto.mov', orig)
masc = f'public/projetos/mk-{p}/mascara.mp4'
xr, yr, esc = cfg.get('xRecorte', 0), cfg.get('yRecorte', 0), cfg.get('escalaRecorte', 1.0)
fl = ',hflip' if cfg.get('espelhar') else ''
S = 'scale=1080:1920,setsar=1'
g, pv, pa, palavras = [], [], [], []
novo_t = 0.0
def espalhar(texto, a, b, base_raw, base_novo):
    ws = texto.split(); tot = sum(len(w) + 1 for w in ws); t = a
    for w in ws:
        dur = (b - a) * (len(w) + 1) / tot
        palavras.append({'text': ' ' + w, 'startMs': int((base_novo + t - base_raw) * 1000), 'endMs': int((base_novo + t + dur - base_raw) * 1000)})
        t += dur
for i, par in enumerate(cfg['pares']):
    qa, qb = par['q']; da, ra, rb = par['da'], par['ra'], par['rb']
    dq, dr = qb - qa, rb - ra
    fr = dq - (ra - da)
    pad = f',tpad=start_duration={fr:.3f}:start_mode=clone' if fr > 0.01 else ''
    g.append(f'[0:v]trim={da:.3f}:{ra:.3f},setpts=PTS-STARTPTS,{S},fps=30{pad}[fq{i}]')
    g.append(f'[0:v]trim={ra:.3f}:{rb:.3f},setpts=PTS-STARTPTS,{S},fps=30[fr{i}]')
    g.append(f'[fq{i}][fr{i}]concat=n=2:v=1:a=0[fd{i}]')
    g.append(f'[0:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,{S},fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,format=rgba[pv{i}]')
    g.append(f'[1:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,scale=1080:1920,fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone,format=gray,boxblur=1:1[pm{i}]')
    g.append(f'[pv{i}][pm{i}]alphamerge,scale=iw*{esc}:ih*{esc}[pr{i}]')
    g.append(f'[fd{i}][pr{i}]overlay=x={xr}:y={yr}:shortest=1{fl},format=yuv420p[v{i}]')
    g.append(f'[0:a]atrim={qa:.3f}:{qb:.3f},asetpts=PTS-STARTPTS[aq{i}];[0:a]atrim={ra:.3f}:{rb:.3f},asetpts=PTS-STARTPTS[ar{i}];[aq{i}][ar{i}]concat=n=2:v=0:a=1[a{i}]')
    pv.append(f'[v{i}]'); pa.append(f'[a{i}]')
    espalhar(par['pergunta'], par['fq'][0], par['fq'][1], qa, novo_t)
    espalhar(par['resposta'], par['fr'][0], par['fr'][1], ra, novo_t + dq)
    novo_t += dq + dr
resto = cfg['resto']
g.append(f'[0:v]trim=start={resto:.3f},setpts=PTS-STARTPTS,{S},fps=30,format=yuv420p[vz];[0:a]atrim=start={resto:.3f},asetpts=PTS-STARTPTS[az]')
seq = ''.join(v + a for v, a in zip(pv + ['[vz]'], pa + ['[az]']))
g.append(f'{seq}concat=n={len(pv) + 1}:v=1:a=1[v][a]')
W = json.load(open(f'src/projetos/{p}/transcricao-original.json', encoding='utf-8'))
for w in cfg['palavrasCorpo']:  # palavras do começo do corpo retemporizadas (o Whisper espalha pelo silêncio do gancho)
    palavras.append({'text': ' ' + w[0], 'startMs': int((novo_t + w[1] - resto) * 1000), 'endMs': int((novo_t + w[2] - resto) * 1000)})
for w in W:
    if w['startMs'] / 1000 >= cfg['corpoDesde']:
        palavras.append({**w, 'startMs': int((novo_t + w['startMs'] / 1000 - resto) * 1000), 'endMs': int((novo_t + w['endMs'] / 1000 - resto) * 1000)})
os.makedirs('out/ass', exist_ok=True)
open(f'out/ass/{p}-duplas.txt', 'w').write(';\n'.join(g))
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', orig, '-i', masc, '-/filter_complex', f'out/ass/{p}-duplas.txt',
                    '-map', '[v]', '-map', '[a]', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '18', '-g', '15', '-bf', '0',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-f', 'mp4', f'{d}/bruto.tmp'])
if r.returncode: print(p, 'ERRO'); sys.exit(1)
os.replace(f'{d}/bruto.tmp', f'{d}/bruto.mov')
json.dump(palavras, open(f'src/projetos/{p}/transcricao.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'fimGancho': round(novo_t, 2)}, open(f'src/projetos/{p}/duplas.json', 'w'))
print(p, 'duplas ok; gancho até', round(novo_t, 2), 's;', len(palavras), 'palavras')
