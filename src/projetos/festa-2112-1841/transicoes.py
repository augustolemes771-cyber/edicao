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

_parado = {}

def janela(a, b, u):
    """O disco da controladora é recortado como uma janela: a cena seguinte está atrás, a câmera avança e passa por dentro."""
    if 'a' not in _parado or u < _parado['u']:
        _parado['a'] = a.copy()          # a cena para no primeiro quadro: quem se move é a câmera
    _parado['u'] = u
    A = _parado['a']
    H, W = A.shape[:2]
    # o disco (parte redonda) da controladora no quadro: centro e raios, em fração da largura e da altura
    cx, cy, rx, ry = 0.19, 0.513, 0.215, 0.099
    voo = float(np.clip((u - 0.16) / 0.84, 0, 1)) ** 1.7
    e = 6.4 ** voo                                          # no fim o disco é maior que a tela: a câmera passou
    px = min(cx + (0.5 - cx) * suave(voo * 1.5), cx * e)
    py = cy + (0.5 - cy) * suave(voo * 1.5)
    M = np.float32([[e, 0, (px - cx * e) * W], [0, e, (py - cy * e) * H]])
    frente = cv2.warpAffine(A, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    m = np.zeros((480, 270), np.uint8)
    cv2.ellipse(m, (int(px * 270 * 16), int(py * 480 * 16)), (int(rx * e * 270 * 16), int(ry * e * 480 * 16)), 0, 0, 360, 255, -1, cv2.LINE_AA, 4)
    buraco = m.astype(np.float32) / 255
    abre = suave(u / 0.16)                                   # a janela se abre
    atras = zoom(b, 1.0 + 0.06 * suave(u), 0.5, 0.5)         # a outra cena já está lá, atrás da janela
    # espessura do recorte: sombra para dentro da janela
    sombra = np.clip(buraco - cv2.GaussianBlur(np.roll(buraco, (int(7 * min(e, 2)), int(4 * min(e, 2))), (0, 1)), (0, 0), 6), 0, 1)
    atras = mistura(atras, np.zeros_like(atras), sombra * 0.75 * (1 - suave((u - 0.7) / 0.3)))
    out = mistura(frente, atras, buraco * abre)
    aro = np.clip(cv2.dilate(m, np.ones((3, 3), np.uint8)).astype(np.float32) - cv2.erode(m, np.ones((3, 3), np.uint8)), 0, 255) / 255
    return brilho_borda(out, aro, 0.8 * suave(u / 0.1) * (1 - suave((u - 0.75) / 0.25)))

def fumaca(a, b, u):
    """A cena seguinte aparece primeiro onde está claro (fumaça e luzes) e toma conta."""
    p = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(a, (270, 480), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY), (0, 0), 14).astype(np.float32) / 255
    ruido = cv2.resize(np.random.default_rng(7).random((9, 5)).astype(np.float32), (270, 480), interpolation=cv2.INTER_CUBIC)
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

def _contorno(base, alfa, forca):
    sm = cv2.resize(alfa, (270, 480), interpolation=cv2.INTER_AREA)
    anel = (cv2.dilate(sm, np.ones((5, 5), np.uint8)).astype(np.float32) - sm.astype(np.float32)).clip(0, 255) / 255
    return brilho_borda(base, anel, forca)

def dj_chega(a, b, u, alfa_b):
    """O DJ da cena seguinte entra por cima da atual, grande, assenta; o cenário dele chega depois."""
    fundo_a = cv2.convertScaleAbs(zoom(a, 1 + 0.14 * u, 0.5, 0.45), alpha=1 - 0.45 * suave(u / 0.5))
    t = suave(u / 0.75)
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

# plano que ENTRA -> (tipo, meia duração em quadros, parâmetros)
ESPECIAIS = {
    1: ('iris', 9, (0.50, 0.80, 0.30)), 53: ('iris', 6, (0.50, 0.62, 0.16)), 61: ('iris', 4, (0.50, 0.60, 0.16)),
    5: ('janela', 12, ()), 
    3: ('fumaca', 7, ()), 8: ('fumaca', 7, ()), 40: ('fumaca', 4, ()), 49: ('fumaca', 8, ()),
    6: ('dj_chega', 8, ()), 34: ('dj_chega', 4, ()), 45: ('dj_chega', 8, ()), 64: ('dj_chega', 8, ()), 29: ('dj_chega', 5, ()),
    27: ('dj_fica', 4, ()), 30: ('dj_fica', 6, ()), 38: ('dj_fica', 6, ()), 46: ('dj_fica', 6, ()), 65: ('dj_fica', 8, ()),
}
FUNCOES = {'janela': janela, 'mesa': mesa, 'iris': iris, 'fumaca': fumaca, 'dj_chega': dj_chega, 'dj_fica': dj_fica}
