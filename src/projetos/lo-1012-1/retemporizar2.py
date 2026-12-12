# lo-1012-1 (2): 'Em vez de você sair comprando tudo' começa 94,50 (pausa 93,8-94,5; Whisper adiantado 0,6 s)
import json
P='src/projetos/lo-1012-1/transcricao.json'
ws=json.load(open(P,encoding='utf8'))
for i,(t,a,b) in zip(range(250,257),[('em',94.50,94.60),('vez',94.60,94.80),('de',94.80,94.92),('você',94.92,95.25),('sair',95.25,95.55),('comprando',95.55,96.10),('tudo',96.10,96.40)]):
    assert ws[i]['text'].strip().lower()==t,(i,ws[i]['text']); ws[i]['startMs']=int(a*1000+.5); ws[i]['endMs']=int(b*1000+.5)
json.dump(ws,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1); print('ok')
# (aplicado à mão depois) ws[257] 'separado,' início 96,06 -> 96,40 (não sobrepor 'tudo')
