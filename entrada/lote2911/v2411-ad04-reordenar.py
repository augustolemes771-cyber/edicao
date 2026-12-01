# Reordena as tomadas (avatar 1 amarelo / avatar 2 azul) na ordem da copy e remapeia a transcrição.
import json, subprocess, shutil, os
P = 'v2411-ad04'
pub = f'public/projetos/{P}/'; src = f'src/projetos/{P}/'
if not os.path.exists(pub + 'bruto-orig.mov'): shutil.copy(pub + 'bruto.mov', pub + 'bruto-orig.mov')
if not os.path.exists(src + 'transcricao-orig.json'): shutil.copy(src + 'transcricao.json', src + 'transcricao-orig.json')
W = json.load(open(src + 'transcricao-orig.json', encoding='utf8'))
# (a, b no bruto, palavra inicial de cada trecho)
SEG = [(0.20, 2.12, 'Seu'), (27.45, 28.44, None), (3.48, 11.44, 'Ah,'), (29.48, 35.82, 'Parece'), (12.03, 18.53, 'Ok,'),
       (36.32, 53.32, 'Não,'), (19.19, 25.68, 'Então,'), (54.05, 96.918, 'Não')]
def achar(txt, ini=0):
    for i in range(ini, len(W)):
        if W[i]['text'].strip() == txt: return i
iNao = achar('Não!')
ini = {0: achar('Seu'), 2: achar('Ah,'), 4: achar('Ok,'), 6: achar('Então,'), 3: achar('Parece'),
       5: achar('Não,', achar('Parece')), 7: achar('Não', achar('desaparecem.'))}
fim = {0: ini[2], 2: ini[4], 4: ini[6], 6: iNao, 3: ini[5], 5: ini[7], 7: len(W)}
starts = [ini.get(k) for k in range(len(SEG))]
nova = []; t0 = 0.0
filt = ''; ins = ''
for n, (a, b, t) in enumerate(SEG):
    d = b - a
    filt += f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{n}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[a{n}];'
    ins += f'[v{n}][a{n}]'
    if t is None:
        nova.append({'text': 'Não.', 'startMs': int((t0 + .08) * 1000), 'endMs': int((t0 + d - .14) * 1000), 'timestampMs': int((t0 + .08) * 1000), 'confidence': 1})
    else:
        ws = W[starts[n]:fim[n]]
        o0, o1 = ws[0]['startMs'] / 1000, ws[-1]['endMs'] / 1000
        n0, n1 = t0 + 0.12, t0 + d - 0.14
        for w in ws:
            if n == 7 and w['startMs'] / 1000 < 55.65:
                g = lambda x: 54.19 + (x / 1000 - 53.12) / (55.62 - 53.12) * (55.62 - 54.19)
                s, e = g(w['startMs']) - a + t0, g(w['endMs']) - a + t0
                nova.append({**w, 'startMs': int(s * 1000), 'endMs': int(e * 1000), 'timestampMs': int(s * 1000)}); continue
            f = lambda x: n0 + (x / 1000 - o0) / max(o1 - o0, .01) * (n1 - n0) if len(ws) > 0 and (b - a) < 20 else x / 1000 - a + t0
            s, e = f(w['startMs']), f(w['endMs'])
            nova.append({**w, 'startMs': int(s * 1000), 'endMs': int(e * 1000), 'timestampMs': int(s * 1000)})
    t0 += d
nova.sort(key=lambda w: w['startMs'])
json.dump(nova, open(src + 'transcricao.json', 'w', encoding='utf8'), ensure_ascii=False)
cmd = ['ffmpeg', '-v', 'error', '-y', '-i', pub + 'bruto-orig.mov', '-filter_complex', filt + ins + f'concat=n={len(SEG)}:v=1:a=1[v][a]',
       '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-r', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', pub + 'bruto.mov']
subprocess.run(cmd, check=True)
print('ok', round(t0, 1), len(nova))
