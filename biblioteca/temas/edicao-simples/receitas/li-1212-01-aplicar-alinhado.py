# Aplica out/<p>-alinhado.json ao transcricao.json (guarda transcricao-antes-encaixe.json). Uso: python out/li-1212-01-aplicar-alinhado.py <p>
import json, sys, shutil, os
p = sys.argv[1]
arq = f'src/projetos/{p}/transcricao.json'
bk = f'src/projetos/{p}/transcricao-antes-encaixe.json'
if not os.path.exists(bk): shutil.copy(arq, bk)
ws = json.load(open(bk, encoding='utf8'))
al = {x['i']: x for x in json.load(open(f'out/{p}-alinhado.json', encoding='utf8'))}
GRAF = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
for i, w in enumerate(ws):
    if i in al:
        w['startMs'] = int(round(al[i]['ini'] * 1000))
for i, w in enumerate(ws):
    if i in al:
        nxt = ws[i + 1]['startMs'] if i + 1 < len(ws) else 10**9
        w['endMs'] = int(min(nxt, round((al[i]['fim'] + 0.1) * 1000)))
    t = w['text'].strip()
    if t in GRAF: w['text'] = w['text'].replace(t, GRAF[t])
json.dump(ws, open(arq, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ok', len(ws))
