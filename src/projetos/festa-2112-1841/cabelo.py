# Item 4: o contorno do cabelo de 16,7 s é o padrão. Ele acompanha a cabeça quadro a quadro (pelo rosto) e substitui o alto
# da cabeça de 16,2 s até a transição, para não entrar folha do fundo, pico nem topete falso. Rodar depois do recorte.py.
import os, shutil, sys
import cv2
import numpy as np
P = os.path.abspath('src/projetos/festa-2112-1841'); sys.path.insert(0, P)
import montar as m

D, B = os.path.join(m.RAIZ, 'out/trailer/alfa'), os.path.join(m.RAIZ, 'out/trailer/alfa_base')
if not os.path.isdir(B):
    shutil.copytree(D, B)
i = next(i for i, c in enumerate(m.PLANO) if c.get('nome') == 'atras')
mt = m.meta()[i]; n = mt['q1'] - mt['q0']
G = [cv2.cvtColor(cv2.resize(f[m.CROP_Y:m.CROP_Y + m.W], (1024, 1024), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
     for f in m.planos(m.PLANO[i], n, 0, m.ALCA_NOME)]
G = [(255 * (g / 255.0) ** 0.6).astype(np.uint8) for g in G]
REF, DE = 74, 0                                  # quadro 501 do vídeo (16,7 s); a partir de 16,2 s
ref = cv2.imread(os.path.join(B, f'{REF}.png'), 0)
ref = ((ref.astype(np.float32) - 128) * 4 + 128).clip(0, 255).astype(np.uint8)   # borda firme: sem véu sobre as letras
topo = int(np.argmax((ref > 128).any(1)))
xs = np.where(ref[topo + 60] > 128)[0]; cx = int(xs.mean())
rosto = np.zeros((1024, 1024), np.uint8); cv2.ellipse(rosto, (cx, topo + 140), (80, 90), 0, 0, 360, 255, -1)
# do topo até a testa vale só o contorno padrão (a passagem para o recorte do quadro fica abaixo das letras)
zona = np.clip((topo + 150 - np.arange(1024, dtype=np.float32)[:, None]) / 16, 0, 1) * np.ones((1, 1024), np.float32)

def seguir(ks):
    acum, ant = np.eye(3), REF
    pts = cv2.goodFeaturesToTrack(G[REF], 150, 0.01, 5, mask=rosto)
    for k in ks:
        p, ok, _ = cv2.calcOpticalFlowPyrLK(G[ant], G[k], pts, None, winSize=(25, 25), maxLevel=3)
        M, _ = cv2.estimateAffinePartial2D(pts[ok[:, 0] == 1], p[ok[:, 0] == 1], ransacReprojThreshold=2.0)
        acum = np.vstack([M, [0, 0, 1]]) @ acum
        pts = cv2.goodFeaturesToTrack(G[k], 150, 0.01, 5, mask=cv2.warpAffine(rosto, acum[:2], (1024, 1024)))
        ant = k
        yield k, acum

feito = 0
for k, M in list(seguir(range(REF + 1, len(G)))) + list(seguir(range(REF - 1, DE - 1, -1))) + [(REF, np.eye(3))]:
    atual = cv2.imread(os.path.join(B, f'{k}.png'), 0).astype(np.float32)
    bom = cv2.warpAffine(ref, M[:2], (1024, 1024)).astype(np.float32)
    z = cv2.warpAffine(zona, M[:2], (1024, 1024), borderMode=cv2.BORDER_REPLICATE)   # o mesmo contorno no plano inteiro: sem passagem, sem salto
    cv2.imwrite(os.path.join(D, f'{k}.png'), (atual * (1 - z) + bom * z).clip(0, 255).astype(np.uint8))
    feito += 1
print('quadros', feito, 'topo', topo, 'centro', cx)
