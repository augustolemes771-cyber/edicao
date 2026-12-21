# Montagem rápida de anúncio (talking head vertical) direto no ffmpeg, sem Remotion: corta pausas e regravações pela transcrição
# palavra a palavra, queima legenda em tarja (3 palavras por tela), seta pulsando para o botão laranja a partir do CTA até o fim,
# muta palavras pedidas e normaliza o áudio, numa passada só com NVENC.
#
# Uso: python scripts/montar-ads.py <projeto> [--mutar pochete,outra] [--saida out/x.mp4] [--vel 1.1]
#   --so-cortes      só calcula os cortes (out/ass/<p>-trechos.json), checa o plano, imprime avisos/CTA/rabo e sai (sem render)
#   --so-legenda     igual, mas também grava a legenda out/ass/<p>.ass e sai antes do ffmpeg (teste de legenda sem GPU)
#   --checar         render de 2 s para NUL (testa o grafo do ffmpeg)
#   --forcar         segue mesmo com FALHA do scripts/checar-plano.py (exige "_avisos": [...] no plano explicando)
#   --ass-dir <dir>  grava .ass/trechos/info em outra pasta (testes; padrão out/ass)
#   --plano <arq>    usa outro plano-ad.json (teste de variante sem mexer no do projeto)
#   --transcricao <arq>  idem para a transcrição
#   --desligar a,b   desliga mudanças de 02/12 para comparar com o comportamento antigo:
#                    grade, rabo, emendas, grafia, reposicionar, duplicata, seta, lixo, checar-plano, regerar
#
# Campos novos do plano-ad.json (02/12, todos opcionais):
#   "seta": s        segundo NO BRUTO em que a seta do CTA entra (vale sobre a busca automática; "cta" é sinônimo)
#   "semGrafia", "semRabo", "semGrade", "semReposicionar", "semEmendas": true   desligam cada mudança abaixo neste projeto
#   split/fundo "ateFala": true (sem "ate"/"dur"): o clipe acaba no fim da 1ª pausa >= "pausaMin" (1,0 s) depois de "de"
#   split/fundo "mudoOk": true    clipe sem som de propósito sobre pausa mantida (senão é ERRO: faltou audio:true ou sons)
#   sons "ate": s    fim do som no bruto (alternativa a "dur")
#
# O que mudou em 02/12 (otimização do lote 0212e):
#   - legenda: tira a duplicata da emenda (ELE ELE / TEM TEM), redistribui palavras que colapsavam numa pausa cortada (grupos que
#     nunca apareciam), não mostra o placeholder " x" nem "(resto)"/"[sem áudio]", corrige nomes (tabela do lote_nomes.py) e
#     junta/separa palavras pela copy ("de malato" -> dimalato, "oro dispersível" -> orodispersível, "20" -> R$20);
#   - "Legenda por Sônia Ruberti" no fim da transcrição sai sozinho;
#   - seta entra no início da frase do CTA (até 4 s antes de link/clica/aperta/carrinho...), "seta" no plano, AVISO no fallback;
#   - rabo: o último trecho vai até 0,35 s depois do fim da voz medido pela energia (sem passar da próxima palavra, de um
#     "cortar" ou do fim do bruto; se o bruto acaba antes, congela o último quadro e completa com silêncio) + fade de 50 ms;
#   - grade: cortes na grade de 1/30 s e áudio em blocos de 1600 amostras (vídeo e áudio com o mesmo nº de quadros: sem deriva
#     de sincronia labial e sem o -shortest comer o fim);
#   - checagens antes do render: clipe da ref mudo sobre pausa mantida (ERRO), arquivo sem faixa de áudio com audio:true (ERRO),
#     loop visível (AVISO), placeholder x = tomada não transcrita (AVISO), silencios.json/rosto.json mais velhos que o bruto
#     (regera), transcrição mais velha que o bruto (AVISO);
#   - grava out/ass/<p>-info.json (CTA e origem da seta, rabo, lacunas, avisos) e, depois do render, out/ass/<p>-render.json.
import ast, json, os, re, subprocess, sys, time, unicodedata
from difflib import SequenceMatcher

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(raiz)
args = sys.argv[1:]
proj = args[0]
opc = lambda n, p=None: args[args.index(n) + 1] if n in args else p
mutar = [m for m in (opc('--mutar', '') or '').split(',') if m]
saida = opc('--saida', f'out/{proj}-final.mp4')
ASSD = opc('--ass-dir', 'out/ass')
desl = set((opc('--desligar', '') or '').split(','))
SO_CORTES, SO_LEG, CHECAR = '--so-cortes' in args, '--so-legenda' in args, '--checar' in args
fonte = f'public/projetos/{proj}/bruto.mov'
if not os.path.exists(fonte):
    fonte = f'public/projetos/{proj}/video.mp4'
avisos = []
def aviso(msg):
    print('  AVISO: ' + msg); avisos.append(msg)
def erro(msg):
    print('ERRO: ' + msg); print('ERRO: ' + msg, file=sys.stderr); sys.exit(2)

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9%$]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))

arq_plano = opc('--plano', f'src/projetos/{proj}/plano-ad.json')
plano = json.load(open(arq_plano, encoding='utf-8')) if os.path.exists(arq_plano) else {}
# REGRA DO USUÁRIO (16/12/2026): NUNCA música nos vídeos das criadoras, qualquer produto; só os efeitos sonoros que o roteiro pedir.
# (Produto físico, Trello jVr48Aps: o nome da música vai só no nome do arquivo, lote.py entregar.)
if plano:
    for _f in plano.get('fundo', []):
        if _f.get('audio') == 'mistura': _f.pop('audio'); print('AVISO sem música: música do fundo retirada')
    _n = len(plano.get('sons', []))
    if _n:
        plano['sons'] = [x for x in plano['sons'] if not x.get('musica')]
        if len(plano['sons']) < _n: print('AVISO sem música: música de "sons" retirada')
if '--plano' in args and not os.path.exists(arq_plano): erro(f'--plano {arq_plano} não existe')
liga = lambda nome, campo=None: nome not in desl and not (campo and plano.get(campo))

# Checagem do plano contra a ficha do roteiro (scripts/checar-plano.py, 02/12): FALHA bloqueia, salvo --forcar com "_avisos".
if os.path.exists('scripts/checar-plano.py') and liga('checar-plano') and os.path.exists(arq_plano):
    rc = subprocess.run([sys.executable, 'scripts/checar-plano.py', proj, '--plano', arq_plano]).returncode
    if rc != 0:
        if '--forcar' not in args: erro('checar-plano achou FALHA (acima). Corrija o plano ou use --forcar com "_avisos" no plano.')
        if not plano.get('_avisos'): erro('--forcar exige "_avisos": ["por que a FALHA é aceitável"] no plano-ad.json')
        aviso('montando com FALHA do checar-plano (--forcar): ' + '; '.join(plano['_avisos']))

mutar += plano.get('mutar', [])  # palavras mudas pedidas no roteiro (ex.: "retenção e pochete muta")
arq_tr = opc('--transcricao', f'src/projetos/{proj}/transcricao.json')
T = json.load(open(arq_tr, encoding='utf-8'))
# Transcrição feita antes do bruto atual (duplas/congelar/oclusão regravam o bruto): pode estar deslocada (02/12).
if os.path.getmtime(arq_tr) < os.path.getmtime(fonte) - 1:
    aviso(f'transcricao.json é mais velha que {os.path.basename(fonte)}: se o áudio do bruto mudou, transcreva de novo (ou '
          'confirme que só a imagem mudou)')
W = [{'t': w['text'].strip(), 'a': w['startMs'] / 1000, 'b': w['endMs'] / 1000, 'c': w.get('confidence', 1.0)} for w in T if w['text'].strip()]
# Tokens do whisper que vêm colados (pontuação solta): junta na palavra anterior.
P = []
for w in W:
    if P and not norm(w['t']):
        P[-1]['t'] += w['t']; P[-1]['b'] = w['b']
    else:
        P.append(dict(w))
W = P
# "Legenda por Sônia Ruberti" / "Amara.org" no FIM da transcrição é alucinação do Whisper no silêncio (02/12): sai sozinha.
if liga('lixo'):
    _SONIA = {'legenda', 'legendas', 'por', 'pela', 'sonia', 'ruberti', 'comunidade', 'amaraorg'}
    for s0 in range(len(W)):
        ks = [norm(w['t']) for w in W[s0:]]
        if ((ks[:2] == ['legenda', 'por'] or ks[0] == 'amaraorg') and all(x in _SONIA for x in ks)):
            print(f"  descartado: {' '.join(w['t'] for w in W[s0:])} {W[s0]['a']:.2f}-{W[-1]['b']:.2f}")
            W = W[:s0]; break
_pr = lambda *c: subprocess.run(['ffprobe', '-v', 'error', *c], capture_output=True, text=True).stdout.strip()
dur = float(_pr('-show_entries', 'format=duration', '-of', 'csv=p=0', fonte))
def _dur_stream(sel):
    try: return float(_pr('-select_streams', sel, '-show_entries', 'stream=duration', '-of', 'csv=p=0', fonte).split()[0])
    except (ValueError, IndexError): return dur
dur_a, dur_v = min(dur, _dur_stream('a:0')), min(dur, _dur_stream('v:0'))

# Grafia da legenda (02/12): o MESMO dicionário do scripts/lote_nomes.py (biblioteca/temas/edicao-simples/nomes.json, com as
# regras de duas palavras: "ouro dispersível", "de malato", "Regio Vex"), aplicado aqui também (projeto retranscrito fora do
# "preparar" fica coberto). Precedência: nomes.json > copy > Whisper. Depois a copy do plano (aplica_copy abaixo).
trocas, canon = [], set()
def aplica_tabela():
    global W, canon
    try:
        sys.path.insert(0, os.path.join(raiz, 'scripts'))
        import lote_nomes
        regras = lote_nomes.carregar()
    except Exception as ex_:
        aviso(f'dicionário de nomes não carregado ({ex_}): grafia só pela copy'); return
    # Regbex (Whisper de produção de fe-2611-ad04, 02/12) ainda não está no nomes.json.
    regras.append({'re': r'\bReg[bv]ex\b', 'por': 'Rejuvex', '_re': re.compile(r'\bReg[bv]ex\b')})
    canon = {norm(r['por']) for r in regras if r.get('por') and '\\' not in r['por']}
    tw = [{'text': ' ' + w['t'], 'startMs': w['a'] * 1000, 'endMs': w['b'] * 1000, 'confidence': w['c']} for w in W]
    log = []
    tw = lote_nomes.aplicar(tw, regras, log)
    for tipo, w, de, para in log: trocas.append(f"{de} -> {para} ({w['startMs'] / 1000:.2f}, nomes)")
    W = [{'t': w['text'].strip(), 'a': w['startMs'] / 1000, 'b': w['endMs'] / 1000, 'c': w.get('confidence', 1.0)} for w in tw]
PONT = '.,;:?!…'
def aplica_copy():
    global W
    cru = [x for x in re.split(r'\s+', plano.get('_copy', '')) if norm(x)]
    if not cru: return
    limpa = lambda x: x.strip('"“”\'()').rstrip(PONT)
    interna = lambda x: bool(re.search(r'[^\w$-]', limpa(x)))  # pontuação no meio = erro de digitação da copy
    sm = SequenceMatcher(None, [norm(w['t']) for w in W], [norm(x) for x in cru], autojunk=False)
    novoW, ult = [], 0
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        novoW += W[ult:i1]; ult = i1
        if op != 'replace': continue
        ws, cs = W[i1:i2], cru[j1:j2]
        rat = lambda a, b: SequenceMatcher(None, a, b).ratio()
        fim = lambda w: re.search(r'[' + PONT + r']*$', w['t']).group(0)
        if len(ws) == 2 and len(cs) == 1 and not re.search(r'[' + PONT + r']$', ws[0]['t']) and not interna(cs[0]) \
                and rat(norm(ws[0]['t'] + ws[1]['t']), norm(cs[0])) >= 0.85:
            t = limpa(cs[0]) + fim(ws[1])
            trocas.append(f"{ws[0]['t']} {ws[1]['t']} -> {t} ({ws[0]['a']:.2f}, copy)")
            novoW.append(dict(ws[0], t=t, b=ws[1]['b'])); ult = i2
        elif len(ws) == 1 and len(cs) == 2 and not any(interna(c) for c in cs) and rat(norm(ws[0]['t']), norm(cs[0] + cs[1])) >= 0.85:
            w = ws[0]; l1 = len(norm(cs[0])) / max(1, len(norm(cs[0] + cs[1]))); meio = w['a'] + (w['b'] - w['a']) * l1
            trocas.append(f"{w['t']} -> {limpa(cs[0])} {limpa(cs[1])}{fim(w)} ({w['a']:.2f}, copy)")
            novoW += [dict(w, t=limpa(cs[0]), b=meio), dict(w, t=limpa(cs[1]) + fim(w), a=meio)]; ult = i2
        elif len(ws) == len(cs):
            for w, c in zip(ws, cs):
                if norm(w['t']) != norm(c) and not interna(c) and (re.search(r'[\d-]|R\$', limpa(c)) or norm(c) in canon) \
                        and rat(norm(w['t']), norm(c)) >= 0.6:
                    t = limpa(c) + fim(w); trocas.append(f"{w['t']} -> {t} ({w['a']:.2f}, copy)"); novoW.append(dict(w, t=t))
                else:
                    novoW.append(w)
            ult = i2
    W = novoW + W[ult:]
if liga('grafia', 'semGrafia'):
    aplica_tabela(); aplica_copy()
    for x in trocas: print(f'  grafia: {x}')

# Tokens que não são fala (02/12): o placeholder " x" do Whisper (conf <= 0,5, <= 0,15 s) e "(resto)"/"[sem áudio]". Ficam em W
# (os índices e os "cortar" continuam valendo), mas não entram na legenda nem na detecção de regravação.
for w in W:
    w['lixo'] = liga('lixo') and ((norm(w['t']) == 'x' and w['c'] <= 0.5 and w['b'] - w['a'] <= 0.151)
                                  or bool(re.fullmatch(r'\s*(\[.*\]|\(.*\))[.,]?\s*', w['t'])))

# Regravação (CORREÇÃO DO USUÁRIO 20/11: "a pessoa erra a frase e fala de novo e você não tira a parte que ela errou"):
# 1) tomada repetida: 3 palavras voltam até 45 palavras / 30 s adiante -> sai do INÍCIO DA FRASE da tomada errada até o início
#    da frase do recomeço (fica a última tomada; o corte cai sempre entre frases);
# 2) começo falso: frase de até 6 palavras que termina em "..." ou pausa > 0,6 s e o recomeço repete a 1ª (e a 2ª) palavra
#    ("Senão vai ficar... Senão vai funcionar", "Esse... Esse eu tomo").
# Com a copy no plano ("_copy", entrada/<lote>/copia.py): repetição que a copy também tem (anáfora) não sai, e o corte não
# pode tirar mais de 3 trincas da copy que não voltem a ser faladas (proteção contra 3 palavras repetidas por acaso).
# "semRegravacao": desliga.
k = [('' if w['lixo'] else norm(w['t'])) for w in W]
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
# Costura de cada "cortar" em texto (02/12): o agente lê se o corte caiu entre frases ("no meu | sono. ... | E o").
for a_, b_ in plano.get('cortar', []):
    dentro = [n for n, w in enumerate(W) if a_ <= (w['a'] + w['b']) / 2 <= b_]
    if not dentro: print(f'  cortar [{a_}, {b_}]: nenhuma palavra dentro'); continue
    antes = ' '.join(W[x]['t'] for x in range(max(0, dentro[0] - 3), dentro[0]))
    depois = ' '.join(W[x]['t'] for x in range(dentro[-1] + 1, min(len(W), dentro[-1] + 3)))
    print(f"  cortar [{a_}, {b_}]: {antes} | {W[dentro[0]]['t']} {W[dentro[0]]['a']:.2f} ... {W[dentro[-1]]['t']} "
          f"{W[dentro[-1]]['b']:.2f} | {depois}")
# Frase interrompida (palavra cortada pela metade seguida de recomeço) já cai pela regra acima na maioria dos casos.
V = [w for n, w in enumerate(W) if n not in apagar]

# Trechos mantidos: as palavras ficam num trecho só (o Whisper erra os limites e cortar pelo intervalo dele comia pedaço
# de palavra, 11/11 "cansada, estressada"). Só quebra onde saíram palavras de regravação. As pausas saem abaixo, pelo
# silêncio medido no áudio. Folga de 0,06 s antes da primeira palavra e 0,10 s depois da última.
fica = [n for n in range(len(W)) if n not in apagar]
seg = []
for kk, n in enumerate(fica):
    w = W[n]
    # emenda de regravação/corte: 0,15 s depois da última palavra (o Whisper marca o fim cedo), sem entrar na palavra seguinte
    a = max(0, w['a'] - 0.06, W[n - 1]['b'] + 0.02 if n else 0)
    b = min(dur, w['b'] + 0.15, W[n + 1]['a'] - 0.02 if n + 1 < len(W) else dur)
    b = max(b, min(dur, w['b'] + 0.05))
    if seg and fica[kk - 1] == n - 1:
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
# silencios.json/rosto.json feitos para um bruto anterior (duplas/oclusão regravam o bruto; v2411-ad03 02/12: o silencios.json
# velho comeu "Ele" e "Mas"): regera, guardando o antigo como silencios-anterior-<data>.json.
for nome, gera in (('silencios.json', 'scripts/pausas-fala.py'), ('rosto.json', 'scripts/rosto-legenda.py')):
    arq = f'src/projetos/{proj}/{nome}'
    if liga('regerar') and os.path.exists(arq) and os.path.getmtime(arq) < os.path.getmtime(fonte) - 1:
        bk = arq.replace('.json', f'-anterior-{time.strftime("%d%m-%H%M")}.json')
        os.replace(arq, bk)
        aviso(f'{nome} era mais velho que o bruto: regerado por {gera} (antigo em {os.path.basename(bk)})')
        subprocess.run([sys.executable, gera, proj])
        if not os.path.exists(arq): os.replace(bk, arq)
# Respiração (pedido do usuário, 16/11): o silencedetect a -34 dB não pega a puxada de ar; sem silencios.json, gera pelo
# scripts/pausas-fala.py (fala - 13 dB, >= 0,25 s) e corta essas pausas.
if not os.path.exists(sp):
    subprocess.run([sys.executable, 'scripts/pausas-fala.py', proj])
pausas = []
if os.path.exists(sp):
    # Folga de 0,07 s de cada lado: sem ela o corte encostava na palavra e comia o começo/fim dela ("estressada").
    # Pausas de scripts/pausas-fala.py (faixa larga, inclui o "s") ou pausas-energia.mjs.
    pausas = json.load(open(sp))
    sil += [(a + FOLGA_FIM, b - FOLGA_INI) for a, b in pausas if b - a >= 0.25]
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

# Emendas pela energia do bruto (02/12, ACAB-3): o fim de trecho vinha só do tempo do Whisper (w.b + 0,15) e o "cortar" entra
# sem folga; resultado: emenda colada na voz (41 fins < 0,08 s e 73 inícios < 0,04 s nos 24 de hoje) e o fragmento órfão da
# tomada errada ("Eu|Eu" de al-1511-ad04). Janelas de 10 ms, limiar fala - 13 dB (o do pausas-fala). Cada emenda interna:
#  - fim: se a voz acaba até 0,12 s depois do fim do trecho (ou já acabou mas com < FOLGA_FIM de respiro), o fim vai até
#    voz + FOLGA_FIM, sem passar da próxima voz - 0,03 s nem do início do trecho seguinte;
#  - início: começa FOLGA_INI antes da 1ª voz (sem encostar na voz anterior + 0,03 s);
#  - órfão: no fim do trecho, voz de 0,04-0,25 s depois de pausa >= 0,10 s, coberta por palavra apagada, por palavra igual à 1ª
#    mantida depois da emenda (gagueira) ou por nenhuma palavra -> sai (trecho só com o fragmento sai inteiro). Senão só avisa.
#  Trecho sem voz (B-roll do "manter", o [0, 0.14] inicial) não muda. Todo ajuste <= 0,14 s e impresso.
emendas_log = []
def ajusta_emendas():
    global seg
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', fonte, '-vn', '-ac', '1', '-ar', '16000', '-af', 'highpass=f=200,lowpass=f=7000',
                          '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float64); nj = len(x) // 160
    if nj < 50 or len(seg) < 2: return
    E = 20 * np.log10(np.maximum(1, np.sqrt((x[:nj * 160].reshape(nj, 160) ** 2).mean(1))) / 32768)
    lim = np.percentile(E, 90) - 13
    vz = E > lim
    J = lambda t: min(nj - 1, max(0, int(round(t / 0.01))))
    def voz_em(a, b): return vz[J(a):J(b)].any()
    def fim_run(j):  # fim da voz que segue j (para em vale >= 5 janelas = 50 ms)
        vale = 0; fimv = j
        while j < nj:
            if vz[j]: fimv = j + 1; vale = 0
            else:
                vale += 1
                if vale >= 5: break
            j += 1
        return fimv * 0.01
    def prox_voz(t):
        j = J(t)
        while j < nj and not vz[j]: j += 1
        return j * 0.01
    def voz_antes(t):  # fim da última voz antes de t
        j = J(t) - 1
        while j > 0 and not vz[j]: j -= 1
        return (j + 1) * 0.01
    kept_first = lambda t: next((W[n] for n in range(len(W)) if n not in apagar and not W[n]['lixo'] and W[n]['a'] >= t - 0.05), None)
    novo = [list(t) for t in seg]
    remover = set()
    for k in range(len(novo) - 1):
        a, b = novo[k]; a2 = novo[k + 1][0]
        if not voz_em(a, b): continue
        # órfão: trecho inteiro com só um fragmento de voz (<= 0,25 s), ou fragmento no fim do trecho depois de pausa >= 0,10 s
        jv = np.nonzero(vz[J(a):J(b)])[0]
        jb = J(b) - 1
        while jb > J(a) and not vz[jb]: jb -= 1
        m = jb
        while m > J(a) and vz[m]: m -= 1
        n_ = m
        while n_ > J(a) and not vz[n_]: n_ -= 1
        inteiro = k > 0 and len(jv) and (jv[-1] - jv[0] + 1) * 0.01 <= 0.25
        if inteiro: m, jb, n_ = J(a) + jv[0] - 1, J(a) + jv[-1], J(a)
        if inteiro or b - (jb + 1) * 0.01 < 0.03:
            dv = (jb - m) * 0.01
            pausa = (m - n_) * 0.01
            if 0.04 <= dv <= 0.25 and (pausa >= 0.10 or n_ <= J(a)):
                t0, t1 = (m + 1) * 0.01, (jb + 1) * 0.01
                cob = [n for n, w in enumerate(W) if w['a'] < t1 and w['b'] > t0]
                prox = kept_first(a2)
                orf = (not cob) or any(n in apagar for n in cob) or \
                      (prox is not None and any(norm(W[n]['t']) == norm(prox['t']) and W[n] is not prox for n in cob))
                palavra = '/'.join(W[n]['t'] for n in cob) or '(sem palavra)'
                if orf:
                    if n_ <= J(a):
                        remover.add(k); emendas_log.append(f'órfão: trecho {a:.2f}-{b:.2f} só com fragmento {palavra} ({dv:.2f} s): sai')
                        continue
                    nb = (n_ + 1) * 0.01 + min(FOLGA_FIM, pausa - 0.02)
                    emendas_log.append(f'órfão: fragmento {palavra} {t0:.2f}-{t1:.2f} ({dv:.2f} s) tirado; fim {b:.2f} -> {nb:.2f}')
                    novo[k][1] = b = nb
                    continue
                elif not inteiro:
                    emendas_log.append(f'fragmento suspeito {palavra} {t0:.2f}-{t1:.2f} ({dv:.2f} s) antes da emenda {b:.2f}: confira')
        # fim colado na voz
        jv = J(b) - 1
        if vz[jv] or vz[min(nj - 1, jv + 1)]:
            fv = fim_run(jv)
            # a voz depois do fim é de palavra apagada (tomada errada colada: "sozinha. Já– | Já vem", li-0512-04, 10/12): não estende
            apagada_depois = any(n in apagar and W[n]['b'] > b + 0.02 and W[n]['a'] < fv + 0.08 for n in range(len(W)))
            if apagada_depois: emendas_log.append(f'fim {b:.2f} mantido: voz até {fv:.2f} é de palavra apagada')
            elif fv - b <= 0.12:
                teto = min(prox_voz(fv) - 0.03, a2 - 0.01, dur, b + 0.14 + max(0, fv - b))
                nb = min(fv + FOLGA_FIM, teto)
                if nb > b + 0.005:
                    novo[k][1] = nb; emendas_log.append(f'fim {b:.2f} -> {nb:.2f} (voz até {fv:.2f})')
                if fv + FOLGA_FIM > teto + 0.005 and teto < a2 - 0.01: emendas_log.append(f'emenda sem pausa em {b:.2f} s')
        else:
            fv = voz_antes(b)
            if b - fv < FOLGA_FIM and fv > a:
                teto = min(prox_voz(b) - 0.03, a2 - 0.01, dur)
                ap = [W[n]['a'] for n in apagar if W[n]['a'] >= fv - 0.03]  # não entra em palavra apagada (li-0512-04, 10/12)
                if ap: teto = min(teto, max(b, min(ap) - 0.02))
                nb = min(fv + FOLGA_FIM, teto)
                if nb > b + 0.005: novo[k][1] = nb; emendas_log.append(f'fim {b:.2f} -> {nb:.2f} (voz até {fv:.2f})')
    for k in range(1, len(novo)):
        a, b = novo[k]
        if k in remover or not voz_em(a, b): continue
        pb = novo[k - 1][1] if k - 1 not in remover else (novo[k - 2][1] if k >= 2 else 0)
        if vz[J(a)]:  # começa no meio da voz: volta até o início dela (até 0,12 s)
            j = J(a)
            while j > 0 and vz[j - 1] and (J(a) - j) < 12: j -= 1
            vi = j * 0.01
            if vz[j - 1] if j > 0 else False: continue
        else:
            vi = prox_voz(a)
        if vi - a >= FOLGA_INI or vi >= b: continue
        piso = max(voz_antes(vi) + 0.03 if vi > 0.05 else 0, pb + 0.01, a - 0.14, 0)
        na = max(vi - FOLGA_INI, piso)
        if na < a - 0.005: novo[k][0] = na; emendas_log.append(f'início {a:.2f} -> {na:.2f} (voz em {vi:.2f})')
    seg = [t for k, t in enumerate(novo) if k not in remover and t[1] - t[0] >= 0.05]
    for k in range(1, len(seg)):  # invariante: sem sobreposição
        if seg[k][0] < seg[k - 1][1] + 0.01: seg[k][0] = seg[k - 1][1] + 0.01
    seg = [t for t in seg if t[1] - t[0] >= 0.05]
if liga('emendas', 'semEmendas'):
    ajusta_emendas()
    if emendas_log:
        print(f'  emendas: {len(emendas_log)} ajuste(s): ' + '; '.join(emendas_log[:12]) + (' ...' if len(emendas_log) > 12 else ''))

# Rabo (02/12; 10 "fim seco" na auditoria e 6 planos com "manter" no rabo à mão): o último trecho vai até RABO depois do fim
# da voz medido pela energia (janelas de 10 ms, fala - 13 dB como o pausas-fala), limitado pela próxima palavra do Whisper
# (mesmo apagada: o "Tchau" cortado não volta), pelo início de um "cortar" depois da última palavra, por outro som depois de
# uma pausa >= 0,15 s e pelo fim do bruto. Se o bruto acaba antes, "pad": congela o último quadro e completa com silêncio.
RABO = 0.35
pad, rabo_info = 0.0, None
def mede_rabo():
    global pad, rabo_info
    import numpy as np
    # última palavra com áudio no final ("Obrigada." que o Whisper inventa no silêncio do fim não conta, la-2211-ad02)
    com_audio = lambda n: editado(W[n]['b']) - editado(W[n]['a']) >= 0.02
    vivos = [n for n in range(len(W)) if n not in apagar and not W[n]['lixo'] and com_audio(n)]
    if not vivos or not seg: return
    nl = vivos[-1]; fim_ant = seg[-1][1]
    if any(b_ >= fim_ant - 0.05 for a_, b_ in plano.get('manter', [])):
        rabo_info = {'regra': 'manter no fim (sem mudança)', 'fim': fim_ant}; return
    if seg[-1][0] > W[nl]['b']: return
    tetos = [(min(dur_a, dur_v), 'fim do bruto')]
    # próxima palavra que saiu (cortar/regravação: o "Tchau" cortado não volta) ou que tem áudio; a mantida sem áudio não limita
    nx = next((m for m in range(nl + 1, len(W)) if m in apagar or com_audio(m)), None)
    if nx is not None: tetos.append((W[nx]['a'] - 0.02, 'palavra seguinte'))
    tetos += [(a_, 'cortar') for a_, b_ in plano.get('cortar', []) if a_ > W[nl]['a']]
    teto, motivo = min(tetos)
    t0 = max(0, W[nl]['a'] - 3)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{max(0.1, teto - t0):.3f}', '-i', fonte, '-vn', '-ac', '1',
                          '-ar', '16000', '-af', 'highpass=f=200,lowpass=f=7000', '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float64)
    nj = len(x) // 160
    if nj < 5: return
    E = 20 * np.log10(np.maximum(1, np.sqrt((x[:nj * 160].reshape(nj, 160) ** 2).mean(1))) / 32768)
    tj = lambda j: t0 + j * 0.01
    jb = int((W[nl]['b'] - t0) / 0.01)
    fala = np.percentile(E[:max(5, jb)], 90); lim = fala - 13
    voz = E > lim
    fim_voz, j, vale = W[nl]['a'], int((W[nl]['a'] - t0) / 0.01), 0
    while j < nj:
        if voz[j]:
            if vale >= 15 and tj(j) > W[nl]['b']:  # outro som depois de uma pausa >= 0,15 s: para antes dele
                if tj(j) - 0.03 < teto: teto, motivo = tj(j) - 0.03, 'som depois de pausa'
                break
            fim_voz = tj(j + 1); vale = 0
        else:
            vale += 1
        j += 1
    fim_voz = min(fim_voz, teto)
    alvo = fim_voz + RABO
    if alvo > fim_ant:
        seg[-1][1] = max(fim_ant, min(alvo, teto))
        if motivo == 'fim do bruto' and alvo > teto: pad = round(alvo - teto, 3)
    rabo_info = {'fim_voz': round(fim_voz, 3), 'fim_antes': round(fim_ant, 3), 'fim': round(seg[-1][1], 3), 'pad': pad,
                 'limite': motivo, 'folga': round(seg[-1][1] + pad - fim_voz, 3)}
if liga('rabo', 'semRabo'):
    mede_rabo()
    if rabo_info: print(f'  rabo: {rabo_info}')

# Grade de quadros (02/12, sincronia labial): limites em meio quadro de 1/30 s; com o áudio em blocos de 1600 amostras (48 kHz)
# cada trecho rende o mesmo nº de quadros de vídeo e de áudio. Antes, 70-260 ms de deriva e o -shortest comendo o rabo.
GRADE = liga('grade', 'semGrade')
if GRADE:
    q = lambda x: min(dur, (round(x * 30) + 0.5) / 30)
    gq = []
    for a, b in seg:
        a, b = q(a), q(b)
        if b - a < 1 / 30 - 1e-6: continue
        if gq and a <= gq[-1][1] + 1e-6: gq[-1][1] = max(gq[-1][1], b)
        else: gq.append([a, b])
    seg = gq
total = sum(b - a for a, b in seg)
fim_antigo = (rabo_info or {}).get('fim_antes', seg[-1][1] if seg else 0)
os.makedirs(ASSD, exist_ok=True)
json.dump(seg, open(f'{ASSD}/{proj}-trechos.json', 'w'))  # trechos mantidos (para conferir os cortes)
# Fim de camada (split/fundo/produto) que ia até o fim antigo acompanha o rabo novo (senão some nos últimos 0,3 s).
total_sem_pad = total
def ate_ed(x):
    if rabo_info and x >= fim_antigo - 0.05: return total_sem_pad + pad
    return editado(min(dur, x))

# Placeholder " x" = trecho que o Whisper não transcreveu (al-1611-ad03/ad04 02/12: era a tomada errada).
def fala_entre(a, b):
    p_ = sorted([max(a, pa), min(b, pb)] for pa, pb in pausas if pb > a and pa < b)
    return (b - a) - sum(y - x for x, y in p_) if pausas else None
lacunas = []
for n, w in enumerate(W):
    if not (w['lixo'] and norm(w['t']) == 'x'): continue
    pa_ = next((W[m] for m in range(n - 1, -1, -1) if not W[m]['lixo']), None)
    px_ = next((W[m] for m in range(n + 1, len(W)) if not W[m]['lixo']), None)
    a_, b_ = (pa_['b'] if pa_ else 0), (px_['a'] if px_ else dur)
    fl = fala_entre(a_, b_)
    cob = n in apagar
    lacunas.append({'x': w['a'], 'de': a_, 'ate': b_, 'fala': fl, 'cortado': cob})
    msg = (f'placeholder x em {w["a"]:.2f} s: {b_ - a_:.1f} s sem transcrição entre "{pa_["t"] if pa_ else "início"}" ({a_:.2f}) '
           f'e "{px_["t"] if px_ else "fim"}" ({b_:.2f})' + (f', COM FALA ({fl:.1f} s)' if fl and fl > 2 else ''))
    if cob: print('  ' + msg + ' (coberto por cortar)')
    else: aviso(msg + ' — provável tomada errada não transcrita: confira o literal.json e ponha em "cortar"')

# "ateFala" (02/12, regra do usuário: o clipe sai no instante em que ela volta a falar): fim da 1ª pausa >= pausaMin depois de "de".
for chave in ('split', 'fundo'):
    for i_, it in enumerate(plano.get(chave, [])):
        if not it.get('ateFala'): continue
        if 'ate' in it or 'dur' in it: erro(f'{chave}[{i_}]: ateFala não combina com "ate"/"dur"')
        pm = it.get('pausaMin', 1.0)
        fimp = next((pb for pa, pb in pausas if pb - pa >= pm and pb > it['de']), None)
        if fimp is None: erro(f'ateFala em {chave}[{i_}] sem pausa >= {pm} s depois de {it["de"]} s; use "ate"')
        it['ate'] = fimp
        print(f'  ateFala {chave}[{i_}]: de {it["de"]} -> ate {fimp} (bruto) = {editado(fimp) / float(opc("--vel", plano.get("velocidade", 1.1))):.2f} s no final')
# Arquivos do plano: existem e, quando o áudio deles é usado, têm faixa de áudio (v2811-ad07 02/12: recorte feito sem -c:a).
def tem_audio(f): return bool(_pr('-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', f))
usados = [(s_['video'], s_.get('audio')) for s_ in plano.get('split', [])] + [(f_['video'], f_.get('audio')) for f_ in plano.get('fundo', [])] \
    + [(s_['arquivo'], True) for s_ in plano.get('sons', [])] + [(x['img'], False) for x in plano.get('fotos', []) + plano.get('produto', []) if 'img' in x]
for f, au in usados:
    arq = f.rsplit('@', 1)[0] if '@' in f and not os.path.exists(f) else f
    if not os.path.exists(arq): erro(f'arquivo do plano não existe: {arq}')
    if au and not tem_audio(arq):
        erro(f'{arq} não tem faixa de áudio; regere o recorte com -c:a aac (ffmpeg -ss .. -t .. -i ref.mp4 ... -c:a aac) ou aponte '
             'para a ref original')
# Clipe da ref MUDO sobre pausa mantida (li-2911-07 e v2811-ad07, devolvidos em 02/12): ERRO, salvo audio/sons/mudoOk.
def fim_bruto(it):
    if 'ate' in it: return it['ate']
    alvo_ = editado(it['de']) + it.get('dur', 0)
    for a, b in seg:
        if editado(b) >= alvo_: return a + (alvo_ - editado(a))
    return dur
sons_br = [(s_['de'], s_.get('ate', s_['de'] + s_.get('dur', 0))) for s_ in plano.get('sons', [])]
for chave in ('split', 'fundo'):
    for i_, it in enumerate(plano.get(chave, [])):
        if it.get('audio') or it.get('mudoOk'): continue
        de_, ate_ = it['de'], fim_bruto(it)
        for m0, m1 in plano.get('manter', []):
            for pa, pb in pausas:
                x0, x1 = max(de_, m0, pa), min(ate_, m1, pb)
                if x1 - x0 >= 2.0 and not any(sa <= x0 + 0.5 and sb >= x1 - 0.5 for sa, sb in sons_br):
                    erro(f'clipe da ref MUDO sobre pausa da criadora {x0:.2f}-{x1:.2f} s ({chave}[{i_}], manter): ponha "audio": true '
                         'no item (divida o split se ele cobrir fala, porque "troca" cala a voz no intervalo inteiro) ou um item em '
                         '"sons"; se for mudo de propósito, marque "mudoOk": true no item')
for i_, s_ in enumerate(plano.get('split', [])):
    if s_.get('loop') and s_.get('len'):
        d_ = ate_ed(s_['ate']) - editado(max(0, s_['de']))
        if d_ / s_['len'] > 1.5:
            aviso(f'split[{i_}] repete o clipe de {s_["len"]} s por {d_:.1f} s (loop visível): ponha "ate" no fim do 1º ciclo')

# CTA (02/12): seta no INÍCIO DA FRASE do CTA quando ela começa até 4 s (no bruto) antes da 1ª palavra-chave da metade final
# (link, carrinho, clica, clique, clicar, aperta, apertar, sacolinha, "botão laranja"); frase mais longa (Whisper sem pontuação):
# na palavra. "seta" (ou "cta") no plano manda. Sem palavra-chave: total-12 com AVISO.
KW = {'link', 'carrinho', 'clica', 'clicar', 'clique', 'aperta', 'apertar', 'sacolinha'}
vivos = [n for n in range(len(W)) if n not in apagar and not W[n]['lixo']]
cta, seta_origem, cta_txt = None, None, ''
s_pl = plano.get('seta', plano.get('cta'))
if s_pl is not None:
    cta, seta_origem, cta_txt = editado(s_pl), 'plano', f'seta do plano em {s_pl} s do bruto'
    if not any(a <= s_pl <= b for a, b in seg): aviso(f'"seta" {s_pl} s do plano cai dentro de um trecho cortado')
elif liga('seta'):
    for x_, n in enumerate(vivos):
        w = W[n]
        if editado(w['a']) <= total * 0.5: continue
        kn = norm(w['t']); prox = norm(W[vivos[x_ + 1]]['t']) if x_ + 1 < len(vivos) else ''
        if kn in KW or (kn == 'botao' and prox == 'laranja'):
            m0 = frase_de(n, 0)
            if w['a'] - W[m0]['a'] <= 4.0:
                m = next(v for v in vivos if v >= m0)
                cta, seta_origem = editado(W[m]['a']), 'frase'
                cta_txt = f"palavra '{w['t']}' {w['a']:.2f} s, frase desde '{W[m]['t']}' {W[m]['a']:.2f} s do bruto"
            else:
                cta, seta_origem = editado(w['a']), 'gatilho (frase > 4 s)'
                cta_txt = f"palavra '{w['t']}' {w['a']:.2f} s do bruto (frase começa {w['a'] - W[m0]['a']:.1f} s antes)"
            break
else:  # comportamento antigo (--desligar seta)
    for n, w in enumerate(V):
        prox = norm(V[n + 1]['t']) if n + 1 < len(V) else ''
        if editado(w['a']) > total * 0.5 and (norm(w['t']) in ('carrinho', 'link') or (norm(w['t']) == 'botao' and prox == 'laranja')):
            cta, seta_origem = editado(w['a']), 'palavra (antigo)'; break
if cta is None:
    cta, seta_origem = max(0, total - 12), 'fallback'
    print('AVISO: CTA não achado (nenhuma palavra-chave na metade final), seta em total-12: confira a transcrição ou ponha '
          '"seta": <s do bruto> no plano', file=sys.stderr)
    aviso('CTA não achado, seta em total-12')
vel = float(opc('--vel', plano.get('velocidade', 1.1)))
print(f'  seta em {cta:.2f} s editado (= {cta / vel:.2f} s no final; {seta_origem}{"; " + cta_txt if cta_txt else ""})')

# Legenda só do que tem áudio (02/12):
# 1) duplicata na emenda (ELE ELE al-1311-ad02, TEM TEM al-1311-ad03): palavra mantida sem nada de áudio no final, colada numa
#    emenda de cortar/regravação, e igual à próxima mantida -> sai só da legenda;
# 2) diagnóstico: palavras mantidas com < 0,02 s de áudio no final (transcrição deslocada ali: a legenda vai correr à frente).
dup, sem_audio = set(), []
for x_, n in enumerate(vivos):
    w = W[n]; sob = editado(w['b']) - editado(w['a'])
    if sob < 0.02: sem_audio.append({'t': w['t'], 'a': round(w['a'], 2), 'b': round(w['b'], 2)})
    if liga('duplicata') and sob < 0.005 and ((n - 1) in apagar or (n + 1) in apagar) and x_ + 1 < len(vivos) \
            and norm(W[vivos[x_ + 1]]['t']) == norm(w['t']):
        dup.add(n); print(f"  legenda: tirada duplicata na emenda '{w['t']}' {w['a']:.2f}")
if sem_audio:
    print(f'  palavras mantidas sem áudio no final ({len(sem_audio)}): ' + ', '.join(f"{s['t']} {s['a']:.2f}" for s in sem_audio[:25])
          + (' ...' if len(sem_audio) > 25 else ''))
json.dump(sem_audio, open(f'{ASSD}/{proj}-sem-audio.json', 'w', encoding='utf-8'), ensure_ascii=False)
VL = [W[n] for n in vivos if n not in dup]
# 3) palavra que colapsava numa pausa cortada (editado(a) igual ao da seguinte) sumia da legenda, às vezes o grupo inteiro
#    ("EU DESCOBRI ALGO" de la-2211-ad03): a anterior + a sequência são redistribuídas entre os vizinhos que não colapsam, pelo nº
#    de letras. Sem espaço (< 0,08 s por palavra) não força: fica fora e é listada (provável áudio cortado, como o "sono").
for w in VL: w['ta'] = editado(w['a'])
repos, sem_tempo = [], []
if liga('reposicionar', 'semReposicionar'):
    i_ = 0
    while i_ < len(VL) - 1:
        if VL[i_ + 1]['ta'] - VL[i_]['ta'] >= 0.02: i_ += 1; continue  # só a que some (< 0,02 s na tela)
        r = i_
        while i_ < len(VL) - 1 and VL[i_ + 1]['ta'] - VL[i_]['ta'] < 0.02: i_ += 1
        s = i_  # VL[r..s-1] colapsam sobre VL[s]; a janela vai da anterior (r-1) até VL[s]
        grupo_ = list(range(max(0, r - 1), s))  # anterior + as que colapsam
        a0, a1 = VL[grupo_[0]]['ta'], VL[s]['ta']
        if (a1 - a0) / len(grupo_) < 0.08:
            sem_tempo += [VL[x] for x in range(r, s)]; continue
        letras = [max(1, len(norm(VL[x]['t']))) for x in grupo_]
        acc = a0
        for x, l in zip(grupo_, letras):
            if x >= r: repos.append((VL[x], VL[x]['ta'], acc))
            VL[x]['ta'] = acc; acc += (a1 - a0) * l / sum(letras)
    for w, de_, para in repos: print(f"  legenda: reposicionada '{w['t']}' {w['a']:.2f} s do bruto: {de_:.2f} -> {para:.2f} s editado")
    for w in sem_tempo: print(f"  legenda: sem tempo (provável áudio cortado) '{w['t']}' {w['a']:.2f} s do bruto")
# Confiança baixa (< 0,3) que vai para a legenda: até 10, as menores primeiro (só informativo).
baixa = sorted((w for w in VL if w['c'] < 0.3), key=lambda w: w['c'])[:10]
if baixa: print('  confiança < 0,3 na legenda: ' + ', '.join(f"{w['t']} {w['a']:.2f} ({w['c']:.2f})" for w in baixa))

info = {'cta': round(cta, 3), 'cta_final': round(cta / vel, 3), 'seta_origem': seta_origem, 'cta_fallback': seta_origem == 'fallback',
        'regravacoes': [[round(W[a]['a'], 2), round(W[b]['a'], 2)] for a, b in sorted(regravacoes)], 'trechos': len(seg),
        'total_editado': round(total, 3), 'dur_final': round((total + pad) / vel, 3), 'ultimo_trecho_fim': seg[-1][1] if seg else 0,
        'rabo': rabo_info, 'grade': GRADE, 'lacunas': lacunas, 'duplicatas': [W[n]['t'] for n in sorted(dup)],
        'sem_audio': len(sem_audio), 'reposicionadas': len(repos), 'sem_tempo': [w['t'] for w in sem_tempo],
        'emendas': emendas_log, 'grafia': trocas, 'baixa_confianca': [[w['t'], w['a'], w['c']] for w in baixa], 'avisos': avisos}
json.dump(info, open(f'{ASSD}/{proj}-info.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if SO_CORTES:
    print(f'{proj}: {total:.1f}s de {dur:.1f}s, {len(seg)} trechos, {len(apagar)} palavras cortadas (só cortes, sem montar)'
          + (f'; {len(avisos)} AVISO(s): resolva ou justifique no relatório' if avisos else '')); sys.exit(0)
total += pad  # quadro congelado + silêncio no fim (rabo sem sobra no bruto)

# Legenda: 3 palavras por tela, quebra em pontuação; a palavra falada fica amarela.
def ts(x):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h}:{m:02d}:{s:05.2f}'
# Estilo "roxo" (ref. ssstik.io_1793992915014): Anton em caixa alta branca, até 6 palavras em 2 linhas, palavra falada com caixa roxa.
roxo = plano.get('estiloLegenda') == 'roxo'
# Estilo "vermelho" (ref. ssstik.io_1789378895428): Anton pequeno em caixa alta branca com contorno preto, até 3 palavras,
# palavra falada numa caixa vermelha, embaixo (~82% da altura). Duas camadas: caixa (só a palavra falada) e texto por cima.
verm = plano.get('estiloLegenda') == 'vermelho'
# Estilo "pop" (ref tiktok @compraslari 7658629602050411793, 08/12): UMA palavra por vez, Titan One branca com contorno preto,
# entrando com "pop", e uma pombinha branca atrás da palavra, à esquerda. Fonte em out/ass/fontes (cópia de public/fontes).
pop = plano.get('estiloLegenda') == 'pop'
# Estilo "simples" (Polishop AD 01, 20/12): Montserrat branca, contorno preto fino, sem caixa nem cor na palavra falada.
simples = plano.get('estiloLegenda') == 'simples'
import shutil
if simples or (plano.get('headline') or {}).get('estilo') == 'branca':
    os.makedirs('out/ass/fontes', exist_ok=True)
    if not os.path.exists('out/ass/fontes/Montserrat.ttf'): shutil.copy('public/fontes/montserrat-black.ttf', 'out/ass/fontes/Montserrat.ttf')
if pop:
    os.makedirs('out/ass/fontes', exist_ok=True)
    if not os.path.exists('out/ass/fontes/TitanOne.ttf'): shutil.copy('public/fontes/titan-one.ttf', 'out/ass/fontes/TitanOne.ttf')
POMBO = r'{\p1}m 20 6 b 23 6 24 9 23 12 b 28 12 34 6 40 4 b 38 14 33 19 25 21 l 27 32 l 20 28 l 13 32 l 15 21 b 7 19 2 14 0 4 b 6 6 12 12 17 12 b 16 9 17 6 20 6{\p0}'
grupos, g = [], []
for w in VL:
    g.append(w)
    if len(g) == (6 if roxo else 1 if pop else 3) or re.search(r'[.,!?;:]$', w['t']):
        grupos.append(g); g = []
if g: grupos.append(g)
ev = []
# Altura da legenda (pedido do usuário, 12/11): embaixo, fora do alcance da boca; no meio (na emenda) só quando a tela está
# dividida (split, foto ou produto em "topo"). Durante foto em "caixa" (que ocupa a parte de baixo) também vai para o meio.
# legendaY no plano troca a altura de baixo.
Y_BAIXO, Y_MEIO = plano.get('legendaY', 1400 if pop else 1200), 960  # 1200 = 1/4 abaixo do meio (pedido do usuário, 12/11)
_div = [(editado(max(0, it['de'])), ate_ed(it['ate'])) for k_ in ('split', 'fotos', 'produto') for it in plano.get(k_, [])
        if it.get('modo', 'topo') in ('topo', 'caixa')]
def altura(a, b):
    m = (a + b) / 2
    return Y_MEIO if any(x <= m <= y for x, y in _div) else Y_BAIXO
# Legenda desviando do rosto (pedido do usuário, 12/11): com a câmera perto, a legenda a 1/4 abaixo do meio tampava a cara.
# Para cada bloco, usa o queixo medido 4x/s (rosto.json, scripts/rosto-legenda.py) e põe a legenda na altura mais perto do
# centro que fica abaixo do queixo em 85% do trecho; nunca acima de Y_BAIXO. Na tela dividida continua no meio.
_rp = f'src/projetos/{proj}/rosto.json'
_ro = json.load(open(_rp)) if os.path.exists(_rp) else None
MEIA = 125 if roxo else (42 if verm else 34 if pop else 52)  # meia altura do bloco de texto (roxo: até 2 linhas)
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
_cx = [(editado(max(0, it['de'])), ate_ed(it['ate']), it['box'][1]) for k_ in ('fotos', 'produto')
       for it in plano.get(k_, []) if it.get('modo') == 'caixa' and it.get('box')]
# Fundo (criadora recortada no canto): "dur" = duração do vídeo de fundo, que roda até acabar (pedido do usuário, 17/11).
def _fundo_ab(f_):
    a = editado(max(0, f_['de']))
    return a, (min(total, a + f_['dur']) if f_.get('dur') else ate_ed(f_['ate']))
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
    fim_g = grupos[gi + 1][0]['ta'] if gi + 1 < len(grupos) else editado(g[-1]['b']) + 0.3
    # Antes de uma pausa longa mantida (ex.: vídeo do especialista), a legenda some 0,5 s depois da última palavra.
    fim_g = min(fim_g, max(editado(g[-1]['b']), g[-1]['ta']) + 0.5)
    for wi, w in enumerate(g):
        a = w['ta']
        b = g[wi + 1]['ta'] if wi + 1 < len(g) else fim_g
        if b - a < 0.02: continue
        lim = lambda x: re.sub(r'[{}]', '', x['t']).upper().rstrip('.,;:?!')
        if roxo:
            txt = ' '.join((r'{\3a&H00&}' if x is w else r'{\3a&HFF&}') + lim(x) for x in g)
            ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Roxo,,0,0,0,,' + POS(a, b) + txt)
            continue
        if pop:
            pos_ = POS(a, b)
            y_ = int(re.search(r',(\d+)\)', pos_).group(1))
            ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Pombo,,0,0,0,,{{\pos(478,{y_ - 4})}}{POMBO}')
            ev.append(f'Dialogue: 1,{ts(a)},{ts(b)},Pop,,0,0,0,,{pos_[:-1]}\\fscx35\\fscy35\\t(0,90,\\fscx100\\fscy100)}}{lim(w)}')
            continue
        if simples:
            ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Simples,,0,0,0,,' + POS(a, b) + ' '.join(re.sub(r'[{}]', '', x['t']).rstrip('.,;:') for x in g))
            continue
        if verm:
            caixa_ = ' '.join((r'{\alpha&H00&}' if x is w else r'{\alpha&HFF&}') + lim(x) for x in g)  # contorno grosso só na palavra falada = caixa
            ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},VermCaixa,,0,0,0,,' + POS(a, b) + caixa_)
            ev.append(f'Dialogue: 1,{ts(a)},{ts(b)},Verm,,0,0,0,,' + POS(a, b) + ' '.join(lim(x) for x in g))
            continue
        txt = ' '.join((r'{\c&H00E6FF&}' if x is w else r'{\c&HFFFFFF&}') + re.sub(r'[{}]', '', x['t']).upper().rstrip('.,;:') for x in g)
        ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Leg,,0,0,0,,' + POS(a, b) + txt)
# Seta pulsando no canto do botão, do CTA até o fim.
seta = r'{\p1}m 60 0 l 120 0 l 120 120 l 180 120 l 90 220 l 0 120 l 60 120{\p0}'
t = cta
up = True
while t < total:
    y = 1430 if up else 1470
    ev.append(f'Dialogue: 1,{ts(t)},{ts(min(total, t + 0.4))},Seta,,0,0,0,,{{\\pos(150,{y})}}{seta}')
    t += 0.4; up = not up
# Plano do roteiro (src/projetos/<p>/plano-ad.json): tela dividida, fotos, produto, caixinha de pergunta. Tempos no vídeo bruto.
hl = plano.get('headline')
if hl and hl.get('linhas') and hl.get('estilo') == 'branca':
    # Headline de fundo branco, texto preto (modelo Polishop AD 01).
    a, b = editado(hl.get('de', 0)), editado(hl.get('ate', 5))
    if hl.get('ate', 5) >= 999: b = total + 2  # até o último quadro, inclusive o rabo congelado
    for k_, lin in enumerate(hl['linhas']):
        ev.append(f'Dialogue: 2,{ts(a)},{ts(b)},HlBranca,,0,0,0,,{{\\pos(540,{hl.get("y", 960) + k_ * 96})}}{lin}')
elif hl and hl.get('linhas'):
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
Style: Pop,Titan One,56,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,4.5,0,5,60,60,0,1
Style: Pombo,Arial,10,&H00FFFFFF,&H00FFFFFF,&H00D0D0D0,&H00000000,0,0,0,0,100,100,0,0,1,0.6,0,5,0,0,0,1
Style: Seta,Arial,10,&H00168CFF,&H00168CFF,&H00FFFFFF,&H00000000,0,0,0,0,100,100,0,0,1,5,0,7,0,0,0,1
Style: Caixa,Arial,58,&H00111111,&H00111111,&H00FFFFFF,&H00000000,-1,0,0,0,100,100,0,0,3,34,0,5,90,90,0,1
Style: HlPreta,Arial,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1
Style: HlAmarela,Arial,62,&H00000000,&H00000000,&H0000D8F5,&H00000000,0,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1
Style: Simples,#9Slide03 Montserrat Black,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6.5,2,5,90,90,0,1
Style: HlBranca,#9Slide03 Montserrat Black,60,&H00111111,&H00111111,&H00FFFFFF,&H00000000,0,0,0,0,100,100,0,0,3,18,0,5,60,60,0,1
Style: CaixaTopo,Arial,40,&H00FFFFFF,&H00FFFFFF,&H00573DF0,&H00000000,-1,0,0,0,100,100,0,0,3,26,0,5,90,90,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(ev) + '\n'
arq_ass = f'{ASSD}/{proj}.ass'
open(arq_ass, 'w', encoding='utf-8').write(ass)
if SO_LEG:
    print(f'{proj}: legenda em {arq_ass} ({len(ev)} eventos), {total / vel:.1f}s a {vel}x (só legenda, sem montar)'); sys.exit(0)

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
    itens.append(('video', s_['video'], s_['de'], s_['ate'], s_.get('modo', 'topo'), s_.get('inicio', 0), s_.get('loop', False), s_.get('crop'), s_.get('len'), 'audio' if s_.get('audio') else s_.get('box')))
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
    a, b = editado(max(0, de)), ate_ed(ate)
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
# Itens: {de: segundo no bruto, arquivo, inicio: segundo no arquivo, dur (ou ate: fim no bruto), volume (1.0), modo}.
for s_ in plano.get('sons', []):
    a = editado(s_['de'])
    d_ = s_['dur'] if 'dur' in s_ else editado(s_['ate']) - a
    b = a + d_
    nsom = entradas.count('-i') + 1
    entradas += ['-ss', str(s_.get('inicio', 0)), '-t', f"{d_ + 0.1:.2f}", '-i', s_['arquivo']]
    auds.append((nsom, a, b, 'som', s_.get('volume', 1.0)))
_tp = f',tpad=stop_mode=clone:stop_duration={pad:.3f}' if pad else ''
graf = [f"[0:v]select='{sel}',setpts=N/FRAME_RATE/TB{_tp},scale=1080:1920,format=yuv420p[base0]"]
ult = 'base0'
if fx:
    graf.append(f"[{nm}:v]select='{sel}',setpts=N/FRAME_RATE/TB{_tp},scale=1080:1920,format=gray[mk]")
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
_assf = arq_ass.replace('\\', '/').replace(':', '\\:')
graf.append(f"[{ult}]ass='{_assf}':fontsdir='out/ass/fontes'" + (f",setpts=PTS/{vel}[v]" if vel != 1 else "[v]"))
_at = f',atempo={vel}' if vel != 1 else ''
# Áudio na grade (ver "Grade" acima): reamostra para 48 kHz, acolchoa o início (bruto com áudio começando depois do vídeo:
# al-1511-ad01 tinha 4 quadros de lábio fora o vídeo inteiro) e corta em blocos de 1/30 s. Rabo: silêncio no "pad" e fade de 50 ms.
_a0 = "[0:a]aresample=48000:async=1:first_pts=0,asetnsamples=n=1600:p=0," if GRADE else "[0:a]"
_fim = (f',apad=pad_dur={pad:.3f}' if pad else '') + (f',afade=t=out:st={max(0, total - 0.05):.3f}:d=0.05' if rabo_info and 'fim_voz' in rabo_info else '')
# Vídeo da referência com o próprio áudio (audio: true): o áudio dele entra no lugar do da criadora naquele intervalo.
if auds:
    cala = ''.join(f",volume=enable='between(t,{a:.3f},{b:.3f})':volume=0" for _, a, b, mo, _v in auds if mo == 'troca')
    graf.append(f"{_a0}aselect='{sel}',asetpts=N/SR/TB{_fim}{vol}{cala},aresample=48000[a0]")
    for k, (n, a, b, mo, vv) in enumerate(auds):
        graf.append(f"[{n}:a]atrim=0:{b - a:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={vv},adelay={int(a * 1000)}:all=1[r{k}]")
    graf.append(''.join(['[a0]'] + [f'[r{k}]' for k in range(len(auds))]) + f"amix=inputs={len(auds) + 1}:normalize=0:duration=first{_at},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
else:
    graf.append(f"{_a0}aselect='{sel}',asetpts=N/SR/TB{_fim}{vol}{_at},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
open(f'{ASSD}/{proj}-filtro.txt', 'w').write(';'.join(graf))
os.makedirs(os.path.dirname(saida) or '.', exist_ok=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', fonte, *entradas, '-/filter_complex', f'{ASSD}/{proj}-filtro.txt',
                    '-map', '[v]', '-map', '[a]', '-r', '30', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '20', '-b:v', '0',
                    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', *(['-t', '2', '-f', 'null'] if CHECAR else []), 'NUL' if CHECAR else saida])
print(f'{proj}: {"ok" if r.returncode == 0 else "ERRO"} {total / vel:.1f}s a {vel}x (de {dur:.1f}s), {len(seg)} trechos, {len(apagar)} palavras de regravação cortadas, '
      f'CTA/seta em {cta:.1f}s ({seta_origem}), {len(mudos)} mudo(s) -> {saida}')
# Manifesto do render (02/12): o portão confere que .ass/trechos e o final são da mesma montagem.
if r.returncode == 0 and not CHECAR:
    try:
        import hashlib
        md5 = lambda b: hashlib.md5(b).hexdigest()
        json.dump({'saida': saida, 'mtime': os.path.getmtime(saida), 'size': os.path.getsize(saida), 'vel': vel,
                   'trechos_md5': md5(json.dumps(seg).encode()), 'plano_md5': md5(json.dumps(plano, sort_keys=True, separators=(',', ':')).encode()),
                   'transcricao_md5': md5(open(arq_tr, 'rb').read()), 'hora': time.strftime('%Y-%m-%d %H:%M:%S')},
                  open(f'{ASSD}/{proj}-render.json', 'w'), indent=1)
    except Exception as ex_:
        print(f'  (render.json não gravado: {ex_})')
    if os.path.exists('scripts/conferir-ad.py'): print(f'  conferir: python scripts/conferir-ad.py {proj}')
    if avisos: print(f'  {len(avisos)} AVISO(s) acima: resolva ou justifique no relatório')
sys.exit(r.returncode)
