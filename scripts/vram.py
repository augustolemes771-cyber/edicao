# Vaga da placa com orçamento de VRAM para jobs PESADOS (02/12, proposta R5 reduzida). NVENC/render continuam só com as 3 vagas
# do scripts/vaga.py (fila "gpu"); quem pesa (Stable Diffusion do envelhecer.py, ~5,5 GB) pede também GB: antes de entrar mede a
# memória REAL da placa (nvidia-smi: vê inclusive os whisper-cli de fora da fila e os pausados pelo whisper-vez) e só entra se
#   usada + reservas dos jobs --gb que começaram há < 90 s (ainda carregando o modelo) + X <= GPU_GB_MAX (padrão 10,5 de 12 GB).
# Reservas em out/.gpu/gb/<pid>.txt ("pid inicio gb hora"), apagadas no fim; dono morto = reserva ignorada (vaga.vivo, sem os.kill).
#
# GPU_VEZ_DENTRO=1 no ambiente = já estou dentro de uma vaga (o gpu-vez põe isso no filho): não pega outra. Sem isso, um script que
# pega vaga por conta própria chamado via gpu-vez ocuparia 2 vagas e 3 deles ao mesmo tempo travariam para sempre.
#
# Como módulo:   from vram import vaga_gpu
#                with vaga_gpu(gb=5.5): ...        (gb=None = só a vaga de sempre)
import os, subprocess, sys, time
from contextlib import contextmanager, nullcontext

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vaga as _vaga  # noqa: E402

GB_MAX = float(os.environ.get('GPU_GB_MAX', 10.5))
CARREGANDO = 90  # s: reserva de um job --gb que acabou de entrar ainda não aparece toda no nvidia-smi


def usada_gb():
    """Memória usada da placa em GB (None se não deu para medir: aí só vale a vaga)."""
    try:
        r = subprocess.run(['nvidia-smi', '--query-gpu=memory.used', '--format=csv,noheader,nounits'],
                           capture_output=True, text=True, timeout=10)
        return float(r.stdout.split()[0]) / 1024
    except Exception:
        return None


def _pasta():
    d = os.path.join(_vaga.BASE, 'gb'); os.makedirs(d, exist_ok=True); return d


def reservas_recentes():
    tot = 0.0
    for nome in os.listdir(_pasta()):
        f = os.path.join(_pasta(), nome)
        try:
            pid, ini, gb, hora = open(f).read().split()
            pid, gb, hora = int(pid), float(gb), float(hora)
            ini = None if ini == 'None' else float(ini)
        except (OSError, ValueError):
            continue
        if not _vaga.vivo(pid, ini):
            try: os.remove(f)
            except OSError: pass
            continue
        if time.time() - hora < CARREGANDO: tot += gb
    return tot


@contextmanager
def reserva_vram(gb):
    t0 = ultimo = time.time()
    while True:
        u = usada_gb()
        if u is None or u + reservas_recentes() + gb <= GB_MAX: break
        if time.time() - ultimo >= 30:
            ultimo = time.time()
            print(f'esperando VRAM: {u:.1f} GB usados + {gb} GB pedidos > {GB_MAX} GB ({time.time() - t0:.0f} s)', file=sys.stderr, flush=True)
        time.sleep(3)
    ini = _vaga.inicio_processo(os.getpid())
    f = os.path.join(_pasta(), f'{os.getpid()}.txt')
    open(f, 'w').write(f"{os.getpid()} {ini if isinstance(ini, float) else 'None'} {gb} {time.time():.1f}")
    try:
        yield
    finally:
        try: os.remove(f)
        except OSError: pass


@contextmanager
def vaga_gpu(gb=None, n=None):
    """Vaga da placa (fila gpu) + orçamento de VRAM se gb; não faz nada se já está dentro de uma (GPU_VEZ_DENTRO=1)."""
    if os.environ.get('GPU_VEZ_DENTRO'):
        yield; return
    with _vaga.vaga('gpu', n):
        with (reserva_vram(gb) if gb else nullcontext()):
            os.environ['GPU_VEZ_DENTRO'] = '1'  # filhos deste processo não pegam outra vaga
            try:
                yield
            finally:
                os.environ.pop('GPU_VEZ_DENTRO', None)
