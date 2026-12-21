# Alinhamento forçado MMS_FA (torchaudio) do transcricao.json inteiro contra o bruto. Uso (venv-demucs):
#   python out/li-1212-01-alinhar.py <projeto> [saida.json]
# Escreve out/<p>-alinhado.json: [{i, text, ini, fim, score}] (tempos no bruto, s). Não altera a transcrição.
import json, sys, unicodedata, re, subprocess, os
import torch, torchaudio
p = sys.argv[1]
saida = sys.argv[2] if len(sys.argv) > 2 else f'out/{p}-alinhado.json'
ws = json.load(open(f'src/projetos/{p}/transcricao.json', encoding='utf8'))
wav = os.path.expanduser(f'~/.cache/edicao/{p}-alinhar16k.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'public/projetos/{p}/bruto.mov', '-vn', '-ac', '1', '-ar', '16000', wav], check=True)
NUM = {'0': 'zero', '1': 'um', '2': 'dois', '3': 'tres', '4': 'quatro', '5': 'cinco', '6': 'seis', '7': 'sete', '8': 'oito',
       '9': 'nove', '10': 'dez', '100': 'cem', '20': 'vinte', '30': 'trinta', '50': 'cinquenta', '15': 'quinze', '12': 'doze'}
def norm(t):
    t = t.strip().lower()
    t = re.sub(r'r\$\s*', '', t)
    if re.sub(r'[^0-9]', '', t) in NUM and re.fullmatch(r'[0-9.,%]+', re.sub(r'[^0-9.,%]', '', t) or 'x'):
        t = NUM[re.sub(r'[^0-9]', '', t)]
    t = unicodedata.normalize('NFKD', t)
    t = ''.join(c for c in t if not unicodedata.combining(c))
    t = t.replace('ç', 'c')
    return re.sub(r'[^a-z]', '', t)
bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False)
dic = bundle.get_dict(star=None)
import soundfile as sf
_a, sr = sf.read(wav, dtype='float32')
w = torch.from_numpy(_a).unsqueeze(0)
idx, toks = [], []
for i, x in enumerate(ws):
    n = norm(x['text'])
    n = ''.join(c for c in n if c in dic)
    if n: idx.append(i); toks.append(n)
with torch.inference_mode():
    em, _ = model(w)
from torchaudio.functional import forced_align, merge_tokens
tgt = torch.tensor([[dic[c] for t in toks for c in t]], dtype=torch.int32)
al, sc = forced_align(em, tgt, blank=0)
spans = merge_tokens(al[0], sc[0].exp())
ratio = w.shape[1] / em.shape[1] / sr
out, k = [], 0
for i, t in zip(idx, toks):
    sp = spans[k:k + len(t)]; k += len(t)
    out.append({'i': i, 'text': ws[i]['text'], 'ini': round(sp[0].start * ratio, 3), 'fim': round(sp[-1].end * ratio, 3),
                'score': round(sum(s.score for s in sp) / len(sp), 3), 'whisper': ws[i]['startMs'] / 1000})
json.dump(out, open(saida, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('alinhadas', len(out), 'de', len(ws), '->', saida)
