# 02/12: a oclusão agora é feita no próprio grafo do scripts/duplas-lado.py ("mascaraR"). Este script fica SÓ para o --stats
# (decidir se há contato/oclusão antes de pedir a máscara de quem responde) até existir a medição por pixels do checador.
# Máscara do recorte (queixas) MENOS a silhueta de quem responde, no mesmo instante do gancho: quem responde fica NA FRENTE
# das mãos de quem pergunta (ela gesticula até x~1000; sem isso a mão cobriria a outra). Refaz o mapeamento de duplas-lado.py.
# Uso: venv-recorte python entrada/lote0212d/oclusao.py <config> <mascara-recorte.mp4> <mascara-resposta.mp4> <saida.mp4> [--stats]
import json, sys, subprocess, cv2, numpy as np
cfg = json.load(open(sys.argv[1], encoding='utf8'))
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
mapa = []  # (a0, a1, f_asker, func local u -> tempo da resposta)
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
    esp, congR = pecas(par['idleR'], dq, True)
    esc, congQ = pecas(par['idleQ'], dr)
    u0 = 0.0
    for a, b, f in [(qa, qb, 1.0)] + esc:
        segsA.append((a, b, f, u0, congR, esp, ra)); u0 += (b - a) * f
def resp_de_a(t):
    for a, b, f, u0, congR, esp, ra in segsA:
        if a - 1e-6 <= t < b: return resp_em(u0 + (t - a) * f, congR, esp, ra)
    return None
pa, mresp, msaida = sys.argv[2], sys.argv[3], sys.argv[4]  # máscara RVM do recorte, máscara de quem responde, saída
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
m0 = cfg.get('mascaraDe', 0.0); i = 0; perdas = []
while True:
    ok, f = ca.read()
    if not ok: break
    g = f[:, :, 0].astype(np.float32) / 255
    t = m0 + i / 30; tr = resp_de_a(t)
    if tr is not None:
        r = frame_b(int(round(tr * 30)))
        # coluna c do recorte aparece na tela em c + rx
        sh = np.zeros_like(g)
        if rx < 0: sh[:, -rx:] = r[:, :1080 + rx]
        elif rx > 0: sh[:, :1080 - rx] = r[:, rx:]
        else: sh = r
        sh = cv2.GaussianBlur(cv2.dilate(sh, np.ones((9, 9), np.uint8)), (0, 0), 3)
        novo = g * (1 - np.clip(sh, 0, 1))
        if stats and g.sum() > 0:
            perdas.append((round(t, 2), (g - novo).sum() / g.sum(), (g[300:1000] - novo[300:1000]).sum() / max(1, g[300:1000].sum())))
        g = novo
    if ff: ff.stdin.write((g * 255).clip(0, 255).astype(np.uint8).tobytes())
    i += 1
if ff: ff.stdin.close(); ff.wait(); print('mascara com oclusao ok', i, 'quadros')
if stats:
    a = np.array([p[1] for p in perdas]); h = np.array([p[2] for p in perdas])
    print(f'recorte escondido: media {a.mean():.1%} max {a.max():.1%}; parte de cima (cabeça) media {h.mean():.1%} max {h.max():.1%}')
    print('piores cabeça:', sorted(perdas, key=lambda p: -p[2])[:6])
