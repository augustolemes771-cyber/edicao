# Revisão de tomada errada ANTES de montar (melhoria de 29/11): retranscreve o BRUTO ao pé da letra (whisper-cli, palavra a palavra,
# sem contexto, com prompt de hesitações) e lista falas repetidas que não estão repetidas na copy, com o tempo NO BRUTO.
# O Whisper normal "limpa" a tomada errada (escreve uma vez só por cima das duas); este pega e o corte já entra no 1º plano.
# Uso: python scripts/ads-literal.py <p> [--de A --ate B]   -> grava src/projetos/<p>/literal.json e imprime as suspeitas.
import json, os, re, subprocess, sys, unicodedata
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(raiz)
p = sys.argv[1]
H = os.path.expanduser('~/.cache/edicao')
EXE = f'{H}/whisper-cuda-1.7.6/build/bin/whisper-cli.exe'; MOD = f'{H}/whisper.cpp/ggml-large-v3-turbo.bin'
def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9%$]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))
saida = f'src/projetos/{p}/literal.json'
if not os.path.exists(saida) or '--refazer' in sys.argv:
    wav = f'{H}/lit-{p}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'public/projetos/{p}/bruto.mov', '-ar', '16000', '-ac', '1', wav], check=True)
    base = f'{H}/lit-{p}'
    subprocess.run([EXE, '-m', MOD, '-f', wav, '-l', 'pt', '-ml', '1', '-sow', '-mc', '0', '-ojf', '-of', base,
                    '--prompt', 'É... eu, eu tava, tava falando que... Não, pera. É, é isso, isso aí.'], check=True, capture_output=True)
    d = json.load(open(base + '.json', encoding='utf-8', errors='replace'))
    W = []
    for s in d['transcription']:
        t = s['text'].strip()
        if t and not t.startswith('['): W.append({'text': t, 'a': s['offsets']['from'] / 1000, 'b': s['offsets']['to'] / 1000})
    json.dump(W, open(saida, 'w', encoding='utf-8'), ensure_ascii=False)
    for x in (wav, base + '.json'):
        try: os.remove(x)
        except OSError: pass
W = [w for w in json.load(open(saida, encoding='utf-8')) if norm(w['text'])]
k = [norm(w['text']) for w in W]
pl = f'src/projetos/{p}/plano-ad.json'
copy = [norm(x) for x in (json.load(open(pl, encoding='utf-8')).get('_copy', '') if os.path.exists(pl) else '').split() if norm(x)]
conta = lambda seq, l: sum(l[i:i + len(seq)] == seq for i in range(len(l) - len(seq) + 1))
vistos, out = set(), []
for n in (2, 3):
    for i in range(len(k) - n + 1):
        seq = k[i:i + n]
        if n == 2 and len(''.join(seq)) < 7: continue
        for j in range(i + 1, min(len(k) - n + 1, i + 25)):
            if k[j:j + n] == seq and conta(seq, k) > conta(seq, copy) and (round(W[i]['a']), round(W[j]['a'])) not in vistos:
                vistos.add((round(W[i]['a']), round(W[j]['a'])))
                out.append(f"  {W[i]['a']:6.2f} / {W[j]['a']:6.2f}  \"{' '.join(w['text'] for w in W[max(0, i - 5):j + n + 5])}\"")
cort = [f"  {w['a']:6.2f}  \"{' '.join(x['text'] for x in W[max(0, i - 4):i + 5])}\"" for i, w in enumerate(W) if re.search(r'\w-$', w['text'])]
print(f'== {p}: {len(out)} repetições fora da copy, {len(cort)} palavras cortadas (tempo no bruto)')
for o in out + cort: print(o)
