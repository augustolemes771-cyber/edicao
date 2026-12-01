# Casa cada vídeo com a seção do roteiro pela fala (trigramas), em todos os roteiros candidatos da criadora. Grava casado.json {p: [roteiro, n, score]}.
import json, re, sys, os, unicodedata
from secoes import secoes
ROT = {'le': ['leticia'], 'li': ['livia', 'livia2'], 'lo': ['lorena'], 'fe': ['fernanda'], 'v': ['vanessa']}
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', ' ', s).split()
tri = lambda ws: {tuple(ws[i:i + 3]) for i in range(len(ws) - 2)}
cas = json.load(open('casado.json')) if os.path.exists('casado.json') else {}
S = {r: secoes(r) for rs in ROT.values() for r in rs}
for l in open('lista.tsv', encoding='utf8'):
    p = l.split('\t')[0]
    if sys.argv[1:] and p not in sys.argv[1:]: continue
    tj = f'../../src/projetos/{p}/transcricao.json'
    W = json.load(open(tj, encoding='utf8'))
    if len(W) < 5: print(p, 'sem transcrição'); continue
    fala = tri(norm(' '.join(w['text'] for w in W)))
    sc = []
    for r in ROT[re.match(r'[a-z]+', p).group()]:
        for s in S[r]:
            t = tri(norm(' '.join(c[0] for c in s['cols'] if c)))
            if t: sc.append((len(fala & t) / max(1, min(len(t), len(fala))), r, s['n'], s['titulo']))
    sc.sort(reverse=True)
    cas[p] = [sc[0][1], sc[0][2], round(sc[0][0], 2)]
    print(p, ' | '.join(f'{r}[{n}] {t[:30]} {x:.2f}' for x, r, n, t in sc[:3]))
json.dump(cas, open('casado.json', 'w'), indent=0)
