# Conferência de fala numa janela do bruto (02/12): substitui as linhas "ffmpeg -ss ... + whisper-cli" improvisadas pelos agentes.
# Imprime as palavras com o tempo JÁ ABSOLUTO no arquivo (não some o offset à mão).
#
# Uso: python scripts/whisper-janela.py <projeto|arquivo> A B [--json] [--rapido]
#      python scripts/whisper-janela.py --parar          (derruba o whisper-server, se alguém subiu com --rapido)
#   <projeto> = public/projetos/<projeto>/bruto.mov; ou um caminho de arquivo de áudio/vídeo.
#   A B em segundos. Saída: "palavra a-b" por linha (2 casas), ou JSON [{"text","a","b","p"}] com --json.
#
# Como funciona:
#  - ffmpeg corta a janela (16 kHz mono) e roda o whisper-cli 1.7.6 da placa (-l pt -ml 1 -sow, feixe 5 = padrão do cli) DENTRO da
#    fila "whisper" (scripts/vaga.py, 3 vagas entre todos os agentes). ~2-4 s por janela com a placa livre. Saída determinística.
#  - Cache por md5(janela + flags) em ~/.cache/edicao/janelas/: repetir a mesma janela é instantâneo.
#  - Janela > 30 s: avisa (o Whisper decodifica em blocos de 30 s; prefira janelas curtas).
#  - --rapido (EXPERIMENTAL): manda para um whisper-server persistente (porta 8178, sobe sozinho na 1ª chamada, trava
#    ~/.cache/edicao/whisper-server.pid; -bo 5 -bs 5 -nc, nunca com prompt), ~0,6 s por janela. NÃO é padrão: no teste de 02/12
#    (li-2911-07) o servidor deu resultados DIFERENTES em chamadas repetidas da mesma janela em 3 de 8 janelas (ex.: 50,07 s
#    "essa que é" em vez de "essa aqui é", tempos até 0,14 s fora), mesmo com -nc, -mc 0 e temperature_inc 0; o cli é sempre igual.
#    Use só para varrer muitas janelas rápido e confirme pelo cli (sem --rapido) o tempo que vai para o plano.
#    Com o servidor de pé, o whisper-vez.ps1 deixa 1 vaga a menos para o whisper-cli (ele prende ~2,3 GB de VRAM).
import hashlib, json, os, socket, subprocess, sys, time, urllib.request, uuid

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, 'scripts'))
H = os.path.expanduser('~/.cache/edicao')
BIN = os.path.join(H, 'whisper-cuda-1.7.6', 'build', 'bin')
MOD = os.path.join(H, 'whisper.cpp', 'ggml-large-v3-turbo.bin')
PORTA = int(os.environ.get('WHISPER_PORTA', 8178))
PIDF = os.path.join(H, 'whisper-server.pid')
LOG = os.path.join(H, 'whisper-server.log')
CACHE = os.path.join(H, 'janelas')
FLAGS = ['-l', 'pt', '-ml', '1', '-sow', '-bo', '5', '-bs', '5']  # iguais nos dois caminhos (cli e servidor)
SERVIDOR = [os.path.join(BIN, 'whisper-server.exe'), '-m', MOD, '-t', '4', *FLAGS, '-nc', '--host', '127.0.0.1', '--port', str(PORTA)]
VERSAO = 'j2 ' + ' '.join(FLAGS)  # j2: o cache do cli e o do servidor (--rapido) ficam separados


def porta_aberta(t=0.5):
    try:
        with socket.create_connection(('127.0.0.1', PORTA), timeout=t): return True
    except OSError:
        return False


def subir_servidor(espera=8.0):
    """Sobe o whisper-server destacado se ninguém subiu. Devolve True se a porta respondeu dentro de `espera` s."""
    if porta_aberta(): return True
    from vaga import vivo, ler
    try:
        fd = os.open(PIDF, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        pid, ini = ler(PIDF)
        if pid and vivo(pid, ini) and time.time() - os.path.getmtime(PIDF) < 60:
            fd = None  # outro agente está subindo agora: só espera a porta
        elif pid and vivo(pid, ini):
            return False  # servidor vivo mas sem responder há mais de 1 min: usa o cli
        else:
            try: os.remove(PIDF)
            except OSError: pass
            return subir_servidor(espera)
    if fd is not None:
        fl = 0x00000008 | 0x00000200 | 0x08000000 if os.name == 'nt' else 0  # DETACHED | NEW_PROCESS_GROUP | NO_WINDOW
        try:
            pr = subprocess.Popen(SERVIDOR, stdout=open(LOG, 'ab'), stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL,
                                  creationflags=fl, cwd=BIN)
        except OSError as e:
            os.close(fd); os.remove(PIDF); print(f'aviso: não subi o whisper-server ({e}); usando o whisper-cli', file=sys.stderr)
            return False
        from vaga import inicio_processo
        ini = inicio_processo(pr.pid)
        os.write(fd, f'{pr.pid} {ini if isinstance(ini, float) else time.time():.3f}'.encode()); os.close(fd)
    t0 = time.time()
    while time.time() - t0 < espera:
        if porta_aberta(0.3): return True
        time.sleep(0.3)
    return False


def parar():
    from vaga import ler, vivo
    pid, ini = ler(PIDF)
    if pid and vivo(pid, ini):
        subprocess.run(['taskkill', '/F', '/PID', str(pid)], capture_output=True)
        print(f'whisper-server (PID {pid}) derrubado')
    else:
        print('whisper-server não estava rodando')
    try: os.remove(PIDF)
    except OSError: pass


def multipart(campos, arquivo):
    b = uuid.uuid4().hex; partes = []
    for k, v in campos.items():
        partes.append(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    partes.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="janela.wav"\r\n'
                  f'Content-Type: audio/wav\r\n\r\n'.encode() + open(arquivo, 'rb').read() + b'\r\n')
    partes.append(f'--{b}--\r\n'.encode())
    return b''.join(partes), f'multipart/form-data; boundary={b}'


def pelo_servidor(wav):
    corpo, tipo = multipart({'response_format': 'verbose_json', 'temperature': '0.0'}, wav)
    req = urllib.request.Request(f'http://127.0.0.1:{PORTA}/inference', data=corpo, headers={'Content-Type': tipo})
    d = json.load(urllib.request.urlopen(req, timeout=120))
    return [(s['text'], float(s['start']), float(s['end']), s.get('avg_logprob')) for s in d.get('segments', [])]


def pelo_cli(wav):
    from vaga import vaga
    base = wav[:-4] + '-cli'
    with vaga('whisper'):
        subprocess.run([os.path.join(BIN, 'whisper-cli.exe'), '-m', MOD, '-f', wav, *FLAGS, '-ojf', '-of', base],
                       check=True, capture_output=True)
    d = json.load(open(base + '.json', encoding='utf-8', errors='replace')); os.remove(base + '.json')
    return [(s['text'], s['offsets']['from'] / 1000, s['offsets']['to'] / 1000, None) for s in d['transcription']]


def main(a):
    try: sys.stdout.reconfigure(encoding='utf-8')  # acentos legíveis no terminal dos agentes e no --json redirecionado
    except Exception: pass
    if a[:1] == ['--parar']: return parar()
    pos = [x for x in a if not x.startswith('--')]
    if len(pos) < 3:
        print('Uso: python scripts/whisper-janela.py <projeto|arquivo> A B [--json] [--rapido] | --parar', file=sys.stderr)
        sys.exit(2)
    alvo, A, B = pos[0], float(pos[1].replace(',', '.')), float(pos[2].replace(',', '.'))
    fonte = alvo if os.path.isfile(alvo) else os.path.join(RAIZ, 'public', 'projetos', alvo, 'bruto.mov')
    if not os.path.isfile(fonte): sys.exit(f'não achei {fonte}')
    if B <= A: sys.exit('B tem de ser maior que A')
    if B - A > 30: print(f'aviso: janela de {B - A:.1f} s (> 30 s); prefira janelas curtas', file=sys.stderr)
    os.makedirs(CACHE, exist_ok=True)
    wav = os.path.join(CACHE, f'tmp-{os.getpid()}-{uuid.uuid4().hex[:6]}.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{A:.3f}', '-t', f'{B - A:.3f}', '-i', fonte, '-vn', '-ar', '16000',
                    '-ac', '1', wav], check=True)
    chave = hashlib.md5(open(wav, 'rb').read() + (VERSAO + (' srv' if '--rapido' in a else ' cli')).encode()).hexdigest()
    cj = os.path.join(CACHE, chave + '.json')
    try:
        if os.path.exists(cj):
            seg = json.load(open(cj, encoding='utf-8'))
        else:
            seg = None
            if '--rapido' in a and subir_servidor():
                try: seg = pelo_servidor(wav)
                except Exception as e: print(f'aviso: whisper-server falhou ({e}); usando o whisper-cli', file=sys.stderr)
            if seg is None: seg = pelo_cli(wav)
            json.dump(seg, open(cj, 'w', encoding='utf-8'), ensure_ascii=False)
    finally:
        try: os.remove(wav)
        except OSError: pass
    W = []
    for t, s, e, p in seg:
        t = t.strip()
        if not t or t.startswith('['): continue  # segmento vazio de abertura e marcações [música] etc.
        W.append({'text': t, 'a': round(A + s, 2), 'b': round(A + e, 2), 'p': p})
    if '--json' in a:
        print(json.dumps(W, ensure_ascii=False))
    else:
        for w in W: print(f"{w['text']} {w['a']:.2f}-{w['b']:.2f}")


if __name__ == '__main__':
    main(sys.argv[1:])
