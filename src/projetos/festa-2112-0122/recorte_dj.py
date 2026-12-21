# Recorte RVM do DJ só nas janelas do efeito "DJ salta para a frente" (peça festaBase de pecas-clean.tsx).
# Saída: public/projetos/festa-2112-0122/recorte-dj.webm (VP9 com alfa, 1080x1920): as janelas JANELAS emendadas na ordem,
# cada uma com N quadros. Quadro k da janela j = quadro JANELAS[j] + k do video.mp4; no webm fica em j*N + k.
# A lista JANELAS tem de ser a mesma de RECORTE em pecas-clean.tsx.
# Cada janela é aquecida nos próprios quadros (o modelo é recorrente e o plano anterior é outra cena).
# Uso: python scripts/gpu-vez.py -- ~/.cache/edicao/venv-recorte/Scripts/python src/projetos/festa-2112-0122/recorte_dj.py
import os, subprocess
import cv2
import numpy as np
import onnxruntime as ort

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
VIDEO = os.path.join(RAIZ, 'public/projetos/festa-2112-0122/video.mp4')
SAIDA = os.path.join(RAIZ, 'public/projetos/festa-2112-0122/recorte-dj.webm')
MODELO = os.path.expanduser('~/.cache/edicao/rvm.onnx')
JANELAS = [213, 267, 533, 693, 827, 1200, 1333, 1547]
N = 20
W, H = 1080, 1920

sessao = ort.InferenceSession(MODELO, providers=['DmlExecutionProvider', 'CPUExecutionProvider'])
razao = np.array([0.5], np.float32)  # mais detalhe na borda (cabelo)

def ler(q0):
    cap = cv2.VideoCapture(VIDEO)
    cap.set(cv2.CAP_PROP_POS_FRAMES, q0)
    out = []
    for _ in range(N):
        ok, f = cap.read()
        assert ok
        out.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
    cap.release()
    return out

def rodar(lista, rec):
    saida = []
    for f in lista:
        src = cv2.cvtColor(f, cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255
        fgr, alfa, *rec = sessao.run(None, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': razao})
        saida.append((fgr, alfa))
    return saida, rec

ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                       '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '9M', '-auto-alt-ref', '0', '-row-mt', '1', SAIDA], stdin=subprocess.PIPE)
for q0 in JANELAS:
    lista = ler(q0)
    rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
    _, rec = rodar(lista, rec)
    _, rec = rodar(lista, rec)
    res, _ = rodar(lista, rec)
    for f, (fgr, alfa) in zip(lista, res):
        al = alfa[0, 0]
        cor = cv2.cvtColor((fgr[0].transpose(1, 2, 0) * 255).clip(0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
        m = (al > 0.97)[..., None]
        cor = np.where(m, f, cor)
        ff.stdin.write(np.dstack([cor, (al * 255).clip(0, 255).astype(np.uint8)]).tobytes())
    print('janela', q0, 'ok', flush=True)
ff.stdin.close()
ff.wait()
print('pronto', SAIDA, len(JANELAS) * N)
