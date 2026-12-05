# SUBSTITUÍDO (02/12) por scripts/conferir-ad.py <p> (copy cortada x não gravada, confirmada por whisper-cli na janela).
# Fica só até o portão passar no teste de aceitação do próximo lote; não use em brief novo.
import json,re,unicodedata,difflib,sys
def norm(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if unicodedata.category(c)!='Mn')
    return re.sub(r'[^a-z0-9 ]',' ',s).split()
for p in sys.argv[1:]:
    plano=json.load(open(f'src/projetos/{p}/plano-ad.json',encoding='utf8'))
    copy=norm(plano['_copy'])
    rev=json.load(open(f'src/projetos/rev-{p}/transcricao.json',encoding='utf8'))
    fala=norm(' '.join(w['text'] for w in rev))
    print(f'== {p}: copy {len(copy)} palavras; final {len(fala)} palavras')
    sm=difflib.SequenceMatcher(None,copy,fala,autojunk=False)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal': continue
        print('  ',tag.upper(),'copy:',' '.join(copy[i1:i2])[:160],'| final:',' '.join(fala[j1:j2])[:160])
