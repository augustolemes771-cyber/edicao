# Fila da placa entre agentes: roda o comando quando houver vaga (N vagas, padrão 4 na RTX 5070; na 3050 eram 2).
# Uso: python scripts/gpu-vez.py [--vagas N] -- <comando ...>     ex.: python scripts/gpu-vez.py -- python scripts/montar-ads.py fe-2311-ad01
import os, subprocess, sys, time
a = sys.argv[1:]; n = int(a[a.index('--vagas') + 1]) if '--vagas' in a else int(os.environ.get('GPU_VAGAS', 4))
cmd = a[a.index('--') + 1:]
d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out', '.gpu'); os.makedirs(d, exist_ok=True)
while True:
    for k in range(n):
        f = os.path.join(d, f'vaga{k}')
        try:
            if os.path.exists(f) and time.time() - os.path.getmtime(f) > 1800: os.remove(f)  # vaga esquecida por processo morto
            fd = os.open(f, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.write(fd, str(os.getpid()).encode()); os.close(fd)
        except OSError: continue
        try: sys.exit(subprocess.run(cmd).returncode)
        finally: os.remove(f)
    time.sleep(1.5)
