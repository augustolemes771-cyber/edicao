# Corrige nomes de produto que o Whisper erra (aparecem na legenda) e junta "Regio Vex" -> "Rejuvex".
# Uso: python scripts/lote_nomes.py <projeto> ...
import json, re, sys, os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TROCA = [(r'\bAOSFIT\b', 'Always Fit'), (r'\b[ÓO]lis ?[Ff]it\b', 'Always Fit'), (r'\b[Mm]onjar[ií][mn]\b', 'Mounjarin'), (r'\bMounjarim\b', 'Mounjarin'), (r'\b[Mm]onjar\b', 'Mounjar'), (r'\b[Pp]isc[ií]li(o|on|um)\b', 'psyllium'), (r'\bNeoqu[ií]mica', 'Neo Química'), (r'\bE-tron\b', 'Etron'), (r'\bSolfit\b', 'Soufit'), (r'\bSoulfit\b', 'Soufit'), (r'\bSofit\b', 'Soufit'), (r'\bCovita\b', 'Covitta'), (r'\bCoviita\b', 'Covitta'),
         (r'\bCovid[ae]?\b', 'Covitta'), (r'\bouro\b(?= ?dispers)', 'oro'), (r'\bOuro\b(?= ?dispers)', 'Oro'),
         (r'\bQuanto\b(?= Nutrition)', 'Quantum'), (r'\bal[uú]r[oô]nico', 'hialurônico'), (r'\bflancidez', 'flacidez'),
         (r'\bmonoidratada', 'monohidratada'), (r'\bprímola', 'prímula'), (r'\bpr[ií]mala', 'prímula'), (r'\bSoudier\b', 'Soldiers'), (r'\bniacidamida', 'niacinamida'), (r'\bniaciamida', 'niacinamida'), (r'\bcontispada', 'constipada'), (r'\bSulfite\b', 'Soufit'), (r'\b[Mm]onjairin\b', 'Mounjarin'), (r'\b[Mm]onjarem\b', 'Mounjarin'), (r'\bAlasfit\b', 'Always Fit'), (r'\bAlwaysfit\b', 'Always Fit'), (r'\b[Mm]ojarin\b', 'Mounjarin'), (r'\bcoronas(?= artificiais)', 'corantes')]
TROCA += [(r'\b[Mm]onjaur[ií][mn]\b', 'Mounjarin')]  # lo-2211-5b (24/11)
TROCA += [(r'\bReg[ie]vex\b', 'Rejuvex'), (r'\bReguex\b', 'Rejuvex'), (r'\bRejivex\b', 'Rejuvex'), (r'\b[Mm]onjair\b', 'Mounjarin')]  # 27/11
for p in sys.argv[1:]:
    arq = f'src/projetos/{p}/transcricao.json'
    W = json.load(open(arq, encoding='utf-8'))
    n = 0
    # "Quanto Nutrition" vem em duas palavras: olha a seguinte.
    for i, w in enumerate(W):
        t = w['text']
        if re.fullmatch(r'\s*Quanto', t) and i + 1 < len(W) and 'Nutrition' in W[i + 1]['text']:
            w['text'] = t.replace('Quanto', 'Quantum'); n += 1
        if re.fullmatch(r'\s*Al[ií]v(i?o|e)', t) and i + 1 < len(W) and re.match(r'\s*[Ll]ife', W[i + 1]['text']):
            w['text'] = re.sub('Al[ií]v(i?o|e)', 'Alivo', t); n += 1
        if re.fullmatch(r'\s*[Mm]onjaro', t) and i + 1 < len(W) and re.match(r'\s*[Nn]atural', W[i + 1]['text']):
            w['text'] = re.sub('[Mm]onjaro', 'Mounjar', t); n += 1
        for a, b in TROCA:
            nt = re.sub(a, b, w['text'])
            if nt != w['text']: w['text'] = nt; n += 1
        if re.fullmatch(r'\s*menor[.,]?', w['text']) and i and 'composto' in W[i - 1]['text'].lower():
            w['text'] = w['text'].replace('menor', 'Meno'); n += 1
        if re.fullmatch(r'\s*menos[.,]?', w['text']) and i and 'composto' in W[i - 1]['text'].lower():
            w['text'] = w['text'].replace('menos', 'meno'); n += 1
    # "Regio Vex" / "Rejo Vex" -> "Rejuvex" numa palavra só.
    out = []
    for w in W:
        if out and re.fullmatch(r'\s*[VB]ex[.,!?]?', w['text']) and re.fullmatch(r'\s*(Regio|Rejo|Reju|Regi)', out[-1]['text']):
            out[-1]['text'] = re.sub(r'(Regio|Rejo|Reju|Regi)', 'Rejuvex', out[-1]['text']) + w['text'].strip()[3:]
            out[-1]['endMs'] = w['endMs']; n += 1; continue
        out.append(w)
    json.dump(out, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(p, n, 'trocas')
