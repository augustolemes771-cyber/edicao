# lo-1012-1 (4): legenda adiantada 0,3-0,4 s (regra 10/12) medida no 1º/2º portão contra o rev: 'Por isso ele é tão procurado ... sabe' (bruto 41,9-48,95)
# e 'É só apertar e garantir ... o quanto antes' (155-161,2). Tempos pela energia (150-4000 Hz + sibilantes > 4,5 kHz) e whisper-janela.
import json
P='src/projetos/lo-1012-1/transcricao.json'
ws=json.load(open(P,encoding='utf8'))
def seq(i0,lst):
    for k,(t,a,b) in enumerate(lst):
        w=ws[i0+k]; assert w['text'].strip().lower().rstrip('.,?')==t,(i0+k,w['text']); w['startMs']=int(a*1000+.5); w['endMs']=int(b*1000+.5)
seq(110,[('por',41.90,42.05),('isso',42.05,42.30),('ele',42.30,42.43),('é',42.43,42.55),('tão',42.55,42.80),('procurado',42.85,43.40),('por',43.40,43.68),('quem',43.95,44.18),('vive',44.18,44.45),('naquele',44.45,44.85),('cansaço',44.85,45.70),('aquela',46.25,46.80),('fadiga',46.82,47.25),('aquele',47.25,47.70),('corpo',47.70,48.20),('pesado',48.20,48.65),('sabe',48.66,48.95)])
seq(401,[('só',155.15,155.40),('apertar',155.40,156.00),('e',156.00,156.22),('garantir',156.22,157.12),('o',157.12,157.23),('seu',157.23,157.62),('e',157.62,157.93),('começar',157.93,158.45),('a',158.45,158.53),('cuidar',158.53,159.07),('da',159.07,159.25),('sua',159.25,159.52),('saúde',159.52,160.07),('o',160.07,160.16),('quanto',160.16,160.71),('antes',160.71,161.10)])
json.dump(ws,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1); print('ok')
