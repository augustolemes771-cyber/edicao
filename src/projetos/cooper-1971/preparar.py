# Narração (scripts/narrar.py) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, math, subprocess, sys, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/cooper-1971'; M = RAIZ / 'public/projetos/cooper-1971'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
orig = P/'transcricao-original.json'
pal = json.loads(orig.read_text(encoding='utf-8'))
CAP = {'Novembro', 'O', 'Segue'}  # começo de capítulo: pausa um pouco maior
# a voz lê "Dê Bê"; na legenda sai D.B.
for p in pal: p['text'] = {' Dê': ' D.', ' Bê': ' B.'}.get(p['text'], p['text'])
saida = []; novo = []; pos = 0.0; fonte = 0.0
for i, p in enumerate(pal):
    novo.append({**p, 'startMs': round((p['startMs']/1000 - fonte + pos)*1000), 'endMs': round((p['endMs']/1000 - fonte + pos)*1000)})
    if i + 1 == len(pal): break
    a, b = p['endMs']/1000, pal[i+1]['startMs']/1000
    alvo = 0.5 if pal[i+1]['text'].strip() in CAP and p['text'].strip().endswith('.') else 0.34
    if b - a > alvo + 0.05:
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
ff('-f','lavfi','-i',f'color=c=0x07060a:s=1080x1920:r=30:d={FIM:.3f}','-i',M/'n.wav','-vf','noise=alls=2:allf=t','-c:v','libx264','-preset','veryfast','-crf','30','-g',15,'-bf',0,'-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',M/'video.mp4')
# ambiente sintetizado: turbina ao longe + chuva fina + grave de suspense que respira
ff('-f','lavfi','-i',f'anoisesrc=d={FIM}:c=white:a=0.35','-f','lavfi','-i',f'anoisesrc=d={FIM}:c=brown:a=1','-f','lavfi','-i',f"aevalsrc='0.20*sin(2*PI*49*t)+0.12*sin(2*PI*73.4*t)+0.07*sin(2*PI*98.2*t)+0.045*sin(2*PI*116.5*t)+0.03*sin(2*PI*233.4*t)*(0.5+0.5*sin(2*PI*0.09*t))':d={FIM}",
   '-filter_complex', f"[0]bandpass=f=5200:width_type=h:w=3600,tremolo=f=0.11:d=0.5,volume=0.16[c];[1]bandpass=f=210:width_type=h:w=260,tremolo=f=0.1:d=0.35,volume=1.5[t];[2]tremolo=f=0.12:d=0.5[d];[c][t][d]amix=inputs=3:normalize=0,afade=t=in:d=0.6,afade=t=out:st={FIM-1.6}:d=1.6,alimiter=limit=0.9",'-ar',SR,'-ac',2,M/'ambiente.wav')
(M/'n.wav').unlink()
print('duração', round(FIM,2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
