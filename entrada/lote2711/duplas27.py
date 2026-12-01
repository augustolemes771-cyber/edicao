# Duplas / "2 personagens" (lote 27/11; ref ssstik.io_1795281074632): gancho2 de 24/11 com as perguntas e as respostas podendo vir de
# ARQUIVOS DIFERENTES (Vanessa 22/11 AD 05-07 "- 1" = queixas, "- 2" = respostas + corpo). Cena das respostas em tela cheia; a da
# pergunta RECORTADA (máscara RVM em public/projetos/mk-<p>/mascara.mp4, feita sobre os primeiros segundos do arquivo das perguntas)
# por cima, do tamanho real (escala 1.0, mesma câmera), espelhada se estiver do lado direito, CONGELADA enquanto a outra responde.
# Também grava a transcrição do bruto novo: perguntas = palavras do Whisper remapeadas; respostas = texto fixo ("Mounjarin Psyllium.")
# espalhado na fala medida pela energia (o Whisper espalha a resposta pelo silêncio); corpo = palavras do arquivo B deslocadas.
# Uso (na raiz): python entrada/lote2711/duplas27.py <projeto>   (config em entrada/lote2711/duplas-<p>.json)
import json, os, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
p = sys.argv[1]
cfg = json.load(open(f'entrada/lote2711/duplas-{p}.json', encoding='utf8'))
d = f'public/projetos/{p}'
A, B = cfg['arqPerguntas'], cfg['arqRespostas']      # projetos de origem (bruto-original.mov se existir, senão bruto.mov)
src = lambda q: f'public/projetos/{q}/bruto-original.mov' if os.path.exists(f'public/projetos/{q}/bruto-original.mov') else f'public/projetos/{q}/bruto.mov'
fa, fb = src(A), src(B)
if A == p or B == p:  # mesmo projeto: guarda o original
    if not os.path.exists(f'{d}/bruto-original.mov'): os.replace(f'{d}/bruto.mov', f'{d}/bruto-original.mov')
    fa = fb = f'{d}/bruto-original.mov'
masc = f'public/projetos/mk-{p}/mascara.mp4'
esc, xr, yr = cfg.get('escalaRecorte', 1.0), cfg.get('xRecorte', 0), cfg.get('yRecorte', 'H-h')
fl = ',hflip' if cfg.get('espelhar') else ''
padA, padD = cfg.get('folgaAntes', 0.3), cfg.get('folgaDepois', 0.55)
pares, resto = cfg['pares'], cfg['resto']
S = 'scale=1080:1920,setsar=1'
g, pv, pa = [], [], []
ant_rb = cfg.get('dirDesde', 0)
novo_t = 0.0; palavras = []
WA = json.load(open(f'src/projetos/{A}/transcricao.json', encoding='utf-8'))
WB = json.load(open(f'src/projetos/{B}/transcricao.json', encoding='utf-8'))
for i, par in enumerate(pares):
    qa, qb, ra0, rb0 = par[:4]
    ra, rb = ra0 - padA, rb0 + padD
    if i + 1 < len(pares): rb = min(rb, pares[i + 1][2] - padA - 0.05)
    dq, dr = qb - qa, rb - ra
    da = max(ant_rb, ra - dq); dfim = ra
    fr = dq - (dfim - da)
    pad = f',tpad=start_duration={fr:.3f}:start_mode=clone' if fr > 0.01 else ''
    g.append(f'[1:v]trim={da:.3f}:{dfim:.3f},setpts=PTS-STARTPTS,{S},fps=30{pad}[fq{i}]')
    g.append(f'[1:v]trim={ra:.3f}:{rb:.3f},setpts=PTS-STARTPTS,{S},fps=30[fr{i}]')
    g.append(f'[fq{i}][fr{i}]concat=n=2:v=1:a=0[fd{i}]')
    g.append(f'[0:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,{S},fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone{fl},format=rgba[pv{i}]')
    g.append(f'[2:v]trim={qa:.3f}:{qb:.3f},setpts=PTS-STARTPTS,scale=1080:1920,fps=30,tpad=stop_duration={dr:.3f}:stop_mode=clone{fl},format=gray,boxblur=1:1[pm{i}]')
    g.append(f'[pv{i}][pm{i}]alphamerge,scale=iw*{esc}:ih*{esc}[pr{i}]')
    g.append(f'[fd{i}][pr{i}]overlay=x={xr}:y={yr}:shortest=1,format=yuv420p[v{i}]')
    g.append(f'[0:a]atrim={qa:.3f}:{qb:.3f},asetpts=PTS-STARTPTS[aq{i}];[1:a]atrim={ra:.3f}:{rb:.3f},asetpts=PTS-STARTPTS[ar{i}];[aq{i}][ar{i}]concat=n=2:v=0:a=1[a{i}]')
    pv.append(f'[v{i}]'); pa.append(f'[a{i}]')
    # transcrição: pergunta (palavras do Whisper de A dentro de [qa, qb]) e resposta (texto fixo na fala medida)
    for w in WA:
        m = (w['startMs'] + w['endMs']) / 2000
        if qa <= m <= qb:
            palavras.append({**w, 'startMs': int((novo_t + max(0, w['startMs'] / 1000 - qa)) * 1000), 'endMs': int((novo_t + min(dq, w['endMs'] / 1000 - qa)) * 1000)})
    novo_t += dq
    txt = cfg['resposta'].split(); a0 = novo_t + (ra0 - ra); dd = (rb0 - ra0) / len(txt)
    for k, t in enumerate(txt):
        palavras.append({'text': ' ' + t, 'startMs': int((a0 + k * dd) * 1000), 'endMs': int((a0 + (k + 1) * dd) * 1000)})
    novo_t += dr
    ant_rb = rb
g.append(f'[1:v]trim=start={resto:.3f},setpts=PTS-STARTPTS,{S},fps=30,format=yuv420p[vz];[1:a]atrim=start={resto:.3f},asetpts=PTS-STARTPTS[az]')
seq = ''.join(v + a for v, a in zip(pv + ['[vz]'], pa + ['[az]']))
g.append(f'{seq}concat=n={len(pv) + 1}:v=1:a=1[v][a]')
for w in WB:
    if w['startMs'] / 1000 >= resto - 0.05:
        palavras.append({**w, 'startMs': int((novo_t + w['startMs'] / 1000 - resto) * 1000), 'endMs': int((novo_t + w['endMs'] / 1000 - resto) * 1000)})
os.makedirs('out/ass', exist_ok=True)
open(f'out/ass/{p}-duplas.txt', 'w').write(';\n'.join(g))
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', fa, '-i', fb, '-i', masc, '-/filter_complex', f'out/ass/{p}-duplas.txt',
                    '-map', '[v]', '-map', '[a]', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '18', '-g', '15', '-bf', '0',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-f', 'mp4', f'{d}/bruto.tmp'])
if r.returncode: print(p, 'ERRO'); sys.exit(1)
os.replace(f'{d}/bruto.tmp', f'{d}/bruto.mov')
json.dump(palavras, open(f'src/projetos/{p}/transcricao.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'gancho': round(sum(pares[i][1] - pares[i][0] for i in range(len(pares))) + 0, 2), 'fimGancho': round(novo_t, 2)}, open(f'src/projetos/{p}/duplas.json', 'w'))
print(p, 'duplas ok; gancho até', round(novo_t, 2), 's;', len(palavras), 'palavras')
