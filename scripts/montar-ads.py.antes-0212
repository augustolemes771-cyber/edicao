# Montagem rápida de anúncio (talking head vertical) direto no ffmpeg, sem Remotion: corta pausas e regravações pela transcrição
# palavra a palavra, queima legenda em tarja (3 palavras por tela), seta pulsando para o botão laranja a partir do CTA até o fim,
# muta palavras pedidas e normaliza o áudio, numa passada só com NVENC.
# Uso: python scripts/montar-ads.py <projeto> [--mutar pochete,outra] [--saida out/x.mp4]
import json, os, re, subprocess, sys, unicodedata

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(raiz)
args = sys.argv[1:]
proj = args[0]
opc = lambda n, p=None: args[args.index(n) + 1] if n in args else p
mutar = [m for m in (opc('--mutar', '') or '').split(',') if m]
saida = opc('--saida', f'out/{proj}-final.mp4')
fonte = f'public/projetos/{proj}/bruto.mov'
if not os.path.exists(fonte):
    fonte = f'public/projetos/{proj}/video.mp4'

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9%$]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))

arq_plano = f'src/projetos/{proj}/plano-ad.json'
plano = json.load(open(arq_plano, encoding='utf-8')) if os.path.exists(arq_plano) else {}
mutar += plano.get('mutar', [])  # palavras mudas pedidas no roteiro (ex.: "retenção e pochete muta")
T = json.load(open(f'src/projetos/{proj}/transcricao.json', encoding='utf-8'))
W = [{'t': w['text'].strip(), 'a': w['startMs'] / 1000, 'b': w['endMs'] / 1000} for w in T if w['text'].strip()]
# Tokens do whisper que vêm colados (pontuação solta): junta na palavra anterior.
P = []
for w in W:
    if P and not norm(w['t']):
        P[-1]['t'] += w['t']; P[-1]['b'] = w['b']
    else:
        P.append(dict(w))
W = P
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fonte], capture_output=True, text=True).stdout)

# Regravação (CORREÇÃO DO USUÁRIO 20/11: "a pessoa erra a frase e fala de novo e você não tira a parte que ela errou"):
# 1) tomada repetida: 3 palavras voltam até 45 palavras / 30 s adiante -> sai do INÍCIO DA FRASE da tomada errada até o início
#    da frase do recomeço (fica a última tomada; o corte cai sempre entre frases);
# 2) começo falso: frase de até 6 palavras que termina em "..." ou pausa > 0,6 s e o recomeço repete a 1ª (e a 2ª) palavra
#    ("Senão vai ficar... Senão vai funcionar", "Esse... Esse eu tomo").
# Com a copy no plano ("_copy", entrada/<lote>/copia.py): repetição que a copy também tem (anáfora) não sai, e o corte não
# pode tirar mais de 3 trincas da copy que não voltem a ser faladas (proteção contra 3 palavras repetidas por acaso).
# "semRegravacao": desliga.
k = [norm(w['t']) for w in W]
copy = [norm(x) for x in re.split(r'\s+', plano.get('_copy', '')) if norm(x)]
TRI_COPY = {tuple(copy[x:x + 3]) for x in range(len(copy) - 2)}
def conta(seq, lst): return sum(lst[i:i + len(seq)] == seq for i in range(len(lst) - len(seq) + 1))
def fecha(n):  # a palavra n fecha uma frase (pontuação, reticências ou pausa depois dela)
    return bool(re.search(r'[.?!…]$', W[n]['t'])) or (n + 1 < len(W) and W[n + 1]['a'] - W[n]['b'] > 0.6)
inicio = [n == 0 or fecha(n - 1) for n in range(len(W))]
def frase_de(n, minimo):
    while n > minimo and not inicio[n]: n -= 1
    return n
def cobre(fora):
    ks = [k[x] for x in range(len(W)) if x not in fora]
    return {tuple(ks[x:x + 3]) for x in range(len(ks) - 2)} & TRI_COPY
apagar = set()
regravacoes = []
# Trechos do "cortar" manual: a detecção não corta por cima deles (senão tirava também a tomada boa, lo-2011-2, 20/11).
MANUAL = {x for x, w in enumerate(W) if any(a_ <= (w['a'] + w['b']) / 2 <= b_ for a_, b_ in plano.get('cortar', []))}
def ok_copia(ii, jj, j, seq):
    if not copy: return True
    n_fala = sum(k[x:x + len(seq)] == seq for x in range(ii, j + 1) if x not in apagar)
    if conta(seq, copy) >= n_fala: return False
    return len(cobre(apagar) - cobre(apagar | set(range(ii, jj)))) <= 3
i = 0; piso = 0
while i < len(W) - 3 and not plano.get('semRegravacao'):
    alvo = k[i:i + 3]; feito = False
    cand = [j for j in range(i + 2, min(len(W) - 2, i + 45)) if k[j:j + 3] == alvo and W[j]['a'] - W[i]['a'] < 30]
    for j in reversed(cand):
        ii, jj = frase_de(i, piso), frase_de(j, i + 1)
        # Recomeço sem pausa/pontuação antes dele: alinha pela tomada errada (mesma distância do início da frase). Sem isso o
        # corte tirava uma palavra por vez e deixava sobra ("Aproveita pra pegar | o seu, aproveita pra pegar o seu", 20/11).
        if not inicio[jj]: jj = j - (i - ii)
        if jj <= i: continue
        # A tomada errada e o recomeço começam com a mesma palavra. 3 palavras repetidas por acaso no meio de frases diferentes
        # não são regravação (20/11: "com a aparência" em "E o meu cabelo tá com a aparência..." x "Então, se você quer...").
        if k[ii] != k[jj]: continue
        if MANUAL & set(range(ii, j + 1)): continue
        if not copy and k[i:i + 4] != k[j:j + 4]: continue  # sem copy, exige 4 palavras iguais
        if ok_copia(ii, jj, j, alvo):
            apagar.update(range(ii, jj)); regravacoes.append((ii, jj)); i = piso = jj; feito = True; break
    if not feito: i += 1
# começos falsos, olhando só o que ficou
if not plano.get('semRegravacao'):
    R = [n for n in range(len(W)) if n not in apagar]
    p = 0
    while p < len(R) - 1:
        feito = False
        if inicio[R[p]]:
            for q in range(p + 1, min(len(R), p + 7)):
                ult = R[q - 1]
                quebra = bool(re.search(r'(\.\.\.|…|-)$', W[ult]['t'])) or W[R[q]]['a'] - W[ult]['b'] > 0.6
                # Com reticências basta a 1ª palavra ("E fabricar... É fabricado no Brasil", 20/11).
                m = 1 if re.search(r'(\.\.\.|…)$', W[ult]['t']) else min(2, q - p)
                if quebra and [k[x] for x in R[p:p + m]] == [k[x] for x in R[q:q + m]]:
                    fora = set(R[p:q])
                    if not copy or len(cobre(apagar) - cobre(apagar | fora)) <= 1:
                        apagar |= fora; regravacoes.append((R[p], R[q])); p = q; feito = True
                    break
        if not feito: p += 1
for ii, jj in sorted(regravacoes):
    print(f"  regravação {W[ii]['a']:6.2f}-{W[jj]['a']:6.2f}: {' '.join(W[x]['t'] for x in range(ii, jj) )[:170]}")
# "cortar" no plano: trechos do bruto que saem inteiros (notas faladas, bastidor: "grava aí").
for a_, b_ in plano.get('cortar', []):
    apagar.update(n for n, w in enumerate(W) if a_ <= (w['a'] + w['b']) / 2 <= b_)
# Frase interrompida (palavra cortada pela metade seguida de recomeço) já cai pela regra acima na maioria dos casos.
V = [w for n, w in enumerate(W) if n not in apagar]

# Trechos mantidos: as palavras ficam num trecho só (o Whisper erra os limites e cortar pelo intervalo dele comia pedaço
# de palavra, 11/11 "cansada, estressada"). Só quebra onde saíram palavras de regravação. As pausas saem abaixo, pelo
# silêncio medido no áudio. Folga de 0,06 s antes da primeira palavra e 0,10 s depois da última.
fica = [n for n in range(len(W)) if n not in apagar]
seg = []
for k, n in enumerate(fica):
    w = W[n]
    # emenda de regravação/corte: 0,15 s depois da última palavra (o Whisper marca o fim cedo), sem entrar na palavra seguinte
    a = max(0, w['a'] - 0.06, W[n - 1]['b'] + 0.02 if n else 0)
    b = min(dur, w['b'] + 0.15, W[n + 1]['a'] - 0.02 if n + 1 < len(W) else dur)
    b = max(b, min(dur, w['b'] + 0.05))
    if seg and fica[k - 1] == n - 1:
        seg[-1][1] = max(seg[-1][1], b)
    else:
        seg.append([a, b])
# Tempo editado de cada palavra.
def editado(t):
    acc = 0
    for a, b in seg:
        if t < a: return acc
        if t <= b: return acc + (t - a)
        acc += b - a
    return acc
# Pausas medidas no áudio (o Whisper estica a palavra por cima do silêncio): tira de cada trecho o silêncio > 0,3 s,
# deixando 0,08 s de respiro de cada lado.
sd = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-vn', '-i', fonte, '-af', 'silencedetect=noise=-34dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
ini = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', sd)]
fim = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', sd)]
# CORREÇÃO DO USUÁRIO (20/11): "está cortando o final de algumas palavras": o fim da palavra cai devagar abaixo do limiar,
# então a folga DEPOIS da fala passou de 0,07-0,08 para 0,14 s; antes da palavra seguinte continua 0,07 s.
FOLGA_FIM, FOLGA_INI = 0.14, 0.07
sil = [(a + FOLGA_FIM, b - FOLGA_INI) for a, b in zip(ini, fim) if b - a > 0.3]
# Áudio com ruído de fundo: as pausas por energia (scripts/pausas-energia.mjs) valem mais.
sp = f'src/projetos/{proj}/silencios.json'
# Respiração (pedido do usuário, 16/11): o silencedetect a -34 dB não pega a puxada de ar; sem silencios.json, gera pelo
# scripts/pausas-fala.py (fala - 13 dB, >= 0,25 s) e corta essas pausas.
if not os.path.exists(sp):
    subprocess.run([sys.executable, 'scripts/pausas-fala.py', proj])
if os.path.exists(sp):
    # Folga de 0,07 s de cada lado: sem ela o corte encostava na palavra e comia o começo/fim dela ("estressada").
    # Pausas de scripts/pausas-fala.py (faixa larga, inclui o "s") ou pausas-energia.mjs.
    sil += [(a + FOLGA_FIM, b - FOLGA_INI) for a, b in json.load(open(sp)) if b - a >= 0.25]
    sil.sort()
novo = []
for a, b in seg:
    cur = a
    for sa, sb in sil:
        if sb <= cur or sa >= b: continue
        if sb - sa < 0.06: continue  # pausa curta demais depois das folgas: fica
        if sa > cur + 0.05: novo.append([cur, sa])
        cur = max(cur, sb)
    if b - cur > 0.05: novo.append([cur, b])
seg = novo
# "manter": trechos do bruto que ficam inteiros mesmo sem fala (ex.: caras e bocas enquanto roda o vídeo do especialista).
if plano.get('manter'):
    seg = sorted(seg + [list(x) for x in plano['manter']])
    junto = []
    for a, b in seg:
        if junto and a <= junto[-1][1] + 0.01: junto[-1][1] = max(junto[-1][1], b)
        else: junto.append([a, b])
    seg = junto
total = sum(b - a for a, b in seg)
os.makedirs('out/ass', exist_ok=True)
json.dump(seg, open(f'out/ass/{proj}-trechos.json', 'w'))  # trechos mantidos (para conferir os cortes)
if '--so-cortes' in args:
    print(f'{proj}: {total:.1f}s de {dur:.1f}s, {len(seg)} trechos, {len(apagar)} palavras cortadas (só cortes, sem montar)'); sys.exit(0)

# Legenda: 3 palavras por tela, quebra em pontuação; a palavra falada fica amarela.
def ts(x):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h}:{m:02d}:{s:05.2f}'
# Estilo "roxo" (ref. ssstik.io_1793992915014): Anton em caixa alta branca, até 6 palavras em 2 linhas, palavra falada com caixa roxa.
roxo = plano.get('estiloLegenda') == 'roxo'
# Estilo "vermelho" (ref. ssstik.io_1789378895428): Anton pequeno em caixa alta branca com contorno preto, até 3 palavras,
# palavra falada numa caixa vermelha, embaixo (~82% da altura). Duas camadas: caixa (só a palavra falada) e texto por cima.
verm = plano.get('estiloLegenda') == 'vermelho'
grupos, g = [], []
for w in V:
    g.append(w)
    if len(g) == (6 if roxo else 3) or re.search(r'[.,!?;:]$', w['t']):
        grupos.append(g); g = []
if g: grupos.append(g)
ev = []
# Altura da legenda (pedido do usuário, 12/11): embaixo, fora do alcance da boca; no meio (na emenda) só quando a tela está
# dividida (split, foto ou produto em "topo"). Durante foto em "caixa" (que ocupa a parte de baixo) também vai para o meio.
# legendaY no plano troca a altura de baixo.
Y_BAIXO, Y_MEIO = plano.get('legendaY', 1200), 960  # 1200 = 1/4 abaixo do meio (pedido do usuário, 12/11)
_div = [(editado(max(0, it['de'])), editado(min(dur, it['ate']))) for k_ in ('split', 'fotos', 'produto') for it in plano.get(k_, [])
        if (k_ == 'split' or it.get('modo', 'topo') in ('topo', 'caixa'))]
def altura(a, b):
    m = (a + b) / 2
    return Y_MEIO if any(x <= m <= y for x, y in _div) else Y_BAIXO
# Legenda desviando do rosto (pedido do usuário, 12/11): com a câmera perto, a legenda a 1/4 abaixo do meio tampava a cara.
# Para cada bloco, usa o queixo medido 4x/s (rosto.json, scripts/rosto-legenda.py) e põe a legenda na altura mais perto do
# centro que fica abaixo do queixo em 85% do trecho; nunca acima de Y_BAIXO. Na tela dividida continua no meio.
_rp = f'src/projetos/{proj}/rosto.json'
_ro = json.load(open(_rp)) if os.path.exists(_rp) else None
MEIA = 125 if roxo else (42 if verm else 52)  # meia altura do bloco de texto (roxo: até 2 linhas)
def alvo_grupo(g):
    if not _ro: return Y_BAIXO
    pa, q = _ro['passo'], _ro['queixo']
    vs = sorted(v for v in q[int(g[0]['a'] / pa):int(g[-1]['b'] / pa) + 2] if v)
    if not vs: return Y_BAIXO
    queixo = vs[min(len(vs) - 1, int(len(vs) * 0.85))]
    y = queixo + 30 + MEIA
    return int(min(1700, max(Y_BAIXO, Y_BAIXO + -(-(y - Y_BAIXO) // 60) * 60)))  # degraus de 60 px
_ys = [alvo_grupo(g) for g in grupos]
# Suaviza: só muda de altura se a diferença passar de 60 px (para cima só se o bloco vizinho também deixar).
for i in range(len(_ys)):
    if i and abs(_ys[i] - _ys[i - 1]) <= 60 and _ys[i] < _ys[i - 1]: _ys[i] = _ys[i - 1]
_y_atual = [Y_BAIXO]
_cx = [(editado(max(0, it['de'])), editado(min(dur, it['ate'])), it['box'][1]) for k_ in ('fotos', 'produto')
       for it in plano.get(k_, []) if it.get('modo') == 'caixa' and it.get('box')]
# Fundo (criadora recortada no canto): "dur" = duração do vídeo de fundo, que roda até acabar (pedido do usuário, 17/11).
def _fundo_ab(f_):
    a = editado(max(0, f_['de']))
    return a, (min(total, a + f_['dur']) if f_.get('dur') else editado(min(dur, f_['ate'])))
_fd = [_fundo_ab(f_) for f_ in plano.get('fundo', [])]
Y_FUNDO = 760  # com o fundo, a criadora fica pequena no canto de baixo: a legenda sobe para não ficar em cima dela
def POS(a, b):
    m = (a + b) / 2
    if any(x <= m <= y for x, y in _fd): return '{\\pos(540,%d)}' % Y_FUNDO
    cx = next((t for x, y, t in _cx if x <= m <= y), None)
    if cx is not None:  # foto em caixa na parte de baixo: abaixo do rosto se couber acima da foto; senão, na borda de cima dela
        y = _y_atual[0] if _y_atual[0] + MEIA + 10 <= cx else cx + MEIA + 10
    else:
        y = Y_MEIO if altura(a, b) == Y_MEIO else _y_atual[0]
    return '{\\pos(540,%d)}' % y
# "semLegenda": roteiro pede "sem legendas" (Lorena 24.11, lote 27/11): não desenha a legenda; seta e o resto seguem.
if plano.get('semLegenda'): grupos = []
for gi, g in enumerate(grupos):
    _y_atual[0] = _ys[gi]
    fim_g = editado(grupos[gi + 1][0]['a']) if gi + 1 < len(grupos) else editado(g[-1]['b']) + 0.3
    # Antes de uma pausa longa mantida (ex.: vídeo do especialista), a legenda some 0,5 s depois da última palavra.
    fim_g = min(fim_g, editado(g[-1]['b']) + 0.5)
    for wi, w in enumerate(g):
        a = editado(w['a'])
        b = editado(g[wi + 1]['a']) if wi + 1 < len(g) else fim_g
        if b - a < 0.02: continue
        lim = lambda x: re.sub(r'[{}]', '', x['t']).upper().rstrip('.,;:?!')
        if roxo:
            txt = ' '.join((r'{\3a&H00&}' if x is w else r'{\3a&HFF&}') + lim(x) for x in g)
            ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Roxo,,0,0,0,,' + POS(a, b) + txt)
            continue
        if verm:
            caixa_ = ' '.join((r'{\alpha&H00&}' if x is w else r'{\alpha&HFF&}') + lim(x) for x in g)  # contorno grosso só na palavra falada = caixa
            ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},VermCaixa,,0,0,0,,' + POS(a, b) + caixa_)
            ev.append(f'Dialogue: 1,{ts(a)},{ts(b)},Verm,,0,0,0,,' + POS(a, b) + ' '.join(lim(x) for x in g))
            continue
        txt = ' '.join((r'{\c&H00E6FF&}' if x is w else r'{\c&HFFFFFF&}') + re.sub(r'[{}]', '', x['t']).upper().rstrip('.,;:') for x in g)
        ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Leg,,0,0,0,,' + POS(a, b) + txt)
# CTA: primeira menção a carrinho/botão laranja na metade final -> seta pulsando no canto do botão até o fim.
cta = None
for n, w in enumerate(V):
    prox = norm(V[n + 1]['t']) if n + 1 < len(V) else ''
    if editado(w['a']) > total * 0.5 and (norm(w['t']) in ('carrinho', 'link') or (norm(w['t']) == 'botao' and prox == 'laranja')):
        cta = editado(w['a']); break
if cta is None: cta = max(0, total - 12)
seta = r'{\p1}m 60 0 l 120 0 l 120 120 l 180 120 l 90 220 l 0 120 l 60 120{\p0}'
t = cta
up = True
while t < total:
    y = 1430 if up else 1470
    ev.append(f'Dialogue: 1,{ts(t)},{ts(min(total, t + 0.4))},Seta,,0,0,0,,{{\\pos(150,{y})}}{seta}')
    t += 0.4; up = not up
# Plano do roteiro (src/projetos/<p>/plano-ad.json): tela dividida, fotos, produto, caixinha de pergunta. Tempos no vídeo bruto.
hl = plano.get('headline')
if hl and hl.get('linhas'):
    # Headline "tiktok" (ref ssstik.io_1795633314842, lote 27/11): linhas brancas em tarja preta; a última em tarja amarela, texto preto.
    a, b = editado(hl.get('de', 0)), editado(hl.get('ate', 5))
    yh = hl.get('y', 380)
    for k_, lin in enumerate(hl['linhas']):
        st = 'HlAmarela' if k_ == len(hl['linhas']) - 1 else 'HlPreta'
        ev.append(f'Dialogue: 2,{ts(a)},{ts(b)},{st},,0,0,0,,{{\\pos(540,{yh + k_ * 92})}}{lin}')
elif hl and hl.get('texto'):
    a, b = editado(hl.get('de', 0)), editado(hl.get('ate', 5))
    # Caixinha de pergunta (sticker do TikTok/Instagram): faixa de cima colorida e caixa branca com a pergunta em preto.
    yh = hl.get('y', 330)
    ev.append(f'Dialogue: 2,{ts(a)},{ts(b)},CaixaTopo,,0,0,0,,{{\\pos(540,{yh})}}Faça uma pergunta')
    ev.append(f'Dialogue: 2,{ts(a)},{ts(b)},Caixa,,0,0,0,,{{\\pos(540,{yh + 110})}}{hl["texto"]}')
ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Leg,Arial Black,{72 if plano.get('estiloLegenda') != 'contorno' else 66},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,{3 if plano.get('estiloLegenda') != 'contorno' else 1},{14 if plano.get('estiloLegenda') != 'contorno' else 7},0,5,60,60,0,1
Style: Roxo,Anton,104,&H00FFFFFF,&H00FFFFFF,&H00EE2C8A,&H00000000,0,0,0,0,100,100,1,0,3,9,0,5,110,110,0,1
Style: Verm,Anton,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,1,0,1,3.5,0,5,110,110,0,1
Style: VermCaixa,Anton,66,&H003A20E8,&H003A20E8,&H003A20E8,&H00000000,0,0,0,0,100,100,1,0,1,13,0,5,110,110,0,1
Style: Seta,Arial,10,&H00168CFF,&H00168CFF,&H00FFFFFF,&H00000000,0,0,0,0,100,100,0,0,1,5,0,7,0,0,0,1
Style: Caixa,Arial,58,&H00111111,&H00111111,&H00FFFFFF,&H00000000,-1,0,0,0,100,100,0,0,3,34,0,5,90,90,0,1
Style: HlPreta,Arial,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1
Style: HlAmarela,Arial,62,&H00000000,&H00000000,&H0000D8F5,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1
Style: CaixaTopo,Arial,40,&H00FFFFFF,&H00FFFFFF,&H00573DF0,&H00000000,-1,0,0,0,100,100,0,0,3,26,0,5,90,90,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(ev) + '\n'
os.makedirs('out/ass', exist_ok=True)
arq_ass = f'out/ass/{proj}.ass'
open(arq_ass, 'w', encoding='utf-8').write(ass)

# Mudo: as palavras pedidas (ex.: pochete), no tempo editado.
mudos = [(editado(w['a']) - 0.03, editado(w['b']) + 0.03) for w in V if any(norm(w['t']).startswith(norm(m)) for m in mutar)]
# "mudosBruto": janelas medidas na energia do bruto (o Whisper erra a posição da palavra em até 1 s e o mudo caía na vizinha,
# 14/11 Mariana "aquela pochete"). Quando existe, vale no lugar das janelas do Whisper.
if plano.get('mudosBruto'):
    mudos = [(editado(a), editado(b)) for a, b in plano['mudosBruto']]
# Com a respiração cortada passa de 100 trechos e o select do ffmpeg estourava ("Cannot allocate memory"): agrupa de 20 em 20.
_bt = [f'between(t,{a:.3f},{b:.3f})' for a, b in seg]
sel = '+'.join('(' + '+'.join(_bt[i:i + 20]) + ')' for i in range(0, len(_bt), 20))
# Velocidade do final (regra do usuário, 16/11): 1,1x por padrão; "velocidade" no plano ou --vel trocam.
vel = float(opc('--vel', plano.get('velocidade', 1.1)))
vol = ''.join(f",volume=enable='between(t,{a:.3f},{b:.3f})':volume=0" for a, b in mudos)
# Camadas do plano. Cada item vira uma entrada do ffmpeg (foto: quadro extraído da referência; vídeo: trecho da referência)
# sobreposta só no seu intervalo (tempo editado). "topo": metade de cima, com a criadora recortada na metade de baixo.
entradas, camadas, topo = [], [], []
os.makedirs('out/ass/img', exist_ok=True)
# Caixa da foto dentro do quadro da referência (576x1024), medida nos quadros: a foto é uma sobreposição pequena.
# (arquivo, segundo) mais próximo ganha; sem entrada = quadro todo.
CAIXAS = {
    'fotos-1793746004942': {7: (314, 250, 128, 38), 10: (278, 362, 250, 48), 20.75: (284, 222, 146, 81), 21.75: (319, 165, 257, 81)},
    'ref-0411-0511': {24.5: (327, 185, 154, 666), 27: (328, 200, 115, 666)},
    'fotos-comprasdamariii': {1: (434, 192, 19, 316), 4: (308, 154, 96, 262), 11.5: (293, 288, 104, 312)},
    'dicasdoshop1': {12.5: (352, 176, 64, 640)},
}
# Vídeo de referência que já é tela dividida: só a metade de cima dele vai para o nosso topo.
TOPO_REF = {'ref-0411-0511': (576, 384, 0, 0)}
def caixa(v, s):
    c = CAIXAS.get(os.path.splitext(os.path.basename(v))[0])
    if not c: return None
    return c[min(c, key=lambda k: abs(k - float(s)))]
def quadro(spec, crop=None, tam=(1080, 960), encher=False):
    png = f'out/ass/img/{proj}-{len(camadas)}.png'
    esc = f'scale={tam[0]}:{tam[1]}:force_original_aspect_ratio=decrease,pad={tam[0]}:{tam[1]}:(ow-iw)/2:(oh-ih)/2:white'
    if encher:  # "canto": a foto enche a caixinha (corta as sobras), sem faixa branca
        esc = f'scale={tam[0]}:{tam[1]}:force_original_aspect_ratio=increase,crop={tam[0]}:{tam[1]}'
    if '@' in spec:
        v, s = spec.rsplit('@', 1)
        cx = caixa(v, s)
        vf = f'crop={crop},' if crop else (f'crop={cx[0]}:{cx[1]}:{cx[2]}:{cx[3]},' if cx else '')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', s, '-i', v, '-frames:v', '1', '-vf', vf + esc, png])
    else:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', spec, '-frames:v', '1', '-vf', (f'crop={crop},' if crop else '') + esc, png])
    return png
prod_png = 'out/ass/img/produto-aqui.png'
if any('img' not in p_ for p_ in plano.get('produto', [])) and not os.path.exists(prod_png):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=white:s=1080x960', '-vf',
                    "drawtext=fontfile=C\\\\:/Windows/Fonts/ariblk.ttf:text='PRODUTO AQUI':fontsize=110:fontcolor=black:x=(w-tw)/2:y=(h-th)/2",
                    '-frames:v', '1', prod_png])
itens = []
for s_ in plano.get('split', []):
    itens.append(('video', s_['video'], s_['de'], s_['ate'], 'topo', s_.get('inicio', 0), s_.get('loop', False), s_.get('crop'), s_.get('len'), 'audio' if s_.get('audio') else None))
for f_ in plano.get('fotos', []):
    itens.append(('img', f_['img'], f_['de'], f_['ate'], f_.get('modo', 'topo'), 0, False, f_.get('crop'), None, f_.get('box')))
# Produto: foto real (img) quando houver; sem ela, o aviso "PRODUTO AQUI".
for p_ in plano.get('produto', []):
    itens.append(('img', p_.get('img', prod_png), p_['de'], p_['ate'], p_.get('modo', 'topo'), 0, False, p_.get('crop'), None, p_.get('box')))
# Ordem: split por baixo, fotos e produto por cima.
# "caixa": foto numa posição exata do quadro final (box = [x, y, largura, altura] em 1080x1920), sem dividir a tela.
# "canto" (correção do usuário 01/12, ref "Ainda bem que ELE falou isso"): igual à caixa, foto PEQUENA flutuando (ex.: box
# [40, 300, 330, 440] no canto de cima à esquerda), mas a legenda não muda de altura. Use quando o roteiro só diz "coloca essa foto".
auds = []
for tipo, arq, de, ate, modo, ini, loop, crop, ln, box in itens:
    a, b = editado(max(0, de)), editado(min(dur, ate))
    for x_, y_ in _fd:  # B-roll/tela dividida só depois que o vídeo de fundo acaba
        if a < y_ and b > x_: a = max(a, y_)
    if b - a < 0.1: continue
    n = len(camadas) + 1
    if box == 'audio': auds.append((n, a, b, 'troca', 1.0)); box = None
    W_, H_ = (1080, 960) if modo == 'topo' else (box[2], box[3]) if modo in ('caixa', 'canto') else (1080, 1920)
    if tipo == 'img':
        entradas += ['-loop', '1', '-t', f'{b - a + 0.1:.2f}', '-i', quadro(arq, crop, (W_, H_), encher=(modo == 'canto'))]
    else:
        entradas += (['-stream_loop', '-1'] if loop else []) + ['-ss', str(ini), '-t', f'{(ln if ln else b - a) + 0.1:.2f}', '-i', arq]
    tr = TOPO_REF.get(os.path.splitext(os.path.basename(arq))[0]) if tipo == 'video' else None
    cr = f'crop={crop},' if (crop and tipo == 'video') else (f'crop={tr[0]}:{tr[1]}:{tr[2]}:{tr[3]},' if tr else '')
    # Trecho curto da referência (len) repetido até cobrir o intervalo.
    if tipo == 'video' and ln: cr = f'fps=30,loop=loop=-1:size={int(ln * 30)}:start=0,' + cr
    camadas.append((n, a, b, W_, H_, cr, (box[0], box[1]) if modo in ('caixa', 'canto') else (0, 0)))
    if modo == 'topo': topo.append((a, b))
# "fundo" (roteiro: "nossa criadora na frente e esse vídeo aqui de fundo", 17/11): o vídeo de referência ocupa a tela toda e a
# criadora, recortada pela máscara (scripts/mascara.py -> public/projetos/<p>/mascara.mp4, mesmos cortes do bruto), fica na
# frente, reduzida ("escala", padrão 0,8) e apoiada embaixo no centro. Tempos de/ate no bruto; "inicio" = segundo da referência.
fx = []
if plano.get('fundo'):
    nm = len(camadas) + 1
    entradas += ['-i', f'public/projetos/{proj}/mascara.mp4']
    for f_ in plano['fundo']:
        a, b = _fundo_ab(f_)
        entradas += ['-ss', str(f_.get('inicio', 0)), '-t', f'{b - a + 0.1:.2f}', '-i', f_['video']]
        fx.append((nm + 1 + len(fx), a, b, f_.get('escala', 0.5)))
        # Áudio do fundo (pedido do usuário, 17/11): "troca" = no lugar do da criadora; "mistura" = por baixo da voz (fundo só com música).
        if f_.get('audio'): auds.append((nm + 1 + len(fx) - 1, a, b, f_['audio'], f_.get('volume', 1.0 if f_['audio'] == 'troca' else 0.3)))
# "sons" (roteiro: "coloca o som do começo desse vídeo aqui", 22/11): trecho de áudio de outro arquivo por cima da voz.
# Itens: {de: segundo no bruto, arquivo, inicio: segundo no arquivo, dur, volume (1.0), modo: "mistura" | "troca"}.
for s_ in plano.get('sons', []):
    a = editado(s_['de']); b = a + s_['dur']
    nsom = entradas.count('-i') + 1
    entradas += ['-ss', str(s_.get('inicio', 0)), '-t', f"{s_['dur'] + 0.1:.2f}", '-i', s_['arquivo']]
    auds.append((nsom, a, b, 'som', s_.get('volume', 1.0)))
graf = [f"[0:v]select='{sel}',setpts=N/FRAME_RATE/TB,scale=1080:1920,format=yuv420p[base0]"]
ult = 'base0'
if fx:
    graf.append(f"[{nm}:v]select='{sel}',setpts=N/FRAME_RATE/TB,scale=1080:1920,format=gray[mk]")
    graf.append("[base0]split[fa][fb];[fb][mk]alphamerge[pes0]")
    ult = 'fa'
    for k, (n, a, b, e) in enumerate(fx):
        graf.append(f"[{n}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p,setpts=PTS-STARTPTS+{a:.3f}/TB[fg{k}]")
        graf.append(f"[{ult}][fg{k}]overlay=0:0:eof_action=pass:enable='between(t,{a:.3f},{b:.3f})'[fo{k}]")
        ult = f'fo{k}'
    e = fx[0][3]
    en = '+'.join(f'between(t,{a:.3f},{b:.3f})' for _, a, b, _e in fx)
    graf.append(f"[pes0]scale={int(1080 * e) // 2 * 2}:{int(1920 * e) // 2 * 2}[pes];[{ult}][pes]overlay=W-w-20:H-h:enable='{en}'[basef]")
    ult = 'basef'
if topo:
    en = '+'.join(f'between(t,{a:.3f},{b:.3f})' for a, b in topo)
    # Criadora na metade de baixo: recorte 1080x960 centrado no rosto (terço de cima do quadro).
    # Recorte da metade de baixo centralizado no rosto (rostoY do plano, medido por scripts/rosto-topo.py); sem ele, 260.
    # CORREÇÃO DO USUÁRIO (20/11): com o rosto no meio da metade de baixo ficava "muito pra baixo" e cortava o queixo.
    # Olhos (olhosY) a 300 px da emenda (~1/3 da metade de baixo); sem olhosY, rostoY a 380 px da emenda.
    if plano.get('olhosY'): cy = min(960, max(0, int(plano['olhosY']) - 300))
    elif plano.get('rostoY'): cy = min(960, max(0, int(plano['rostoY']) - 380))
    else: cy = 200
    graf.append(f"[{ult}]split[bA][bB];[bB]crop=1080:960:0:{cy}[bC];[bA][bC]overlay=0:960:enable='{en}'[base1]")  # (depois do fundo)
    ult = 'base1'
for k, (n, a, b, W_, H_, cr, (x, y)) in enumerate(camadas):
    graf.append(f"[{n}:v]{cr}scale={W_}:{H_}:force_original_aspect_ratio=increase,crop={W_}:{H_},setsar=1,format=yuv420p,fps=30,setpts=PTS-STARTPTS+{a:.3f}/TB[c{k}]")
    graf.append(f"[{ult}][c{k}]overlay={x}:{y}:eof_action=pass:enable='between(t,{a:.3f},{b:.3f})'[o{k}]")
    ult = f'o{k}'
graf.append(f"[{ult}]ass='out/ass/{proj}.ass':fontsdir='out/ass/fontes'" + (f",setpts=PTS/{vel}[v]" if vel != 1 else "[v]"))
_at = f',atempo={vel}' if vel != 1 else ''
# Vídeo da referência com o próprio áudio (audio: true): o áudio dele entra no lugar do da criadora naquele intervalo.
if auds:
    cala = ''.join(f",volume=enable='between(t,{a:.3f},{b:.3f})':volume=0" for _, a, b, mo, _v in auds if mo == 'troca')
    graf.append(f"[0:a]aselect='{sel}',asetpts=N/SR/TB{vol}{cala},aresample=48000[a0]")
    for k, (n, a, b, mo, vv) in enumerate(auds):
        graf.append(f"[{n}:a]atrim=0:{b - a:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={vv},adelay={int(a * 1000)}:all=1[r{k}]")
    graf.append(''.join(['[a0]'] + [f'[r{k}]' for k in range(len(auds))]) + f"amix=inputs={len(auds) + 1}:normalize=0:duration=first{_at},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
else:
    graf.append(f"[0:a]aselect='{sel}',asetpts=N/SR/TB{vol}{_at},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
open(f'out/ass/{proj}-filtro.txt', 'w').write(';'.join(graf))
os.makedirs(os.path.dirname(saida), exist_ok=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', fonte, *entradas, '-/filter_complex', f'out/ass/{proj}-filtro.txt',
                    '-map', '[v]', '-map', '[a]', '-r', '30', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '20', '-b:v', '0',
                    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', *(['-t', '2', '-f', 'null'] if '--checar' in args else []), 'NUL' if '--checar' in args else saida])
print(f'{proj}: {"ok" if r.returncode == 0 else "ERRO"} {total / vel:.1f}s a {vel}x (de {dur:.1f}s), {len(seg)} trechos, {len(apagar)} palavras de regravação cortadas, '
      f'CTA/seta em {cta:.1f}s, {len(mudos)} mudo(s) -> {saida}')
sys.exit(r.returncode)
