# Item 4: no fim do plano do nome o contorno do cabelo fica irregular. Leva o contorno bom (quadro 58, 0:16) para os quadros
# seguintes, acompanhando a cabeça quadro a quadro. Lê out/trailer/alfa_orig e grava out/trailer/alfa.
import os, shutil, sys
import cv2
import numpy as np
P = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, P)
import montar as m

D, O = os.path.join(m.RAIZ, 'out/trailer/alfa'), os.path.join(m.RAIZ, 'out/trailer/alfa_orig')
if not os.path.isdir(O):
    shutil.copytree(D, O)
i = next(i for i, c in enumerate(m.PLANO) if c.get('nome') == 'atras')
mt = m.meta()[i]; n = mt['q1'] - mt['q0']
G = [cv2.cvtColor(cv2.resize(f[m.CROP_Y:m.CROP_Y + m.W], (1024, 1024), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
     for f in m.planos(m.PLANO[i], n, 0, m.ALCA_NOME)]
REF = 58
ref = cv2.imread(os.path.join(O, f'{REF}.png'), 0)
topo = int(np.argmax((ref > 128).any(1)))                       # primeira linha do cabelo
xs = np.where(ref[topo + 60] > 128)[0]; cx = int(xs.mean())
# rosto (testa até o queixo): é o que dá para seguir; o cabelo preto no céu preto não tem textura
rosto = np.zeros((1024, 1024), np.uint8); cv2.ellipse(rosto, (cx, topo + 130), (75, 85), 0, 0, 360, 255, -1)
# região onde o contorno bom manda (o alto da cabeça)
cabeca = np.zeros((1024, 1024), np.float32); cv2.ellipse(cabeca, (cx, topo + 40), (150, 110), 0, 0, 360, 1.0, -1)
acum = np.eye(3)
pts = cv2.goodFeaturesToTrack(G[REF], 120, 0.01, 5, mask=rosto)
for k in range(REF + 1, len(G)):
    p, ok, _ = cv2.calcOpticalFlowPyrLK(G[k - 1], G[k], pts, None, winSize=(25, 25), maxLevel=3)
    M, _ = cv2.estimateAffinePartial2D(pts[ok[:, 0] == 1], p[ok[:, 0] == 1], ransacReprojThreshold=2.0)
    acum = np.vstack([M, [0, 0, 1]]) @ acum
    pts = cv2.goodFeaturesToTrack(G[k], 120, 0.01, 5, mask=cv2.warpAffine(rosto, acum[:2], (1024, 1024)))
    bom = cv2.warpAffine(ref, acum[:2], (1024, 1024)).astype(np.float32)
    zona = cv2.GaussianBlur(cv2.warpAffine(cabeca, acum[:2], (1024, 1024)), (0, 0), 12)
    peso = zona * min(1.0, (k - REF) / 6)                        # entra aos poucos, sem salto
    atual = cv2.imread(os.path.join(O, f'{k}.png'), 0).astype(np.float32)
    # soma os dois contornos (o cabelo nunca perde cobertura) e fecha as reentrâncias do alto da cabeça
    soma = np.maximum(atual, bom * peso)
    liso = cv2.morphologyEx(soma, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))
    liso = cv2.GaussianBlur(liso, (0, 0), 1.2)
    cv2.imwrite(os.path.join(D, f'{k}.png'), (soma * (1 - zona) + liso * zona).clip(0, 255).astype(np.uint8))
print('topo', topo, 'centro', cx, 'quadros', len(G))
