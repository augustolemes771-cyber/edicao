# Fila por arquivo-trava entre agentes (02/12): um protocolo só para a placa (renders) e para o Whisper.
# Cada vaga é um arquivo out/.gpu/<fila>/vagaK criado com O_EXCL contendo "pid inicio" (inicio = horário de criação do processo
# dono, em segundos desde 1970). A vaga é dada como esquecida (e apagada) quando o dono morreu, quando o PID foi reutilizado por
# outro programa (horário de início diferente) ou, como última defesa, quando o arquivo tem mais de 2 h. Só confere isso quando a
# vaga está ocupada há mais de 20 s (nada de tasklist em laço). NUNCA usar os.kill(pid, 0) no Windows: isso MATA o processo.
#
# Filas: "gpu" -> out/.gpu/vagaK (pasta de sempre do gpu-vez.py, GPU_VAGAS, padrão 3)
#        "whisper" -> out/.gpu/whisper/vagaK (WHISPER_VAGAS, padrão 3: 3 x 2,6 GB de VRAM, sobram ~4 GB para o NVENC)
#
# Linha de comando (mesmo formato do gpu-vez.py):
#   python scripts/vaga.py whisper [--vagas N] -- <comando ...>
#   ex.: python scripts/vaga.py whisper -- whisper-cli.exe -m ... -f janela.wav ...     (toda conferência de whisper-cli à mão)
#   Fila "gpu": o filho recebe GPU_VEZ_DENTRO=1 (scripts/vram.py e um gpu-vez aninhado não pegam 2ª vaga e não travam).
#   python scripts/vaga.py --estado            -> mostra quem ocupa cada vaga
#   python scripts/vaga.py --vivo PID INICIO   -> sai 0 se o processo PID com esse início está vivo (usado pelo vaga.mjs)
# Como módulo:
#   from vaga import vaga
#   with vaga('whisper'): subprocess.run([...])
#
# Divisão do PC (21/12, pedido dela na Sala de Controle): com a Sala aberta, o Bob escreve em ~/.cache/edicao/orcamento-pc.json
# quantas transcrições ("transcricoes") e trabalhos de placa ("gpuVagas") podem rodar ao mesmo tempo, para a placa sempre ter
# lugar para o reconhecimento de voz dele. Esse número vale por cima do padrão (só diminui, nunca aumenta). Nada que já roda é
# parado: a próxima só começa quando as ocupadas ficarem abaixo do limite. Arquivo com mais de 60 s (Sala fechada) é ignorado.
import ctypes, json, os, subprocess, sys, time
from contextlib import contextmanager

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(RAIZ, 'out', '.gpu')
PADRAO = {'gpu': ('GPU_VAGAS', 3), 'whisper': ('WHISPER_VAGAS', 3)}
IDADE_CONFERIR, IDADE_MAX, TOLERANCIA = 20, 7200, 2.0


def pasta(fila):
    d = BASE if fila == 'gpu' else os.path.join(BASE, fila)
    os.makedirs(d, exist_ok=True)
    return d


def n_vagas(fila, n=None):
    if n: return max(1, int(n))
    env, pad = PADRAO.get(fila, (f'{fila.upper()}_VAGAS', 3))
    return max(1, int(os.environ.get(env, pad)))


def _k32():
    k = ctypes.WinDLL('kernel32', use_last_error=True)
    k.OpenProcess.restype = ctypes.c_void_p
    k.OpenProcess.argtypes = [ctypes.c_uint32, ctypes.c_int, ctypes.c_uint32]
    k.GetExitCodeProcess.argtypes = [ctypes.c_void_p, ctypes.POINTER(ctypes.c_uint32)]
    k.GetProcessTimes.argtypes = [ctypes.c_void_p] + [ctypes.POINTER(ctypes.c_uint64)] * 4
    k.CloseHandle.argtypes = [ctypes.c_void_p]
    return k


def inicio_processo(pid):
    """Horário de criação do processo (s desde 1970) ou None se ele não existe / já terminou. 'acesso' se não deu para abrir."""
    if os.name != 'nt':
        return 'acesso' if os.path.exists(f'/proc/{pid}') else None  # fora do Windows: só vivo/morto
    k = _k32()
    h = k.OpenProcess(0x1000 | 0x00100000, False, int(pid))  # QUERY_LIMITED_INFORMATION | SYNCHRONIZE
    if not h:
        return 'acesso' if ctypes.get_last_error() == 5 else None  # 5 = acesso negado (existe, mas é de outro usuário)
    try:
        cod = ctypes.c_uint32()
        if not k.GetExitCodeProcess(h, ctypes.byref(cod)) or cod.value != 259: return None  # 259 = STILL_ACTIVE
        c, e, ke, u = (ctypes.c_uint64() for _ in range(4))
        if not k.GetProcessTimes(h, ctypes.byref(c), ctypes.byref(e), ctypes.byref(ke), ctypes.byref(u)): return 'acesso'
        return c.value / 1e7 - 11644473600  # FILETIME (100 ns desde 1601) -> epoch
    finally:
        k.CloseHandle(h)


def vivo(pid, inicio):
    atual = inicio_processo(pid)
    if atual is None: return False
    if atual == 'acesso' or inicio is None: return True  # sem como comparar: vale o limite de 2 h
    return abs(atual - inicio) <= TOLERANCIA


def ler(f):
    try:
        partes = open(f).read().split()
        return int(partes[0]), (float(partes[1]) if len(partes) > 1 else None)
    except (OSError, ValueError, IndexError):
        return None, None


def esquecida(f):
    """True se a vaga f pode ser apagada (dono morto, PID reutilizado ou mais de 2 h)."""
    try: idade = time.time() - os.path.getmtime(f)
    except OSError: return False
    if idade < IDADE_CONFERIR: return False
    if idade > IDADE_MAX: return True
    pid, ini = ler(f)
    if pid is None: return idade > 60  # arquivo vazio/corrompido: o dono morreu entre criar e escrever
    return not vivo(pid, ini)


ORCAMENTO = os.path.join(os.path.expanduser('~'), '.cache', 'edicao', 'orcamento-pc.json')


def limite_sala(fila):
    """Quantas podem rodar ao mesmo tempo segundo a Sala de Controle (None = sem limite da Sala)."""
    try:
        with open(ORCAMENTO, encoding='utf8') as a: o = json.load(a)
        if time.time() * 1000 - float(o.get('em', 0)) > 60000: return None
        n = o.get('transcricoes' if fila == 'whisper' else 'gpuVagas' if fila == 'gpu' else '')
        return int(n) if isinstance(n, (int, float)) and n >= 1 else None
    except (OSError, ValueError, TypeError):
        return None


def ocupadas(fila, n):
    """Vagas ocupadas agora (apaga as esquecidas no caminho)."""
    d = pasta(fila); c = 0
    for k in range(n):
        f = os.path.join(d, f'vaga{k}')
        if not os.path.exists(f): continue
        if esquecida(f):
            try: os.remove(f)
            except OSError: pass
            continue
        c += 1
    return c


def tentar(fila, n):
    lim = limite_sala(fila)
    if lim is not None and lim < n:
        if ocupadas(fila, n) >= lim: return None
        f = _tentar(fila, n)
        if f and ocupadas(fila, n) > lim:  # outro pegou junto: devolve e tenta de novo depois
            try: os.remove(f)
            except OSError: pass
            return None
        return f
    return _tentar(fila, n)


def _tentar(fila, n):
    d = pasta(fila)
    meu = inicio_processo(os.getpid())
    conteudo = f'{os.getpid()} {meu if isinstance(meu, float) else time.time():.3f}'.encode()
    for k in range(n):
        f = os.path.join(d, f'vaga{k}')
        for _ in range(2):
            try:
                fd = os.open(f, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
                os.write(fd, conteudo); os.close(fd)
                return f
            except FileExistsError:
                if esquecida(f):
                    try: os.remove(f)
                    except OSError: pass
                    continue
                break
            except OSError:
                break
    return None


def ocupantes(fila, n):
    d = pasta(fila); r = []
    for k in range(n):
        pid, _ = ler(os.path.join(d, f'vaga{k}'))
        if pid: r.append(str(pid))
    return r


@contextmanager
def vaga(fila='whisper', n=None, avisar=True):
    n = n_vagas(fila, n)
    t0 = ultimo = time.time(); f = tentar(fila, n)
    while not f:
        time.sleep(1.5)
        if avisar and time.time() - ultimo >= 30:
            ultimo = time.time()
            lim = limite_sala(fila)
            sala = f'; a Sala de Controle liberou {lim} ao mesmo tempo para não travar a placa' if lim is not None and lim < n else ''
            print(f'esperando vaga do {fila} ({len(ocupantes(fila, n))}/{min(n, lim or n)} ocupadas, PIDs {", ".join(ocupantes(fila, n))}{sala}; {time.time() - t0:.0f} s)',
                  file=sys.stderr, flush=True)
        f = tentar(fila, n)
    try:
        yield f
    finally:
        try: os.remove(f)
        except OSError: pass


def main(a):
    if a[:1] == ['--vivo']:
        sys.exit(0 if vivo(int(a[1]), float(a[2]) if len(a) > 2 and a[2] not in ('', 'None') else None) else 1)
    if a[:1] == ['--estado']:
        for fila in PADRAO:
            d = pasta(fila); n = n_vagas(fila)
            for k in range(max(n, 4)):
                f = os.path.join(d, f'vaga{k}')
                if os.path.exists(f):
                    pid, ini = ler(f)
                    print(f'{fila} vaga{k}: pid {pid}, {time.time() - os.path.getmtime(f):.0f} s, '
                          f'{"vivo" if pid and vivo(pid, ini) else "MORTO/esquecida"}')
        return
    if '--' not in a or not a[0] or a[0].startswith('-'):
        print('Uso: python scripts/vaga.py <fila> [--vagas N] -- <comando ...> | --estado | --vivo PID INICIO', file=sys.stderr); sys.exit(2)
    fila = a[0]
    n = int(a[a.index('--vagas') + 1]) if '--vagas' in a[:a.index('--')] else None
    cmd = a[a.index('--') + 1:]
    if fila == 'gpu' and os.environ.get('GPU_VEZ_DENTRO') == '1':
        sys.exit(subprocess.run(cmd).returncode)  # já dentro de uma vaga da placa (gpu-vez aninhado): não pega outra
    env = dict(os.environ, GPU_VEZ_DENTRO='1') if fila == 'gpu' else None
    with vaga(fila, n):
        sys.exit(subprocess.run(cmd, env=env).returncode)


if __name__ == '__main__':
    main(sys.argv[1:])
