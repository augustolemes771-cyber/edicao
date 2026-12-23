# Narração (scripts/narrar.py, +22%) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, subprocess, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/lago-nyos'; M = RAIZ / 'public/projetos/lago-nyos'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
def grava(nome, sinal):
    with wave.open(str(M/nome), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sinal, -1, 1)*32767).astype(np.int16).tobytes())
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
pal = json.loads((P/'transcricao-original.json').read_text(encoding='utf-8'))
CAP = {'Agosto', 'Do', 'Depois,', 'E', 'Desde', 'O', 'Segue'}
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
ff('-f', 'lavfi', '-i', f'color=c=0x140c0a:s=1080x1920:r=30:d={FIM:.3f}', '-i', M/'n.wav', '-vf', 'noise=alls=2:allf=t', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-g', 15, '-bf', 0, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', M/'video.mp4')
# ambiente sintetizado: noite no vale. Grilos distantes e vento baixo; no estouro do lago um ronco com borbulho; quando o gás chega,
# os grilos somem e sobra só o sopro; no fim, água do chafariz e os grilos voltam. Sem melodia.
ini = lambda palavra, n=0: [q for q in novo if q['text'].strip() == palavra][n]['startMs']/1000
EXP = ini('explode'); CHEGA = ini('Chega'); TUBO = ini('Desde'); SALVA = ini('agora')
rng = np.random.default_rng(1986); n = int(FIM*SR); tt = np.arange(n)/SR
vida = np.interp(tt, [0, 3, EXP-0.1, EXP+0.4, CHEGA, CHEGA+1.2, SALVA, SALVA+1.2, FIM], [0.6, 0.8, 1, 0.45, 0.4, 0, 0, 1, 0.6])
gri = np.zeros(n)
for f, taxa, v, fa in ((3150, 2.1, 0.05, 0), (3620, 1.55, 0.035, 1.3), (2780, 2.7, 0.025, 2.2)):
    trem = np.clip(np.sin(2*np.pi*31*tt), 0, 1)**2; frase = np.clip(np.sin(2*np.pi*taxa*tt/2 + fa)*3 - 1.1, 0, 1)
    gri += np.sin(2*np.pi*f*tt)*trem*frase*v
gri *= vida
borb = np.zeros(n); t = 0.05
while t < FIM - 0.3:
    k = np.interp(t, [0, 2.5, EXP-0.2, EXP, EXP+3, EXP+5, TUBO-0.3, TUBO+0.5, SALVA, FIM], [0.5, 0.15, 0.1, 1, 0.6, 0.12, 0.12, 0.8, 0.4, 0.4])
    m = int(rng.uniform(0.03, 0.09)*SR); a = int(t*SR); q = np.arange(m)/SR; f = rng.uniform(170, 620)
    borb[a:a+m] += np.sin(2*np.pi*(f*q + f*4*q*q))*np.exp(-q*55)*np.minimum(1, q*600)*rng.uniform(0.08, 0.28)*k
    t += rng.exponential(0.03 + 0.12*(1-k))
ronco = np.interp(tt, [0, 0.4, 3, EXP-0.1, EXP+0.15, EXP+2, EXP+6, CHEGA+4, FIM-1, FIM], [0.5, 0.5, 0.15, 0.1, 1, 0.7, 0.35, 0.12, 0.3, 0.5])
rr = np.cumsum(rng.standard_normal(n)); rr = rr - np.convolve(rr[::48], np.ones(200)/200, 'same').repeat(48)[:n] if n % 48 == 0 else rr - np.interp(np.arange(n), np.arange(0, n, 48), np.convolve(rr[::48], np.ones(200)/200, 'same'))
grava('g.wav', gri); grava('b.wav', borb); grava('r.wav', rr/np.abs(rr).max()*0.8*ronco)
ff('-i', M/'g.wav', '-i', M/'b.wav', '-i', M/'r.wav', '-f', 'lavfi', '-i', f'anoisesrc=d={FIM}:c=pink:a=0.6:seed=8',
   '-filter_complex', f"[0]aecho=0.7:0.4:120|260:0.3|0.2[g];[1]lowpass=f=1400,aecho=0.7:0.4:60:0.3[b];[2]lowpass=f=170[r];[3]bandpass=f=420:width_type=h:w=380,tremolo=f=0.13:d=0.5,volume=0.6[v];[g][b][r][v]amix=inputs=4:normalize=0,volume=11dB,afade=t=in:d=0.3,afade=t=out:st={FIM-0.5}:d=0.5,alimiter=limit=0.9", '-ar', SR, '-ac', 2, M/'ambiente.wav')
for k in 'gbrn': (M/f'{k}.wav').unlink()
print('duração', round(FIM, 2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
