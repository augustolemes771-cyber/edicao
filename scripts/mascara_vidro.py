# Máscara de quem RESPONDE sem o COPO DE VIDRO (02/12, proposta D7; lógica do entrada/reeditar0212/oclusao-vidro.py, fe-2311-ad01).
# A máscara RVM pega o copo de vidro inteiro: com a oclusão no grafo do duplas-lado.py ("mascaraR"), o cenário de quem responde
# (cadeira vermelha, cafeteira preta) aparece PELO COPO em cima da roupa de quem pergunta. Aqui a silhueta deixa de ocluir onde o
# quadro é igual ao FUNDO dela (placa = mediana dos quadros de cada tomada) e esse fundo não é parede: ali o vidro "vê" através.
#
# OPT-IN e POR CENÁRIO: limiar, zona e cores (escuro/vermelho = "não parede"; y > 980, x > 700) são da cozinha da Fernanda. Só use
# quando a folha mostrar o cenário aparecendo pelo copo; rode SEMPRE com --stats e leia um still. Em cenário diferente (parede bege,
# planta atrás do copo) ajuste --zona/--limiar, ou não use: pode furar a roupa de quem responde.
#
# Uso (venv-recorte ou python do sistema com opencv):
#   python scripts/mascara_vidro.py public/projetos/mk-<p>r --config <duplas.json> [--limiar 0.14] [--zona 700,980] [--stats] [--stats-json f]
#   python scripts/mascara_vidro.py public/projetos/mk-<p>r --fonte <original> --tomadas a-b,c-d   (sem config)
# Lê mk-<p>r/mascara.mp4 (crua, que fica intacta para o --stats de contato e para recalibrar sem refazer o RVM) e o vídeo dela:
# mk-<p>r/mascara.json (máscara feita com mascara_rvm.py --fonte/--trechos) ou mk-<p>r/bruto.mov (+ "mascaraRDe" do config).
# Grava mk-<p>r/mascara-vidro.mp4 (mesma linha do tempo da crua; com mascara.json copia como mascara-vidro.json). No config:
# "mascaraR": "public/projetos/mk-<p>r/mascara-vidro.mp4". Tomadas = [início do idleR (ou da resposta), fim da resposta] de cada par
# (nunca a mediana do arquivo inteiro: a própria pessoa entraria na placa e abriria buraco na roupa dela).
import json, os, shutil, subprocess, sys
import cv2, numpy as np

a = sys.argv[1:]
if not a or a[0].startswith('--'): sys.exit(__doc__ if __doc__ else 'leia o cabeçalho do script')
pasta = a[0].rstrip('/\\')
opc = lambda n, p=None: a[a.index(n) + 1] if n in a else p
LIMIAR = float(opc('--limiar', 0.14))
XZONA, YZONA = (int(v) for v in opc('--zona', '700,980').split(','))
STATS = '--stats' in a
cfg = json.load(open(opc('--config'), encoding='utf8')) if opc('--config') else {}

mascara = os.path.join(pasta, 'mascara.mp4')
info_f = os.path.join(pasta, 'mascara.json')
info = json.load(open(info_f, encoding='utf-8')) if os.path.exists(info_f) else None
fonte = opc('--fonte') or (info or {}).get('fonte') or cfg.get('fonteR')
if not fonte: sys.exit('sem vídeo de quem responde: --fonte <original> ou --config')

# tempo da máscara (quadro j) -> tempo do ORIGINAL
if info and info.get('trechos'):
    tabela = []; off = 0
    for x, y in info['trechos']:
        n = int(round((y - x) * 30)); tabela.append((off, off + n, x)); off += n
    def t_orig(j):
        for j0, j1, x in tabela:
            if j0 <= j < j1: return x + (j - j0) / 30
        return None
    video, t_video = fonte, None
else:
    de = cfg.get('mascaraRDe', 0.0)
    t_orig = lambda j: de + j / 30
    video = os.path.join(pasta, 'bruto.mov') if os.path.exists(os.path.join(pasta, 'bruto.mov')) else fonte
    t_video = (lambda t: t - de) if video != fonte else None

if opc('--tomadas'):
    tomadas = [tuple(float(v) for v in t.split('-')) for t in opc('--tomadas').split(',')]
elif cfg.get('pares'):
    tomadas = []
    for par in cfg['pares']:
        idle = par.get('idleR') or []
        if idle and isinstance(idle[0], (int, float)): idle = [idle]
        tomadas.append((min([x for x, _ in idle] + [par['r'][0]]), par['r'][1]))
else:
    sys.exit('dê as tomadas: --config <duplas.json> ou --tomadas a-b,c-d (nunca a mediana do arquivo inteiro)')


class Leitor:
    """Lê o vídeo EM SEQUÊNCIA (sem CAP_PROP_POS_FRAMES, que erra o quadro) e devolve o quadro do instante t (t crescente)."""
    def __init__(self, f):
        self.c = cv2.VideoCapture(f); self.fps = self.c.get(cv2.CAP_PROP_FPS) or 30; self.k = -1; self.q = None

    def em(self, t):
        alvo = int(round(t * self.fps))
        if alvo < self.k: self.c.set(cv2.CAP_PROP_POS_FRAMES, max(0, alvo)); self.k = alvo - 1  # só se voltar no tempo
        while self.k < alvo:
            ok, q = self.c.read()
            if not ok: break
            self.k += 1; self.q = q
        return cv2.resize(self.q, (1080, 1920), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


# placa por tomada (mediana a cada 0,2 s) e zona "não parede": escuro ou vermelho (funções iguais às do oclusao-vidro.py)
placas = []
lp = Leitor(fonte)
for x, y in sorted(tomadas):
    P = np.median(np.stack([lp.em(t) for t in np.arange(x, y, 0.2)]), axis=0)
    br = P.mean(2); verm = P[:, :, 2] - np.maximum(P[:, :, 0], P[:, :, 1])
    zona = ((br < 0.55) | (verm > 0.15)).astype(np.uint8)
    zona[:YZONA] = 0; zona[:, :XZONA] = 0
    zona = cv2.morphologyEx(zona, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
    escura = cv2.dilate(((br < 0.3).astype(np.uint8) * zona), np.ones((15, 15), np.uint8))
    placas.append((x, y, P, zona, escura))
    print(f'placa {x:.2f}-{y:.2f}: zona não-parede {zona.mean():.1%}')
ABRE = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)); FECHA = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))


def placa_de(tr):
    for x, y, P, z, e in placas:
        if x - 0.5 <= tr <= y + 0.5: return P, z, e
    return None


def ve(F, P, zona, escura):
    dif = np.abs(F - P).mean(2)
    cor = (F[:, :, 2] - np.maximum(F[:, :, 0], F[:, :, 1]) > 0.25) | ((F.mean(2) < 0.22) & (escura > 0))
    v = (((dif < LIMIAR) | cor) & (zona > 0)).astype(np.uint8)
    v = cv2.morphologyEx(v, cv2.MORPH_OPEN, ABRE)
    v = cv2.morphologyEx(v, cv2.MORPH_CLOSE, FECHA)
    return cv2.GaussianBlur(cv2.dilate(v, np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 2)


saida = os.path.join(pasta, 'mascara-vidro.mp4')
cm = cv2.VideoCapture(mascara); lv = Leitor(video)
ff = None if STATS else subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '1080x1920', '-r', '30',
                                          '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', saida],
                                         stdin=subprocess.PIPE)
j = 0; vidro = []
while True:
    ok, m = cm.read()
    if not ok: break
    r = cv2.resize(m, (1080, 1920))[:, :, 0].astype(np.float32) / 255
    tr = t_orig(j); pz = placa_de(tr) if tr is not None else None
    if pz:
        v = ve(lv.em(t_video(tr) if t_video else tr), *pz)
        r = r * (1 - np.clip(v, 0, 1))
        vidro.append((round(tr, 2), float(v.sum() / 1000)))
    if ff: ff.stdin.write((r * 255).clip(0, 255).astype(np.uint8).tobytes())
    j += 1
if ff:
    ff.stdin.close(); ff.wait()
    if info: shutil.copy(info_f, os.path.join(pasta, 'mascara-vidro.json'))
    print(f'{saida}: {j} quadros (crua intacta em {mascara})')
if opc('--stats-json'): json.dump(vidro, open(opc('--stats-json'), 'w'))  # [[tempo do original, kpx], ...]
if vidro:
    print('vidro (kpx) maiores [tempo do original, kpx]:', sorted(vidro, key=lambda p: -p[1])[:8])
else:
    print('nenhum quadro dentro das tomadas: confira --config/--tomadas')
