# Energia por blocos no bruto: python out/li-1212-01-energia.py <p> A B [bloco_ms] -> t  dB(150-1500)  dB(>4.5k)  razão
import sys, os, subprocess, numpy as np
p, A, B = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); bl = float(sys.argv[4]) if len(sys.argv) > 4 else 50
src = sys.argv[5] if len(sys.argv) > 5 else f'public/projetos/{p}/bruto.mov'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(A), '-t', str(B - A), '-i', src, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
n = int(16000 * bl / 1000)
f = np.fft.rfftfreq(n, 1 / 16000)
for k in range(0, len(x) - n + 1, n):
    S = np.abs(np.fft.rfft(x[k:k + n] * np.hanning(n))) ** 2
    v = S[(f >= 150) & (f <= 1500)].sum(); h = S[f >= 4500].sum()
    dv = 10 * np.log10(v + 1e-12); dh = 10 * np.log10(h + 1e-12)
    print(f'{A + k / 16000:7.2f} {dv:6.1f} {dh:6.1f} {"#" * max(0, int((dv + 60) / 2))}')
