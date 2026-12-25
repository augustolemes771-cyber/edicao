# Céu azul e cor mais viva, direto no quadro yuv420p (chamado pelo montar.py).
# Céu = área clara e fria ligada à parte de cima do quadro; o reflexo na água fica de fora (começa abaixo das árvores).
import numpy as np
from scipy import ndimage

W, H = 1080, 1920
w, h = 270, 480                 # máscara calculada em 1/4

def mascara(Y, U, V):
    y = Y.reshape(h, 4, w, 4).mean((1, 3))
    u = U.reshape(h, 2, w, 2).mean((1, 3))
    v = V.reshape(h, 2, w, 2).mean((1, 3))
    # claro, não quente (pele, areia, telha) e não verde (mata, água)
    m = (y > 138) & (v <= 134) & (u >= 118) & ~((u < 126) & (v < 123))
    rot, n = ndimage.label(ndimage.binary_opening(m))
    fica = np.zeros(n + 1, bool)
    for i, fatia in enumerate(ndimage.find_objects(rot), 1):
        ys = fatia[0]
        area = (rot[fatia] == i).sum()
        cy = ndimage.center_of_mass(rot[fatia] == i)[0] + ys.start
        fica[i] = area > 1300 and ys.start < .42 * h and cy < .52 * h
    ceu = fica[rot]
    # manchas creme dentro das nuvens: claras e encostadas no céu já achado
    perto = (y > 165) & (v <= 140) & (u >= 105)
    perto[int(.52 * h):] = False
    if ceu.any():
        ceu = ndimage.binary_dilation(ceu, iterations=30, mask=perto | ceu)
    m = ceu.astype(np.float32)
    m *= np.clip((y - 138) / 25, 0, 1)
    return ndimage.gaussian_filter(m, 1.2)

_rampa = np.clip(np.linspace(0, 1, H // 2) / .55, 0, 1)[:, None]   # 0 no topo, 1 perto do horizonte

def bonito(quadro):
    a = np.frombuffer(quadro, np.uint8)
    Y = a[:W * H].reshape(H, W).astype(np.float32)
    U = a[W * H:W * H * 5 // 4].reshape(H // 2, W // 2).astype(np.float32)
    V = a[W * H * 5 // 4:].reshape(H // 2, W // 2).astype(np.float32)
    m = mascara(Y, U, V)
    mc = ndimage.zoom(m, 2, order=1)
    my = ndimage.zoom(m, 4, order=1)
    # cor geral: mais saturação (verdes e água) e um pouco de contraste
    U2 = 128 + (U - 128) * 1.16
    V2 = 128 + (V - 128) * 1.13
    Y2 = Y + 9 * np.sin((Y - 126) / 110 * np.pi) * (np.abs(Y - 126) < 110)
    # céu: azul mais fundo em cima; as nuvens (mais claras) continuam brancas
    yc = Y[::2, ::2]
    nuvem = np.clip((yc - 188) / 45, 0, 1)
    forca = mc * (1 - .72 * nuvem)
    alvo_u = 167 - 22 * _rampa
    alvo_v = 108 + 11 * _rampa
    U2 += (alvo_u - U2) * forca * .92
    V2 += (alvo_v - V2) * forca * .92
    Y2 -= my * np.clip((235 - Y) / 80, 0, 1) * 20
    return b''.join(np.clip(p, 16, t).astype(np.uint8).tobytes() for p, t in ((Y2, 235), (U2, 240), (V2, 240)))
