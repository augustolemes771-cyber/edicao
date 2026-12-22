# Narração (scripts/narrar.py) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, math, subprocess, sys, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/agua-viva'; M = RAIZ / 'public/projetos/agua-viva'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
orig = P/'transcricao-original.json'
pal = json.loads(orig.read_text(encoding='utf-8'))
CAP = {'Itália,', 'Funciona', 'Como', 'Só', 'Segue'}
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
FIM = novo[-1]['endMs']/1000 + 0.35
y = np.concatenate(partes); y = np.concatenate([y, np.zeros(max(0, int(FIM*SR)-len(y)), np.float32)])[:int(FIM*SR)]
with wave.open(str(M/'n.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
(P/'transcricao.json').write_text(json.dumps(novo, ensure_ascii=False, indent=1), encoding='utf-8')
ff('-f','lavfi','-i',f'color=c=0x030a18:s=1080x1920:r=30:d={FIM:.3f}','-i',M/'n.wav','-vf','noise=alls=2:allf=t','-c:v','libx264','-preset','veryfast','-crf','30','-g',15,'-bf',0,'-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',M/'video.mp4')
# ambiente sintetizado: fundo do mar (grave abafado que respira), corrente de água e bolhas esparsas
rng = np.random.default_rng(7); n = int(FIM*SR); bol = np.zeros(n, np.float32)
for _ in range(int(FIM*2.2)):
    d = rng.uniform(0.05, 0.13); m = int(d*SR); a = rng.integers(0, n-m); tt = np.arange(m)/SR
    f0 = rng.uniform(260, 620); fase = 2*np.pi*(f0*tt + f0*rng.uniform(1.2, 3)*tt*tt)
    bol[a:a+m] += (np.sin(fase)*np.sin(np.pi*tt/d)**2*rng.uniform(0.05, 0.2)).astype(np.float32)
with wave.open(str(M/'b.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(bol,-1,1)*32767).astype(np.int16).tobytes())
ff('-f','lavfi','-i',f'anoisesrc=d={FIM}:c=brown:a=1','-f','lavfi','-i',f'anoisesrc=d={FIM}:c=pink:a=0.5','-f','lavfi','-i',f"aevalsrc='0.20*sin(2*PI*49*t)+0.12*sin(2*PI*73.4*t)+0.07*sin(2*PI*98*t)+0.04*sin(2*PI*146.8*t+0.6*sin(2*PI*0.2*t))':d={FIM}",'-i',M/'b.wav',
   '-filter_complex', f"[0]lowpass=f=320,tremolo=f=0.12:d=0.5,volume=1.0[m];[1]bandpass=f=420:width_type=h:w=380,tremolo=f=0.17:d=0.7,volume=0.35[v];[2]tremolo=f=0.1:d=0.45[d];[3]aecho=0.8:0.6:90|170:0.35|0.2,lowpass=f=1500[b];[m][v][d][b]amix=inputs=4:normalize=0,afade=t=in:d=0.4,afade=t=out:st={FIM-0.6}:d=0.6,alimiter=limit=0.9",'-ar',SR,'-ac',2,M/'ambiente.wav')
(M/'b.wav').unlink()
(M/'n.wav').unlink()
print('duração', round(FIM,2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
