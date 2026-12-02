# le-2711-ad01: desloca a avatar 1 (branca, quem pergunta) para a direita quadro a quadro, só o necessário para o corpo dela
# (cabeça e tronco) não cobrir a avatar 2 (marrom, fundo ampliado 1,2x) em nenhum momento do gancho; acompanha o movimento
# dela (que anda para o centro na espera) e o da marrom. Gera fonteQ (vídeo + áudio do original 0-19,75 s) e a máscara
# deslocados, usados por scripts/duplas-lado.py (recorte x = 0). Uso: python entrada/lote0112/le-2711-ad01-desloca.py
import json, subprocess, numpy as np
R = 'C:/Users/vanus/edicao-painel/'
cfg = json.load(open(R + 'entrada/lote0112/le-2711-ad01-duplas.json', encoding='utf8'))
FPS, W, H, SC = 30, 270, 480, 4
GAP, DXMAX = 30, 420
fu = cfg['fundo']; Z, FX = fu['escala'], fu['x']

def le(masc):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', masc, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W) > 128

def bandas(m):  # (esq, dir) do corpo por banda: cabeça (y<960) e tronco (960-1320); colunas com >=30% da banda preenchida
    out = []
    for y0, y1 in ((0, 240), (240, 330)):
        frac = m[y0:y1].mean(0); c = np.where(frac >= 0.3)[0] if y0 else np.where(m[y0:y1].sum(0) > 2)[0]
        out.append((c.min() * SC, c.max() * SC) if len(c) else (None, None))
    return out

A = le(R + 'public/projetos/mk-le-2711-ad01/mascara.mp4')        # original 0 .. 19,7
D = le(R + 'public/projetos/le-2711-ad01/mkd/mascara.mp4')       # original 19,0 .. 22,5
def masc_em(t):
    if t < 19.6: return A[min(len(A) - 1, int(round(t * FPS)))]
    return D[min(len(D) - 1, int(round((t - 19.0) * FPS)))]

def pecas(lista, dur, do_fim=False, LM=cfg.get('lentoMax', 1.7)):  # igual ao duplas-lado.py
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
    f = min(LM, dur / tot)
    return [(a, b, f) for a, b in lista], dur - tot * f

def mapa(trechos, t, cong_ini=0.0):  # tempo de saída t -> tempo da fonte
    t -= cong_ini
    if t < 0: return trechos[0][0]
    for a, b, f in trechos:
        d = (b - a) * f
        if t < d: return a + t / f
        t -= d
    return trechos[-1][1] - 0.001

req = {}  # quadro da fonte branca -> deslocamento mínimo
for par in cfg['pares']:
    qa, qb = par['q']; ra, rb = par['r']; dq, dr = qb - qa, rb - ra
    esp, congR = pecas(par['idleR'], dq, True)
    esc, congQ = pecas(par['idleQ'], dr)
    fundo = esp + [(ra, rb, 1.0)]; rec = [(qa, qb, 1.0)] + esc
    for k in range(int((dq + dr) * FPS)):
        t = k / FPS
        tf = mapa(fundo, t, congR); tq = mapa(rec, t)
        (bh0, bh1), (bt0, bt1) = bandas(masc_em(tf))
        (wh0, wh1), (wt0, wt1) = bandas(masc_em(tq))
        need = 0
        if bh1 is not None and wh0 is not None: need = max(need, Z * bh1 - FX + GAP - wh0)
        if bt1 is not None and bh1 is not None and bt1 - bh1 > 250: bt1 = bh1 + 60  # braço/copo esticado por um instante: só o corpo
        if bt1 is not None and wt0 is not None: need = max(need, Z * bt1 - FX + GAP - wt0)
        fq = int(round(tq * FPS)); req[fq] = max(req.get(fq, 0), need)

N = len(A)
dx = np.zeros(N)
for f, v in req.items():
    if f < N: dx[f] = max(0, v)
# suaviza: máximo móvel (±8 quadros) e média móvel (±8) só dentro de cada trecho usado
usados = sorted(req)
mx = np.array([dx[max(0, i - 8):i + 9].max() for i in range(N)])
k = np.ones(17) / 17; sm = np.convolve(np.pad(mx, 8, mode='edge'), k, mode='valid')
dx = np.clip(np.maximum(sm, 0), 0, DXMAX).round().astype(int)
for f in range(0, N, 15): print(f'{f / FPS:5.2f}s dx {dx[f]}' + ('' if f in req else ' (fora)'))
json.dump({'dx': dx.tolist()}, open(R + 'public/projetos/le-2711-ad01/desloca.json', 'w'))

def escreve(src, dst, cinza, audio=False):
    ent = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', 'scale=1080:1920,format=' + ('gray' if cinza else 'rgb24'),
                            '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    pf, ch = ('gray', 1) if cinza else ('rgb24', 3)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', pf, '-s', '1080x1920', '-r', str(FPS), '-i', '-']
    if audio: cmd += ['-t', '19.75', '-i', R + 'public/projetos/le-2711-ad01/bruto-original.mov', '-map', '0:v', '-map', '1:a', '-c:a', 'pcm_s16le']
    cmd += ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-g', '15', dst]
    sai = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = 0; tam = 1080 * 1920 * ch
    while True:
        b = ent.stdout.read(tam)
        if len(b) < tam: break
        img = np.frombuffer(b, np.uint8).reshape(1920, 1080, ch)
        d = int(dx[min(n, N - 1)]); out = np.zeros_like(img)
        out[:, d:] = img[:, :1080 - d] if d else img
        sai.stdin.write(out.tobytes()); n += 1
    sai.stdin.close(); sai.wait(); print(dst, n, 'quadros')

escreve(R + 'public/projetos/mk-le-2711-ad01/bruto.mov', R + 'public/projetos/le-2711-ad01/fonteQ-desloc.mov', False, audio=True)
escreve(R + 'public/projetos/mk-le-2711-ad01/mascara.mp4', R + 'public/projetos/le-2711-ad01/mascara-desloc.mp4', True)
