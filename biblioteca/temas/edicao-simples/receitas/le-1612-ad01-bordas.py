# Bordas dos cortes (regras 12/12 e 14/12): mede a energia DENTRO de cada pedaço cortado, perto das bordas, para achar
# fim de palavra fraco ou /s/ de início comido. Uso: python out/le-1612-ad01-bordas.py <projeto>
import json, subprocess, sys, numpy as np
proj = sys.argv[1]
R = 'C:/Users/vanus/edicao-painel'
tr = json.load(open(f'{R}/out/ass/{proj}-trechos.json'))
SR = 16000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{R}/public/projetos/{proj}/bruto.mov', '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                                 capture_output=True).stdout, np.int16).astype(float) / 32768
n = int(SR * 0.01)
f = np.fft.rfftfreq(n * 2, 1 / SR)
def blocos(a, b):
    out = []
    for i in range(int(a * SR), int(b * SR) - 2 * n, n):
        P = np.abs(np.fft.rfft(x[i:i + 2 * n] * np.hanning(2 * n))) ** 2
        bd = lambda lo, hi: 10 * np.log10(P[(f >= lo) & (f < hi)].sum() + 1e-9)
        out.append((i / SR, bd(150, 4000), bd(80, 400), bd(4500, 8000) - bd(150, 1500), bd(4500, 8000)))
    return out
tudo = blocos(0, len(x) / SR)
v = np.array([b[1] for b in tudo]); hs = np.array([b[4] for b in tudo]); gv = np.array([b[2] for b in tudo])
g_chao, g_fala = np.percentile(gv, 10), np.percentile(gv, 90)
chao, fala = np.percentile(v, 10), np.percentile(v, 90)
chao_h = np.percentile(hs, 10)
print(f'chão {chao:.1f} dB, fala {fala:.1f} dB (150-4000 Hz); chão >4,5k {chao_h:.1f}')
def vozeado(b): return b[2] > g_chao + 0.45 * (g_fala - g_chao) and b[1] > chao + 0.35 * (fala - chao)
def sibil(b): return b[3] > 6 and b[4] > chao_h + 15
for k in range(len(tr) - 1):
    g0, g1 = tr[k][1], tr[k + 1][0]
    if g1 - g0 < 0.03: continue
    bl = blocos(g0, g1)
    def corrida(seq):
        r = []
        for b in seq:
            if vozeado(b) or sibil(b): r.append(b)
            else: break
        return r
    e = corrida(bl); d = corrida(bl[::-1])[::-1]
    if len(e) >= 3 or len(d) >= 3:
        fmt = lambda r: (f"{r[0][0]:.2f}-{r[-1][0]+0.01:.2f} " + ''.join('v' if vozeado(b) else 's' for b in r)) if r else '-'
        print(f'corte {g0:7.2f}-{g1:7.2f}: esq {fmt(e)} | dir {fmt(d)}')
