# Narração (scripts/narrar.py) -> aperta as pausas longas entre frases, acerta os tempos das palavras e gera video.mp4 + ambiente.wav.
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/estrela-belem'; M = RAIZ / 'public/projetos/estrela-belem'
SR = 48000
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
orig = P/'transcricao-original.json'
pal = json.loads(orig.read_text(encoding='utf-8'))
CAP = {'Sete', 'Cinco', 'Ou', 'Mas', 'Prova', 'Neste', 'Segue'}
saida = []; novo = []; pos = 0.0; fonte = 0.0
for i, p in enumerate(pal):
    novo.append({**p, 'startMs': round((p['startMs']/1000 - fonte + pos)*1000), 'endMs': round((p['endMs']/1000 - fonte + pos)*1000)})
    if i + 1 == len(pal): break
    a, b = p['endMs']/1000, pal[i+1]['startMs']/1000
    alvo = 0.46 if pal[i+1]['text'].strip() in CAP and p['text'].strip().endswith('.') else 0.3
    if b - a > (0.47 if alvo > 0.4 else 0.31):
        meio = a + min(0.2, alvo*0.55)          # guarda o fim da palavra
        fim = b - (alvo - (meio - a))            # e a entrada da próxima
        saida.append(x[int(fonte*SR):int(meio*SR)]); pos += meio - fonte; fonte = fim
saida.append(x[int(fonte*SR):int((pal[-1]['endMs']/1000+0.35)*SR)])
f = int(0.012*SR)
partes = []
for t in saida:
    t = t.copy(); t[:f] *= np.linspace(0,1,f); t[-f:] *= np.linspace(1,0,f); partes.append(t)
FIM = novo[-1]['endMs']/1000 + 0.35
y = np.concatenate(partes); y = np.concatenate([y, np.zeros(max(0, int(FIM*SR)-len(y)), np.float32)])[:int(FIM*SR)]
with wave.open(str(M/'n.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
(P/'transcricao.json').write_text(json.dumps(novo, ensure_ascii=False, indent=1), encoding='utf-8')
ff('-f','lavfi','-i',f'color=c=0x07060a:s=1080x1920:r=30:d={FIM:.3f}','-i',M/'n.wav','-vf','noise=alls=2:allf=t','-c:v','libx264','-preset','veryfast','-crf','30','-g',15,'-bf',0,'-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',M/'video.mp4')
# ambiente sintetizado: noite no deserto (brisa) + acorde grave e aberto que respira, com um ar agudo bem leve
ff('-f','lavfi','-i',f'anoisesrc=d={FIM}:c=pink:a=0.5:seed=7','-f','lavfi','-i',f"aevalsrc='0.17*sin(2*PI*65.4*t)+0.12*sin(2*PI*98*t)*(0.7+0.3*sin(2*PI*0.07*t))+0.08*sin(2*PI*130.8*t)+0.06*sin(2*PI*196.3*t)*(0.6+0.4*sin(2*PI*0.11*t))+0.035*sin(2*PI*293.7*t)*(0.5+0.5*sin(2*PI*0.09*t+1))+0.02*sin(2*PI*392.4*t)*(0.5+0.5*sin(2*PI*0.13*t+2))':d={FIM}",
   '-filter_complex', f"[0]bandpass=f=420:width_type=h:w=500,tremolo=f=0.12:d=0.7,volume=0.5[v];[1]tremolo=f=0.1:d=0.3,aecho=0.8:0.6:90|170:0.25|0.18[d];[v][d]amix=inputs=2:normalize=0,afade=t=in:d=0.6,afade=t=out:st={FIM-1.2}:d=1.2,alimiter=limit=0.9",'-ar',SR,'-ac',2,M/'ambiente.wav')
(M/'n.wav').unlink()
print('duração', round(FIM,2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
