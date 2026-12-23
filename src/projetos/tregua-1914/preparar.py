# Narração (scripts/narrar.py) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, math, subprocess, sys, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/tregua-1914'; M = RAIZ / 'public/projetos/tregua-1914'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
orig = P/'transcricao-original.json'
pal = json.loads(orig.read_text(encoding='utf-8'))
CAP = {'Dezembro', 'Mas', 'Eles', 'Só', 'A', 'Segue'}
saida = []; novo = []; pos = 0.0; fonte = 0.0
for i, p in enumerate(pal):
    novo.append({**p, 'startMs': round((p['startMs']/1000 - fonte + pos)*1000), 'endMs': round((p['endMs']/1000 - fonte + pos)*1000)})
    if i + 1 == len(pal): break
    a, b = p['endMs']/1000, pal[i+1]['startMs']/1000
    alvo = 0.5 if pal[i+1]['text'].strip() in CAP and p['text'].strip().endswith('.') else 0.36
    if b - a > 0.45:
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
ff('-f','lavfi','-i',f'color=c=0x04100d:s=1080x1920:r=30:d={FIM:.3f}','-i',M/'n.wav','-vf','noise=alls=2:allf=t','-c:v','libx264','-preset','veryfast','-crf','30','-g',15,'-bf',0,'-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',M/'video.mp4')
# ambiente sintetizado: noite de inverno na trincheira (vento frio em rajadas, brasa/vela estalando de leve) e um coro distante,
# só vogais "u" sintéticas em acordes lentos (sem melodia de ninguém), bem baixo.
rng = np.random.default_rng(14); n = int(FIM*SR); tt = np.arange(n)/SR
fogo = np.zeros(n, np.float32)
for _ in range(int(FIM*3)):
    m = int(rng.uniform(0.003, 0.012)*SR); a = rng.integers(0, n-m)
    fogo[a:a+m] += (rng.standard_normal(m)*np.exp(-np.arange(m)/(m*0.25))*rng.uniform(0.04, 0.16)).astype(np.float32)
coro = np.zeros(n); ACORDES = [(98, 146.8, 196, 246.9), (82.4, 146.8, 164.8, 246.9), (110, 130.8, 220, 261.6), (98, 146.8, 196, 293.7)]
for k in range(int(FIM/4)+1):
    env = np.interp(tt, [k*4-0.9, k*4+1.1, k*4+3.2, k*4+5.0], [0, 1, 1, 0])
    for f0 in ACORDES[k % 4]:
        for v in range(3):
            fase = 2*np.pi*f0*(1+(v-1)*0.003)*tt + 0.05*np.sin(2*np.pi*(4.6+v*0.4)*tt+v)*f0/40 + rng.uniform(0, 6)
            coro += env*(np.sin(fase)+0.45*np.sin(2*fase)+0.12*np.sin(3*fase))*0.018
for nome, sinal in (('b', fogo), ('c', coro)):
    with wave.open(str(M/f'{nome}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sinal,-1,1)*32767).astype(np.int16).tobytes())
ff('-f','lavfi','-i',f'anoisesrc=d={FIM}:c=pink:a=0.8:seed=3','-f','lavfi','-i',f'anoisesrc=d={FIM}:c=brown:a=0.8:seed=5','-i',M/'b.wav','-i',M/'c.wav',
   '-filter_complex', f"[0]bandpass=f=520:width_type=h:w=300,tremolo=f=0.13:d=0.8,volume=0.8[v];[1]lowpass=f=240,tremolo=f=0.1:d=0.5,volume=0.7[g];[2]highpass=f=900,volume=0.8[f];[3]lowpass=f=900,aecho=0.8:0.7:180|310|470:0.4|0.3|0.2,volume=0.9[c];[v][g][f][c]amix=inputs=4:normalize=0,afade=t=in:d=0.4,afade=t=out:st={FIM-0.6}:d=0.6,alimiter=limit=0.9",'-ar',SR,'-ac',2,M/'ambiente.wav')
(M/'c.wav').unlink()
(M/'b.wav').unlink()
(M/'n.wav').unlink()
print('duração', round(FIM,2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
