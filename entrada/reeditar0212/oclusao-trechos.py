# 02/12: aposentado para render (o scripts/duplas-lado.py faz a oclusão no grafo, inclusive "mascaraR": {"arquivo", "trechos"}).
# Fica SÓ para o --stats com máscara em trechos.
# Cópia de entrada/lote0212d/oclusao.py (02/12 reeditar) com duas diferenças, sem mexer no original:
#  - a máscara de quem responde pode cobrir só TRECHOS do arquivo das respostas: "mascaraR": {"trechos": [[a, b], ...]} no config
#    (o mk-<p>r/bruto.mov é a concatenação desses trechos, a 30 fps), em vez de precisar do arquivo inteiro mascarado;
#  - pares com "soPergunta" (recorte só na pergunta) entram só com o trecho da pergunta.
# Uso: venv-recorte python entrada/reeditar0212/oclusao-trechos.py <config> <mascara-recorte.mp4> <mascara-resposta.mp4> <saida.mp4> [--stats]
import json, sys, subprocess, cv2, numpy as np
cfg = json.load(open(sys.argv[1], encoding='utf8'))
LENTO = cfg.get('lentoMax', 1.7)
rx = cfg.get('recorte', {}).get('x', 0); fu = {'escala': 1.0, 'x': 0, 'y': 0, **cfg.get('fundo', {})}
trechosR = cfg.get('mascaraR', {}).get('trechos') or [[0.0, 1e9]]
def pecas(lista, dur, do_fim=False):
    if lista and isinstance(lista[0], (int, float)): lista = [lista]
    tot = sum(b - a for a, b in lista)
    if tot >= dur:
        out, falta = [], dur
        seq = list(reversed(lista)) if do_fim else list(lista)
        for a, b in seq:
            L = min(falta, b - a)
            if L < 0.034: break
            out.append((b - L, b, 1.0) if do_fim else (a, a + L, 1.0)); falta -= L
        return (list(reversed(out)) if do_fim else out), 0.0
    f = min(LENTO, dur / tot)
    return [(a, b, f) for a, b in lista], dur - tot * f
def resp_em(u, congR, esp, ra):
    if u < congR: return esp[0][0] if esp else ra
    u -= congR
    for a, b, f in esp:
        if u < (b - a) * f: return a + u / f
        u -= (b - a) * f
    return ra + u
segsA = []
for par in cfg['pares']:
    qa, qb = par['q']; ra, rb = par['r']; dq, dr = qb - qa, rb - ra
    esp, congR = pecas(par['idleR'], dq, True) if 'idleR' in par else ([], dq)
    esc = [] if par.get('soPergunta') else pecas(par['idleQ'], dr)[0]
    u0 = 0.0
    for a, b, f in [(qa, qb, 1.0)] + esc:
        segsA.append((a, b, f, u0, congR, esp, ra, par.get('x', rx))); u0 += (b - a) * f
def resp_de_a(t):
    for a, b, f, u0, congR, esp, ra, x in segsA:
        if a - 1e-6 <= t < b: return resp_em(u0 + (t - a) * f, congR, esp, ra), x
    return None, None
def quadro_r(tr):
    """índice do quadro de tr no arquivo de máscara feito dos trechos (concatenados a 30 fps); None se tr está fora deles."""
    off = 0
    for a, b in trechosR:
        if a <= tr < b: return off + int(round((tr - a) * 30))
        off += int(round((min(b, 1e9) - a) * 30)) if b < 1e9 else 0
    return None
pa, mresp, msaida = sys.argv[2], sys.argv[3], sys.argv[4]
ca = cv2.VideoCapture(pa); cb = cv2.VideoCapture(mresp)
nb = int(cb.get(cv2.CAP_PROP_FRAME_COUNT)); B = {}
def frame_b(k):
    k = max(0, min(nb - 1, k))
    if k not in B:
        cb.set(cv2.CAP_PROP_POS_FRAMES, k); ok, f = cb.read(); g = f[:, :, 0].astype(np.float32) / 255
        if fu['escala'] != 1.0:
            W, H = round(1080 * fu['escala'] / 2) * 2, round(1920 * fu['escala'] / 2) * 2
            g = cv2.resize(g, (W, H))[fu['y']:fu['y'] + 1920, fu['x']:fu['x'] + 1080]
        B.clear(); B[k] = g
    return B[k]
stats = '--stats' in sys.argv
ff = None if stats else subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '1080x1920', '-r', '30', '-i', '-',
     '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', msaida], stdin=subprocess.PIPE)
m0 = cfg.get('mascaraDe', 0.0); i = 0; perdas = []; fora = 0
while True:
    ok, f = ca.read()
    if not ok: break
    g = f[:, :, 0].astype(np.float32) / 255
    t = m0 + i / 30; tr, x = resp_de_a(t)
    if tr is not None:
        k = quadro_r(tr)
        if k is None: fora += 1
        else:
            r = frame_b(k)
            sh = np.zeros_like(g)
            if x < 0: sh[:, -x:] = r[:, :1080 + x]
            elif x > 0: sh[:, :1080 - x] = r[:, x:]
            else: sh = r
            sh = cv2.GaussianBlur(cv2.dilate(sh, np.ones((9, 9), np.uint8)), (0, 0), 3)
            novo = g * (1 - np.clip(sh, 0, 1))
            if stats and g.sum() > 0:
                perdas.append((round(t, 2), (g - novo).sum() / g.sum(), (g[300:1000] - novo[300:1000]).sum() / max(1, g[300:1000].sum())))
            g = novo
    if ff: ff.stdin.write((g * 255).clip(0, 255).astype(np.uint8).tobytes())
    i += 1
if ff: ff.stdin.close(); ff.wait(); print('mascara com oclusao ok', i, 'quadros')
if fora: print('AVISO: quadros do gancho fora dos trechos da máscara das respostas:', fora)
if stats:
    a = np.array([p[1] for p in perdas]); h = np.array([p[2] for p in perdas])
    print(f'recorte escondido: media {a.mean():.1%} max {a.max():.1%}; parte de cima (cabeça) media {h.mean():.1%} max {h.max():.1%}')
    print('piores cabeça:', sorted(perdas, key=lambda p: -p[2])[:6])
    print('piores total:', sorted(perdas, key=lambda p: -p[1])[:6])
