# Depois do scripts/duplas-lado.py (gancho refeito, mesmo corpo a partir de "resto"): troca as palavras do gancho pelas de
# src/projetos/<p>/duplas-gancho.json e desloca as palavras do corpo (transcricao.json antiga) pelo novo tamanho do gancho;
# atualiza "manter" e os tempos de "produto"/"split"/"fotos" do plano-ad.json. Reaproveita a transcrição do corpo porque o
# trecho é o mesmo arquivo (só o deslocamento muda). Uso: python entrada/reeditar0212/gancho-transcricao.py <p> <ganchoAntigo>
import json, sys
p, g0 = sys.argv[1], float(sys.argv[2])
d = f'src/projetos/{p}'
novo = json.load(open(f'{d}/duplas.json'))['gancho']
desl = novo - g0
W = json.load(open(f'{d}/transcricao.json', encoding='utf-8'))
G = json.load(open(f'{d}/duplas-gancho.json', encoding='utf-8'))
corpo = [{**w, 'startMs': int(round(w['startMs'] + desl * 1000)), 'endMs': int(round(w['endMs'] + desl * 1000))}
         for w in W if w['startMs'] / 1000 >= g0 - 0.01]
json.dump(G + corpo, open(f'{d}/transcricao.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
pl = json.load(open(f'{d}/plano-ad.json', encoding='utf-8'))
pl['manter'] = [[0, round(novo, 2)]]
for ch in ('produto', 'split', 'fotos'):
    for it in pl.get(ch) or []:
        for k in ('de', 'ate'):
            if k in it: it[k] = round(it[k] + desl, 2)
json.dump(pl, open(f'{d}/plano-ad.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{p}: gancho {g0} -> {novo} (desloc. {desl:+.2f}s); {len(G)} palavras do gancho + {len(corpo)} do corpo; manter {pl["manter"]}; produto {[(x["de"], x["ate"]) for x in pl.get("produto", [])]}')
