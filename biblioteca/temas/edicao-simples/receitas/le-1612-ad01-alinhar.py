# Alinhamento forçado palavra a palavra (torchaudio MMS_FA) do transcricao.json contra o bruto.
# Uso: ~/.cache/edicao/venv-demucs/Scripts/python.exe out/le-1612-ad01-alinhar.py <projeto> [--aplicar]
# Sem --aplicar: só imprime o deslocamento palavra a palavra (Whisper x alinhado). Com --aplicar: guarda
# transcricao-antes-encaixe.json (e transcricao-orig.json se faltar) e grava os tempos alinhados no transcricao.json.
import json, os, re, shutil, subprocess, sys, unicodedata
import numpy as np, torch, torchaudio
from torchaudio.pipelines import MMS_FA as B

proj = sys.argv[1]; aplicar = '--aplicar' in sys.argv
raiz = 'C:/Users/vanus/edicao-painel'
tr_arq = f'{raiz}/src/projetos/{proj}/transcricao.json'
pal = json.load(open(tr_arq, encoding='utf8'))
SR = 16000
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{raiz}/public/projetos/{proj}/bruto.mov', '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                     capture_output=True).stdout
wav = torch.from_numpy(np.frombuffer(pcm, np.int16).astype(np.float32) / 32768).unsqueeze(0)

UN = 'zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split()
DZ = 'x x vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split()
CT = 'x cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split()
def num(n):
    n = int(n)
    if n < 20: return UN[n]
    if n < 100: return DZ[n // 10] + ('' if n % 10 == 0 else ' e ' + UN[n % 10])
    if n == 100: return 'cem'
    if n < 1000: return CT[n // 100] + ('' if n % 100 == 0 else ' e ' + num(n % 100))
    return ' '.join(UN[int(d)] for d in str(n))
def norm(t):
    t = t.lower()
    t = re.sub(r'\bb(\d+)', lambda m: 'be ' + num(m.group(1)), t)
    t = re.sub(r'\d+', lambda m: ' ' + num(m.group(0)) + ' ', t)
    t = unicodedata.normalize('NFKD', t)
    t = ''.join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z' ]", ' ', t).replace('@', 'o')
    return t.split()

subs, dono = [], []
for i, w in enumerate(pal):
    for s in norm(w['text'].replace('@', 'o')):
        subs.append(s); dono.append(i)

model = B.get_model(with_star=False); model.eval()
tok = B.get_tokenizer(); ali = B.get_aligner()
# emissão em janelas de 20 s com 2 s de contexto
CH, CX = 20 * SR, 2 * SR
ems = []
with torch.inference_mode():
    for a in range(0, wav.shape[1], CH):
        x0, x1 = max(0, a - CX), min(wav.shape[1], a + CH + CX)
        e, _ = model(wav[:, x0:x1])
        fr = e.shape[1] / (x1 - x0)
        i0 = int(round((a - x0) * fr)); i1 = i0 + int(round(min(CH, wav.shape[1] - a) * fr))
        ems.append(e[:, i0:i1])
em = torch.cat(ems, 1)
ratio = wav.shape[1] / em.shape[1] / SR
spans = ali(em[0], tok(subs))
novo = {}
for k, sp in enumerate(spans):
    i = dono[k]
    s, e = sp[0].start * ratio, sp[-1].end * ratio
    sc = float(np.mean([x.score for x in sp]))
    if i in novo: novo[i] = (min(novo[i][0], s), max(novo[i][1], e), min(novo[i][2], sc))
    else: novo[i] = (s, e, sc)
for i, w in enumerate(pal):
    s, e, sc = novo.get(i, (w['startMs'] / 1000, w['endMs'] / 1000, 0))
    d = s - w['startMs'] / 1000
    marca = ' <<' if abs(d) > 0.3 else ''
    marca += ' BAIXA' if sc < 0.3 else ''
    print(f"{i:4d} {w['text'].strip():18s} whisper {w['startMs']/1000:7.2f}  alinhado {s:7.2f}-{e:7.2f}  d={d:+.2f} sc={sc:.2f}{marca}")
if aplicar:
    d_ = os.path.dirname(tr_arq)
    if not os.path.exists(f'{d_}/transcricao-orig.json'): shutil.copy(tr_arq, f'{d_}/transcricao-orig.json')
    shutil.copy(tr_arq, f'{d_}/transcricao-antes-encaixe.json')
    for i, w in enumerate(pal):
        if i in novo:
            w['startMs'] = int(round(novo[i][0] * 1000)); w['endMs'] = int(round(novo[i][1] * 1000))
            w['_alinhado'] = round(novo[i][2], 2)
    json.dump(pal, open(tr_arq, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('aplicado em', tr_arq)
