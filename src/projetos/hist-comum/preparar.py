# Uso: py -3.11 src/projetos/hist-comum/preparar.py <projeto> <cor do fundo 0x...> <nota grave Hz>
# Aperta as pausas longas da narração, acerta os tempos das palavras e gera video.mp4 + ambiente.wav (sem melodia).
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
NOME, COR, NOTA = sys.argv[1], sys.argv[2], float(sys.argv[3])
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos' / NOME; M = RAIZ / 'public/projetos' / NOME
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
def grava(nome, sinal):
    with wave.open(str(M/nome), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sinal, -1, 1)*32767).astype(np.int16).tobytes())
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
pal = json.loads((P/'transcricao-original.json').read_text(encoding='utf-8'))
saida = []; novo = []; pos = 0.0; fonte = 0.0
for i, p in enumerate(pal):
    novo.append({**p, 'startMs': round((p['startMs']/1000 - fonte + pos)*1000), 'endMs': round((p['endMs']/1000 - fonte + pos)*1000)})
    if i + 1 == len(pal): break
    a, b = p['endMs']/1000, pal[i+1]['startMs']/1000
    alvo = 0.4 if p['text'].strip()[-1] in '.?:' else 0.3
    if b - a > 0.42:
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
ff('-f', 'lavfi', '-i', f'color=c={COR}:s=1080x1920:r=30:d={FIM:.3f}', '-i', M/'n.wav', '-vf', 'noise=alls=2:allf=t', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-g', 15, '-bf', 0, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', M/'video.mp4')
rng = np.random.default_rng(int(NOTA*10)); n = int(FIM*SR); tt = np.arange(n)/SR
ar = rng.standard_normal(n); ar = np.convolve(ar, np.ones(40)/40, 'same')*0.05*(0.6+0.4*np.sin(2*np.pi*0.23*tt))
zum = sum(g*np.sin(2*np.pi*NOTA*r*tt) for r, g in ((1, 1), (1.5, 0.6), (2.02, 0.35), (2.4, 0.2)))*0.085*(0.75+0.25*np.sin(2*np.pi*0.13*tt))
pulso = np.zeros(n); t = 0.4
while t < FIM-0.5:
    a = int(t*SR); m = int(0.35*SR); q = np.arange(m)/SR
    pulso[a:a+m] += np.sin(2*np.pi*NOTA*q)*np.exp(-q*11)*np.minimum(1, q*200)*0.14
    t += 1.6
y2 = ar + zum + pulso
f2 = int(0.4*SR); y2[:f2] *= np.linspace(0, 1, f2); y2[-f2:] *= np.linspace(1, 0, f2)
grava('a.wav', y2)
ff('-i', M/'a.wav', '-filter_complex', 'volume=8dB,alimiter=limit=0.9', '-ar', SR, '-ac', 2, M/'ambiente.wav')
for k in 'an': (M/f'{k}.wav').unlink()
print('duração', round(FIM, 2))
print(' | '.join(f"{p['startMs']/1000:.2f} {p['text'].strip()}" for p in novo))
