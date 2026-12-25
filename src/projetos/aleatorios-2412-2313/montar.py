# Monta public/projetos/aleatorios-2412-2313/video.mp4: cortes na batida, speed ramps (PCHIP + interpolação de quadros
# nos trechos lentos), HDR do iPhone -> SDR, e a mixagem (Flexiona Toma Toma + gritos do próprio vídeo).
# Uso: python src/projetos/aleatorios-2412-2313/montar.py   (precisa dos brutos e da música na pasta do projeto)
import json, os, subprocess, sys, wave
import numpy as np
from scipy.interpolate import PchipInterpolator
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ceu import bonito

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
P = os.path.join(RAIZ, 'public', 'projetos', 'aleatorios-2412-2313')
FPS, W, H, SR = 30, 1080, 1920, 48000
BEAT = 60 / 130
DROP = 214 / 30                      # quadro 214: a batida entra (29,495 s da música)
INI_MUSICA = 29.495 - DROP
b = lambda n: DROP + n * BEAT
TONEMAP = ('zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,'
           'zscale=t=bt709:m=bt709:r=tv,format=yuv420p')

def S(clip, *kf, batida=True):
    return (clip, [((b(t) if batida else t), s) for t, s in kf])

SEGS = [
    # suspense
    S(3139, (0, .10), (2.3, 2.40), batida=False),
    S(2710, (2.3, .70), (3.9, 2.30), batida=False),
    S(3352, (3.9, 27.0), (5.2, 28.2), batida=False),
    S(3349, (5.2, 2.70), (DROP, 3.55), batida=False),      # o peixe estourando perto da isca, em câmera lenta
    # fisgadas: a LINHA ESTICA e faz o rastro em cima de um "toma" (batidas 0, 4, 8, 12, 16, 20, 26);
    # logo depois a passagem do lago para a pessoa é acelerada (curva de velocidade)
    S(3349, (0, 3.55), (.5, 3.72), (1.3, 4.20), (3, 5.00)),
    S(3338, (3, 1.55), (4, 2.15), (4.4, 2.35), (5.1, 3.05), (7, 3.90)),
    S(3351, (7, 3.10), (8, 3.62), (8.5, 3.76), (9.2, 4.90), (11, 5.60)),
    S(2841, (11, 3.05), (12, 3.60), (15, 4.20)),
    S(3339, (15, 5.35), (16, 5.85), (16.4, 6.05), (17, 6.45), (19, 7.80)),
    S(3139, (19, 6.60), (20, 7.05), (20.5, 7.35), (21.2, 8.35), (25, 10.90)),
    S(3352, (25, 3.40), (26, 3.70), (27, 4.00), (28, 4.15), (30, 6.00)),
    # daqui para a frente (20 s em diante) igual à 1ª prévia, aprovada pelo usuário: não mexer
    S(3338, (30, 1.60), (31, 1.88)),
    S(3351, (31, 3.15), (32, 3.60)),
    S(3139, (32, 10.00), (33, 10.45)),
    S(3349, (33, 3.55), (34, 4.00)),
    S(3339, (34, 6.55), (35, 7.05)),
    S(3338, (35, 3.20), (36, 3.75)),
    # fecho: a comemoração em tempo real
    S(3352, (36, 33.80), (46, 33.80 + 10 * BEAT)),
]
TOTAL = b(46)
# vozes: (clipe, de, ate, instante no vídeo, ganho alvo de pico)
VOZES = [
    (3139, 0.35, 2.15, 5.25, .80),
    (2841, 4.55, 5.90, b(11), .85),
    (3139, 10.20, 11.60, b(23), .85),
    (3352, 33.85, 38.40, b(36) + .05, .90),
]
bruto = lambda c: os.path.join(P, 'brutos', f'IMG_{c}.mov')

def quadros(clip, de, ate, fps_src):
    vf = f'scale={W}:{H}:flags=lanczos,{TONEMAP}'
    if fps_src: vf += f',minterpolate=fps={fps_src}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'
    else: vf += ',fps=60'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{de:.3f}', '-t', f'{ate - de:.3f}', '-i', bruto(clip), '-an',
                        '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], capture_output=True, check=True)
    n = W * H * 3 // 2
    return [r.stdout[i:i + n] for i in range(0, len(r.stdout) - n + 1, n)], (fps_src or 60)

def audio(path, de=None, dur=None, stream=None):
    cmd = ['ffmpeg', '-v', 'error']
    if de is not None: cmd += ['-ss', f'{de:.3f}', '-t', f'{dur:.3f}']
    cmd += ['-i', path]
    if stream is not None: cmd += ['-map', f'0:a:{stream}']
    cmd += ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()

def mixar(destino):
    n = int(round(TOTAL * SR))
    m = audio(os.path.join(P, 'musica', 'flexiona.wav'), INI_MUSICA, TOTAL)[:n]
    m = np.pad(m, ((0, n - len(m)), (0, 0)))
    t = np.arange(n) / SR
    ganho = np.interp(t, [0, .25, DROP - .12, DROP, TOTAL - .6, TOTAL], [0, 1.25, 1.25, .95, .95, 0])
    voz = np.zeros((n, 2), np.float32)
    for clip, de, ate, em, pico in VOZES:
        v = audio(bruto(clip), de, ate - de, stream=0 if clip == 2710 else 1)
        v *= min(12.0, pico / max(1e-4, np.percentile(np.abs(v), 99.5)))
        f = int(.04 * SR)
        v[:f] *= np.linspace(0, 1, f)[:, None]; v[-f:] *= np.linspace(1, 0, f)[:, None]
        i = int(em * SR); k = min(len(v), n - i)
        voz[i:i + k] += v[:k]
        ini, fim = em, em + k / SR
        ganho *= np.interp(t, [ini - .12, ini, fim, fim + .15], [1, .45, .45, 1])
    x = m * ganho[:, None] + voz
    x = np.tanh(x * 1.05) / 1.05
    with wave.open(destino, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

def main():
    wav = os.path.join(P, 'musica', '_mix.wav')
    mixar(wav)
    if '--so-audio' in sys.argv:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(P, 'video.mp4'), '-i', wav, '-map', '0:v', '-map', '1:a',
                        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', os.path.join(P, '_novo.mp4')], check=True)
        os.replace(os.path.join(P, '_novo.mp4'), os.path.join(P, 'video.mp4')); return
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-i', wav, '-c:v', 'h264_nvenc', '-preset', 'p6', '-rc', 'vbr', '-cq', '19', '-b:v', '0',
                            '-g', '15', '-bf', '0', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                            '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-shortest', os.path.join(P, 'video.mp4')],
                           stdin=subprocess.PIPE)
    f = 0
    total = int(round(TOTAL * FPS))
    for k, (clip, kf) in enumerate(SEGS):
        t0, t1 = kf[0][0], kf[-1][0]
        curva = PchipInterpolator([p[0] for p in kf], [p[1] for p in kf])
        fim = min(total, int(round(t1 * FPS)))
        ts = [float(curva(min(max(i / FPS, t0), t1))) for i in range(f, fim)]
        vel = [float(curva.derivative()(min(max(i / FPS, t0), t1))) for i in range(f, fim)]
        de, ate = max(0, min(ts) - .15), max(ts) + .25
        normal, rn = quadros(clip, de, ate, 0)
        lento, rl = quadros(clip, de, ate, 96) if min(vel) < .7 else (None, 0)
        for s, v in zip(ts, vel):
            fr, r = (lento, rl) if lento and v < .7 else (normal, rn)
            enc.stdin.write(bonito(fr[min(len(fr) - 1, max(0, int(round((s - de) * r))))]))
        print(f'{k + 1}/{len(SEGS)} IMG_{clip} quadros {f}-{fim} vel {min(vel):.2f}-{max(vel):.2f}', flush=True)
        f = fim
    enc.stdin.close(); enc.wait()
    json.dump({'drop': DROP, 'beat': BEAT, 'total': TOTAL}, sys.stdout); print()

main()
