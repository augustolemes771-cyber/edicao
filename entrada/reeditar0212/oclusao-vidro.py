# Variante de entrada/lote0212d/oclusao.py (02/12, reeditar fe-2311-ad01): quem responde fica NA FRENTE do recorte, mas o COPO DE
# VIDRO dela é transparente: a máscara RVM pega o copo inteiro e, por ele, aparecia o cenário dela (cadeira vermelha, cafeteira
# preta) em cima da jaqueta de quem pergunta. Aqui a silhueta dela deixa de ocluir onde o quadro é igual ao FUNDO DELA (placa =
# mediana dos quadros da tomada) e esse fundo não é a parede branca (cadeira/cafeteira): ali o vidro "vê" a jaqueta.
# Uso: venv-recorte python entrada/reeditar0212/oclusao-vidro.py <config> <mascara-recorte.mp4> <mascara-resposta.mp4> <saida.mp4>
#      [--limiar 0.14] [--yzona 980] [--xzona 700] [--stats]  (zona = só onde está a cadeira/cafeteira, à direita dela)
import json, sys, subprocess, cv2, numpy as np
cfg = json.load(open(sys.argv[1], encoding='utf8'))
args = sys.argv[1:]
opc = lambda n, p: float(args[args.index(n) + 1]) if n in args else p
LIMIAR, YZONA, XZONA = opc('--limiar', 0.14), int(opc('--yzona', 980)), int(opc('--xzona', 700))
LENTO = cfg.get('lentoMax', 1.7)
rx = cfg.get('recorte', {}).get('x', 0); fu = {'escala': 1.0, 'x': 0, 'y': 0, **cfg.get('fundo', {})}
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
segsA = []; tomadas = []  # (a, b, rx) por par: intervalo da resposta (com espera) e x do recorte do par
for par in cfg['pares']:
    qa, qb = par['q']; ra, rb = par['r']; dq, dr = qb - qa, rb - ra
    esp, congR = pecas(par['idleR'], dq, True)
    esc, congQ = pecas(par['idleQ'], dr)
    u0 = 0.0; px = par.get('x', rx)
    for a, b, f in [(qa, qb, 1.0)] + esc:
        segsA.append((a, b, f, u0, congR, esp, ra, px)); u0 += (b - a) * f
    tomadas.append((min([x for x, y, f in esp] + [ra]), rb))
def resp_de_a(t):
    for a, b, f, u0, congR, esp, ra, px in segsA:
        if a - 1e-6 <= t < b: return resp_em(u0 + (t - a) * f, congR, esp, ra), px
    return None, None
pa, mresp, msaida = args[1], args[2], args[3]
ca = cv2.VideoCapture(pa); cb = cv2.VideoCapture(mresp); cv_ = cv2.VideoCapture(cfg['fonteR'])
nb = int(cb.get(cv2.CAP_PROP_FRAME_COUNT)); nv = int(cv_.get(cv2.CAP_PROP_FRAME_COUNT))
def geo(g):
    if fu['escala'] != 1.0:
        W, H = round(1080 * fu['escala'] / 2) * 2, round(1920 * fu['escala'] / 2) * 2
        g = cv2.resize(g, (W, H))[fu['y']:fu['y'] + 1920, fu['x']:fu['x'] + 1080]
    return g
def frame_b(k):
    k = max(0, min(nb - 1, k)); cb.set(cv2.CAP_PROP_POS_FRAMES, k); ok, f = cb.read()
    return geo(f[:, :, 0].astype(np.float32) / 255)
def frame_v(k):
    k = max(0, min(nv - 1, k)); cv_.set(cv2.CAP_PROP_POS_FRAMES, k); ok, f = cv_.read()
    return geo(cv2.resize(f, (1080, 1920), interpolation=cv2.INTER_AREA).astype(np.float32) / 255)
# placa de fundo por tomada (mediana) e zona "não parede": escuro ou vermelho
placas = []
for a, b in tomadas:
    fs = [frame_v(int(round(t * 30))) for t in np.arange(a, b, 0.2)]
    P = np.median(np.stack(fs), axis=0)
    br = P.mean(2); verm = P[:, :, 2] - np.maximum(P[:, :, 0], P[:, :, 1])
    zona = ((br < 0.55) | (verm > 0.15)).astype(np.uint8)
    zona[:YZONA] = 0; zona[:, :XZONA] = 0
    zona = cv2.morphologyEx(zona, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
    escura = cv2.dilate(((br < 0.3).astype(np.uint8) * zona), np.ones((15, 15), np.uint8))  # cafeteira (preta) na placa
    placas.append((a, b, P, zona, escura))
    print(f'placa {a:.2f}-{b:.2f}: zona não-parede {zona.mean():.1%}')
ABRE = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)); FECHA = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))
def placa_de(tr):
    for a, b, P, z, e in placas:
        if a - 0.5 <= tr <= b + 0.5: return P, z, e
    return placas[0][2], placas[0][3], placas[0][4]
stats = '--stats' in args
ff = None if stats else subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '1080x1920', '-r', '30', '-i', '-',
     '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', msaida], stdin=subprocess.PIPE)
m0 = cfg.get('mascaraDe', 0.0); i = 0; perdas = []; vidro = []
while True:
    ok, f = ca.read()
    if not ok: break
    g = f[:, :, 0].astype(np.float32) / 255
    t = m0 + i / 30; tr, px = resp_de_a(t)
    if tr is not None:
        k = int(round(tr * 30)); r = frame_b(k); F = frame_v(k); P, zona, escura = placa_de(tr)
        dif = np.abs(F - P).mean(2)
        # pela borda do vidro a cadeira/cafeteira aparecem distorcidas (dif alta): vermelho forte ou preto onde a placa é preta
        cor = (F[:, :, 2] - np.maximum(F[:, :, 0], F[:, :, 1]) > 0.25) | ((F.mean(2) < 0.22) & (escura > 0))
        ve = (((dif < LIMIAR) | cor) & (zona > 0)).astype(np.uint8)
        ve = cv2.morphologyEx(ve, cv2.MORPH_OPEN, ABRE)   # tira pontinhos (padrão da blusa dela)
        ve = cv2.morphologyEx(ve, cv2.MORPH_CLOSE, FECHA)  # fecha os fios finos da borda do vidro (cadeira distorcida)
        ve = cv2.GaussianBlur(cv2.dilate(ve, np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 2)
        r = r * (1 - np.clip(ve, 0, 1))
        sh = np.zeros_like(g)
        if px < 0: sh[:, -px:] = r[:, :1080 + px]
        elif px > 0: sh[:, :1080 - px] = r[:, px:]
        else: sh = r
        sh = cv2.GaussianBlur(cv2.dilate(sh, np.ones((9, 9), np.uint8)), (0, 0), 3)
        novo = g * (1 - np.clip(sh, 0, 1))
        if stats and g.sum() > 0:
            perdas.append((round(t, 2), (g - novo).sum() / g.sum(), (g[300:1000] - novo[300:1000]).sum() / max(1, g[300:1000].sum())))
            vidro.append((round(t, 2), float(ve.sum() / 1000)))
        g = novo
    if ff: ff.stdin.write((g * 255).clip(0, 255).astype(np.uint8).tobytes())
    i += 1
if ff: ff.stdin.close(); ff.wait(); print('mascara com oclusao (vidro) ok', i, 'quadros')
if stats:
    a = np.array([p[1] for p in perdas]); h = np.array([p[2] for p in perdas])
    print(f'recorte escondido: media {a.mean():.1%} max {a.max():.1%}; parte de cima (cabeça) media {h.mean():.1%} max {h.max():.1%}')
    print('piores cabeça:', sorted(perdas, key=lambda p: -p[2])[:6])
    print('vidro (kpx) maiores:', sorted(vidro, key=lambda p: -p[1])[:8])
