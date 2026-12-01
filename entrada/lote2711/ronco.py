# Pausa do ronco depois de "ronca assim?" (Mounjar/Mounjarin, lote 27/11): mede pela energia a pausa mais longa (>= 1,2 s) nos 7 s
# seguintes, empurra para depois dela as palavras que o Whisper espalhou na pausa e imprime manter/sons para o plano.
# Uso (na raiz): python entrada/lote2711/ronco.py <projeto>   -> grava src/projetos/<p>/ronco.json {"manter":[[a,b]], "som": de}
import json, re, subprocess, sys
p = sys.argv[1]
arq = f'src/projetos/{p}/transcricao.json'
W = json.load(open(arq, encoding='utf-8'))
i = next(k for k, w in enumerate(W) if re.search(r'assim', w['text'], re.I) and k < 12)
fim = W[i]['endMs'] / 1000
# fim real de "assim": a primeira subida de silêncio depois do início da palavra
r = subprocess.run(['ffmpeg', '-hide_banner', '-ss', f'{max(0, W[i]["startMs"] / 1000 - 0.1):.2f}', '-t', '8', '-i', f'public/projetos/{p}/bruto.mov',
                    '-af', 'silencedetect=n=-35dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True)
base = max(0, W[i]['startMs'] / 1000 - 0.1)
st = [base + float(x) for x in re.findall(r'silence_start: ([\d.]+)', r.stderr)]
en = [base + float(x) for x in re.findall(r'silence_end: ([\d.]+)', r.stderr)]
gaps = list(zip(st, en))
# junta silêncios separados por ruído curto (< 0,2 s: toque no ouvido)
J = []
for a, b in gaps:
    if J and a - J[-1][1] < 0.2: J[-1] = (J[-1][0], b)
    else: J.append((a, b))
ga, gb = max(J, key=lambda g: g[1] - g[0])
if gb - ga < 1.2: raise SystemExit(f'{p}: sem pausa do ronco (maior {gb - ga:.2f} s)')
# palavras que começam dentro da pausa: reposiciona a partir do fim dela, mantendo a duração relativa curta
k = i + 1; t = gb
while k < len(W) and W[k]['startMs'] / 1000 < gb:
    d = min(0.45, max(0.12, (W[k]['endMs'] - W[k]['startMs']) / 1000))
    W[k]['startMs'] = int(t * 1000); W[k]['endMs'] = int((t + d) * 1000); t += d; k += 1
if k < len(W) and W[k]['startMs'] / 1000 < t: W[k]['startMs'] = int(t * 1000)
json.dump(W, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
out = {'manter': [[round(ga - 0.15, 2), round(gb + 0.05, 2)]], 'som': round(ga + 0.05, 2), 'pausa': round(gb - ga, 2)}
json.dump(out, open(f'src/projetos/{p}/ronco.json', 'w'))
print(p, 'assim termina', round(ga, 2), 'pausa', out)
