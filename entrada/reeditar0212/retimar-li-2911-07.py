# Reedição 02/12 (li-2911-07): retima as palavras que o Whisper esticou por cima dos silêncios (5,55-13,30 s e 22,10-23,05 s)
# em transcricao.json e literal.json, e troca o plano (desenho com som e saindo quando ela fala; Cariani em "esse especialista").
import json, os, sys
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(raiz)
p = 'li-2911-07'
# novos tempos (ms) medidos pela energia do bruto (ataques 13,30/13,70/14,15/14,45/14,75/15,10 e 23,05/23,35/23,80/24,15 s)
# e por whisper-cli nas janelas 13,0-17,5 s e 21,8-26,6 s
novo = [('Eu', 13300, 13450), ('sei', 13450, 13880), ('que', 13880, 14130), ('pode', 14130, 14460), ('parecer', 14460, 14760), ('loucura,', 14760, 15320),
        ('E', 23050, 23130), ('a', 23130, 23250), ('creatina', 23250, 23780), ('não', 23780, 23930), ('é', 23930, 24020), ('só', 24020, 24130), ('para', 24130, 24320)]
T = json.load(open(f'src/projetos/{p}/transcricao.json', encoding='utf-8'))
L = json.load(open(f'src/projetos/{p}/literal.json', encoding='utf-8'))
def aplica(lst, ka, kb, esc):
    i = 0
    for txt, a, b in novo:
        # acha a próxima palavra com esse texto a partir de i (ordem garantida)
        while lst[i]['text'].strip() != txt: i += 1
        lst[i][ka], lst[i][kb] = (a if esc == 1 else a / esc), (b if esc == 1 else b / esc)
        print(f"  {txt:10s} -> {a/1000:.2f}-{b/1000:.2f} s")
        i += 1
aplica(T, 'startMs', 'endMs', 1)
aplica(L, 'a', 'b', 1000)
json.dump(T, open(f'src/projetos/{p}/transcricao.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(L, open(f'src/projetos/{p}/literal.json', 'w', encoding='utf-8'), ensure_ascii=False)
A = json.load(open(f'src/projetos/{p}/plano-ad.json', encoding='utf-8'))
v = f'public/projetos/{p}/ref-cartoon-som.mp4'
A['split'] = [
    {'de': 0, 'ate': 5.6, 'video': v, 'inicio': 0},                          # still dos Simpsons enquanto ela fala (ref 0-5,1 s)
    {'de': 5.6, 'ate': 13.25, 'video': v, 'inicio': 5.2, 'audio': True},      # desenho COM som na pausa dela; sai em 13,25 s, a voz volta em 13,30
    {'de': 16.1, 'ate': 23.0, 'video': f'public/projetos/{p}/ref-cariani.mp4'},  # Cariani mudo em "esse especialista... Dá só uma olhada", sai em "E a creatina"
]
A['manter'] = [[5.6, 13.3]]
A['_reedicao0212'] = 'desenho com o próprio som (ref-cartoon-som.mp4) e saindo quando ela volta a falar; Cariani de "esse especialista" até "olhada"; legenda retimada'
json.dump(A, open(f'src/projetos/{p}/plano-ad.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('plano e transcrições gravados')
