# Fila da placa entre agentes: roda o comando quando houver vaga (GPU_VAGAS, padrão 3 na RTX 5070).
# Uso: python scripts/gpu-vez.py [--vagas N] [--gb X] -- <comando ...>
#      ex.: python scripts/gpu-vez.py -- python scripts/montar-ads.py fe-2311-ad01
#   --gb X   só para job PESADO na memória da placa (ex.: Stable Diffusion 5,5): além da vaga, espera a VRAM medida pelo nvidia-smi
#            caber em GPU_GB_MAX (10,5). NVENC/render não precisam (5-50 s, ~0,5 GB).
# 02/12: invólucro do scripts/vaga.py (fila "gpu", out/.gpu/vagaK): vaga de processo morto é liberada pelo PID (não mais 30 min).
# O filho recebe GPU_VEZ_DENTRO=1: script que pega vaga por conta própria (envelhecer.py) não pega uma 2ª (evita travar a fila).
# Se o próprio gpu-vez já roda dentro de uma vaga (GPU_VEZ_DENTRO=1), executa o comando direto.
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vram import vaga_gpu

a = sys.argv[1:]
if '--' not in a:
    sys.exit('Uso: python scripts/gpu-vez.py [--vagas N] [--gb X] -- <comando ...>')
opc, cmd = a[:a.index('--')], a[a.index('--') + 1:]
n = int(opc[opc.index('--vagas') + 1]) if '--vagas' in opc else None
gb = float(opc[opc.index('--gb') + 1]) if '--gb' in opc else None
with vaga_gpu(gb, n):
    r = subprocess.run(cmd).returncode
sys.exit(r)
