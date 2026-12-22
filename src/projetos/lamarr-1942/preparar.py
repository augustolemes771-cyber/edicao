# Narração (scripts/narrar.py sobre roteiro-fala.txt, com a grafia fonética dos nomes) -> aperta as pausas longas, devolve a grafia
# certa às palavras e gera video.mp4 + ambiente.wav (mar fundo, zumbido de rádio e motor de rolo de piano). Python 3.11 (edge_tts).
import json, subprocess, wave
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[3]
P = RAIZ / 'src/projetos/lamarr-1942'; M = RAIZ / 'public/projetos/lamarr-1942'
SR = 48000
GRAFIA = {'Rédi': 'Hedy', 'Lamár': 'Lamarr', 'Jórge': 'George', 'Antáil': 'Antheil', 'uai-fai': 'Wi-Fi', 'blutúf': 'Bluetooth'}
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], check=True)
ff('-i', M/'narracao.mp3', '-ar', SR, '-ac', 1, M/'n.wav')
with wave.open(str(M/'n.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
pal = json.loads((P/'transcricao-original.json').read_text(encoding='utf-8'))
for p in pal:
    for a, b in GRAFIA.items(): p['text'] = p['text'].replace(a, b)
CAP = {'Mil', 'Hedy', 'Agosto', 'Então', 'Segue'}
saida = []; novo = []; pos = 0.0; fonte = 0.0
for i, p in enumerate(pal):
    novo.append({**p, 'startMs': round((p['startMs']/1000 - fonte + pos)*1000), 'endMs': round((p['endMs']/1000 - fonte + pos)*1000)})
    if i + 1 == len(pal): break
    a, b = p['endMs']/1000, pal[i+1]['startMs']/1000
    fimFrase = p['text'].strip()[-1] in '.?'
    alvo = 0.46 if pal[i+1]['text'].strip() in CAP and fimFrase else 0.32
    if b - a > alvo + 0.05:
        meio = a + min(0.24, alvo*0.6)          # guarda o fim da palavra
        fim = b - (alvo - (meio - a))            # e a entrada da próxima
        saida.append(x[int(fonte*SR):int(meio*SR)]); pos += meio - fonte; fonte = fim
saida.append(x[int(fonte*SR):int((pal[-1]['endMs']/1000+0.3)*SR)])
f = int(0.012*SR); partes = []
for t in saida:
    t = t.copy(); t[:f] *= np.linspace(0,1,f); t[-f:] *= np.linspace(1,0,f); partes.append(t)
FIM = novo[-1]['endMs']/1000 + 0.3
y = np.concatenate(partes); y = np.concatenate([y, np.zeros(max(0, int(FIM*SR)-len(y)), np.float32)])[:int(FIM*SR)]
with wave.open(str(M/'n.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
(P/'transcricao.json').write_text(json.dumps(novo, ensure_ascii=False, indent=1), encoding='utf-8')
ff('-f','lavfi','-i',f'color=c=0x0a0618:s=1080x1920:r=30:d={FIM:.3f}','-i',M/'n.wav','-vf','noise=alls=2:allf=t','-c:v','libx264','-preset','veryfast','-crf','30','-g',15,'-bf',0,'-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',M/'video.mp4')
# ambiente: mar profundo (grave que respira) + chiado fino de rádio + zumbido de válvula + acorde escuro
ff('-f','lavfi','-i',f'anoisesrc=d={FIM}:c=brown:a=1:seed=7','-f','lavfi','-i',f'anoisesrc=d={FIM}:c=pink:a=0.5:seed=9','-f','lavfi','-i',f"aevalsrc='0.18*sin(2*PI*49*t)+0.12*sin(2*PI*73.4*t)+0.07*sin(2*PI*98*t+0.6*sin(2*PI*0.2*t))+0.05*sin(2*PI*116.5*t)+0.03*sin(2*PI*146.8*t)':d={FIM}",
   '-filter_complex', f"[0]lowpass=f=420,tremolo=f=0.11:d=0.6,volume=0.95[m];[1]bandpass=f=2400:width_type=h:w=900,tremolo=f=0.17:d=0.85,volume=0.13[r];[2]tremolo=f=0.12:d=0.4[d];[m][r][d]amix=inputs=3:normalize=0,afade=t=in:d=0.5,afade=t=out:st={FIM-1.2}:d=1.2,alimiter=limit=0.9",'-ar',SR,'-ac',2,M/'ambiente.wav')
(M/'n.wav').unlink()
print('duração', round(FIM,2))
for p in novo: print(f"{p['startMs']/1000:.2f} {p['text'].strip()}", end=' | ')
