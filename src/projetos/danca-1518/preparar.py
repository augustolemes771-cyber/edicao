# Narração (scripts/narrar.py, +22%) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, subprocess, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/danca-1518'; M = RAIZ / 'public/projetos/danca-1518'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
def grava(nome, sinal):
    with wave.open(str(M/nome), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sinal, -1, 1)*32767).astype(np.int16).tobytes())
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
pal = json.loads((P/'transcricao-original.json').read_text(encoding='utf-8'))
CAP = {'Estrasburgo,', 'A', 'Então', 'Foi', 'Ninguém', 'Segue'}
saida = []; novo = []; pos = 0.0; fonte = 0.0
for i, p in enumerate(pal):
    novo.append({**p, 'startMs': round((p['startMs']/1000 - fonte + pos)*1000), 'endMs': round((p['endMs']/1000 - fonte + pos)*1000)})
    if i + 1 == len(pal): break
    a, b = p['endMs']/1000, pal[i+1]['startMs']/1000
    alvo = 0.5 if pal[i+1]['text'].strip() in CAP and p['text'].strip()[-1] in '.?' else 0.36
    if b - a > 0.45:
        meio = a + min(0.28, alvo*0.6)          # guarda o fim da palavra
        fim = b - (alvo - (meio - a))            # e a entrada da próxima
        saida.append(x[int(fonte*SR):int(meio*SR)]); pos += meio - fonte; fonte = fim
saida.append(x[int(fonte*SR):int((pal[-1]['endMs']/1000+0.35)*SR)])
f = int(0.012*SR); partes = []
for t in saida:
    t = t.copy(); t[:f] *= np.linspace(0, 1, f); t[-f:] *= np.linspace(1, 0, f); partes.append(t)
FIM = novo[-1]['endMs']/1000 + 0.35
y = np.concatenate(partes); y = np.concatenate([y, np.zeros(max(0, int(FIM*SR)-len(y)), np.float32)])[:int(FIM*SR)]
grava('n.wav', y)
(P/'transcricao.json').write_text(json.dumps(novo, ensure_ascii=False, indent=1), encoding='utf-8')
ff('-f', 'lavfi', '-i', f'color=c=0x1a0610:s=1080x1920:r=30:d={FIM:.3f}', '-i', M/'n.wav', '-vf', 'noise=alls=2:allf=t', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-g', 15, '-bf', 0, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', M/'video.mp4')
# ambiente sintetizado: praça medieval à noite. Pés batendo no calçamento em passo de dança, tambor de pele abafado ao longe,
# bordão de viela (quinta grave) e vento de rua. Sem melodia. No santuário (música proibida) os pés e o tambor somem.
ini = lambda palavra, n=0: [q for q in novo if q['text'].strip() == palavra][n]['startMs']/1000
MUDO = (ini('proibiram'), ini('Foi') - 0.2)
rng = np.random.default_rng(1518); n = int(FIM*SR); tt = np.arange(n)/SR
pes = np.zeros(n); tam = np.zeros(n); BPM = 112; b = 60/BPM
def poe(alvo, t, sinal):
    a = int(t*SR)
    if 0 <= a < n - len(sinal): alvo[a:a+len(sinal)] += sinal
for k in range(int(FIM/b)):
    t = k*b
    for _ in range(5):                            # vários pés, nunca exatamente juntos
        m = int(rng.uniform(0.03, 0.06)*SR); q = np.arange(m)/m
        poe(pes, t + rng.uniform(0, 0.07) + (b/2 if rng.random() < 0.35 else 0), rng.standard_normal(m)*np.exp(-q*6)*rng.uniform(0.03, 0.09))
    m = int(0.32*SR); q = np.arange(m)/SR; g = [0.30, 0, 0.17, 0.12][k % 4]
    if g: poe(tam, t, np.sin(2*np.pi*(78*q + 1.6*(1-np.exp(-q*30))))*np.exp(-q*13)*g)
env = np.interp(tt, [0, MUDO[0], MUDO[0]+0.5, MUDO[1], MUDO[1]+0.8, FIM], [1, 1, 0.0, 0.0, 0.8, 1])
bord = sum(np.sin(2*np.pi*f0*tt + 0.6*np.sin(2*np.pi*f0*2*tt) + 0.03*np.sin(2*np.pi*5.1*tt))*v for f0, v in ((73.4, 0.09), (110, 0.07), (146.8, 0.035)))*(0.75+0.25*np.sin(2*np.pi*0.11*tt))*(0.45+0.55*env)
grava('p.wav', pes*env); grava('t.wav', tam*env); grava('b.wav', bord)
ff('-i', M/'p.wav', '-i', M/'t.wav', '-i', M/'b.wav', '-f', 'lavfi', '-i', f'anoisesrc=d={FIM}:c=pink:a=0.6:seed=8',
   '-filter_complex', f"[0]bandpass=f=900:width_type=h:w=1100,aecho=0.8:0.5:60|130:0.3|0.18,volume=1.6[p];[1]lowpass=f=420,aecho=0.8:0.5:110|230:0.3|0.2[t];[2]lowpass=f=700[b];[3]bandpass=f=380:width_type=h:w=260,tremolo=f=0.12:d=0.75,volume=0.6[v];[p][t][b][v]amix=inputs=4:normalize=0,afade=t=in:d=0.3,afade=t=out:st={FIM-0.5}:d=0.5,alimiter=limit=0.9", '-ar', SR, '-ac', 2, M/'ambiente.wav')
for k in 'ptbn': (M/f'{k}.wav').unlink()
print('duração', round(FIM, 2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
