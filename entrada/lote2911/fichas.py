# Ficha de cada vídeo para o agente: seção do roteiro casada (título, linhas soltas, copy e coluna EDITOR completas).
import json, re, sys
from secoes import secoes
cas = json.load(open('casado.json')); C = {}
CR = {'le': 'Letícia', 'li': 'LIVIA', 'lo': 'Lorena', 'fe': 'Fernanda', 'v': 'Vanessa Aranha'}
orig = dict(l.rstrip('\n').split('\t') for l in open('lista.tsv', encoding='utf8'))
for p, (r, n, sc) in cas.items():
    if sys.argv[1:] and p not in sys.argv[1:]: continue
    if r not in C: C[r] = secoes(r)
    s = C[r][n]
    out = [f'PROJETO: {p}', f'ARQUIVO DA CRIADORA: {orig[p]}', f'ROTEIRO: entrada/lote2911/rot/{r}.md (e .html), seção [{n}] (casada pela fala, {sc:.2f})',
           f'TÍTULO: {s["titulo"]}', '', 'LINHAS DO AD (headline, ref, instruções soltas):'] + ['  ' + x for x in s['soltas']] + ['', 'TABELA:']
    for c in s['cols']:
        if len(c) >= 2: out += ['  COPY: ' + c[0], '  EDITOR: ' + ' || '.join(c[1:]), '']
        else: out += ['  ' + c[0]]
    open(f'ficha-{p}.txt', 'w', encoding='utf8').write('\n'.join(out))
    print(p, len('\n'.join(out)))
