"""Máscara fina da pessoa (alfa do RobustVideoMatting: fios de cabelo, sem buracos nem pedaços do cenário) quadro a quadro.
Mesmo formato de saída do scripts/mascara.py (public/projetos/<p>/mascara.mp4, cinza), mas em 1080x1920 e com o modelo
recorrente (estável de um quadro para o outro). Usado no gancho com a pessoa recortada (duplas) (CORREÇÃO DO USUÁRIO 24/11:
"melhore o recorte que ainda está tendo falhas no cenário").

Instalação (uma vez): no venv-recorte, onnxruntime-directml (02/12; JÁ traz o provider de CPU; NUNCA os dois pacotes juntos:
  pip uninstall -y onnxruntime && pip install onnxruntime-directml==1.24.4) e
  curl -L -o ~/.cache/edicao/rvm.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx

Uso (venv-recorte: ~/.cache/edicao/venv-recorte/Scripts/python):
  scripts/mascara_rvm.py <projeto>                         lê public/projetos/<projeto>/bruto.mov inteiro (como sempre)
  scripts/mascara_rvm.py <mk-p> --fonte <original> --trecho A B
                                                          só o trecho A-B s do ORIGINAL (sem cortar mk-<p>/bruto.mov com NVENC)
  scripts/mascara_rvm.py <mk-p> --fonte <original> --trechos a-b,c-d,...
                                                          vários trechos concatenados a 30 fps (duplas: só o que o gancho usa)
  --saida <arquivo>  (padrão public/projetos/<projeto>/mascara.mp4)   --razao 0.4 (padrão; 0,25 estraga a borda/cabelo: medido
  1,35-2,16% da área trocando de lado)   --cpu (ou RVM_CPU=1) força a CPU.
Com --trecho/--trechos grava ao lado <saida sem .mp4>.json = {fonte, trechos, de, fps: 30, quadros, razao, provider}: o
scripts/duplas-lado.py lê esse JSON sozinho quando o config aponta "mascara": "<saida>" (sem "mascaraDe"), e REPROVA se o gancho
pedir um pedaço fora dos trechos. Cada trecho começa com o modelo zerado e 1,0 s de AQUECIMENTO antes (descartado): o RVM é
recorrente e erra a borda nos primeiros quadros. Os quadros são lidos em sequência (nada de CAP_PROP_POS_FRAMES, que erra o quadro).
Provider: DirectML na placa (2-3x mais rápido, máscara idêntica à da CPU: diferença 0,00/255) pega uma vaga da fila da placa
(scripts/vram.py; não pega 2ª se já veio via gpu-vez); sem DirectML cai na CPU com 8 threads (2-3 RVMs não disputam os 32 núcleos).
"""
import json
import os
import subprocess
import sys
import time
from contextlib import nullcontext

import cv2
import numpy as np
import onnxruntime as ort

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(raiz, 'scripts'))
args = sys.argv[1:]
if not args or args[0].startswith('--'): sys.exit(__doc__)
proj = args[0]


def opt(nome, n=1):
    if nome not in args: return None
    i = args.index(nome)
    return args[i + 1] if n == 1 else args[i + 1:i + 1 + n]


razao = float(opt('--razao') or 0.4)
pasta = os.path.join(raiz, 'public', 'projetos', proj)
saida = opt('--saida') or os.path.join(pasta, 'mascara.mp4')
fonte = opt('--fonte')
trechos = None
if opt('--trecho', 2):
    a, b = opt('--trecho', 2); trechos = [[float(a), float(b)]]
elif opt('--trechos'):
    trechos = [[float(x) for x in t.split('-')] for t in opt('--trechos').split(',')]
if trechos and not fonte: sys.exit('--trecho/--trechos exigem --fonte <arquivo original>')
if trechos:
    trechos = sorted(trechos)
    for (a1, b1), (a2, b2) in zip(trechos, trechos[1:]):
        if a2 < b1: sys.exit(f'trechos sobrepostos: {a1}-{b1} e {a2}-{b2} (junte-os)')
entrada = fonte or os.path.join(pasta, 'bruto.mov')
cap = cv2.VideoCapture(entrada)
fps = cap.get(cv2.CAP_PROP_FPS) or 30
W, H = 1080, 1920
AQUECER, FPS_OUT = 1.0, 30

usar_cpu = '--cpu' in args or os.environ.get('RVM_CPU') == '1'
so = ort.SessionOptions()
provs = ['CPUExecutionProvider'] if usar_cpu else [p for p in ('DmlExecutionProvider', 'CPUExecutionProvider')
                                                    if p in ort.get_available_providers()]
if provs[0] == 'CPUExecutionProvider': so.intra_op_num_threads = 8
sessao = ort.InferenceSession(os.path.expanduser('~/.cache/edicao/rvm.onnx'), sess_options=so, providers=provs)
provider = sessao.get_providers()[0]
SAIDAS = ['pha', 'r1o', 'r2o', 'r3o', 'r4o']  # sem 'fgr' (não usado): mesma máscara, DML 6,5 -> 4,7 s por 120 quadros
dr = np.array([razao], np.float32)

os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
taxa = FPS_OUT if trechos else fps
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', str(taxa), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', saida], stdin=subprocess.PIPE)


def zera():
    return [np.zeros([1, 1, 1, 1], np.float32)] * 4


def alfa(q, rec):
    if q.shape[1] != W or q.shape[0] != H: q = cv2.resize(q, (W, H), interpolation=cv2.INTER_AREA)
    src = (cv2.cvtColor(q, cv2.COLOR_BGR2RGB).astype(np.float32) / 255).transpose(2, 0, 1)[None]
    pha, *rec = sessao.run(SAIDAS, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dr})
    # limpa o "véu" fraco do cenário e fecha a pessoa: abaixo de 0,08 vira 0, acima de 0,92 vira 1 (borda do cabelo continua suave)
    a = np.clip((pha[0, 0] - 0.08) / 0.84, 0, 1)
    return (a * 255 + 0.5).astype(np.uint8), rec


ctx = nullcontext()
if provider == 'DmlExecutionProvider':
    try:
        from vram import vaga_gpu
        ctx = vaga_gpu(gb=1.5)
    except Exception as e:  # sem a fila (fora do repositório): roda assim mesmo
        print('aviso: sem fila da placa:', e)

t0 = time.time(); n = 0; inferidos = 0
with ctx:
    if not trechos:
        rec = zera()
        while True:
            ok, q = cap.read()
            if not ok: break
            m, rec = alfa(q, rec); inferidos += 1
            ff.stdin.write(m.tobytes()); n += 1
            if n % 300 == 0: print(f'{proj}: {n} quadros', flush=True)
    else:
        # quadros da fonte em sequência; para cada trecho [a, b]: zera o modelo em a-AQUECER, infere até b e emite na grade de
        # 30 fps a máscara do último quadro da fonte com t <= a + j/30 (j = 0 .. round((b-a)*30)-1)
        k = -1; ultimo = None; fim_fonte = False
        efetivos = []
        rec = zera(); b_ant = None
        for a, b in trechos:
            nq = int(round((b - a) * FPS_OUT)); ini = max(0.0, a - AQUECER); emitidos = 0
            if b_ant is None or a - b_ant >= AQUECER: rec = zera(); ultimo = None  # trecho colado no anterior: o modelo segue
            while emitidos < nq and not fim_fonte:
                ok, q = cap.read()
                if not ok: fim_fonte = True; break
                k += 1; tq = k / fps
                if tq < ini - 0.5 / fps: continue
                m, rec = alfa(q, rec); inferidos += 1
                # emite todos os quadros da grade que vencem antes do PRÓXIMO quadro da fonte
                while emitidos < nq and a + emitidos / FPS_OUT < tq + 1 / fps - 1e-6:
                    if a + emitidos / FPS_OUT >= tq - 1e-6 or ultimo is None:
                        ff.stdin.write(m.tobytes())
                    else:
                        ff.stdin.write(ultimo.tobytes())
                    emitidos += 1; n += 1
                ultimo = m
            if emitidos < nq:  # fonte acabou antes do fim do trecho: repete o último quadro e avisa
                print(f'aviso: a fonte acaba antes de {b} s; trecho {a}-{b} encurtado para {a + emitidos / FPS_OUT:.3f} s')
                b = a + emitidos / FPS_OUT
            efetivos.append([round(a, 3), round(b, 3)]); b_ant = b
            if fim_fonte: break
ff.stdin.close(); ff.wait()
dt = time.time() - t0
print(f'{proj}: máscara RVM de {n} quadros ({n / taxa:.1f} s) -> {saida}  [{provider}, {inferidos / max(dt, 1e-6):.1f} q/s]')
if trechos:
    info = {'fonte': os.path.relpath(entrada, raiz).replace(os.sep, '/'), 'trechos': efetivos, 'de': efetivos[0][0],
            'fps': FPS_OUT, 'quadros': n, 'razao': razao, 'provider': provider, 'aquecimento': AQUECER}
    json.dump(info, open(os.path.splitext(saida)[0] + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('trechos gravados em', os.path.splitext(saida)[0] + '.json')
