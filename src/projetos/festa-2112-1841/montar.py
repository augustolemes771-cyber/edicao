# Vídeo base do trailer (grade de 135 BPM, 132 batidas = 1760 quadros): cortes, rampas de velocidade e cor.
# Uso: python src/projetos/festa-2112-1841/montar.py [--folha]   (o áudio vem de mix.py)
import json, os, subprocess, sys
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter, ImageFont
P = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, P)
import transicoes as tz
RAIZ = os.path.abspath(os.path.join(P, '../../..'))
BRUTO = os.path.join(RAIZ, 'entrada/festa-2112-1841/bruto')
SAIDA = os.path.join(RAIZ, 'public/projetos/festa-2112-1841/video.mp4')
MIX = os.path.join(RAIZ, 'out/trailer/mix.wav')
W, H, FPS, T = 2160, 3840, 30, 60 / 135
CROP_Y, ALCA_NOME = 300, 8
q = lambda b: round(b * T * FPS)

GRADE = {
    'cine': 'eq=contrast=1.10:saturation=0.82:gamma=0.98,colorbalance=rs=-0.06:bs=0.08:rm=-0.02:bm=0.02:rh=0.05:bh=-0.04',
    'drop': 'eq=contrast=1.06:saturation=1.12',
    'escuro': 'hqdn3d=2:1.5:3:3,eq=gamma=1.28:contrast=1.04:saturation=1.08',
    'estourado': "curves=all='0/0 0.25/0.23 0.6/0.55 0.85/0.74 1/0.86',eq=saturation=1.10",
}

# (batidas, clipe, início na fonte em s, velocidade ou (v0, v1), cor, foco x, foco y)
def s(b, clipe, ini, vel=1.0, cor='drop', x=0.5, y=0.42):
    return {'b': b, 'clipe': clipe, 'ini': ini, 'vel': vel, 'cor': cor, 'foco': [x, y]}

def split(b, *tres):
    return {'b': b, 'split': list(tres), 'cor': 'drop', 'foco': [0.5, 0.5]}

PLANO = [
    # ── abertura de trailer (0-24): lento, escuro ──
    s(4, '1937', 58.2, 0.45, 'cine', 0.5, 0.6),
    s(3, '1949', 0.2, 0.45, 'cine', 0.4, 0.35),
    s(2, '1944', 74.4, 1.0, 'cine'),
    s(3, '1944', 12.0, 0.35, 'cine'),
    s(2, '1951', 11.9, 0.5, 'estourado', 0.4, 0.45),
    s(2, '1944', 64.1, 1.0, 'cine'),
    s(4, '1953', 14.0, 0.45, 'estourado', 0.45, 0.3),
    s(4, '1945', 5.6, 0.3, 'cine', 0.45, 0.3),
    # ── subida (24-32): uma cena por batida da caixa (1, depois meia, depois um quarto de batida) e vácuo ──
    s(1, '1938', 5.0, 1.5, 'drop', 0.5, 0.55),
    s(1, '1950', 13.0, 1.5, 'drop'),
    s(0.5, '1942', 9.0, 1.0, 'estourado'),
    s(0.5, '1959', 24.0, 1.0, 'escuro'),
    s(0.5, '1943', 45.2, 1.0, 'escuro'),
    s(0.5, '1956', 18.0, 1.0, 'drop'),
    s(0.5, '1939', 13.4, 1.0, 'drop', 0.5, 0.6),
    s(0.5, '1948', 3.0, 1.0, 'drop'),
    s(0.25, '1937', 5.4, 1.0, 'drop', 0.4, 0.3),
    s(0.25, '1944', 72.2, 1.0, 'drop'),
    s(0.25, '1956', 10.0, 1.0, 'escuro'),
    s(0.25, '1943', 33.0, 1.0, 'escuro'),
    s(0.25, '1950', 19.1, 1.0, 'escuro'),
    s(0.25, '1959', 40.0, 1.0, 'escuro'),
    s(0.25, '1950', 2.5, 1.0, 'escuro'),
    s(0.25, '1956', 36.0, 1.0, 'escuro'),
    s(1, '1953', 17.8, (0.3, 0.05), 'estourado', 0.4, 0.3),
    # ── virada 1 (32-64) ──
    dict(s(8, '1940', 0.25, 1.0, 'escuro', 0.45, 0.3), nome='atras'),          # nome 3D atrás dele
    s(2, '1960', 5.1, 0.8, 'estourado', 0.5, 0.3),
    s(1, '1958', 40.0, 1.0, 'drop', 0.5, 0.6),
    s(1, '1943', 40.0, 1.0, 'escuro', 0.55, 0.45),
    s(2, '1938', 10.0, 1.0, 'drop', 0.4, 0.3),
    s(2, '1938', 26.1, 0.7, 'escuro', 0.45, 0.6),
    s(2, '1954', 6.55, (1.2, 0.7), 'estourado', 0.45, 0.3),
    s(1, '1958', 11.3, 1.0, 'estourado', 0.45, 0.55),
    s(1, '1951', 57.6, 1.0, 'estourado', 0.5, 0.3),
    s(4, '1944', 1.4, (1.6, 0.5), 'drop', 0.45, 0.28),
    s(1, '1956', 4.1, 1.0, 'escuro'),
    s(1, '1944', 78.3, 1.0, 'drop', 0.5, 0.6),
    s(2, '1956', 25.4, 1.0, 'estourado', 0.45, 0.28),
    s(4, '1943', 46.6, (1.2, 0.6), 'escuro', 0.5, 0.6),
    # ── galera (64-96) ──
    s(4, '1958', 31.6, 0.6, 'escuro', 0.5, 0.6),
    s(2, '1948', 24.0, 1.0, 'escuro', 0.5, 0.6),
    s(2, '1950', 23.0, 0.7, 'escuro'),
    s(2, '1948', 13.4, 1.0, 'estourado'),
    s(2, '1945', 36.0, 0.8, 'drop', 0.5, 0.5),
    split(4, ('1960', 26.0), ('1943', 14.15), ('1957', 24.9)),
    s(4, '1945', 9.6, (0.7, 1.3), 'drop', 0.45, 0.35),
    s(2, '1959', 31.0, 0.6, 'escuro', 0.6, 0.4),
    s(2, '1951', 69.2, 0.6, 'escuro', 0.5, 0.5),
    s(4, '1937', 6.3, 1.0, 'drop', 0.45, 0.3),
    s(4, '1944', 102.7, 0.6, 'escuro', 0.5, 0.4),
    # ── respiro (96-104): câmera lenta ──
    s(4, '1955', 4.55, 0.4, 'cine', 0.5, 0.28),
    s(4, '1960', 9.2, (0.9, 0.6), 'cine', 0.6, 0.3),
    # ── virada 2 e final (104-132) ──
    s(2, '1945', 26.7, 0.6, 'drop', 0.5, 0.55),
    s(2, '1954', 8.85, 1.0, 'estourado', 0.45, 0.3),
    s(1, '1944', 70.3, 1.0, 'drop', 0.5, 0.55),
    s(1, '1953', 1.5, 1.0, 'estourado', 0.4, 0.3),
    s(2, '1955', 40.95, 0.6, 'estourado', 0.45, 0.3),
    s(1, '1951', 32.6, 1.0, 'estourado', 0.55, 0.3),
    s(1, '1953', 37.0, 1.0, 'escuro', 0.45, 0.35),
    s(2, '1957', 1.6, 0.6, 'estourado', 0.45, 0.35),
    s(1, '1944', 60.2, 1.0, 'drop', 0.5, 0.55),
    s(1, '1954', 21.95, 0.8, 'escuro', 0.4, 0.5),
    s(2, '1939', 9.2, 1.0, 'drop', 0.4, 0.3),
    s(4, '1945', 23.4, 0.55, 'drop', 0.5, 0.3),
    s(4, '1940', 4.3, 0.8, 'escuro', 0.45, 0.25),
    s(4, '1940', 17.0, 0.45, 'escuro', 0.5, 0.3),
]
assert abs(sum(c['b'] for c in PLANO) - 132) < 1e-6, sum(c['b'] for c in PLANO)

def arquivo(clipe):
    return os.path.join(BRUTO, f'IMG_{clipe}.' + ('mov' if clipe == '3310' else 'MOV'))

def fps_de(clipe):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', arquivo(clipe)], capture_output=True, text=True).stdout.strip().strip(',')
    a, b = r.split('/')
    return int(a) / int(b)

def tempos(n, vel, antes=0, depois=0):
    # posição na fonte (s) de cada quadro de saída, com rampa suave de v0 a v1; antes/depois = alças na velocidade da borda
    v0, v1 = vel if isinstance(vel, tuple) else (vel, vel)
    u = (np.arange(n) + 0.5) / max(1, n)
    v = v0 + (v1 - v0) * u * u * (3 - 2 * u)
    meio = np.r_[0, np.cumsum(v)[:-1]] / FPS
    ini = np.arange(-antes, 0) * v0 / FPS
    fim = meio[-1] + np.arange(1, depois + 1) * v1 / FPS
    return np.r_[ini, meio, fim]

def ler(clipe, ini, n, vel, cor, w, h, antes=0, depois=0):
    fps = fps_de(clipe)
    ts = tempos(n, vel, antes, depois)
    base = max(0.0, ini + ts[0])
    idx = np.maximum(0, np.round((ini + ts - base) * fps)).astype(int)
    vf = f'scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},{GRADE[cor]},scale=in_color_matrix=bt709,format=bgr24'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-hwaccel', 'auto', '-ss', f'{base:.4f}', '-i', arquivo(clipe), '-vf', vf, '-fps_mode', 'passthrough',
                          '-frames:v', str(int(idx[-1]) + 1), '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    tam = w * h * 3
    atual, buf = -1, None
    for i in idx:
        while atual < i:
            d = p.stdout.read(tam)
            if len(d) < tam:
                break
            buf, atual = d, atual + 1
        assert buf is not None, (clipe, ini)
        yield np.frombuffer(buf, np.uint8).reshape(h, w, 3)
    p.stdout.close(); p.kill(); p.wait()

# preto e branco de contraste forte (vídeo de referência): preto fechado, luzes estourando
PB = np.clip(((np.arange(256) / 255.0) ** 1.12 - 0.5) * 1.45 + 0.49, 0, 1)
PB = (PB * 255).astype(np.uint8)

def planos(c, n, antes=0, depois=0):
    if 'split' not in c:
        yield from ler(c['clipe'], c['ini'], n, c['vel'], c['cor'], W, H, antes, depois)
        return
    h = H // 3
    fontes = [ler(cl, ini, n, 0.35 if j == 1 else 0.7, 'escuro', W, h, antes, depois) for j, (cl, ini) in enumerate(c['split'])]
    for trio in zip(*fontes):
        f = np.vstack(trio)
        for y0, y1 in ((0, h), (2 * h, H)):          # faixas de cima e de baixo em preto e branco; a do meio segue colorida
            f[y0:y1] = cv2.cvtColor(cv2.LUT(cv2.cvtColor(f[y0:y1], cv2.COLOR_BGR2GRAY), PB), cv2.COLOR_GRAY2BGR)
        f[h - 6:h + 6] = 0; f[2 * h - 6:2 * h + 6] = 0
        yield f

def meta():
    b, out = 0, []
    for i, c in enumerate(PLANO):
        out.append({'i': i, 'batida': b, 'q0': q(b), 'q1': q(b + c['b']), 'clipe': c.get('clipe', 'split'), 'fonte': c.get('ini', 0), 'foco': c['foco']})
        b += c['b']
    return out

# ── transições que seguem o movimento da câmera ──────────────────────────────────────────────────────────────────
# Cada emenda tem um tipo: ('pan', dx, dy) = as duas imagens andam juntas na direção (conteúdo), a que sai acelera e a que
# entra chega no embalo e vai parando; ('zin'|'zout') = o mesmo no zoom. A direção vem do movimento medido (movimento.json).
def emendas():
    mov = json.load(open(os.path.join(P, 'movimento.json')))
    mt = meta(); out = [None]
    for i in range(1, len(PLANO)):
        a, b = mov[i - 1]['fim'], mov[i]['ini']
        batida = mt[i]['batida']
        n = min(mt[i - 1]['q1'] - mt[i - 1]['q0'], mt[i]['q1'] - mt[i]['q0'])
        calmo = batida < 24 or 96 <= batida < 104
        h = 8 if calmo else 4
        h = max(2, min(h, n // 3))
        mag = lambda v: float(np.hypot(v[0], v[1]))
        zoom = a[2] if abs(a[2]) > abs(b[2]) else b[2]
        v = a if mag(a) >= 0.004 else b
        if batida in (32, 104):                          # virada: soco de zoom (o preto e o clarão são da peça)
            tipo, d = 'zin', (0, 0)
        elif abs(zoom) * 1.6 >= mag(v) and abs(zoom) >= 0.003:
            tipo, d = ('zin' if zoom > 0 else 'zout'), (0, 0)
        elif mag(v) >= 0.004:
            tipo = 'pan'
            d = (np.sign(v[0]), 0) if abs(v[0]) > abs(v[1]) else (0, np.sign(v[1]))
        else:                                            # as duas paradas: aproximação suave (calmo) ou giro de lado
            tipo, d = ('zin', (0, 0)) if calmo or i % 2 else ('pan', ((-1) ** (i // 2), 0))
        out.append({'tipo': tipo, 'd': d, 'h': h, 'forca': 0.45 if calmo else 1.0, 'seco': batida in (32, 104)})
    # abertura: a primeira cena vem se aproximando da mesa; a emenda continua a aproximação
    for i in range(1, len(PLANO)):                      # virada da caixa: corte seco na batida com soco de zoom
        if 24 < mt[i]['batida'] < 32:
            out[i] = {'tipo': 'zout', 'd': (0, 0), 'h': 2, 'forca': 0.55, 'seco': True, 'so_entrada': True}
    for i, (nome, h, par) in tz.ESPECIAIS.items():      # transições com o DJ e o cenário
        n = min(mt[i - 1]['q1'] - mt[i - 1]['q0'], mt[i]['q1'] - mt[i]['q0'])
        out[i] = {'tipo': 'esp', 'nome': nome, 'par': par, 'h': max(3, min(h, n // 2 - 1)), 'forca': 0, 'd': (0, 0), 'seco': False}
    return out

suave = lambda x: float(np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)))

def transforma(k, n, ent, sai):
    # (escala, dx, dy) do plano no quadro k (0..n-1; negativo ou >= n nas alças)
    esc, dx, dy = 1.0, 0.0, 0.0
    if ent:                                  # chega no embalo e desacelera (termina parado, sem tranco)
        dur = ent['h'] + min(22, n - ent['h'])
        r = (1 - np.clip((k + ent['h']) / dur, 0, 1)) ** 3
        f = ent['forca'] * r
        if ent['tipo'] == 'pan':
            dx -= ent['d'][0] * 0.16 * f; dy -= ent['d'][1] * 0.11 * f
        elif ent['tipo'] == 'zin':
            esc *= 1 + 0.20 * f
        elif ent['tipo'] == 'zout':
            esc *= 1 + 0.32 * f
    if sai and not sai.get('so_entrada'):    # acelera para fora, já puxando antes do corte
        dur = min(14, n - 1) + sai['h']
        r = np.clip((k - (n + sai['h'] - dur)) / dur, 0, 1) ** 3
        f = sai['forca'] * r
        if sai['tipo'] == 'pan':
            dx += sai['d'][0] * 0.16 * f; dy += sai['d'][1] * 0.11 * f
        elif sai['tipo'] == 'zin':
            esc *= 1 + 0.38 * f
        elif sai['tipo'] == 'zout':
            esc *= 1 + 0.18 * f
    return esc, dx, dy

def mover(img, atual, antes):
    # aplica o movimento com borrão (5 amostras entre o quadro anterior e este)
    e, dx, dy = atual
    vel = abs(dx - antes[1]) * W + abs(dy - antes[2]) * H + abs(e - antes[0]) * H / 2
    if abs(e - 1) < 1e-4 and abs(dx) * W < 0.5 and abs(dy) * H < 0.5 and vel < 2:
        return img
    am = 1 if vel < 12 else (3 if vel < 60 else 7)
    acc = None
    for j in range(am):
        u = 0 if am == 1 else j / (am - 1) * 0.8
        ee, x, y = [c + (p - c) * u for c, p in zip(atual, antes)]
        ee = max(ee, 1.0, 1 + 2 * abs(x), 1 + 2 * abs(y))
        M = np.float32([[ee, 0, (1 - ee) * W / 2 + x * W], [0, ee, (1 - ee) * H / 2 + y * H]])
        r = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        if am == 1:
            return r
        if acc is None:
            acc = r.astype(np.uint16)
        else:
            acc += r
    return (acc // am).astype(np.uint8)

# ── nome GABRIEL ALLVES ──────────────────────────────────────────────────────────────────────────────────────────
FONTE = os.path.join(RAIZ, 'public/fontes/anton-latin-400-normal.woff2')

def linha(txt, largura, espaco=0.0):
    # máscara (L) do texto com a largura pedida e espaçamento em fração do corpo
    f = ImageFont.truetype(FONTE, 500)
    w = sum(f.getlength(c) for c in txt) + espaco * 500 * (len(txt) - 1)
    im = Image.new('L', (int(w) + 100, 900), 0); d = ImageDraw.Draw(im); x = 50
    for c in txt:
        d.text((x, 100), c, font=f, fill=255); x += f.getlength(c) + espaco * 500
    im = im.crop(im.getbbox())
    return im.resize((int(largura), int(im.height * largura / im.width)), Image.LANCZOS)

def camada(itens):
    # itens: [(máscara, centro_x, topo_y)] -> (rgb, alfa) do texto branco com sombra suave
    m = Image.new('L', (W, H), 0)
    for im, cx, y in itens:
        m.paste(255, (int(cx - im.width / 2), int(y)), im)
    sombra = np.asarray(m.resize((W // 8, H // 8)).filter(ImageFilter.GaussianBlur(5)).resize((W, H)), np.float32) / 255 * 0.55
    return np.asarray(m, np.float32) / 255, sombra

def aplica(f, masc, sombra, op, pessoa=None):
    a, s = masc * op, sombra * op
    linhas = np.where((a.max(1) > 0.004) | (s.max(1) > 0.004))[0]
    if not len(linhas):
        return f
    y0, y1 = linhas[0], linhas[-1] + 1
    a, s = a[y0:y1], s[y0:y1]
    if pessoa is not None:
        livre = 1 - pessoa[y0:y1]
        a, s = a * livre, s * livre
    out = f.copy()
    r = out[y0:y1].astype(np.float32)
    r = r * (1 - s[..., None]) * (1 - a[..., None]) + np.array([252, 250, 250], np.float32) * a[..., None]
    out[y0:y1] = r.clip(0, 255).astype(np.uint8)
    return out

_cache = {}
def nome_atras(f, k):
    if 'atras' not in _cache:
        gab, allv = linha('GABRIEL', W * 0.50, 0.16), linha('ALLVES', W * 0.72, 0.01)
        base = int(H * 0.262)
        _cache['atras'] = (camada([(allv, W / 2, base - allv.height)]), camada([(gab, W / 2, base - allv.height - gab.height - 60)]))
    a = cv2.imread(os.path.join(RAIZ, f'out/trailer/alfa/{max(0, k)}.png'), 0)
    pessoa = np.zeros((H, W), np.float32)
    a = cv2.resize(a, (W, W), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255
    pessoa[CROP_Y:CROP_Y + W] = np.clip((a - 0.12) / 0.7, 0, 1)
    for n, (masc, sombra) in enumerate(_cache['atras']):
        u = suave((k - 2 - n * 4) / 9)
        if u <= 0:
            continue
        sobe = int((1 - u) ** 2 * 260)               # sobe de trás dele
        M = np.float32([[1, 0, 0], [0, 1, sobe]])
        f = aplica(f, cv2.warpAffine(masc, M, (W, H)), cv2.warpAffine(sombra, M, (W, H)), u, pessoa)
    return f

def nome_fim(f, k):
    if 'fim' not in _cache:
        gab, allv = linha('GABRIEL', W * 0.34, 0.45), linha('ALLVES', W * 0.66, 0.02)
        y = int(H * 0.715)
        traco = Image.new('L', (int(W * 0.66), 8), 255)
        _cache['fim'] = [camada([(gab, W / 2, y)]), camada([(traco, W / 2, y + gab.height + 40)]), camada([(allv, W / 2, y + gab.height + 90)])]
        _cache['veu'] = (np.clip((np.arange(H) / H - 0.55) / 0.35, 0, 1) * 0.6).astype(np.float32)[:, None, None]
    u = suave(k / 12)
    f = (f * (1 - _cache['veu'] * u)).astype(np.uint8)
    for n, (masc, sombra) in enumerate(_cache['fim']):
        u = suave((k - n * 4) / 10)
        if u > 0:
            M = np.float32([[1, 0, 0], [0, 1, (1 - u) * 60]])
            f = aplica(f, cv2.warpAffine(masc, M, (W, H)), cv2.warpAffine(sombra, M, (W, H)), u)
    return f

# ── legenda da abertura (estilo da referência: uma palavra no centro, larga e pesada, a imagem aparecendo por dentro) ───
LEGENDA = json.load(open(os.path.join(P, 'legenda.json'), encoding='utf-8'))
FONTE_LEG = os.path.join(RAIZ, 'public/fontes/montserrat-black.ttf')

def mascara_palavra(txt):
    if txt not in _cache:
        f = ImageFont.truetype(FONTE_LEG, 300); esp = -0.025 * 300
        larg = sum(f.getlength(c) for c in txt) + esp * (len(txt) - 1)
        im = Image.new('L', (int(larg) + 120, 560), 0); d = ImageDraw.Draw(im); x = 60
        for c in txt:
            d.text((x, 110), c, font=f, fill=255); x += f.getlength(c) + esp
        cap = f.getbbox('H'); cap = cap[3] - cap[1]
        caixa = im.getbbox(); im = im.crop(caixa)
        esc = 232 / cap                                   # mesma altura de letra em todas as palavras
        lw = int(im.width * esc * 1.14)                   # letra alargada
        if lw > W * 0.86:
            esc *= W * 0.86 / lw; lw = int(W * 0.86)
        _cache[txt] = np.asarray(im.resize((lw, int(im.height * esc)), Image.LANCZOS), np.float32) / 255
    return _cache[txt]

def legenda(f, t):
    p = next((p for p in LEGENDA if p['t'] <= t < p['fim']), None)
    if not p:
        return f
    a = mascara_palavra(p['txt'])
    h, w = a.shape
    x0, y0 = (W - w) // 2, (H - h) // 2
    out = f.copy()
    m = 60                                                # margem da sombra
    r = out[y0 - m:y0 + h + m, x0 - m:x0 + w + m].astype(np.float32)
    A = np.pad(a, m)
    sombra = cv2.GaussianBlur(A, (0, 0), 18)[..., None] * 0.4
    lum = np.clip((r @ np.array([0.11, 0.59, 0.30], np.float32) - 35) / 190, 0, 1)
    tinta = 250 - 30 * cv2.GaussianBlur(lum * (1.6 - 0.8 * lum), (0, 0), 3)        # o que está atrás marca a letra
    r = r * (1 - sombra)
    r = r * (1 - A[..., None]) + tinta[..., None] * A[..., None]
    out[y0 - m:y0 + h + m, x0 - m:x0 + w + m] = r.clip(0, 255).astype(np.uint8)
    return out

def quadros():
    E = emendas() + [None]
    mt = meta()
    cauda = []                                   # quadros já movidos do plano anterior, depois do corte
    for i, (c, m) in enumerate(zip(PLANO, mt)):
        n = m['q1'] - m['q0']
        ent, sai = E[i], E[i + 1]
        he = 0 if not ent or ent['seco'] else ent['h']
        hs = 0 if not sai or sai['seco'] else sai['h']
        nova = []
        antes = None
        rec_in = tz.Recorte() if ent and ent.get('nome') in tz.RECORTE_DE_QUEM_ENTRA else None
        rec_out = tz.Recorte() if sai and sai.get('nome') in tz.RECORTE_DE_QUEM_SAI else None
        for j, f in enumerate(planos(c, n, he, hs)):
            k = j - he
            if c.get('nome') == 'atras':
                f = nome_atras(f, min(k, n + ALCA_NOME - 1))
            tr = transforma(k, n, ent, sai)
            ant = antes or transforma(k - 1, n, ent, sai)
            r = mover(f, tr, ant)
            alfa = None                           # recorte do DJ só dentro da janela da transição
            if rec_in is not None and k < he:
                alfa = mover(rec_in(f), tr, ant)
            if rec_out is not None and k >= n - hs:
                alfa = mover(rec_out(f), tr, ant)
            antes = tr
            if ent and ent.get('so_entrada') and k < 2:      # piscada de luz em cada batida
                r = cv2.convertScaleAbs(r, alpha=(1.22, 1.08)[k], beta=(10, 3)[k])
            if k >= n - hs:
                nova.append((r, alfa))           # fim deste plano + alça: espera a mistura com o próximo
            elif k < he:                         # mistura com o plano anterior (cauda = [-he .. he) em torno do corte)
                a, alfa_a = cauda[k + he]
                if ent['tipo'] != 'esp':
                    u = suave((k + he + 0.5) / (2 * he)) if ent['tipo'] == 'esp' or ent['forca'] < 1 else float(np.clip((k + 0.5) / 2 + 0.5, 0, 1))
                    yield cv2.addWeighted(a, 1 - u, r, u, 0)
                else:
                    u = (k + he + 0.5) / (2 * he)
                    extra = (alfa,) if ent['nome'] in tz.RECORTE_DE_QUEM_ENTRA else (alfa_a,) if ent['nome'] in tz.RECORTE_DE_QUEM_SAI else ent['par']
                    yield tz.FUNCOES[ent['nome']](a, r, u, *extra)
            elif k >= 0:
                yield r
        cauda = nova

def folha():
    # um quadro do meio de cada plano, para conferir antes de codificar
    tmp = os.path.join(RAIZ, 'out/trailer/folha'); os.makedirs(tmp, exist_ok=True)
    for i, c in enumerate(PLANO):
        cl, ini = (c['split'][0] if 'split' in c else (c['clipe'], c['ini']))
        v = c.get('vel', 0.7); v = sum(v) / 2 if isinstance(v, tuple) else v
        meio = ini + v * c['b'] * T / 2
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{meio:.3f}', '-i', arquivo(cl), '-frames:v', '1', '-vf',
                        f'scale=216:384,{GRADE[c["cor"]]}', os.path.join(tmp, f'{i:03d}.jpg')], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(tmp, '%03d.jpg'), '-vf', 'tile=10x6', '-frames:v', '1', os.path.join(RAIZ, 'out/trailer/folha.jpg')], check=True)

if __name__ == '__main__':
    json.dump({'quadros': q(132), 'cortes': meta()}, open(os.path.join(P, 'cortes.json'), 'w'), separators=(',', ':'))
    if '--folha' in sys.argv:
        folha(); sys.exit()
    aud = ['-i', MIX]
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', *aud,
                            '-map', '0:v', '-map', '1:a', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                            '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '0', '-g', '15', '-bf', '0',
                            '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '320k',
                            '-movflags', '+faststart', SAIDA + '.novo.mp4'], stdin=subprocess.PIPE)
    total = 0
    for f in quadros():
        if total < q(32) and not q(20) <= total < q(24):   # legenda só na abertura; some enquanto a logo está na tela
            f = legenda(f, total / 30)
        if total >= q(120):                      # assinatura final: parada por cima, não anda com as transições
            f = nome_fim(f, total - q(120))
        enc.stdin.write(f.tobytes()); total += 1
        if total % 200 == 0:
            print(total, flush=True)
    enc.stdin.close(); enc.wait()
    print('quadros', total)
    assert total == q(132), total
    assert enc.returncode == 0
    import time
    for _ in range(30):                     # o Studio pode estar lendo o arquivo antigo: tenta de novo
        try:
            os.replace(SAIDA + '.novo.mp4', SAIDA); break
        except PermissionError:
            time.sleep(5)
    else:
        sys.exit('video novo pronto em ' + SAIDA + '.novo.mp4, mas o antigo está aberto: troque quando o Studio soltar')
