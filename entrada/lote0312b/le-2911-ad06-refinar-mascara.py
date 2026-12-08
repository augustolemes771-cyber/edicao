# Refina a máscara RVM de quem PERGUNTA no le-2911-ad06 (07/12, reprovação do verificador: pedaços da cadeira gamer verde/preta
# flutuando junto da mão e mão semitransparente com o verde da cadeira através dela, 5,2-6,2 s e 19,8-20,3 s do final).
# Causa: na tomada de quem pergunta a mão gesticula (e segura) a cadeira vazia; o RVM ora pega pedaços da cadeira como pessoa,
# ora perde a mão rápida. Correção sem IA, só dentro da ZONA DA CADEIRA (silhueta da cadeira nas placas de cada tomada + verde
# do próprio quadro, dilatada): tira o que é cadeira (verde-limão ou couro preto sem saturação) e firma o que é pele/manga
# vermelha (alfa cheio onde o RVM viu pelo menos um pouco de gente por perto). Fora da zona a máscara fica igual à do RVM.
# 08/12 (le-2911-ad06, nova edição): cópia adaptada para a máscara ALINHADA desde o quadro 0 (mk-le-2911-ad06qe = hflip do RVM
# do orig.mov 0-49,5 s, um trecho só) -> mk-le-2911-ad06qf; placa escolhida pelo tempo do quadro (tomada).
# Uso antigo: python entrada/reeditar0712/refinar-mascara-le-2911-ad06.py [--quadros j1,j2,...]   (sem --quadros = máscara inteira)
#   lê  public/projetos/mk-le-2911-ad06e/{mascara.mp4,mascara.json} e a fonte espelhada do json
#   grava public/projetos/mk-le-2911-ad06f/{mascara.mp4,mascara.json}; com --quadros grava só prévias em out/teste/
import cv2, json, numpy as np, os, subprocess, sys

RAIZ = r'C:/Users/vanus/edicao-painel'
# --r: máscara de quem RESPONDE (mk-le-2911-ad06r -> mk-le-2911-ad06rf): a oclusão do saiEntra desenha quem responde POR CIMA do
# recorte com essa máscara dilatada; a cadeira dela que o RVM pegou cobria a mão de quem pergunta (mão "some", cadeira flutua)
QUEM_R = '--r' in sys.argv
ENT = RAIZ + ('/public/projetos/mk-le-2911-ad06r' if QUEM_R else '/public/projetos/mk-le-2911-ad06qe')
SAI = RAIZ + ('/public/projetos/mk-le-2911-ad06rf' if QUEM_R else '/public/projetos/mk-le-2911-ad06qf')
W, H = 1080, 1920
info = json.load(open(ENT + '/mascara.json', encoding='utf8'))
FONTE = RAIZ + '/' + info['fonte']
# placas (segundo do original em que a cadeira está livre), uma por trecho/tomada
PLACAS = [5.3, 17.3, 30.4, 43.8]


def ler(t, src=FONTE):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.4f}', '-i', src, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'],
                       capture_output=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(H, W, 3).copy()


def verde(bgr):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # verde-limão e o oliva da sombra embaixo da mão (H 21-37, S > 100) — pele/cabelo dela têm H <= 20
    return (((h >= 28) & (h <= 85) & (s >= 80) & (v >= 30)) | ((h >= 21) & (h < 28) & (s >= 110) & (v >= 25) & (v <= 200))).astype(np.uint8)


def couro(bgr):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    s, v = hsv[..., 1], hsv[..., 2]
    # couro cinza brilhante da cadeira: quase sem saturação (S 15-30, V 85-180); cabelo castanho tem S > 60, unha preta V < 45
    # + preto fosco das laterais (V < 45, S < 90): as unhas pretas ficam protegidas pelo fechamento da pele (gente) em refinar()
    return (((s < 48) & (v >= 45) & (v <= 215)) | ((v < 45) & (s < 90))).astype(np.uint8)


def pele_ou_manga(bgr):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    pele = ((h <= 20) | (h >= 170)) & (s >= 65) & (s <= 170) & (v >= 120)   # parede bege tem S < 64: não conta como pele
    manga = ((h <= 8) | (h >= 165)) & (s >= 120) & (v >= 45)
    return (pele | manga).astype(np.uint8)


def zona_da_placa(placa):
    """silhueta da cadeira na placa: verde + couro preto entre os verdes (casco convexo dos componentes verdes grandes)."""
    g = verde(placa)
    n, lab, st, _ = cv2.connectedComponentsWithStats(g, 8)
    z = np.zeros_like(g)
    pts = [np.column_stack(np.where(lab == i))[:, ::-1] for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 3000]
    if pts:
        hull = cv2.convexHull(np.concatenate(pts).astype(np.int32))
        cv2.fillConvexPoly(z, hull, 1)
    return z


K = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def refinar(bgr, alfa, zona_placa):
    a = alfa.astype(np.float32) / 255
    zona = cv2.dilate(np.maximum(zona_placa, cv2.dilate(verde(bgr), K(25))), K(40))
    # couro cinza/preto só bem em cima da cadeira (placa sem dilatar + verde do quadro): mechas grisalhas do cabelo ficam fora
    zona_couro = np.maximum(zona_placa, cv2.dilate(verde(bgr), K(28)))
    cadeira = (verde(bgr) & zona) | (couro(bgr) & zona_couro)
    # gente forte: pele/manga perto de onde o RVM viu gente (a mão rápida fica com alfa baixo, mas não zero)
    perto = cv2.dilate((a > 0.06).astype(np.uint8), K(18))
    gente = pele_ou_manga(bgr) & perto & zona
    gente = cv2.morphologyEx(gente, cv2.MORPH_CLOSE, K(15))          # unhas pretas e vãos pequenos dentro da mão
    cad = cadeira & (1 - gente)
    cad = cv2.morphologyEx(cad, cv2.MORPH_OPEN, K(2))
    a2 = a.copy()
    a2[cad > 0] = 0
    a2 = np.maximum(a2, gente.astype(np.float32) * (zona > 0))
    # bordas suaves só dentro da zona; fora fica o RVM intacto
    b = cv2.GaussianBlur(a2, (0, 0), 1.6)
    zs = cv2.GaussianBlur(zona.astype(np.float32), (0, 0), 6)
    a3 = zs * b + (1 - zs) * a
    # fecha furinhos (< 600 px) dentro da pessoa (mecha clara do cabelo, reflexo na mão)
    fur = (a3 < 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fur, 4)
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar < 600 and x > 0 and y > 0 and x + w < W and y + h < H: a3[lab == i] = np.maximum(a3[lab == i], 0.9)
    # tira ilhas soltas (pedaço de cadeira que sobrou longe do corpo)
    m = (a3 > 0.3).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 2:
        maior = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        for i in range(1, n):
            if i != maior and st[i, cv2.CC_STAT_AREA] < 25000:
                ilha = lab == i
                if (zona[ilha] > 0).mean() > 0.5: a3[ilha] = 0
    return np.clip(a3 * 255, 0, 255).astype(np.uint8), zona


LIM = [11.3, 22.2, 36.0, 1e9]  # tomadas: placa k vale até LIM[k] s


def placa_de(t):
    return next(k for k, l in enumerate(LIM) if t < l)


def trecho_de(j):
    if len(info['trechos']) == 1: return placa_de(info['trechos'][0][0] + j / 30), info['trechos'][0][0] + j / 30
    off = 0
    for k, (a, b) in enumerate(info['trechos']):
        nq = int(round((b - a) * 30))
        if j < off + nq: return k, a + (j - off) / 30
        off += nq
    raise ValueError(j)


if QUEM_R:  # cadeira atrás dela: zona só pelo verde do próprio quadro (a placa vazia não vale, ela está sentada)
    zonas = [np.zeros((H, W), np.uint8)] * len(info['trechos'])
else:
    placas = [cv2.flip(ler(t, RAIZ + '/public/projetos/le-2911-ad06/orig.mov'), 1) for t in PLACAS]
    zonas = [zona_da_placa(p) for p in placas]

if '--quadros' in sys.argv:
    js = [int(x) for x in sys.argv[sys.argv.index('--quadros') + 1].split(',')]
    os.makedirs(RAIZ + '/out/teste', exist_ok=True)
    cap = cv2.VideoCapture(ENT + '/mascara.mp4')
    for j in js:
        # quadro exato da máscara (CAP_PROP_POS_FRAMES erra o quadro em mp4)
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', ENT + '/mascara.mp4', '-vf', f'select=eq(n\,{j})', '-frames:v', '1',
                            '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True)
        al = np.frombuffer(r.stdout, np.uint8).reshape(H, W).copy()
        k, t = trecho_de(j); bgr = ler(t)
        a2, zona = refinar(bgr, al, zonas[k])
        mag = np.full_like(bgr, (255, 0, 255))
        comp = lambda A: (bgr * (A[..., None] / 255.) + mag * (1 - A[..., None] / 255.)).astype(np.uint8)
        z = bgr.copy(); z[zona > 0] = (z[zona > 0] * 0.6 + np.array([0, 0, 255]) * 0.4).astype(np.uint8)
        lado = np.hstack([cv2.resize(x, (360, 640)) for x in (z, comp(al), comp(a2))])
        cv2.imwrite(RAIZ + f'/out/teste/le-2911-ad06-refino{"r" if QUEM_R else ""}-{j}.jpg', lado)
        print(j, 'trecho', k, 't', round(t, 3), '->', f'out/teste/refino-ad06-{j}.jpg')
    sys.exit(0)

os.makedirs(SAI, exist_ok=True)
cap = cv2.VideoCapture(ENT + '/mascara.mp4')
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                       '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', SAI + '/mascara.mp4'], stdin=subprocess.PIPE)
j = 0
for k, (a, b) in enumerate(info['trechos']):
    nq = int(round((b - a) * 30))
    src = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{a:.4f}', '-i', FONTE, '-frames:v', str(nq), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'],
                           stdout=subprocess.PIPE)
    for i in range(nq):
        buf = src.stdout.read(W * H * 3)
        ok, mq = cap.read()
        if not ok: break
        al = mq[..., 0]
        if len(buf) < W * H * 3: a2 = al
        else: a2, _ = refinar(np.frombuffer(buf, np.uint8).reshape(H, W, 3), al, zonas[placa_de(a + i / 30)])
        ff.stdin.write(a2.tobytes()); j += 1
    src.stdout.close(); src.wait()
    print('trecho', k, 'ok', j, 'quadros', flush=True)
ff.stdin.close(); ff.wait()
json.dump(dict(info, refinada='entrada/lote0312b/le-2911-ad06-refinar-mascara.py (zona da cadeira, sem IA)'),
          open(SAI + '/mascara.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('máscara refinada:', j, 'quadros ->', SAI + '/mascara.mp4')
