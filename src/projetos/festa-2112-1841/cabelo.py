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

# Até 15,37 s (k 34) vale o recorte próprio do quadro. A troca para o contorno padrão é seca, no quadro em que os dois mais
# coincidem; o padrão é reposicionado na cabeça e o ajuste some nos quadros seguintes (de 16,2 s em diante não muda nada).
Ms = dict(list(seguir(range(REF + 1, len(G)))) + list(seguir(range(REF - 1, 33, -1))) + [(REF, np.eye(3))])
ler_alfa = lambda k: cv2.imread(os.path.join(B, f'{k}.png'), 0).astype(np.float32)

def padrao(k, dx=0.0, dy=0.0):
    M = Ms[k].copy(); M[0, 2] += dx; M[1, 2] += dy
    bom = cv2.warpAffine(ref, M[:2], (1024, 1024)).astype(np.float32)
    z = cv2.warpAffine(zona, M[:2], (1024, 1024), borderMode=cv2.BORDER_REPLICATE)
    return bom, z

TROCA, LIVRE = 35, 59      # troca seca no quadro 462 (15,40 s); de 16,2 s (k 59) em diante o padrão segue como aprovado
def encaixar(k):
    """Desloca o contorno padrão até ele coincidir com a cabeça deste quadro."""
    atual = ler_alfa(k)
    def erro(dx, dy):
        bom, z = padrao(k, dx, dy)
        return float((np.abs((atual * (1 - z) + bom * z) - atual) > 128).sum())
    e, dx, dy = min((erro(x, y), x, y) for x in range(-70, 71, 6) for y in range(-48, 49, 6))
    e, dx, dy = min((erro(x, y), x, y) for x in range(dx - 5, dx + 6, 2) for y in range(dy - 5, dy + 6, 2))
    return e, dx, dy

fit = {k: encaixar(k) for k in range(TROCA, LIVRE)}
desl = {}
for k in range(TROCA, LIVRE):
    viz = [fit[j] for j in range(max(TROCA, k - 2), min(LIVRE, k + 3))]
    peso = min(1.0, (LIVRE - k) / 10)          # chega a zero suavemente antes do trecho aprovado
    desl[k] = (float(np.median([v[1] for v in viz])) * peso, float(np.median([v[2] for v in viz])) * peso)
for k in range(0, len(G)):
    atual = ler_alfa(k)
    if k >= TROCA:
        bom, z = padrao(k, *desl.get(k, (0.0, 0.0)))
        atual = atual * (1 - z) + bom * z
    cv2.imwrite(os.path.join(D, f'{k}.png'), atual.clip(0, 255).astype(np.uint8))
print('quadros', len(G), 'troca no k', TROCA, 'erro', int(fit[TROCA][0]), 'ajustes', [(k, int(x), int(y)) for k, (x, y) in desl.items()])
