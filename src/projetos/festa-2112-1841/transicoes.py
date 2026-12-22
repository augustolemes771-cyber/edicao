# Transições criativas (usam o DJ recortado e o cenário). Cada função recebe A (cena que sai), B (cena que entra),
# u (0..1 ao longo da transição) e, quando precisa, o recorte do DJ. Tudo em BGR uint8.
import os
import cv2
import numpy as np

suave = lambda x: float(np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)))
NEON = np.array([255, 70, 150], np.float32)      # violeta da festa (BGR)

class Recorte:
    """RVM com estado: chamar em quadros consecutivos; o primeiro aquece."""
    _s = None

    def __init__(self):
        import onnxruntime as ort
        if Recorte._s is None:
            Recorte._s = ort.InferenceSession(os.path.expanduser('~/.cache/edicao/rvm.onnx'), providers=['DmlExecutionProvider', 'CPUExecutionProvider'])
        self.rec = None

    def __call__(self, f):
        H, W = f.shape[:2]
        x = cv2.cvtColor(cv2.resize(f, (1080, 1920), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255
        primeiro = self.rec is None
        if primeiro:
            self.rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
        for _ in range(10 if primeiro else 1):
            _, a, *self.rec = self._s.run(None, {'src': x, 'r1i': self.rec[0], 'r2i': self.rec[1], 'r3i': self.rec[2], 'r4i': self.rec[3],
                                                 'downsample_ratio': np.array([0.4], np.float32)})
        a = np.clip((a[0, 0] - 0.08) / 0.8, 0, 1)
        return cv2.resize((a * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_LINEAR)

def zoom(img, e, cx, cy, dx=0.0, dy=0.0):
    H, W = img.shape[:2]
    M = np.float32([[e, 0, (1 - e) * cx * W + dx * W], [0, e, (1 - e) * cy * H + dy * H]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

def mistura(a, b, m):
    # m: máscara float (h, w) pequena ou cheia; 1 = b
    H, W = a.shape[:2]
    m8 = cv2.resize((np.clip(m, 0, 1) * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_LINEAR)
    m3 = cv2.merge([m8, m8, m8])
    return cv2.add(cv2.multiply(a, 255 - m3, scale=1 / 255), cv2.multiply(b, m3, scale=1 / 255))

def brilho_borda(img, faixa, forca):
    # soma um brilho violeta/branco na faixa (float pequena 0..1)
    H, W = img.shape[:2]
    g = cv2.GaussianBlur(faixa.astype(np.float32), (0, 0), 3)
    cor = cv2.merge([np.clip(g * NEON[i] * forca + faixa * 200 * forca, 0, 255).astype(np.uint8) for i in range(3)])
    return cv2.add(img, cv2.resize(cor, (W, H), interpolation=cv2.INTER_LINEAR))

def iris(a, b, u, cx, cy, r0):
    """Mergulha no círculo (cone do paredão ou jog) e a cena seguinte abre de dentro dele."""
    H, W = a.shape[:2]
    e = 1 + 1.9 * u ** 2.2
    px, py = cx + (0.5 - cx) * suave(u), cy + (0.5 - cy) * suave(u)       # o círculo caminha para o centro
    A = zoom(a, e, cx, cy, px - cx, py - cy)
    B = zoom(b, 0.72 + 0.28 * suave(u), px, py)
    h, w = 480, 270
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx - px * w, yy - py * h)
    r = r0 * w * e * suave(u / 0.35) + suave((u - 0.3) / 0.65) * np.hypot(w, h) * 1.05
    m = np.clip((r - d) / 3 + 0.5, 0, 1) * (u > 0.02)
    anel = np.exp(-((d - r) / 4.0) ** 2) * (r > 3)
    return brilho_borda(mistura(A, B, m), anel, 1.0 * (1 - suave((u - 0.7) / 0.3)))

def mesa(a, b, u, cx, cy, r0):
    """A mesa do DJ é recortada num círculo, a câmera entra nele e a cena seguinte abre lá dentro."""
    mergulho = suave((u - 0.22) / 0.55)
    e = 1 + 2.3 * mergulho
    px, py = min(cx + (0.5 - cx) * mergulho, cx * e), cy + (0.5 - cy) * mergulho      # sem passar da borda da imagem
    A = zoom(a, e, cx, cy, px - cx, py - cy)
    h, w = 480, 270
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx - px * w, yy - py * h)
    r = r0 * w * e
    fora = np.clip((d - r) / 3 + 0.5, 0, 1)
    A = mistura(A, cv2.convertScaleAbs(cv2.GaussianBlur(A, (0, 0), 9), alpha=0.3), fora * suave(u / 0.2))
    A = brilho_borda(A, np.exp(-((d - r) / 4.0) ** 2), suave(u / 0.15) * (1 - suave((u - 0.75) / 0.2)))
    abre = suave((u - 0.58) / 0.42)
    if abre <= 0:
        return A
    B = zoom(b, 0.7 + 0.3 * abre, 0.5, 0.5)
    q = abre * np.hypot(w, h) * 0.75
    dentro = np.clip((q - np.hypot(xx - (px + (0.5 - px) * abre) * w, yy - h / 2)) / 14 + 0.5, 0, 1)
    return mistura(A, B, dentro)

_rastro = {}

def _rastrear(a, u):
    """Segue a controladora quadro a quadro (fluxo óptico): devolve a matriz do 1º quadro até este, em 540 x 960."""
    g = cv2.cvtColor(cv2.resize(a, (540, 960), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    masc = np.zeros((960, 540), np.uint8); masc[180:640, 0:330] = 255; masc[0:270, 0:260] = 0      # console, sem a mão
    if 'g' not in _rastro or u < _rastro['u']:
        _rastro.update(acum=np.eye(3))
    else:
        p, ok, _ = cv2.calcOpticalFlowPyrLK(_rastro['g'], g, _rastro['pts'], None, winSize=(21, 21), maxLevel=3)
        M, _ = cv2.estimateAffinePartial2D(_rastro['pts'][ok[:, 0] == 1], p[ok[:, 0] == 1], ransacReprojThreshold=1.2)
        _rastro['acum'] = np.vstack([M, [0, 0, 1]]) @ _rastro['acum']
    acum = _rastro['acum']
    _rastro.update(g=g, u=u, pts=cv2.goodFeaturesToTrack(g, 300, 0.008, 6, mask=cv2.warpAffine(masc, acum[:2], (540, 960))))
    return acum

def janela(a, b, u):
    """O disco da controladora vira uma janela recortada: a cena seguinte está atrás, a câmera avança e passa por dentro.
    O vídeo continua rodando: o recorte acompanha o disco quadro a quadro."""
    H, W = a.shape[:2]
    acum = _rastrear(a, u)
    k = W / 540
    # disco no 1º quadro (elipse ajustada na borda), em 540 x 960
    c0, sa, sb, ang = np.float32((106.8, 489.4)), 91.8, 113.1, 73.4
    esc_r = float(np.hypot(acum[0, 0], acum[1, 0]))
    c = cv2.transform(c0[None, None], acum[:2])[0, 0] * k
    a1, b1, ang1 = sa * esc_r * k, sb * esc_r * k, ang + float(np.degrees(np.arctan2(acum[1, 0], acum[0, 0])))
    cresce = 1 + 0.11 * suave((u - 0.45) / 0.3)
    a1, b1 = a1 * cresce, b1 * cresce
    voo = float(np.clip((u - 0.16) / 0.84, 0, 1)) ** 1.6
    anda = suave(voo * 1.4)
    px, py = c[0] + (W / 2 - c[0]) * anda, c[1] + (H / 2 - c[1]) * anda
    # zoom necessário para o disco cobrir a tela inteira (é quando a câmera terminou de passar)
    th = np.radians(ang1)
    cantos = np.float32([(0, 0), (W, 0), (0, H), (W, H)]) - (W / 2, H / 2)
    xr = cantos[:, 0] * np.cos(th) + cantos[:, 1] * np.sin(th)
    yr = -cantos[:, 0] * np.sin(th) + cantos[:, 1] * np.cos(th)
    precisa = float(np.sqrt((xr / a1) ** 2 + (yr / b1) ** 2).max()) * 1.06
    e = precisa ** voo
    px = min(px, c[0] * e)                                  # sem puxar a borda da imagem para dentro
    M = np.float32([[e, 0, px - c[0] * e], [0, e, py - c[1] * e]])
    frente = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    m = np.zeros((480, 270), np.uint8)
    q = 270 / W
    cv2.ellipse(m, ((float(px * q), float(py * q)), (float(2 * a1 * e * q), float(2 * b1 * e * q)), float(ang1)), 255, -1, cv2.LINE_AA)
    buraco = m.astype(np.float32) / 255
    abre = suave(u / 0.2)                                   # a janela se abre
    atras = zoom(b, 1.0 + 0.06 * suave(u), 0.5, 0.5)        # a outra cena já está lá, atrás da janela
    # espessura do recorte: sombra para dentro da janela
    desl = (int(7 * min(e, 2)), int(4 * min(e, 2)))
    sombra = np.clip(buraco - cv2.GaussianBlur(np.roll(buraco, desl, (0, 1)), (0, 0), 6), 0, 1)
    atras = mistura(atras, np.zeros_like(atras), sombra * 0.75 * (1 - suave((u - 0.7) / 0.3)))
    out = mistura(frente, atras, buraco * abre)
    aro = np.clip(cv2.dilate(m, np.ones((3, 3), np.uint8)).astype(np.float32) - cv2.erode(m, np.ones((3, 3), np.uint8)), 0, 255) / 255
    return brilho_borda(out, aro, 0.8 * suave(u / 0.1) * (1 - suave((u - 0.75) / 0.25)))

def fumaca(a, b, u):
    """A cena seguinte aparece primeiro onde está claro (fumaça e luzes) e toma conta."""
    p = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(a, (270, 480), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY), (0, 0), 14).astype(np.float32) / 255
    rng = np.random.default_rng(7)                          # ruído em 4 camadas: textura de fumaça, sem manchas ovais
    ruido = sum(w * cv2.resize(rng.random((5 * e, 8 * e)[::-1]).astype(np.float32), (270, 480), interpolation=cv2.INTER_CUBIC)
                for e, w in ((1, 1.0), (2, 0.5), (4, 0.25), (8, 0.125))) / 1.875
    ruido = (ruido - 0.5) * 1.5 + 0.5
    ruido = zoom(ruido, 1.0 + 0.5 * u, 0.5, 0.8, 0, -0.12 * u)            # a fumaça sobe
    lum = (p - p.min()) / max(0.05, float(p.max() - p.min()))
    campo = 0.55 * lum + 0.45 * np.clip(ruido, 0, 1)
    th = 1.4 - 1.8 * suave(u)
    m = np.clip((campo - th) / 0.75 + 0.5, 0, 1)
    out = mistura(zoom(a, 1 + 0.12 * u, 0.5, 0.5), zoom(b, 1.14 - 0.14 * suave(u), 0.5, 0.5), m)
    veu = np.clip(m * (1 - m) * 4, 0, 1) * 0.28 * np.sin(np.pi * u)
    H, W = out.shape[:2]
    v8 = cv2.resize((veu * 255).astype(np.uint8), (W, H))
    return cv2.add(out, cv2.merge([v8, (v8 * 0.82).astype(np.uint8), (v8 * 0.9).astype(np.uint8)]))

def _camada(img, alfa, e, cx, cy, dx, dy):
    H, W = img.shape[:2]
    M = np.float32([[e, 0, (1 - e) * cx * W + dx * W], [0, e, (1 - e) * cy * H + dy * H]])
    return (cv2.warpAffine(img, M, (W, H), borderMode=cv2.BORDER_REFLECT),
            cv2.warpAffine(alfa, M, (W, H), borderMode=cv2.BORDER_CONSTANT))

def _principal(al):
    """Só a maior figura do recorte (tira gente vizinha e bolinhas soltas), sem buracos."""
    sm = (al > 110).astype(np.uint8)
    cs, _ = cv2.findContours(sm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not cs:
        return al
    zona = np.zeros_like(sm)
    cv2.drawContours(zona, [max(cs, key=cv2.contourArea)], -1, 1, -1)
    zona = cv2.dilate(zona, np.ones((7, 7), np.uint8))
    return (al.astype(np.float32) * zona).astype(np.uint8)

def _contorno(base, alfa, forca):
    sm = cv2.resize(alfa, (270, 480), interpolation=cv2.INTER_AREA)
    anel = (cv2.dilate(sm, np.ones((5, 5), np.uint8)).astype(np.float32) - sm.astype(np.float32)).clip(0, 255) / 255
    return brilho_borda(base, anel, forca)

def dj_chega(a, b, u, alfa_b):
    """O DJ da cena seguinte entra por cima da atual, grande, assenta; o cenário dele chega depois."""
    fundo_a = cv2.convertScaleAbs(zoom(a, 1 + 0.14 * u, 0.5, 0.45), alpha=1 - 0.45 * suave(u / 0.5))
    t = suave(u / 0.75)
    alfa_b = _principal(alfa_b)
    pessoa, al = _camada(b, alfa_b, 1 + 0.55 * (1 - t), 0.5, 0.75, 0, 0.10 * (1 - t))
    w = suave((u - 0.45) / 0.55)
    base = cv2.addWeighted(fundo_a, 1 - w, b, w, 0) if w > 0 else fundo_a
    al = (al.astype(np.float32) * suave(u / 0.2)).astype(np.uint8)
    base = _contorno(base, al, 0.9 * (1 - w))
    return mistura(base, pessoa, al.astype(np.float32) / 255)

def dj_fica(a, b, u, alfa_a):
    """O cenário troca atrás do DJ e ele passa em direção à câmera, saindo de quadro."""
    fundo_b = zoom(b, 1.18 - 0.18 * suave(u), 0.5, 0.5)
    w = suave(u / 0.4)
    base = cv2.addWeighted(a, 1 - w, fundo_b, w, 0) if w < 1 else fundo_b
    t = suave((u - 0.4) / 0.6)
    pessoa, al = _camada(a, alfa_a, 1 + 0.12 * suave(u / 0.5) + 1.6 * t ** 1.6, 0.5, 0.55, 0, 0.16 * t)
    al = (al.astype(np.float32) * (1 - suave((u - 0.72) / 0.28))).astype(np.uint8)
    base = _contorno(base, al, 0.9 * suave(u / 0.3))
    return mistura(base, pessoa, al.astype(np.float32) / 255)

def _mascara(img, al):
    return mistura(np.zeros_like(img), img, al.astype(np.float32) / 255)

def rastro(a, b, u, alfa_a):
    """O cenário troca e o DJ sai deixando um rastro de cópias dele."""
    w = suave(u / 0.45)
    out = cv2.addWeighted(a, 1 - w, zoom(b, 1.14 - 0.14 * suave(u), 0.5, 0.5), w, 0)
    t = suave((u - 0.2) / 0.8)
    rampa = np.clip(np.linspace(0, 1 / 0.16, alfa_a.shape[1], dtype=np.float32), 0, 1)
    suave_borda = (alfa_a.astype(np.float32) * rampa[None, ::-1]).astype(np.uint8)
    for n in (2, 1, 0):
        pessoa, al = _camada(a, suave_borda, 1.0 + 0.05 * n * t, 0.5, 0.6, -1.25 * max(0.0, t - n * 0.09) ** 1.4, 0)
        op = (1 - 0.19 * n) * (1 - suave((u - 0.75) / 0.25)) * (1.0 if n == 0 else suave((u - 0.2) / 0.2))
        out = mistura(out, pessoa, al.astype(np.float32) / 255 * op)
    return out

def troca_fundo(a, b, u, alfa_a):
    """O DJ fica parado no lugar enquanto o cenário atrás dele é empurrado pela cena seguinte; depois ele sai por baixo."""
    W = a.shape[1]
    x = int(round(W * suave(u / 0.62)))
    fundo = np.hstack([a, b])[:, x:x + W].copy()
    if 0 < x < W:
        fundo[:, max(0, W - x - 3):W - x + 3] = 255
    s = suave((u - 0.55) / 0.45)
    pessoa, al = _camada(a, _principal(alfa_a), 1 + 0.06 * suave(u), 0.5, 0.6, 0, 1.05 * s * s)
    return mistura(fundo, pessoa, al.astype(np.float32) / 255)

def pb(a, b, u, alfa_a):
    """O fundo perde a cor e escurece, só o DJ fica colorido; a cena seguinte sobe por baixo."""
    cinza = cv2.cvtColor(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
    s = suave(u / 0.3)
    fundo = cv2.convertScaleAbs(cv2.addWeighted(a, 1 - s, cinza, s, 0), alpha=1 - 0.4 * s)
    pessoa, al = _camada(a, alfa_a, 1 + 0.18 * suave(u), 0.5, 0.7, 0, 0)
    out = mistura(fundo, pessoa, al.astype(np.float32) / 255)
    sobe = suave((u - 0.45) / 0.55)
    if sobe > 0:
        H = a.shape[0]
        corte = int(H * (1 - sobe))
        out = out.copy()
        out[corte:] = b[:H - corte]
        out[max(0, corte - 6):corte + 6] = 255
    return out

def clones(a, b, u, alfa_b):
    """Duas cópias do DJ da cena seguinte entram pelos lados e se juntam nele."""
    fundo = cv2.convertScaleAbs(a, alpha=1 - 0.8 * suave(u / 0.3))
    w = suave((u - 0.6) / 0.4)
    out = cv2.addWeighted(fundo, 1 - w, b, w, 0) if w > 0 else fundo
    t = suave(u / 0.72)
    for lado in (-1, 1, 0):
        dx = lado * 0.75 * (1 - t)
        pessoa, al = _camada(b, alfa_b, 1.0, 0.5, 0.6, dx, 0)
        op = suave(u / 0.2) * (0.92 if lado else suave((u - 0.2) / 0.3))
        out = mistura(out, pessoa, al.astype(np.float32) / 255 * op)
    return out

def feixe(a, b, u):
    """Um feixe de luz varre a tela na diagonal e deixa a cena seguinte por onde passou."""
    h, w = 480, 270
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = (xx + 0.45 * yy) / (w + 0.45 * h)                     # 0 (canto de cima) a 1 (canto de baixo)
    frente = -0.2 + 1.4 * suave(u)
    m = np.clip((frente - d) / 0.12 + 0.5, 0, 1)
    out = mistura(zoom(a, 1 + 0.07 * suave(u), 0.5, 0.45), zoom(b, 1.07 - 0.07 * suave(u), 0.5, 0.45), m)
    luz = (0.45 * np.exp(-((d - frente) / 0.025) ** 2) + 0.3 * np.exp(-((d - frente) / 0.14) ** 2)) * np.sin(np.pi * np.clip(u, 0, 1))
    H, W = out.shape[:2]
    g = cv2.resize((luz * 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_LINEAR)
    return cv2.add(out, cv2.merge([g, (g * 0.8).astype(np.uint8), (g * 0.86).astype(np.uint8)]))

def fatias(a, b, u):
    """A cena seguinte entra em faixas verticais, uma subindo e a outra descendo, em sequência da esquerda para a direita."""
    H, W = a.shape[:2]
    out = zoom(a, 1 + 0.08 * suave(u), 0.5, 0.5).copy()
    nova = zoom(b, 1.10 - 0.10 * suave(u), 0.5, 0.5)
    N = 5
    for i in range(N):
        t = suave((u - 0.08 * i) / 0.62)
        if t <= 0:
            continue
        x0, x1 = W * i // N, W * (i + 1) // N
        d = int(round((1 - t) * H)) * (1 if i % 2 == 0 else -1)
        y0, y1 = max(0, d), min(H, H + d)
        if y1 > y0:
            out[y0:y1, x0:x1] = nova[y0 - d:y1 - d, x0:x1]
            borda = y0 if d > 0 else y1 - 1
            if t < 0.995:
                out[max(0, borda - 3):borda + 4, x0:x1] = (255, 225, 235)     # fio de luz na ponta da faixa
    return out

def giro(a, b, u):
    """Giro de câmera: a cena roda com borrão e a seguinte chega girando até assentar. A imagem sempre cobre a tela."""
    H, W = a.shape[:2]
    def rodar(img, ang, v):
        acc = None
        for j in range(5):
            g = ang + v * (j / 4 - 0.5)
            r = np.radians(abs(g))
            esc = max(np.cos(r) + H / W * np.sin(r), np.cos(r) + W / H * np.sin(r)) + 0.01 + 0.15 * abs(g) / 90
            M = cv2.getRotationMatrix2D((W / 2, H / 2), g, float(esc))
            q = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.uint16)
            acc = q if acc is None else acc + q
        return (acc // 5).astype(np.uint8)
    v = 22 * np.sin(np.pi * u)
    if u < 0.5:
        return rodar(a, 55 * (u / 0.5) ** 2, v)
    return rodar(b, -55 * ((1 - u) / 0.5) ** 2, v)

RECORTE_DE_QUEM_ENTRA = {'dj_chega', 'clones'}
RECORTE_DE_QUEM_SAI = {'dj_fica', 'rastro', 'troca_fundo', 'pb'}

# plano que ENTRA -> (tipo, meia duração em quadros, parâmetros)
ESPECIAIS = {
    1: ('fatias', 9, ()), 5: ('janela', 12, ()),
    3: ('fumaca', 7, ()), 49: ('fumaca', 8, ()),
    6: ('dj_chega', 8, ()), 27: ('rastro', 6, ()), 38: ('giro', 7, ()), 46: ('pb', 7, ()), 52: ('feixe', 8, ()), 64: ('clones', 8, ()),
}
FUNCOES = {'giro': giro, 'fatias': fatias, 'feixe': feixe, 'rastro': rastro, 'troca_fundo': troca_fundo, 'pb': pb, 'clones': clones, 'janela': janela, 'mesa': mesa, 'iris': iris, 'fumaca': fumaca, 'dj_chega': dj_chega, 'dj_fica': dj_fica}
