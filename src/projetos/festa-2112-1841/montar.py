# Vídeo base do trailer (grade de 135 BPM, 132 batidas = 1760 quadros): cortes, rampas de velocidade e cor.
# Uso: python src/projetos/festa-2112-1841/montar.py [--folha]   (o áudio vem de mix.py)
import json, os, subprocess, sys
import numpy as np
P = os.path.dirname(os.path.abspath(__file__))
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
    s(3, '1944', 12.0, 1.0, 'cine'),
    s(2, '1951', 11.9, 0.5, 'estourado', 0.4, 0.45),
    s(2, '1944', 64.1, 1.0, 'cine'),
    s(4, '1953', 11.7, 0.45, 'estourado', 0.45, 0.3),
    s(4, '1937', 8.6, 0.4, 'cine', 0.35, 0.35),
    # ── subida (24-32): cortes cada vez mais curtos e vácuo ──
    s(2, '1938', 5.0, (0.6, 1.8), 'drop', 0.5, 0.55),
    s(1, '1954', 6.2, 1.0, 'estourado'),
    s(1, '1943', 45.2, 1.0, 'escuro'),
    s(1, '1939', 13.4, 1.0, 'drop', 0.5, 0.6),
    s(1, '1937', 5.4, 1.0, 'drop', 0.4, 0.3),
    s(0.5, '1944', 72.2, 1.0, 'drop'),
    s(0.5, '1950', 19.1, 1.0, 'escuro'),
    s(1, '1953', 17.8, (0.3, 0.05), 'estourado', 0.4, 0.3),
    # ── virada 1 (32-64) ──
    dict(s(8, '1940', 0.25, 1.0, 'escuro', 0.45, 0.3), nome='atras'),          # nome 3D atrás dele
    s(2, '1960', 4.8, 1.0, 'estourado', 0.5, 0.3),
    s(1, '1958', 40.0, 1.0, 'drop', 0.5, 0.6),
    s(1, '1955', 55.0, 1.0, 'escuro', 0.55, 0.3),
    s(2, '1938', 10.0, 1.0, 'drop', 0.4, 0.3),
    s(2, '1956', 30.6, 1.0, 'escuro', 0.45, 0.6),
    s(2, '1954', 7.3, (2.0, 0.35), 'estourado', 0.45, 0.3),
    s(1, '1958', 8.9, 1.0, 'estourado', 0.45, 0.55),
    s(1, '1951', 57.6, 1.0, 'estourado', 0.5, 0.3),
    s(4, '1944', 0.9, (1.6, 0.5), 'drop', 0.45, 0.28),
    s(1, '1956', 4.1, 1.0, 'escuro'),
    s(1, '1944', 78.3, 1.0, 'drop', 0.5, 0.6),
    s(2, '1956', 25.4, 1.0, 'estourado', 0.45, 0.28),
    s(4, '1943', 46.6, (1.2, 0.6), 'escuro', 0.5, 0.6),
    # ── galera (64-96) ──
    s(4, '1944', 11.0, 1.0, 'escuro'),
    s(2, '1955', 53.2, 1.0, 'escuro', 0.5, 0.3),
    s(2, '1950', 23.0, 0.7, 'escuro'),
    s(2, '1948', 13.4, 1.0, 'estourado'),
    s(2, '1954', 4.9, 0.8, 'estourado', 0.55, 0.2),
    split(4, ('1955', 19.6), ('1943', 14.2), ('1948', 14.4)),
    s(4, '1939', 28.2, (0.6, 1.5), 'drop', 0.4, 0.4),
    s(2, '1959', 31.0, 0.6, 'escuro', 0.6, 0.4),
    s(2, '1959', 34.0, 0.7, 'escuro', 0.4, 0.45),
    s(4, '1937', 6.3, 1.0, 'drop', 0.45, 0.3),
    s(4, '1955', 20.4, (0.5, 1.4), 'escuro', 0.5, 0.35),
    # ── respiro (96-104): câmera lenta ──
    s(4, '1955', 3.5, 0.4, 'cine', 0.5, 0.28),
    s(4, '1960', 9.2, (0.5, 0.2), 'cine', 0.6, 0.3),
    # ── virada 2 e final (104-132) ──
    s(2, '1937', 52.6, 1.0, 'drop', 0.5, 0.6),
    s(2, '1954', 8.4, 1.0, 'estourado', 0.45, 0.3),
    s(1, '1944', 70.3, 1.0, 'drop', 0.5, 0.55),
    s(1, '1954', 1.6, 1.0, 'estourado', 0.55, 0.2),
    s(2, '1955', 41.8, 0.8, 'estourado', 0.45, 0.3),
    s(1, '1951', 32.6, 1.0, 'estourado', 0.55, 0.3),
    s(1, '1948', 19.3, 1.0, 'escuro', 0.6, 0.5),
    s(2, '1956', 27.0, 1.0, 'estourado', 0.45, 0.28),
    s(1, '1944', 60.2, 1.0, 'drop', 0.5, 0.55),
    s(1, '1955', 28.4, 1.0, 'escuro', 0.5, 0.55),
    s(2, '1939', 9.2, 1.0, 'drop', 0.4, 0.3),
    s(4, '1945', 22.8, 1.0, 'drop', 0.5, 0.3),
    s(4, '1940', 4.3, 0.8, 'escuro', 0.45, 0.25),
    s(4, '1960', 5.9, 0.45, 'estourado', 0.5, 0.28),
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
    vf = f'scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},{GRADE[cor]},format=bgr24'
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

def planos(c, n, antes=0, depois=0):
    if 'split' not in c:
        yield from ler(c['clipe'], c['ini'], n, c['vel'], c['cor'], W, H, antes, depois)
        return
    h = H // 3
    fontes = [ler(cl, ini, n, 0.7, 'escuro', W, h, antes, depois) for cl, ini in c['split']]
    for trio in zip(*fontes):
        f = np.vstack(trio)
        f[h - 6:h + 6] = 0; f[2 * h - 6:2 * h + 6] = 0
        yield f

def meta():
    b, out = 0, []
    for i, c in enumerate(PLANO):
        out.append({'i': i, 'batida': b, 'q0': q(b), 'q1': q(b + c['b']), 'clipe': c.get('clipe', 'split'), 'fonte': c.get('ini', 0), 'foco': c['foco']})
        b += c['b']
    return out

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
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', '30', '-i', '-', *aud,
                            '-map', '0:v', '-map', '1:a', '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '0', '-g', '15', '-bf', '0',
                            '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '320k',
                            '-movflags', '+faststart', SAIDA], stdin=subprocess.PIPE)
    total = 0
    for c, m in zip(PLANO, meta()):
        k = 0
        for f in planos(c, m['q1'] - m['q0']):
            enc.stdin.write(f); k += 1
        total += k
        assert k == m['q1'] - m['q0'], (m, k)
        print(m['i'], m['clipe'], k, flush=True)
    enc.stdin.close(); enc.wait()
    print('quadros', total)
