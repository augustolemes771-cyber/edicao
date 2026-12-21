# Recorte RVM do DJ só no trecho do nome atrás dele (batidas 20-26 = quadros 267-346 do video.mp4), para a peça festaNome.
# Saída: public/projetos/festa-2112-0122/recorte-nome.webm (VP9 com alfa, 1080x1920, quadro 0 = quadro 267 do vídeo).
# Cada plano (corte) é aquecido nos próprios quadros: o modelo é recorrente e o plano anterior é outra cena.
# Uso: ~/.cache/edicao/venv-recorte/Scripts/python src/projetos/festa-2112-0122/recorte_nome.py
import os, subprocess, sys
import cv2
import numpy as np
import onnxruntime as ort

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
VIDEO = os.path.join(RAIZ, 'public/projetos/festa-2112-0122/video.mp4')
SAIDA = os.path.join(RAIZ, 'public/projetos/festa-2112-0122/recorte-nome.webm')
MODELO = os.path.expanduser('~/.cache/edicao/rvm.onnx')
q = lambda b: round(b * 60 / 135 * 30)
PLANOS = [(q(20), q(23)), (q(23), q(26))]  # 267-307, 307-347
W, H = 1080, 1920

sessao = ort.InferenceSession(MODELO, providers=['DmlExecutionProvider', 'CPUExecutionProvider'])
cap = cv2.VideoCapture(VIDEO)
cap.set(cv2.CAP_PROP_POS_FRAMES, PLANOS[0][0])
quadros = []
for _ in range(PLANOS[-1][1] - PLANOS[0][0]):
    ok, f = cap.read()
    assert ok
    quadros.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
razao = np.array([0.4], np.float32)

def rodar(lista, rec):
    saida = []
    for f in lista:
        src = cv2.cvtColor(f, cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255
        fgr, alfa, *rec = sessao.run(None, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': razao})
        saida.append((fgr, alfa))
    return saida, rec

ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                       '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '5M', '-auto-alt-ref', '0', '-row-mt', '1', SAIDA], stdin=subprocess.PIPE)
for a, b in PLANOS:
    lista = quadros[a - PLANOS[0][0]: b - PLANOS[0][0]]
    rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
    # aquecimento: o plano inteiro duas vezes (ida), guarda o estado e recorta de novo do começo
    _, rec = rodar(lista[:20], rec)
    _, rec = rodar(lista[:20], rec)
    res, _ = rodar(lista, rec)
    for f, (fgr, alfa) in zip(lista, res):
        al = alfa[0, 0]
        # cor original nas áreas sólidas; cor estimada pelo modelo só nas bordas (tira o halo)
        cor = cv2.cvtColor((fgr[0].transpose(1, 2, 0) * 255).clip(0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
        m = (al > 0.97)[..., None]
        cor = np.where(m, f, cor)
        ff.stdin.write(np.dstack([cor, (al * 255).clip(0, 255).astype(np.uint8)]).tobytes())
ff.stdin.close()
ff.wait()
print('pronto', SAIDA, len(quadros))
