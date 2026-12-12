# lo-1012-1: retemporiza trechos em que o Whisper adiantou palavras para dentro de pausas (medido pela energia 150-4000 Hz + whisper-janela)
import json
P='src/projetos/lo-1012-1/transcricao.json'
ws=json.load(open(P,encoding='utf8'))
def put(i,txt,a,b):
    assert ws[i]['text'].strip().lower().rstrip('.,?')==txt.lower(), (i,ws[i]['text'],txt)
    ws[i]['startMs']=int(round(a*1000)); ws[i]['endMs']=int(round(b*1000))
ws[18]['text']=' farsa.'
# gancho -> 'Bom, muita gente toma magnésio' começa 11,65 (pausa 7,43-11,65)
for i,(t,a,b) in zip(range(19,24),[('bom',11.65,11.84),('muita',11.84,12.40),('gente',12.40,12.70),('toma',12.70,12.98),('magnésio',12.98,13.56)]): put(i,t,a,b)
# 'Só que o erro, gente, começa na forma do magnésio.' fala 54,45-57,30 (pausa 52,85-54,45): mapa linear
a0,b0,a1,b1=52.76,57.32,54.45,57.30
for i in range(138,148):
    s=ws[i]['startMs']/1000; e=ws[i]['endMs']/1000
    ws[i]['startMs']=int(round((a1+(s-a0)*(b1-a1)/(b0-a0))*1000)); ws[i]['endMs']=int(round((a1+(e-a0)*(b1-a1)/(b0-a0))*1000))
# 'Olha, o magnésio não é tudo igual.'
for i,(t,a,b) in zip(range(188,195),[('olha',71.95,72.25),('o',73.0,73.08),('magnésio',73.08,73.55),('não',73.55,73.82),('é',73.82,73.95),('tudo',73.95,74.2),('igual',74.2,74.65)]): put(i,t,a,b)
# falso começo 'todo esse...' (102,9-104,15) + pausa + 'Esse produto aqui, o magnésio Active 7 da Revita Beauty, me chamou muito a atenção.' (109,18-114,35)
put(275,'todo',102.95,103.55); put(276,'esse',103.6,104.15)
novo={'text':' Esse','startMs':109180,'endMs':109450,'timestampMs':None,'confidence':0.9}
ws.insert(277,novo)
for i,(t,a,b) in zip(range(278,291),[('produto',109.45,109.98),('aqui',110.0,110.28),('o',110.28,110.42),('magnésio',110.42,111.05),('active',111.05,111.55),('7',111.55,111.85),('da',111.85,112.05),('revita beauty',112.05,113.0),('me',113.3,113.42),('chamou',113.42,113.70),('muito',113.70,113.90),('a',113.90,113.96),('atenção',113.96,114.35)]): put(i,t,a,b)
# 'Então, eu já deixei o link aqui embaixo, ó.' 149,65-151,95 (pausa 146,9-149,65); 'Se ele estiver aparecendo' 152,15
for i,(t,a,b) in zip(range(380,392),[('então',149.65,149.92),('eu',149.92,150.15),('já',150.15,150.32),('deixei',150.32,150.78),('o',150.78,150.86),('link',150.86,151.17),('aqui',151.17,151.48),('embaixo',151.48,151.78),('ó',151.78,151.95),('se',152.15,152.30),('ele',152.30,152.42),('estiver',152.42,152.70)]): put(i,t,a,b)
put(392,'aparecendo',152.70,153.21)
json.dump(ws,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1)
print('ok',len(ws))
