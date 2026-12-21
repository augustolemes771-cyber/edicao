# Mede a energia dentro de cada pedaço cortado (entre trechos de out/ass/<p>-trechos.json) no bruto.
# Uso: python out/li-1212-01-buracos.py <p>. Mostra, por corte, os blocos de 10 ms com voz (150-4000 Hz acima de ref-15 dB)
# ou /s/ (>4,5 kHz acima de ref-25 dB e maior que a banda baixa) perto das bordas.
import sys, json, subprocess, numpy as np
p = sys.argv[1]
tr = json.load(open(f'out/ass/{p}-trechos.json'))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'public/projetos/{p}/bruto.mov', '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
n = 160; f = np.fft.rfftfreq(n, 1 / 16000); win = np.hanning(n)
def blk(t):
    k = int(t * 16000); S = np.abs(np.fft.rfft(x[k:k + n] * win)) ** 2
    return 10 * np.log10(S[(f >= 150) & (f <= 4000)].sum() + 1e-12), 10 * np.log10(S[f >= 4500].sum() + 1e-12), 10 * np.log10(S[(f >= 80) & (f <= 400)].sum() + 1e-12)
allv = np.array([blk(t)[0] for t in np.arange(0, len(x) / 16000 - 0.02, 0.01)])
ref = np.percentile(allv, 90)
print(f'ref voz (p90) {ref:.1f} dB')
for (a0, b0), (a1, b1) in zip(tr, tr[1:]):
    g0, g1 = b0, a1
    hits = []
    for t in np.arange(g0, g1 - 0.01, 0.01):
        v, h, lo = blk(t)
        if v > ref - 15 or (h > ref - 25 and h > v - 3 and (t - g0 < 0.12 or g1 - t < 0.15)):
            hits.append((round(t, 2), round(v - ref, 1), round(h - ref, 1)))
    flag = 'VOZ?' if hits else ''
    print(f'corte {g0:7.2f}-{g1:7.2f} ({g1 - g0:4.2f}s) {flag} {hits[:8]}{" ..." if len(hits) > 8 else ""}')
