# Lote de ADs das criadoras — o encanamento fixo (melhoria de 29/11): o que é igual em todo lote fica aqui; o que cada roteiro pede
# continua no plano-ad.json de cada vídeo (escrito pelo agente daquele vídeo, regras em biblioteca/temas/edicao-simples/regras-lote.md).
#
# Uso (na raiz do projeto):
#   python scripts/lote.py listar   [--lote 2911]   vídeos pendentes no Drive -> entrada/lote<DDMM>/lista.tsv (projeto, caminho)
#   python scripts/lote.py copiar   [--lote ...]    copia do Drive (G:) para public/projetos/<p>/bruto.mov e cria os projetos
#   python scripts/lote.py preparar [--lote ...]    converte (taxa variável/HDR) e transcreve (Whisper na placa, 3 por vez) + nomes
#   python scripts/lote.py roteiros [--lote ...]    baixa os roteiros (Google Docs) das criadoras do lote em entrada/lote<DDMM>/rot/
#   python scripts/lote.py casar    [--lote ...]    casa cada vídeo com o AD do roteiro pela fala e grava as fichas para os agentes
#   python scripts/lote.py tudo     [--lote ...]    listar + copiar + roteiros + preparar + casar
#   python scripts/lote.py entregar [--lote ...] [--seco] [projeto ...]   final + original(is) em CONTAS A POSTAR(ttk)/<Criadora>/videos prontos/<nome>/
#   python scripts/lote.py vigia    [--intervalo 300]   repete "tudo" (sem entregar) para o lote já estar pronto quando o usuário pedir
# Sem --lote: entrada/lote<data de hoje DDMM>.
import json, os, re, shutil, subprocess, sys, time, unicodedata, datetime, difflib
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(RAIZ)
sys.path.insert(0, os.path.join(RAIZ, 'scripts'))
from entrega import ORIGEM, pasta_final, apagar_origem_vazia

# Pasta no Drive -> (prefixo do projeto, nome no final, roteiros [Google Docs]). Pasta nova de criadora: acrescente aqui.
CRIADORAS = {
    'Vanessa Aranha': ('v', 'Vanessa', ['1QyszigyZAjJulFQEwYnURmbv3wYVIJKo2WbvlB8jJHg']),
    'Letícia': ('le-', 'Letícia', ['1AHT8tx7zsQwkxATtxd7NsnYrwsrigCuEtOoHmo7pxA8']),
    'LIVIA': ('li-', 'Lívia', ['1ZM_FN_K3CAHalMRvg87dnoTI6OJShdOWRAz74zGOf00', '1-g8ppIzTk72HAh8GfadAaOQvWZ1winKrkoXZc6zZqbU']),
    'Fernanda': ('fe-', 'Fernanda', ['1ZaEzlo1pGu7pARzhRQPrr5ItaZmU_wZQdRq3GaWCZZY']),
    'Lorena': ('lo-', 'Lorena', ['1BnvzdswfCtrBvnRllhHefNhsp18YoTjlG2HMSImMQ-Q']),
    'LARISSA': ('la-', 'Larissa', ['1LvhDdRpuOL-xSoO8ov_G3qbCfRd6Ig9slx4KKXPpu8s', '1QDZHswOjD1t4fRemPrH3alwRgBz_0SeMy5hNAk7u2aA']),
    'Maria Clara': ('mc-', 'Maria Clara', ['1EJNJhM6ZBKwkdNUXj6cAXXZrzolPXw5v9-ZPvKMZaVs']),
    'Aline': ('al-', 'Aline', ['1cSGW78Vs8kh6kld1X6IMQCoRGni-GbVCZSbDn8ZaYW8']),
    'Karol Palhares': ('ka-', 'Karol', []),
    'MARIANA': ('ma-', 'Mariana', ['1jehEdC8qJz3R7hEN-ZjKijEBNVLrS6c6kDgYbPifsEQ']),
    'Bruna': ('br-', 'Bruna', []),
    'Danilow': ('da-', 'Danilow', []),
}
PULAR = re.compile(r'(^|/)(augusto|PRODUTOS|PRODUTOS - CRIADORAS|COPIES|DENNER)(/|$)|EDITADOS|imagens', re.I)
VIDEO = re.compile(r'\.(mp4|mov|m4v)$', re.I)


def eh_video(full, f):
    """Vídeo pela extensão ou, sem extensão (Mariana 22/11 AD 03, Maria Clara 22/11 AD 01-07 subiram só "AD 01"), pelo cabeçalho MP4/MOV."""
    if VIDEO.search(f): return True
    if '.' in f: return False
    try:
        with open(full, 'rb') as h: return h.read(12)[4:8] in (b'ftyp', b'moov', b'mdat', b'wide')
    except OSError: return False

args = sys.argv[1:]
opc = lambda n, p=None: args[args.index(n) + 1] if n in args else p
cmd = args[0] if args else 'ajuda'
lote = opc('--lote', datetime.date.today().strftime('%d%m'))
L = f'entrada/lote{lote}'
soltos = [a for i, a in enumerate(args[1:], 1) if not a.startswith('--') and not args[i - 1].startswith('--')]
os.environ['PYTHONIOENCODING'] = 'utf8'


def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', ' ', s)


def nome_projeto(cr, rel):
    """Nome tolerante: prefixo + DDMM (da pasta ou do arquivo) + AD NN (+ -parte). Ex.: '24 11 AD 02-1.mp4' -> v2411-ad02-1."""
    pre = CRIADORAS[cr][0]; arq = rel.split('/')[-1]; base = VIDEO.sub('', arq)
    val = lambda t: [(a, b) for a, b in re.findall(r'(?<!\d)(?=(\d\d)[ ./_-](\d\d)(?!\d))', t) if 1 <= int(a) <= 31 and 1 <= int(b) <= 12]
    d, m = (val(base) or val(rel)[-1:] or [('00', '00')])[0]  # 1ª data do arquivo ("27 11 04" = 27/11, nº 04); senão a da pasta
    ad = re.search(r'ad\s*0?(\d+)(?:\s*-\s*(\d))?', base, re.I)
    if ad: n, parte = f'ad{int(ad.group(1)):02d}', ad.group(2)
    else:  # Lorena "27.11 3.mp4", Lívia "27 11 04.MP4": o último número depois da data
        t = re.search(r'(\d+)\s*$', re.sub(r'\(\d+\)\s*$', '', base)); n, parte = (t.group(1) if t else 'x'), None
    return f'{pre}{d}{m}-{n}' + (f'-{parte}' if parte else '')


def listar():
    out, vistos = [], set()
    for cr in CRIADORAS:
        base = os.path.join(ORIGEM, cr)
        for dp, _, fs in os.walk(base):
            for f in fs:
                rel = os.path.relpath(os.path.join(dp, f), ORIGEM).replace(os.sep, '/')
                full = os.path.join(dp, f)
                if not eh_video(full, f) or PULAR.search(rel): continue
                if time.time() - os.path.getmtime(full) < 120: continue  # ainda subindo
                p = nome_projeto(cr, rel)
                while p in vistos: p += 'b'
                vistos.add(p); out.append((p, rel))
    out.sort(); os.makedirs(L, exist_ok=True)
    open(f'{L}/lista.tsv', 'w', encoding='utf8', newline='\n').write(''.join(f'{a}\t{b}\n' for a, b in out))
    for a, b in out: print(f'{a:16} {b}')
    print(len(out), 'vídeos pendentes')
    return out


def lista():
    return [l.rstrip('\r\n').split('\t') for l in open(f'{L}/lista.tsv', encoding='utf8') if l.strip()]


def copiar():
    from concurrent.futures import ThreadPoolExecutor
    def um(x):
        p, rel = x; d = f'public/projetos/{p}'
        if not os.path.isdir(f'src/projetos/{p}'):
            subprocess.run(['node', 'scripts/novo.mjs', p, '--vertical'], capture_output=True)
        os.makedirs(d, exist_ok=True)
        if os.path.exists(f'{d}/bruto.mov') and os.path.getsize(f'{d}/bruto.mov'): return
        shutil.copyfile(os.path.join(ORIGEM, rel), f'{d}/bruto.part'); os.replace(f'{d}/bruto.part', f'{d}/bruto.mov')
        print('copiado', p, flush=True)
    with ThreadPoolExecutor(6) as ex: list(ex.map(um, lista()))


def probe(f, campos):
    # Lê pelo NOME: o csv do ffprobe sai na ordem dele, não na pedida (color_transfer vinha antes do r_frame_rate e quebrava, 01/12)
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', f'stream={campos}', '-of', 'default=nw=1', f], capture_output=True, text=True)
    kv = dict(l.split('=', 1) for l in r.stdout.strip().splitlines() if '=' in l)
    return [kv.get(c, '') for c in campos.split(',')]


def converter(p):
    d = f'public/projetos/{p}'; f = f'{d}/bruto.mov'
    if os.path.exists(f'{d}/.convertido'): return
    r, a, tr = (probe(f, 'r_frame_rate,avg_frame_rate,color_transfer') + ['', '', ''])[:3]
    ok = abs(eval(r) - eval(a)) < 0.05 and abs(eval(r) - 30) < 0.05
    hdr = tr in ('arib-std-b67', 'smpte2084')
    if not ok or hdr:
        if not os.path.exists(f'{d}/bruto-original.mov'): os.replace(f, f'{d}/bruto-original.mov')
        # Celular de taxa variável (47 fps no r_frame_rate, ~30 de verdade) grava os tempos dos quadros tremidos numa grade de
        # 1/48 s. O fps=30 direto escolhia pelo tempo e jogava fora ~25% dos quadros (repetindo outros): imagem travando nos
        # finais da Letícia e da Lívia (lotes 29/11). Aqui cada quadro ganha tempo igual (duração / nº de quadros) e nenhum se perde.
        n, dur = probe(f'{d}/bruto-original.mov', 'nb_frames,duration')[:2]
        passo = f'setpts=N*{float(dur) / int(n):.9f}/TB,' if n.isdigit() and int(n) > 0 and not ok else ''
        vf = passo + ('fps=30,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p'
              if hdr else 'fps=30,format=yuv420p')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/bruto-original.mov', '-vf', vf, '-c:v', 'h264_nvenc', '-preset', 'p4', '-cq', '19',
                        '-g', '15', '-bf', '0', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', f'{d}/bruto.tmp.mp4'], check=True)
        os.replace(f'{d}/bruto.tmp.mp4', f)
        print(p, 'convertido', r, a, tr, flush=True)
    open(f'{d}/.convertido', 'w').close()


def preparar():
    from concurrent.futures import ThreadPoolExecutor
    ps = [p for p, _ in lista() if os.path.exists(f'public/projetos/{p}/bruto.mov')]
    with ThreadPoolExecutor(4) as ex: list(ex.map(converter, ps))
    falta = [p for p in ps if not os.path.exists(f'src/projetos/{p}/transcricao.json') or os.path.getsize(f'src/projetos/{p}/transcricao.json') < 100]
    if falta:
        subprocess.run(['node', 'scripts/fila-transcricao.mjs', *falta, '--paralelo', '3', '--porjob', '2', '--limite', '0.92'])
        subprocess.run([sys.executable, 'scripts/lote_nomes.py', *falta])


def roteiros():
    os.makedirs(f'{L}/rot', exist_ok=True)
    crs = {rel.split('/')[0] for _, rel in lista()}
    import urllib.request
    for cr in crs:
        for k, doc in enumerate(CRIADORAS[cr][2]):
            for fmt in ('md', 'html'):
                dest = f'{L}/rot/{CRIADORAS[cr][0].rstrip("-")}{k or ""}.{fmt}'
                urllib.request.urlretrieve(f'https://docs.google.com/document/d/{doc}/export?format={fmt}', dest)
            print('roteiro', cr, k)


def secoes(arq):
    """Seções de AD do roteiro .md (export do Google Docs): título, linhas soltas e colunas da tabela (copy | EDITOR)."""
    limpa = lambda x: re.sub(r'[ \t]+', ' ', x.replace('&#10;', '\n').replace(chr(92), '').replace('**', '')).strip()
    t = open(arq, encoding='utf8').read()
    hs = [(m.start(), m.group()) for m in re.finditer(r'(?m)^#+ .*$|^\*\*AD ?\d+[^\n]*', t)]
    out = []
    for i, (s, h) in enumerate(hs):
        if h.startswith('#'): continue
        bloco = t[s:hs[i + 1][0] if i + 1 < len(hs) else len(t)]
        soltas, cols = [], []
        for l in bloco.split('\n')[1:]:
            if l.startswith('|'):
                c = [limpa(x) for x in l.strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-*:?', x) for x in c): cols.append(c)
            elif l.strip(): soltas.append(limpa(l))
        out.append(dict(n=len(out), titulo=limpa(h), soltas=soltas, cols=cols))
    return out


def casar():
    tri = lambda ws: {tuple(ws[i:i + 3]) for i in range(len(ws) - 2)}
    rots = {}
    arq_cas = f'{L}/casado.json'
    cas = json.load(open(arq_cas)) if os.path.exists(arq_cas) else {}
    for p, rel in lista():
        tj = f'src/projetos/{p}/transcricao.json'
        if not os.path.exists(tj) or os.path.getsize(tj) < 100: print(p, 'sem transcrição'); continue
        cr = rel.split('/')[0]; pre = CRIADORAS[cr][0].rstrip('-')
        cands = sorted(f for f in os.listdir(f'{L}/rot') if re.fullmatch(rf'{pre}\d*\.md', f))
        fala = tri(norm(' '.join(w['text'] for w in json.load(open(tj, encoding='utf8')))).split())
        sc = []
        for r in cands:
            if r not in rots: rots[r] = secoes(f'{L}/rot/{r}')
            for s in rots[r]:
                t = tri(norm(' '.join(c[0] for c in s['cols'] if c)).split())
                if t: sc.append((len(fala & t) / max(1, min(len(t), len(fala))), r, s['n']))
        if not sc: print(p, 'sem roteiro'); continue
        sc.sort(reverse=True); x, r, n = sc[0]; s = rots[r][n]
        cas[p] = [r, n, round(x, 2)]
        aviso = '  <-- CONFERIR (casamento fraco)' if x < 0.4 else ''
        print(f'{p:16} {r}[{n}] {s["titulo"][:45]} {x:.2f}{aviso}')
        out = [f'PROJETO: {p}', f'ARQUIVO DA CRIADORA: {rel}', f'ROTEIRO: {L}/rot/{r} (e .html), seção [{n}] (casada pela fala, {x:.2f})',
               f'TÍTULO: {s["titulo"]}', '', 'LINHAS DO AD (headline, ref, instruções soltas):'] + ['  ' + y for y in s['soltas']] + ['', 'TABELA:']
        for c in s['cols']:
            out += (['  COPY: ' + c[0], '  EDITOR: ' + ' || '.join(c[1:]), ''] if len(c) >= 2 else ['  ' + c[0]])
        open(f'{L}/ficha-{p}.txt', 'w', encoding='utf8').write('\n'.join(out))
    json.dump(cas, open(arq_cas, 'w'), indent=0)


def nome_final(cr, rel):
    base = VIDEO.sub('', rel.split('/')[-1])
    base = re.sub(r'\s*video-\d{8}-\d{4}', '', base).strip()   # Letícia: "23 11 ad 06 video-20261127-1645"
    base = re.sub(r'\s*\(\d+\)$', '', base).strip()               # Larissa 26/11 "AD05 (1)": o "(1)" é cópia do Drive, não faz parte do nome
    if not re.search(r'\d\d[ ./-]\d\d', base):                   # data só na pasta (Fernanda "23 11/AD01.mov")
        # Procurar a data DENTRO de cada pasta do caminho, nunca atravessando a barra: "CONTA 01/22 11" dava "01/22" (02/12).
        dt = [m for parte in rel.split('/')[:-1] for m in re.findall(r'(?<!\d)(\d\d[ .-]\d\d)(?!\d)', parte)]
        if dt: base = f'{dt[-1]} {base}'
    return f'{CRIADORAS[cr][1]} {base}'


def entregar():
    seco = '--seco' in args
    grupos = {}  # partes (-1, -2) do mesmo AD vão juntas, com o final do projeto da última parte
    for p, rel in lista():
        chave = re.sub(r'-\d$', '', p) if re.search(r'ad\d\d-\d$', p) else p
        grupos.setdefault(chave, []).append((p, rel))
    for chave, itens in grupos.items():
        if soltos and chave not in soltos and not any(p in soltos for p, _ in itens): continue
        cr = itens[0][1].split('/')[0]
        final = next((f'out/{q}-final.mp4' for q in [chave] + [p for p, _ in reversed(itens)] if os.path.exists(f'out/{q}-final.mp4')), None)
        nome = re.sub(r'\s*-\s*\d$', '', nome_final(cr, itens[0][1]))
        origs = [os.path.join(ORIGEM, rel) for _, rel in itens]
        dest = pasta_final(cr, nome, criar=False)
        print(f'{chave:16} -> {dest}')
        if not final: print('   FALTA o final'); continue
        falta = [o for o in origs if not os.path.exists(o)]
        alvo = os.path.join(dest, nome + '.mp4')
        if falta and os.path.exists(alvo):  # já entregue: só atualiza o final se foi remontado depois
            if os.path.getmtime(final) > os.path.getmtime(alvo) + 1 and not seco:
                shutil.copy2(final, alvo); print('   final atualizado')
            else: print('   já entregue')
            continue
        if falta: print('   FALTA o original', falta); continue
        if seco: continue
        os.makedirs(dest, exist_ok=True)
        shutil.copy2(final, os.path.join(dest, nome + '.mp4'))
        for o in origs: shutil.move(o, os.path.join(dest, os.path.basename(o)))
        # Regra de 02/12: a pasta de origem que ficou vazia também sai (vai para a lixeira do Drive).
        for o in origs:
            for pv in apagar_origem_vazia(o): print('   pasta de origem apagada:', os.path.relpath(pv, ORIGEM))
        print('   ok')


def tudo():
    if not listar(): return
    copiar(); roteiros(); preparar(); casar()


if cmd == 'vigia':
    while True:
        try: tudo()
        except Exception as e: print('vigia: erro', e, flush=True)
        time.sleep(int(opc('--intervalo', 300)))
else:
    {'listar': listar, 'copiar': copiar, 'preparar': preparar, 'roteiros': roteiros, 'casar': casar, 'tudo': tudo, 'entregar': entregar}.get(
        cmd, lambda: print(open(__file__, encoding='utf8').read().split('import json')[0]))()
