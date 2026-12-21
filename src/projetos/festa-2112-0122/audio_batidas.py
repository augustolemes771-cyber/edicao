# Ataques reais do mix (out/gusta/mix.wav, o mesmo áudio do video.mp4) para os efeitos de pecas-clean.tsx.
# Saída: src/projetos/festa-2112-0122/audio.json
#   grave: [[quadro, força 0-1], ...]  ataques do bumbo/grave (60-150 Hz), força = salto de energia normalizado
#   caixa: [[quadro, força 0-1], ...]  ataques de caixa/palma (1,5-6 kHz com corpo em 180-400 Hz)
#   energia: [0-1 por quadro]          energia do grave suavizada (nível geral, para dosar tremor e salto)
# Uso: python src/projetos/festa-2112-0122/audio_batidas.py
import json, os, wave
import numpy as np

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
WAV = os.path.join(RAIZ, 'out/gusta/mix.wav')
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio.json')
FPS = 30
QUADROS = 1707

with wave.open(WAV) as w:
    sr, nc, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
    raw = w.readframes(w.getnframes())
dt = {2: np.int16, 4: np.int32}[sw]
x = np.frombuffer(raw, dt).astype(np.float32).reshape(-1, nc).mean(1) / np.iinfo(dt).max

# STFT com janela de 2048 e passo de 1/4 de quadro (precisão ~8 ms), depois agrupado por quadro
hop = sr // (FPS * 4)
win = 2048
n = (len(x) - win) // hop
jan = np.hanning(win).astype(np.float32)
freqs = np.fft.rfftfreq(win, 1 / sr)
def banda(a, b):
    return (freqs >= a) & (freqs < b)
bG, bC1, bC2 = banda(60, 150), banda(180, 400), banda(1500, 6000)
eG, eC = np.zeros(n, np.float32), np.zeros(n, np.float32)
for i in range(n):
    S = np.abs(np.fft.rfft(x[i * hop: i * hop + win] * jan)) ** 2
    eG[i] = S[bG].sum()
    eC[i] = 0.4 * S[bC1].sum() + S[bC2].sum()

def db(e):
    return 10 * np.log10(e + 1e-10)

def ataques(e, limiar_db, min_quadros):
    d = db(e)
    # subida: máximo dos próximos ~16 ms contra a média dos ~50 ms anteriores
    fluxo = np.zeros_like(d)
    for i in range(6, len(d) - 2):
        fluxo[i] = max(0.0, d[i:i + 2].max() - d[i - 6:i].mean())
    picos = []
    ult = -999
    for i in range(1, len(fluxo) - 1):
        if fluxo[i] >= limiar_db and fluxo[i] >= fluxo[i - 1] and fluxo[i] > fluxo[i + 1]:
            # centro da janela -> tempo; o quadro é o que contém o ataque
            t = (i * hop + win / 2) / sr
            q = int(round(t * FPS - 0.25))
            if q - ult < min_quadros:
                continue
            nivel = d[min(len(d) - 1, i + 2)]
            picos.append((q, float(fluxo[i]), float(nivel)))
            ult = q
    return picos

def normaliza(picos):
    if not picos:
        return []
    niv = np.array([p[2] for p in picos])
    sub = np.array([p[1] for p in picos])
    a, b = np.percentile(niv, 10), np.percentile(niv, 98)
    c, d = np.percentile(sub, 10), np.percentile(sub, 98)
    out = []
    for (q, s, v) in picos:
        f = 0.6 * np.clip((v - a) / (b - a), 0, 1) + 0.4 * np.clip((s - c) / (d - c), 0, 1)
        if 0 <= q < QUADROS:
            out.append([q, round(float(f), 3)])
    return out

grave = normaliza(ataques(eG, 3.5, 4))
caixa = normaliza(ataques(eC, 6.0, 4))

# energia do grave por quadro (média dos 4 passos do quadro), em dB normalizada e suavizada
porq = np.array([eG[q * 4: q * 4 + 4].mean() if q * 4 < n else 0 for q in range(QUADROS)])
d = db(porq)
a, b = np.percentile(d, 5), np.percentile(d, 99)
en = np.clip((d - a) / (b - a), 0, 1)
k = np.ones(5) / 5
en = np.convolve(en, k, mode='same')

json.dump({'fps': FPS, 'grave': grave, 'caixa': caixa, 'energia': [round(float(v), 3) for v in en]}, open(SAIDA, 'w'), separators=(',', ':'))
print('grave', len(grave), 'caixa', len(caixa), '->', SAIDA)
# resumo por batida: quadro da batida, ataque de grave mais próximo e força
qb = lambda b: round(b * 40 / 3)
gq = {q: f for q, f in grave}
for bat in [0, 4, 8, 12, 14, 15, 16, 17, 20, 36, 38, 40, 41, 48, 51, 52, 53, 80, 84, 86, 88, 89, 104, 120]:
    q = qb(bat)
    perto = [(abs(g - q), g, f) for g, f in grave if abs(g - q) <= 3]
    print(f'b{bat} q{q} grave:', min(perto)[1:] if perto else '-', ' energia %.2f' % en[min(q + 2, QUADROS - 1)])
