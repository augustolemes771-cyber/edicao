# RASCUNHO do config de duplas pela MEDIÇÃO (02/12, proposta D3 reduzida: tomadas, falas pela energia, folgas, esperas candidatas).
# Substitui a medição que cada agente refazia à mão (RMS + whisper-cli em janela + select=scene). NÃO decide sozinho: imprime a
# tabela por par (falas, folgas, candidatos de espera, fator de câmera lenta) e grava um rascunho que o agente LÊ, confere com
# `duplas-lado.py <rascunho> --checar` e `--stills`/`--folha`, e só então renderiza.
#
# Uso (na raiz):
#   python scripts/duplas-medir.py <p> --q <arquivo das perguntas> [--r <arquivo das respostas>] [--texto] [--saida <json>]
#     um arquivo só (--r omitido): com cortes de tomada, as TOMADAS se alternam pergunta/resposta (1ª fala de cada tomada); sem
#     cortes, as falas se alternam na ordem do tempo. Use --pares N (nº de pares da copy) para não emparelhar o corpo do vídeo.
#     --texto: transcreve cada fala com scripts/whisper-janela.py (fila do Whisper) para conferir com a copy (legenda = copy).
#     --juntar 0.7: pausas menores que isso dentro de uma fala não a quebram. --min-fala 0.4: bloco mais curto = ruído.   --pares N: avisa se o nº de pares não bate.
#   saída padrão: entrada/<lote do --saida ou "rascunhos">/<p>-duplas.rascunho.json (NUNCA por cima de um <p>-duplas.json).
# Regras usadas (01/12 e 02/12): falas pela ENERGIA (mesma métrica do pausas-fala.py: RMS 25 ms, 200-7000 Hz, fala = p90, limiar
#   -13 dB, pausa >= 0,25 s); q = [fala - 0,10, fim + 0,15], r = [fala - 0,20, fim + 0,15] e intervalo entre falas >= 0,35 s na fonte
#   (>= 0,3 s a 1,1x); espera de quem pergunta = trecho calado CONTÍNUO depois da pergunta na mesma tomada; de quem responde = trecho
#   calado contínuo antes da resposta; 0,15 s colados a qualquer fala ficam fora (boca abrindo/fechando, caso fe-2311-ad01 [0,0.45]).
#   Fator de lenta = fala da outra / espera gravada: > 1,85 = "AVISAR O USUÁRIO" (a criadora não gravou a espera), > 6 = congela.
# Não faz (fica com o agente): ver se ela fica NO LUGAR e calada na espera (saída de quadro, gesto), lado/x, oclusão.
import argparse, array, json, math, os, re, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('projeto'); ap.add_argument('--q', required=True); ap.add_argument('--r')
ap.add_argument('--texto', action='store_true'); ap.add_argument('--saida'); ap.add_argument('--juntar', type=float, default=0.7)
ap.add_argument('--pares', type=int); ap.add_argument('--cena', type=float, default=0.25)
ap.add_argument('--min-fala', type=float, default=0.4)
A = ap.parse_args(); os.chdir(RAIZ)
MARGEM, GAP_MIN = 0.15, 0.35


def energia(f):
    """Blocos de fala [a, b] pela energia (métrica do scripts/pausas-fala.py) e a duração do arquivo."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', '16000', '-af', 'highpass=f=200,lowpass=f=7000',
                          '-f', 's16le', '-'], capture_output=True).stdout
    a = array.array('h', raw); n = 400
    E = [20 * math.log10(max(1, math.sqrt(sum(x * x for x in a[i * n:(i + 1) * n]) / n)) / 32768) for i in range(len(a) // n)]
    lim = sorted(E)[int(len(E) * 0.9)] - 13
    pausas, i = [], 0
    while i < len(E):
        if E[i] < lim:
            j = i
            while j < len(E) and E[j] < lim: j += 1
            if (j - i) * 0.025 >= 0.25: pausas.append((i * 0.025, j * 0.025))
            i = j
        else: i += 1
    dur = len(E) * 0.025; falas, t = [], 0.0
    for p0, p1 in pausas:
        if p0 - t >= 0.1: falas.append([t, p0])
        t = p1
    if dur - t >= 0.1: falas.append([t, dur])
    return falas, dur


def cortes(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-vf', f"select='gt(scene,{A.cena})',showinfo", '-an', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    return [float(x) for x in re.findall(r'pts_time:([\d.]+)', r.stderr)]


def tomada(t, cs, dur):
    a = max([0.0] + [c for c in cs if c <= t]); b = min([dur] + [c for c in cs if c > t]); return a, b


def juntar(falas, cs):
    out = []
    for a, b in falas:
        if out and a - out[-1][1] < A.juntar and tomada(a, cs, 1e9) == tomada(out[-1][1] - 0.01, cs, 1e9): out[-1][1] = b
        else: out.append([a, b])
    return out


def texto(f, a, b):
    r = subprocess.run([sys.executable, 'scripts/whisper-janela.py', f, f'{a:.2f}', f'{b:.2f}', '--json'], capture_output=True, text=True,
                       encoding='utf-8', errors='replace')
    try: return ' '.join(w['text'].strip() for w in json.loads(r.stdout))
    except Exception: return '(whisper falhou)'


arqs = {'Q': A.q, 'R': A.r or A.q}; avisos0 = []
med = {}
for k, f in arqs.items():
    if f in [m['arquivo'] for m in med.values()]:
        med[k] = next(m for m in med.values() if m['arquivo'] == f); continue
    falas, dur = energia(f); cs = cortes(f)
    curtas = [x for x in juntar(falas, cs) if x[1] - x[0] < A.min_fala]  # estalo, copo, cápsula: não é fala
    med[k] = {'arquivo': f, 'falas': [x for x in juntar(falas, cs) if x[1] - x[0] >= A.min_fala], 'dur': dur, 'cortes': cs}
    if curtas: print(f'  {len(curtas)} ruído(s) < {A.min_fala} s ignorados: ' + ', '.join(f'{a:.2f}-{b:.2f}' for a, b in curtas[:6]))
    print(f'{f}: {dur:.2f} s, tomadas cortadas em {", ".join(f"{c:.2f}" for c in cs) or "(nenhum corte)"}; {len(med[k]["falas"])} falas')
if A.r:
    fq, fr = med['Q']['falas'], med['R']['falas']
elif med['Q']['cortes']:
    # um arquivo com tomadas (cada tomada = uma pessoa, estilo Fernanda): tomadas alternam pergunta/resposta; a fala de cada uma é o
    # 1º bloco de fala da tomada (o resto da tomada, se houver, fica de fora e é avisado)
    cs = [0.0] + med['Q']['cortes'] + [med['Q']['dur']]; por_tomada = []
    for a, b in zip(cs, cs[1:]):
        bl = [f for f in med['Q']['falas'] if a <= f[0] < b]
        if bl: por_tomada.append(bl)
    fq = [t[0] for t in por_tomada[0::2]]; fr = [t[0] for t in por_tomada[1::2]]
    for k, t in enumerate(por_tomada[:2 * (A.pares or len(por_tomada))]):
        if len(t) > 1: avisos0.append(f"tomada com {len(t)} falas (usei a 1ª, {t[0][0]:.2f}-{t[0][1]:.2f}; outras: "
                                      + ', '.join(f'{x:.2f}-{y:.2f}' for x, y in t[1:3]) + '): confira')
else:
    fq, fr = med['Q']['falas'][0::2], med['Q']['falas'][1::2]
n = min(len(fq), len(fr), A.pares or 10 ** 6); avisos = avisos0
if len(fq) != len(fr) and not A.pares: avisos.append(f'{len(fq)} perguntas e {len(fr)} respostas pela energia: confira os blocos a mais/a menos')
if A.pares and A.pares != n: avisos.append(f'a ficha pede {A.pares} pares e a energia achou {n}')


def vizinhos(falas, t0, t1):
    antes = max([b for a, b in falas if b <= t0 + 1e-6], default=None); depois = min([a for a, b in falas if a >= t1 - 1e-6], default=None)
    return antes, depois


pares, tab = [], []
for i in range(n):
    (q0, q1), (r0, r1) = fq[i], fr[i]
    mq, mr = med['Q'], med['R']
    qa, qb = max(0.0, q0 - 0.10), q1 + 0.15; ra, rb = max(0.0, r0 - 0.20), r1 + 0.15
    _, depois_q = vizinhos(mq['falas'], q0, q1); antes_r, _ = vizinhos(mr['falas'], r0, r1)
    if A.r is None:  # mesmo arquivo: a resposta é a próxima fala, não esticar por cima dela
        depois_q = min(depois_q or 1e9, r0)
    falta = GAP_MIN - ((qb - q1) + (r0 - ra))
    if falta > 0:
        qb = min(qb + falta / 2, (depois_q or 1e9) - 0.05); ra = max(ra - (GAP_MIN - ((qb - q1) + (r0 - ra))), (antes_r or 0.0) + 0.05, 0.0)
    gap = (qb - q1) + (r0 - ra)
    if gap < GAP_MIN - 1e-3: avisos.append(f'par {i + 1}: só {gap:.2f} s entre pergunta e resposta (não há silêncio gravado para mais)')
    # esperas candidatas (mesma tomada, calada, longe 0,15 s de qualquer fala)
    tq = tomada(qb, mq['cortes'], mq['dur']); fim_q = min(tq[1], (depois_q or 1e9) - MARGEM)
    tr_ = tomada(ra, mr['cortes'], mr['dur']); ini_r = max(tr_[0], (antes_r + MARGEM) if antes_r is not None else 0.0)
    idleQ = [round(qb, 2), round(fim_q, 2)] if fim_q - qb > 0.1 else None
    idleR = [round(ini_r, 2), round(ra, 2)] if ra - ini_r > 0.1 else None
    dq, dr = qb - qa, rb - ra
    fQ = dr / (idleQ[1] - idleQ[0]) if idleQ else float('inf'); fR = dq / (idleR[1] - idleR[0]) if idleR else float('inf')
    for quem, f, esp, fala in (('quem pergunta (idleQ)', fQ, idleQ, dr), ('quem responde (idleR)', fR, idleR, dq)):
        gravado = (esp[1] - esp[0]) if esp else 0.0
        if f > 6: avisos.append(f'par {i + 1}: {quem} só tem {gravado:.2f} s calada para {fala:.2f} s: CONGELA mesmo a 6x; procure outra espera '
                                'contínua (ela saindo e voltando ao quadro serve, la-2211-ad05) ou mude o formato (tela cheia alternada)')
        elif f > 1.85: avisos.append(f'AVISAR O USUÁRIO: par {i + 1}, {quem} em câmera lenta {f:.2f}x: a criadora não gravou a espera '
                                     f'({gravado:.2f} s de {fala:.2f} s)')
    par = {'q': [round(qa, 2), round(qb, 2)], 'falaQ': [round(q0, 2), round(q1, 2)], 'pergunta': '',
           'r': [round(ra, 2), round(rb, 2)], 'falaR': [round(r0, 2), round(r1, 2)], 'resposta': ''}
    if idleR: par['idleR'] = [idleR]
    if idleQ: par['idleQ'] = [idleQ]
    if A.texto:
        par['pergunta'] = texto(mq['arquivo'], q0, q1); par['resposta'] = texto(mr['arquivo'], r0, r1)
    pares.append(par)
    tab.append(f"par {i + 1}: Q fala {q0:6.2f}-{q1:6.2f} (q {qa:.2f}-{qb:.2f}, tomada {tq[0]:.2f}-{tq[1]:.2f}) | R fala {r0:6.2f}-{r1:6.2f} "
               f"(r {ra:.2f}-{rb:.2f}) | intervalo {gap:.2f} s | idleQ {idleQ} x{fQ:.2f} | idleR {idleR} x{fR:.2f}"
               + (f"\n        Q: {par['pergunta']}\n        R: {par['resposta']}" if A.texto else ''))
ult = (fr[n - 1][1] if n else 0.0)
cfg = {'projeto': A.projeto, 'fonteQ': A.q, 'fonteR': A.r or A.q,
       'mascara': f'public/projetos/mk-{A.projeto}/mascara.mp4', 'pares': pares,
       'resto': round(rb + 0.0, 2) if n else 0.0,
       '_nota': 'RASCUNHO do duplas-medir.py: confira cada fala com a copy (pergunta/resposta = TEXTO DA COPY), o lado (x por par), '
                'se ela fica no lugar e calada nas esperas (folha/--stills), "resto"/"restoFonte"/"restoTrechos" e, se a mão passa '
                'por cima de quem responde, "mascaraR". Depois: duplas-lado.py <config> --checar e --mascaras.',
       '_avisos': avisos}
for l in tab: print(l)
for a in avisos: print('  AVISO:', a)
saida = A.saida or f'entrada/rascunhos/{A.projeto}-duplas.rascunho.json'
if saida.endswith(f'{A.projeto}-duplas.json'): sys.exit('não grave por cima do config aprovado: use <p>-duplas.rascunho.json')
os.makedirs(os.path.dirname(saida) or '.', exist_ok=True)
json.dump(cfg, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('rascunho:', saida, '(LEIA a tabela; confira com duplas-lado.py --checar / --stills antes de renderizar)')
