# Corta a live em trechos de ~30 s, sempre numa pausa real do áudio (de preferência no fim de uma frase).
# Uso: python src/projetos/live-danilow-2112/cortar.py [--so-plano]
import json, re, subprocess, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
AQUI = Path(__file__).resolve().parent
VIDEO = RAIZ / 'public/projetos/live-danilow-2112/midia/danilow.tts-20261221-1354.mp4'
SAIDA = RAIZ / 'out/live-danilow-2112'
MIN, ALVO, MAX = 25.0, 30.0, 35.0

dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(VIDEO)]))
log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(VIDEO), '-vn', '-af', 'silencedetect=n=-58dB:d=0.12', '-f', 'null', '-'],
                     capture_output=True, text=True, errors='replace').stderr
ini = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
fim = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
palavras = json.loads((AQUI / 'transcricao.json').read_text(encoding='utf-8'))
frases = [p['endMs'] / 1000 for p in palavras if p['text'].strip().endswith(('.', '!', '?'))]

# candidatos (tempo, custo): pausas reais; a cada 0,5 s um corte "forçado" bem caro, para nunca faltar opção
cand = []
for a, b in zip(ini, fim):
    t = (a + b) / 2
    perto = min((abs(t - f) for f in frases), default=9)
    custo = (20 if perto < 0.6 else 60) - min(b - a, 0.8) * 25
    cand.append((t, custo, 'frase' if perto < 0.6 else 'pausa'))
cand += [(k * 0.5, 2000, 'forcado') for k in range(1, int(dur * 2))]
cand = [(0.0, 0, 'inicio')] + sorted(c for c in cand if 0 < c[0] < dur) + [(dur, 0, 'fim')]

melhor = [(1e18, None)] * len(cand)
melhor[0] = (0, None)
j0 = 0
for i in range(1, len(cand)):
    t, custo, _ = cand[i]
    while t - cand[j0][0] > MAX:
        j0 += 1
    for j in range(j0, i):
        d = t - cand[j][0]
        if d < MIN:
            break
        v = melhor[j][0] + custo + (d - ALVO) ** 2
        if v < melhor[i][0]:
            melhor[i] = (v, j)

pontos, i = [], len(cand) - 1
while i is not None:
    pontos.append(cand[i])
    i = melhor[i][1]
pontos.reverse()
assert pontos[0][0] == 0, 'sem caminho'

trechos = []
for n, (a, b) in enumerate(zip(pontos, pontos[1:]), 1):
    fala = ''.join(p['text'] for p in palavras if a[0] <= (p['startMs'] + p['endMs']) / 2000 < b[0]).strip()
    trechos.append({'n': n, 'de': round(a[0], 3), 'ate': round(b[0], 3), 'dur': round(b[0] - a[0], 2), 'corte': b[2], 'fala': fala})
(AQUI / 'trechos.json').write_text(json.dumps(trechos, ensure_ascii=False, indent=1), encoding='utf-8')
ds = [t['dur'] for t in trechos]
tipos = [t['corte'] for t in trechos]
print(len(trechos), 'trechos;', min(ds), 'a', max(ds), 's;', {k: tipos.count(k) for k in set(tipos)})
if '--so-plano' in sys.argv:
    sys.exit()

SAIDA.mkdir(parents=True, exist_ok=True)
for t in trechos:
    m, s = divmod(int(t['de']), 60)
    destino = SAIDA / f"trecho {t['n']:03d} ({m:02d}m{s:02d}s).mp4"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t['de']), '-i', str(VIDEO), '-t', str(round(t['ate'] - t['de'], 3)),
                    '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '23', '-b:v', '0', '-pix_fmt', 'yuv420p',
                    '-af', 'volume=30dB,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(destino)], check=True)
print('pronto em', SAIDA)
