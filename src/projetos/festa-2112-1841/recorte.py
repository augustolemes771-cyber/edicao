# Recorte RVM do DJ na janela do nome 3D (batidas 32-40 = quadros 427-533 do video.mp4) -> recorte.webm (VP9 com alfa).
# Uso: python scripts/gpu-vez.py -- ~/.cache/edicao/venv-recorte/Scripts/python src/projetos/festa-2112-1841/recorte.py
import os, subprocess
import cv2
import numpy as np
import onnxruntime as ort
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
D = os.path.join(RAIZ, 'public/projetos/festa-2112-1841')
q = lambda b: round(b * 60 / 135 * 30)
W, H = 1080, 1920
s = ort.InferenceSession(os.path.expanduser('~/.cache/edicao/rvm.onnx'), providers=['DmlExecutionProvider', 'CPUExecutionProvider'])
razao = np.array([0.5], np.float32)
cap = cv2.VideoCapture(os.path.join(D, 'video.mp4'))
cap.set(cv2.CAP_PROP_POS_FRAMES, q(32))
quadros = []
for _ in range(q(40) - q(32)):
    ok, f = cap.read(); assert ok
    quadros.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
def rodar(lista, rec):
    out = []
    for f in lista:
        src = cv2.cvtColor(f, cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255
        fgr, alfa, *rec = s.run(None, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': razao})
        out.append((fgr, alfa))
    return out, rec
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
_, rec = rodar(quadros[:20], rec); _, rec = rodar(quadros[:20], rec)
res, _ = rodar(quadros, rec)
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                       '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '8M', '-auto-alt-ref', '0', '-row-mt', '1', os.path.join(D, 'recorte.webm')], stdin=subprocess.PIPE)
for f, (fgr, alfa) in zip(quadros, res):
    al = alfa[0, 0]
    cor = cv2.cvtColor((fgr[0].transpose(1, 2, 0) * 255).clip(0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
    cor = np.where((al > 0.97)[..., None], f, cor)
    ff.stdin.write(np.dstack([cor, (al * 255).clip(0, 255).astype(np.uint8)]).tobytes())
ff.stdin.close(); ff.wait()
print('pronto', len(quadros))
