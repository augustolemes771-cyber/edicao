# Narração (scripts/narrar.py) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, math, subprocess, sys, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/gorila-invisivel'; M = RAIZ / 'public/projetos/gorila-invisivel'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
orig = P/'transcricao-original.json'
pal = json.loads(orig.read_text(encoding='utf-8'))
CAP = {'Mil', 'Mas', 'O', 'Agora', 'Segue'}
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
ff('-f','lavfi','-i',f'color=c=0x0a0618:s=1080x1920:r=30:d={FIM:.3f}','-i',M/'n.wav','-vf','noise=alls=2:allf=t','-c:v','libx264','-preset','veryfast','-crf','30','-g',15,'-bf',0,'-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',M/'video.mp4')
# ambiente sintetizado: ginásio vazio à noite (ar da sala, reverberação), bola quicando longe, e um pulso grave lento de atenção
# (dois tons próximos que batem entre si). Nada de melodia, sino ou plim.
rng = np.random.default_rng(99); n = int(FIM*SR); tt = np.arange(n)/SR
bola = np.zeros(n); t = 0.6
while t < FIM - 1.5:
    q, dt = t, 0.52
    for k in range(int(rng.integers(3, 6))):          # quiques que vão encurtando
        a = int(q*SR); m = int(0.16*SR)
        if a + m >= n: break
        u = np.arange(m)/SR
        bola[a:a+m] += (np.sin(2*np.pi*(92*u+26*np.exp(-u*40)/40))*np.exp(-u*30)*0.5 + rng.standard_normal(m)*np.exp(-u*160)*0.12)*(0.8**k)
        q += dt; dt *= 0.86
    t = q + rng.uniform(1.6, 3.4)
pulso = np.zeros(n)
for f0, g in ((55, 0.12), (55.35, 0.12), (82.4, 0.07), (82.9, 0.07), (164.8, 0.022), (165.5, 0.022)): pulso += g*np.sin(2*np.pi*f0*tt + rng.uniform(0, 6))
pulso *= 0.65 + 0.35*np.sin(2*np.pi*0.11*tt)
for nome, sinal in (('b', bola), ('c', pulso)):
    with wave.open(str(M/f'{nome}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sinal,-1,1)*32767).astype(np.int16).tobytes())
ff('-f','lavfi','-i',f'anoisesrc=d={FIM}:c=pink:a=0.8:seed=8','-i',M/'b.wav','-i',M/'c.wav',
   '-filter_complex', f"[0]bandpass=f=340:width_type=h:w=260,tremolo=f=0.12:d=0.4,volume=0.45[v];[1]lowpass=f=1400,aecho=0.8:0.7:90|170|290:0.45|0.32|0.2,volume=0.75[b];[2]lowpass=f=500,volume=0.8[c];[v][b][c]amix=inputs=3:normalize=0,afade=t=in:d=0.4,afade=t=out:st={FIM-0.6}:d=0.6,alimiter=limit=0.9",'-ar',SR,'-ac',2,M/'ambiente.wav')
for f in ('b', 'c', 'n'): (M/f'{f}.wav').unlink()
print('duração', round(FIM,2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
