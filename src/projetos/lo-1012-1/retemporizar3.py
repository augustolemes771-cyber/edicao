# lo-1012-1 (3): legenda-relâmpago do 1º portão. 'E essa é uma forma que o nosso corpo costuma absorver bem pouquinho' (fala 62,85-66,8)
# e 'Ele vem em cápsulas. São 60 no pote' (fala 138,2-140,7): Whisper adiantado 0,2-0,4 s para dentro da pausa (energia + whisper-janela)
import json
P='src/projetos/lo-1012-1/transcricao.json'
ws=json.load(open(P,encoding='utf8'))
def seq(i0,lst):
    for k,(t,a,b) in enumerate(lst):
        w=ws[i0+k]; assert w['text'].strip().lower().rstrip('.,?')==t,(i0+k,w['text']); w['startMs']=int(a*1000+.5); w['endMs']=int(b*1000+.5)
seq(160,[('e',62.85,63.08),('essa',63.10,63.27),('é',63.27,63.42),('uma',63.42,63.65),('forma',63.65,64.03),('que',64.03,64.26),('o',64.26,64.32),('nosso',64.32,64.76),('corpo',64.76,65.20),('costuma',65.20,65.60),('absorver',65.60,66.06),('bem',66.06,66.23),('pouquinho',66.23,66.75)])
seq(356,[('ele',138.18,138.30),('vem',138.30,138.45),('em',138.45,138.58),('cápsulas',138.58,139.10),('são',139.12,139.45),('60',139.45,139.87),('no',139.87,140.02),('pote',140.02,140.69)])
json.dump(ws,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1); print('ok')
