# Narração (scripts/narrar.py) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
# Também gera terra.json (pontos de terra do globo; Natural Earth 110m, domínio público).
import json, math, subprocess, sys, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/seca-1877'; M = RAIZ / 'public/projetos/seca-1877'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
orig = P/'transcricao-original.json'
pal = json.loads(orig.read_text(encoding='utf-8'))
CAP = {'Mil', 'Fortaleza', 'Só', 'E'}  # começo de capítulo: respiro um pouco maior
saida = []; novo = []; pos = 0.0; fonte = 0.0
for i, p in enumerate(pal):
    novo.append({**p, 'startMs': round((p['startMs']/1000 - fonte + pos)*1000), 'endMs': round((p['endMs']/1000 - fonte + pos)*1000)})
    if i + 1 == len(pal): break
    a, b = p['endMs']/1000, pal[i+1]['startMs']/1000
    alvo = 0.58 if pal[i+1]['text'].strip() in CAP and p['text'].strip().endswith('.') else 0.42
    if b - a > 0.6:
        meio = a + min(0.28, alvo*0.6)          # guarda o fim da palavra
        fim = b - (alvo - (meio - a))            # e a entrada da próxima
        saida.append(x[int(fonte*SR):int(meio*SR)]); pos += meio - fonte; fonte = fim
saida.append(x[int(fonte*SR):int((pal[-1]['endMs']/1000+0.35)*SR)])
f = int(0.012*SR)
for t in saida: t = t; 
partes = []
for t in saida:
    t = t.copy(); t[:f] *= np.linspace(0,1,f); t[-f:] *= np.linspace(1,0,f); partes.append(t)
FIM = novo[-1]['endMs']/1000 + 2.0
y = np.concatenate(partes); y = np.concatenate([y, np.zeros(max(0, int(FIM*SR)-len(y)), np.float32)])[:int(FIM*SR)]
with wave.open(str(M/'n.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
(P/'transcricao.json').write_text(json.dumps(novo, ensure_ascii=False, indent=1), encoding='utf-8')
ff('-f','lavfi','-i',f'color=c=0x07060a:s=1080x1920:r=30:d={FIM:.3f}','-i',M/'n.wav','-vf','noise=alls=2:allf=t','-c:v','libx264','-preset','veryfast','-crf','30','-g',15,'-bf',0,'-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',M/'video.mp4')
# ambiente sintetizado: vento + mar + grave que respira
ff('-f','lavfi','-i',f'anoisesrc=d={FIM}:c=pink:a=0.6','-f','lavfi','-i',f'anoisesrc=d={FIM}:c=brown:a=1','-f','lavfi','-i',f"aevalsrc='0.20*sin(2*PI*55*t)+0.13*sin(2*PI*82.4*t)+0.07*sin(2*PI*110.3*t)+0.05*sin(2*PI*164.8*t)':d={FIM}",
   '-filter_complex', f"[0]bandpass=f=600:width_type=h:w=800,tremolo=f=0.1:d=0.7,volume=0.55[v];[1]lowpass=f=480,tremolo=f=0.13:d=0.5,volume=0.9[m];[2]tremolo=f=0.1:d=0.45[d];[v][m][d]amix=inputs=3:normalize=0,afade=t=in:d=0.6,afade=t=out:st={FIM-1.6}:d=1.6,alimiter=limit=0.9",'-ar',SR,'-ac',2,M/'ambiente.wav')
(M/'n.wav').unlink()
geo = json.loads((RAIZ/'entrada/seca-1877-geo/land.geojson').read_text(encoding='utf-8'))
polis = []
for ft in geo['features']:
    g = ft['geometry']; polis += [g['coordinates']] if g['type']=='Polygon' else g['coordinates']
def dentro(lon, lat, anel):
    r = False
    for (x1,y1),(x2,y2) in zip(anel, anel[1:]):
        if (y1>lat)!=(y2>lat) and lon < (x2-x1)*(lat-y1)/(y2-y1)+x1: r = not r
    return r
terra, mar = [], []
N = 15000
for i in range(N):
    lat = math.degrees(math.asin(1-2*(i+.5)/N)); lon = (i*137.50776405 + 180) % 360 - 180
    t = any(dentro(lon,lat,p[0]) and not any(dentro(lon,lat,h) for h in p[1:]) for p in polis)
    (terra if t else mar).append([round(lon,1), round(lat,1)])
(P/'terra.json').write_text(json.dumps({'terra': terra, 'mar': mar}, separators=(',',':')))
print('duração', round(FIM,2), 'terra', len(terra), 'mar', len(mar))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
