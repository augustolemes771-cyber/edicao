# Alinhamento forçado (torchaudio MMS_FA) da transcrição do bruto, palavra a palavra.
# Uso: venv-demucs/python out/v1912-ad01-alinhar.py <projeto>
# Lê src/projetos/<p>/transcricao.json, escreve src/projetos/<p>/alinhado.json (lista [i, ini, fim, score]).
import sys, json, re, unicodedata, subprocess, os
import torch, torchaudio
proj = sys.argv[1]
base = 'C:/Users/vanus/edicao-painel'
W = json.load(open(f'{base}/src/projetos/{proj}/transcricao.json', encoding='utf8'))
NUM = {'0': 'zero', '1': 'um', '2': 'dois', '3': 'tres', '4': 'quatro', '5': 'cinco', '6': 'seis', '7': 'sete', '8': 'oito',
       '9': 'nove', '10': 'dez', '12': 'doze', '15': 'quinze', '100': 'cem'}
def norm(t):
    t = t.strip().lower()
    t = re.sub(r'(\d+)', lambda m: ' ' + NUM.get(m.group(1), m.group(1)) + ' ', t)
    t = t.replace('b ', 'be ') if re.match(r'^b\s', t) else t
    t = unicodedata.normalize('NFD', t)
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = re.sub(r'[^a-z ]', ' ', t)
    return t.split()
wav = f'{base}/out/{proj}-16k.wav'
if not os.path.exists(wav):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{base}/public/projetos/{proj}/bruto.mov', '-ac', '1', '-ar', '16000', wav], check=True)
bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False)
tok = bundle.get_tokenizer(); al = bundle.get_aligner()
import soundfile as sf
_d, sr = sf.read(wav, dtype='float32')
wf = torch.from_numpy(_d).unsqueeze(0)
# janelas: blocos de ~25 s cortados em pausas do silencios.json (evita estourar memória e deriva)
sil = json.load(open(f'{base}/src/projetos/{proj}/silencios.json'))
dur = wf.shape[1] / sr
cuts = [0.0]
for a, b in sil:
    m = (a + b) / 2
    if m - cuts[-1] > 20: cuts.append(m)
cuts.append(dur)
# atribui palavras às janelas pelo meio da palavra do Whisper (adiantado ~0,3 s): usa meio + 0,3
out = []
for k in range(len(cuts) - 1):
    a, b = cuts[k], cuts[k + 1]
    idx = [i for i, w in enumerate(W) if a <= (w['startMs'] + w['endMs']) / 2000 + 0.3 < b]
    if not idx: continue
    toks, owner = [], []
    for i in idx:
        n = norm(W[i]['text'])
        for p in n:
            toks.append(p); owner.append(i)
    seg = wf[:, int(a * sr):int(b * sr)]
    with torch.inference_mode():
        em, _ = model(seg)
    spans = al(em[0], tok(toks))
    ratio = seg.shape[1] / em.shape[1] / sr
    for j, sp in enumerate(spans):
        i = owner[j]
        s0 = a + sp[0].start * ratio; s1 = a + sp[-1].end * ratio
        sc = sum(x.score for x in sp) / len(sp)
        out.append([i, round(s0, 3), round(s1, 3), round(float(sc), 3)])
# junta partes da mesma palavra (números viram 2 tokens)
res = {}
for i, s0, s1, sc in out:
    if i in res: res[i] = [min(res[i][0], s0), max(res[i][1], s1), min(res[i][2], sc)]
    else: res[i] = [s0, s1, sc]
json.dump([[i] + res[i] for i in sorted(res)], open(f'{base}/src/projetos/{proj}/alinhado.json', 'w'), indent=0)
print('janelas', [round(c, 2) for c in cuts], 'palavras', len(res), 'de', len(W))
for i in sorted(res):
    d = res[i][0] - W[i]['startMs'] / 1000
    if abs(d) > 0.6 or res[i][2] < 0.2: print('  conferir', i, W[i]['text'], W[i]['startMs'] / 1000, '->', res[i])
