# Recorte do DJ (BiRefNet portrait) no plano do nome, para o texto ficar ATRÁS dele -> out/trailer/alfa/<k>.png
# Uso: python scripts/gpu-vez.py -- ~/.cache/edicao/venv-recorte/Scripts/python src/projetos/festa-2112-1841/recorte.py
import os, sys, time
import cv2
import numpy as np
import onnxruntime as ort
P = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, P)
import montar as m

D = os.path.join(m.RAIZ, 'out/trailer/alfa'); os.makedirs(D, exist_ok=True)
so = ort.SessionOptions(); so.enable_mem_pattern = False; so.enable_cpu_mem_arena = False
so.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL; so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
s = ort.InferenceSession(os.path.expanduser('~/.cache/edicao/birefnet-portrait.onnx'), so, providers=['CPUExecutionProvider'])
media = np.array([0.485, 0.456, 0.406], np.float32); desvio = np.array([0.229, 0.224, 0.225], np.float32)
i = next(i for i, c in enumerate(m.PLANO) if c.get('nome') == 'atras')
c = m.PLANO[i]; mt = m.meta()[i]; n = mt['q1'] - mt['q0']
for k, f in enumerate(m.planos(c, n, 0, m.ALCA_NOME)):
    if os.path.exists(os.path.join(D, f'{k}.png')):
        continue
    q = f[m.CROP_Y:m.CROP_Y + m.W]
    if k >= 59:      # depois de 0:16 o cabelo preto some no céu preto: clareia as sombras só para a rede enxergar
        q = (255 * (q / 255.0) ** 0.45).astype(np.uint8)
    x = cv2.cvtColor(cv2.resize(q, (1024, 1024), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    x = ((x - media) / desvio).transpose(2, 0, 1)[None]
    t = time.time()
    y = s.run(None, {s.get_inputs()[0].name: x})[-1][0, 0]
    a = 1 / (1 + np.exp(-y))
    cv2.imwrite(os.path.join(D, f'{k}.png'), (a * 255).astype(np.uint8))
    if k % 20 == 0: print(k, round(time.time() - t, 2), s.get_providers()[0], flush=True)
print('pronto', k + 1)
