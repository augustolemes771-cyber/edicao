# Mede o movimento de câmera no começo e no fim de cada plano (fluxo óptico) -> movimento.json
# vx, vy = deslocamento do CONTEÚDO em fração da largura por quadro de saída; z = zoom por quadro (>0 aproximando).
import json, os, sys
import cv2
import numpy as np
P = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, P)
import montar as m

def medir(frames):
    g = [cv2.cvtColor(cv2.resize(f, (270, 480)), cv2.COLOR_BGR2GRAY) for f in frames]
    r = []
    for a, b in zip(g, g[1:]):
        p = cv2.goodFeaturesToTrack(a, 250, 0.01, 6)
        if p is None: continue
        n, ok, _ = cv2.calcOpticalFlowPyrLK(a, b, p, None, winSize=(21, 21), maxLevel=3)
        p, n = p[ok[:, 0] == 1], n[ok[:, 0] == 1]
        if len(p) < 12: continue
        M, _ = cv2.estimateAffinePartial2D(p, n, ransacReprojThreshold=1.5)
        if M is None: continue
        esc = float(np.hypot(M[0, 0], M[1, 0]))
        c = M @ np.array([135, 240, 1])
        r.append(((c[0] - 135) / 270, (c[1] - 240) / 270, esc - 1))
    return [round(float(v), 5) for v in np.median(np.array(r), 0)] if r else [0, 0, 0]

out = []
for c, mt in zip(m.PLANO, m.meta()):
    n = mt['q1'] - mt['q0']
    F = [cv2.resize(f, (540, 960)) for f in m.planos(c, n)]
    k = min(9, n)
    out.append({'i': mt['i'], 'clipe': mt['clipe'], 'ini': medir(F[:k]), 'fim': medir(F[-k:])})
    print(mt['i'], mt['clipe'], round(mt['q0'] / 30, 1), out[-1]['ini'], out[-1]['fim'], flush=True)
json.dump(out, open(os.path.join(P, 'movimento.json'), 'w'), separators=(',', ':'))
