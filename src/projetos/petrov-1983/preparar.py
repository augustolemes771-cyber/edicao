# Narração (scripts/narrar.py, +24%) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, subprocess, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/petrov-1983'; M = RAIZ / 'public/projetos/petrov-1983'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
def grava(nome, sinal):
    with wave.open(str(M/nome), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sinal, -1, 1)*32767).astype(np.int16).tobytes())
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
pal = json.loads((P/'transcricao-original.json').read_text(encoding='utf-8'))
CAP = {'Setembro', 'Depois', 'Mas', 'O', 'Petrov', 'A', 'Segue'}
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
ff('-f', 'lavfi', '-i', f'color=c=0x050d22:s=1080x1920:r=30:d={FIM:.3f}', '-i', M/'n.wav', '-vf', 'noise=alls=2:allf=t', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-g', 15, '-bf', 0, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', M/'video.mp4')
# ambiente sintetizado: sala de comando. Zumbido de transformador (50 Hz e harmônicas), ventilação, cliques de relé e, só no alarme,
# uma sirene grave e abafada ao longe. No espaço (o Sol) sobra um sopro aberto. Sem melodia e sem bipe.
ini = lambda palavra, n=0: [q for q in novo if q['text'].strip() == palavra][n]['startMs']/1000
SIR = (ini('sirene'), ini('Mas') + 0.6); ESP = (ini('Sol.') - 0.2, ini('interrogado') - 0.6)
rng = np.random.default_rng(1983); n = int(FIM*SR); tt = np.arange(n)/SR
sala = np.interp(tt, [0, ESP[0], ESP[0]+0.6, ESP[1], ESP[1]+0.6, FIM], [1, 1, 0.12, 0.12, 1, 1])
zum = sum(np.sin(2*np.pi*f*tt + p)*v for f, p, v in ((50, 0, 0.10), (100, 0.7, 0.09), (150, 1.9, 0.04), (200, 0.3, 0.03), (300, 2.2, 0.012)))*(0.85+0.15*np.sin(2*np.pi*0.23*tt))*sala
f0 = 210 + 95*(0.5-0.5*np.cos(2*np.pi*tt/1.9)); fase = 2*np.pi*np.cumsum(f0)/SR
sir = (np.sin(fase) + 0.4*np.sin(2*fase) + 0.2*np.sin(3*fase))*0.16*np.interp(tt, [0, SIR[0], SIR[0]+0.5, SIR[1]-1.2, SIR[1], FIM], [0, 0, 1, 0.7, 0, 0])
rel = np.zeros(n); t = 0.3
while t < FIM - 0.2:
    m = int(rng.uniform(0.006, 0.014)*SR); a = int(t*SR); q = np.arange(m)/m
    rel[a:a+m] += rng.standard_normal(m)*np.exp(-q*7)*rng.uniform(0.05, 0.13)*sala[a]
    t += rng.choice([0.09, 0.13, 0.42, 0.7, 1.1])
grava('z.wav', zum); grava('s.wav', sir); grava('r.wav', rel); grava('e.wav', 1 - sala)
ff('-i', M/'z.wav', '-i', M/'s.wav', '-i', M/'r.wav', '-f', 'lavfi', '-i', f'anoisesrc=d={FIM}:c=pink:a=0.6:seed=8',
   '-filter_complex', f"[1]lowpass=f=900,aecho=0.8:0.6:90|210:0.4|0.25[s];[2]bandpass=f=2100:width_type=h:w=1800,aecho=0.7:0.4:45:0.25[r];[3]bandpass=f=320:width_type=h:w=300,tremolo=f=0.15:d=0.4,volume=0.55[v];[0][s][r][v]amix=inputs=4:normalize=0,afade=t=in:d=0.3,afade=t=out:st={FIM-0.5}:d=0.5,alimiter=limit=0.9", '-ar', SR, '-ac', 2, M/'ambiente.wav')
for k in 'zsren': (M/f'{k}.wav').unlink()
print('duração', round(FIM, 2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
