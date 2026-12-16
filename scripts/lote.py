# Lote de ADs das criadoras — o encanamento fixo (melhoria de 29/11): o que é igual em todo lote fica aqui; o que cada roteiro pede
# continua no plano-ad.json de cada vídeo (escrito pelo agente daquele vídeo, regras em biblioteca/temas/edicao-simples/regras-lote.md).
#
# Uso (na raiz do projeto):
#   python scripts/lote.py listar   [--lote 2911]   vídeos pendentes no Drive -> entrada/lote<DDMM>/lista.tsv (projeto, caminho)
#   python scripts/lote.py copiar   [--lote ...]    copia do Drive (G:) para public/projetos/<p>/bruto.mov e cria os projetos
#   python scripts/lote.py preparar [--lote ...]    converte (taxa variável/HDR) e transcreve (Whisper na placa, 3 por vez) + nomes
#   python scripts/lote.py roteiros [--lote ...]    baixa os roteiros (Google Docs) das criadoras do lote em entrada/lote<DDMM>/rot/
#   python scripts/lote.py casar    [--lote ...]    casa cada vídeo com o AD do roteiro pela fala e grava as fichas para os agentes
#                                                   (02/12: + CHECKLIST, HEADLINE em N linhas, MARCA x pasta, 2 PERSONAGENS, partes,
#                                                   DIAGNÓSTICO, FORMATO; entrada/<lote>/duplas.tsv e brief-<p>.md)
#   python scripts/lote.py adiantar [--lote ...] [projeto ...]  literal.json / silencios.json / rosto.json antes dos agentes (pula duplas.tsv)
#   python scripts/lote.py fotos    [--lote ...] [projeto ...]  índice das fotos DA CRIADORA (scripts/fotos-criadora.py) nos projetos cuja
#                                                   ficha pede foto dela/envelhecida: public/projetos/<p>/fotos/{indice.json,folha.jpg}
#   python scripts/lote.py tudo     [--lote ...]    listar + copiar + roteiros + preparar + casar + fotos + adiantar
#   python scripts/lote.py perguntas [--lote ...]   junta os `_pendenciasUsuario` dos plano-ad.json em entrada/<lote>/perguntas.md
#   python scripts/lote.py entregar [--lote ...] [--seco] [--reter] [--forcar] [projeto ...]
#       final + original(is) em CONTAS A POSTAR(ttk)/<Criadora>/videos prontos/<nome>/; confere a cópia (tamanho+duração) e
#       imprime as pendências; --reter segura vídeos com pendência "bloqueia"; --forcar passa pelo portão do laudo (conferir-ad).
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
# Só --lote e --intervalo levam valor; --seco/--forcar/--reter não "comem" o projeto seguinte (bug até 02/12: `entregar --seco p` fazia o lote todo).
COM_VALOR = ('--lote', '--intervalo')
soltos = [a for i, a in enumerate(args[1:], 1) if not a.startswith('--') and args[i - 1] not in COM_VALOR]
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


def duplicados():
    """Decisões da aba Duplicados do painel (16/12): {caminho na origem: tamanho} que aguardam o usuário e que ele aprovou para editar."""
    try: d = json.load(open('.painel/duplicados.json', encoding='utf8'))
    except (OSError, ValueError): d = {}
    return d.get('aguardando', {}), d.get('aprovados', {})


def cancelados():
    """Vídeos cancelados no painel (16/12; a criadora grava de novo): ({projetos}, {tamanhos das gravações antigas})."""
    if not os.path.exists('.painel/cancelados.json'): return set(), set()
    d = json.load(open('.painel/cancelados.json', encoding='utf8'))
    return {p for c in d for p in c['projetos']}, {t for c in d for t in c['tamanhos']}


def listar():
    out, vistos = [], set(); aguarda, aprov = duplicados(); canc, canc_tam = cancelados()
    for cr in CRIADORAS:
        base = os.path.join(ORIGEM, cr)
        for dp, _, fs in os.walk(base):
            for f in fs:
                rel = os.path.relpath(os.path.join(dp, f), ORIGEM).replace(os.sep, '/')
                full = os.path.join(dp, f)
                if not eh_video(full, f) or PULAR.search(rel): continue
                if time.time() - os.path.getmtime(full) < 120: continue  # ainda subindo
                tam = os.path.getsize(full)
                if aguarda.get(rel) == tam: print(f'DUPLICADO, fora do lote (já foi editado; o usuário decide na aba Duplicados): {rel}'); continue
                if tam in canc_tam: print(f'CANCELADO pelo usuário, fora do lote (a criadora vai gravar de novo): {rel}'); continue
                p = nome_projeto(cr, rel)
                if p in canc:  # gravação nova de um vídeo cancelado: projeto novo, senão o lote reaproveitaria a gravação antiga deste PC
                    while p in canc: p += 'n'
                    print(f'REGRAVADO depois de cancelado: editar como {p}: {rel}')
                if aprov.get(rel) == tam: p += 'r'; print(f'APROVADO PELO USUÁRIO: editar de novo como {p}, mesmo já existindo um vídeo entregue: {rel}')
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


def maior_buraco(f):
    """Maior intervalo (s) entre quadros seguidos do vídeo, pelos tempos dos pacotes."""
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', f],
                       capture_output=True, text=True)
    t = sorted(float(x.strip(',')) for x in r.stdout.split() if x.strip(',').replace('.', '', 1).isdigit())
    return max((b - a for a, b in zip(t, t[1:])), default=0.0)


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
        # 11/12 (v0712-ad06, "áudio atrasado"): o celular parou a IMAGEM 5,7 s antes do fim e o som continuou. Espalhar os quadros
        # pela duração atrasou a imagem até 4,6 s. Com buraco > 0,5 s entre quadros não é tempo tremido: fica o tempo real (fps=30).
        if passo and maior_buraco(f'{d}/bruto-original.mov') > 0.5:
            print(p, 'AVISO: buraco de imagem no original; convertido no tempo real (o trecho sem imagem fica parado)', flush=True)
            passo = ''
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


# ---------- Ficha enriquecida (02/12: propostas L1, D8, L8, B5) ----------
# Tudo aqui só ACRESCENTA linhas à ficha (as linhas antigas saem iguais) e nada levanta exceção para fora: um problema em uma
# destas funções vira uma linha "(falhou: ...)" na ficha, nunca derruba o casar/vigia.
# Instruções genéricas (padrão do AD), as mesmas de entrada/lote1711/esp.py.
GEN = ('PARA CRIADORES', 'Grave o vídeo onde', 'Só se atente', 'formato das legendas', 'formato da Headline e legendas', 'formato da headline e legendas',
       'Se tiver o produto, mostra', 'Se a criadora não tiver o produto', 'Seta apontando')
MARCAS_JSON = 'biblioteca/temas/edicao-simples/marcas.json'
IMG = re.compile(r'\.(jpe?g|png|heic|webp)$', re.I)
PULAR_IMG = re.compile(r'(^|/)(augusto|PRODUTOS|PRODUTOS - CRIADORAS|COPIES|DENNER|videos prontos)(/|$)|EDITADOS', re.I)
_cache = {}


def itens_editor(cols):
    """Itens da coluna EDITOR, um por 'Criadora:'/'EDITOR:' (o export .md junta os parágrafos da célula numa linha só)."""
    itens = []
    for c in cols:
        if len(c) < 2: continue
        for x in re.split(r'(?=(?:Criadora|EDITOR)\s*:)', ' || '.join(c[1:])):
            x = x.strip(' |')
            if not x: continue
            if not re.match(r'(Criadora|EDITOR)\s*:', x) and any(g in x for g in GEN) and 'http' not in x: continue  # "PARA CRIADORES E EDITOR"
            itens.append(x)
    return itens


def eh_padrao(item):
    return any(g in item for g in GEN) and 'http' not in item and 'headline' not in item.lower()


def linhas_headline(soltas):
    """'HEADLINE: a' + linhas soltas seguintes (até Ref/link/instrução) -> ['a', 'b', ...]; None se a seção não tem headline."""
    ls = [l.strip() for s in soltas for l in s.split('\n')]
    for i, l in enumerate(ls):
        m = re.match(r'HEADLINE\s*:?\s*(.*)', l, re.I)
        if not m: continue
        out = [m.group(1).strip()] if m.group(1).strip() else []
        for x in ls[i + 1:]:
            if not x or re.match(r'(Ref|EDITOR|Criadora|Copy)\b', x, re.I) or 'http' in x: break
            out.append(x)
        return out
    return None


def marcas():
    if 'marcas' not in _cache:
        try: _cache['marcas'] = [m for m in json.load(open(MARCAS_JSON, encoding='utf8'))['marcas'] if m.get('detecta')]
        except (OSError, ValueError, KeyError): _cache['marcas'] = []
    return _cache['marcas']


def marcas_em(txt):
    t = ' ' + ' '.join(norm(txt).split()) + ' '
    return [m for m in marcas() if re.search(m['detecta'], t)]


def linhas_marca(rel, titulo, copy):
    """MARCA da copy x marca da pasta/título (L8). DIVERGE só se a pasta/título cita uma marca que a copy não cita E a copy cita outra."""
    mc, mp = marcas_em(copy), marcas_em(rel + ' ' + titulo)
    nc = [m['marca'] for m in mc]
    out = ['MARCA (copy): ' + (', '.join(f"{m['marca']} (foto {m.get('foto', '?')})" for m in mc) or '(a copy não cita marca do marcas.json)')
           + ' | PASTA/TÍTULO: ' + (', '.join(m['marca'] for m in mp) or '-')]
    fora = [m['marca'] for m in mp if m['marca'] not in nc]
    if fora and nc:
        out[0] += '  <-- DIVERGE'
        out.append(f'AVISO: pasta/título diz {", ".join(fora)}, a copy diz {", ".join(nc)}: o B-roll segue a marca que a criadora FALA (aprendizado 02/12).')
    out += [f"NOTA {m['marca']}: {m['notas']}" for m in mc if m.get('notas')]
    return out


def personagens(editor):
    """D8: 3 classes honestas. Nunca afirma 'duplas: sim' — a forma depende do que foi gravado."""
    dupla = re.search(r'2 personagens|duplas|avatar 1|avatar 2', editor, re.I)
    cheia = re.search(r'tela cheia|takes diferentes|takes alternados|ocupar toda a tela', editor, re.I)
    if cheia and (dupla or re.search(r'takes', editor, re.I)):
        return 'tela-cheia', ('2 PERSONAGENS: TELA CHEIA, takes alternados (NÃO use duplas-lado; regras-lote "2 personagens em TELA CHEIA")')
    if dupla:
        return '2-personagens', ('2 PERSONAGENS NO ROTEIRO: conferir no bruto se há 2 lados gravados (lado a lado = duplas-lado) ou um só '
                                 '(sem duplas-lado, ver Maria Clara 22/11 em aprendizado) ou falas em tela cheia (regras-lote)')
    return '', ''


ROMANO = {'i': 1, 'ii': 2, 'iii': 3, 'iv': 4}


def partes(itens):
    """Projetos da MESMA pasta do Drive que são partes de um AD só: 'parte I/II', '05' + '05.1'/'05-1'. -> {p: [(n, p, arquivo), ...]}"""
    por_pasta = {}
    for p, rel in itens:
        pasta, arq = rel.rsplit('/', 1) if '/' in rel else ('', rel)
        por_pasta.setdefault(pasta, []).append((p, VIDEO.sub('', arq).strip(), arq))
    out = {}
    for pasta, xs in por_pasta.items():
        stems = {s for _, s, _ in xs}; grupo = []
        for p, s, arq in xs:
            m = re.search(r'\bpart(?:e)?\s*(iv|i{1,3}|\d)\s*$', s, re.I)
            n = re.match(r'(.*?)\s*[.-]\s*(\d)$', s)
            if m: grupo.append((ROMANO.get(m.group(1).lower(), int(m.group(1)) if m.group(1).isdigit() else 9), p, arq))
            elif n and n.group(1) in stems: grupo.append((int(n.group(2)) + 1, p, arq))
            elif any(re.match(re.escape(s) + r'\s*[.-]\s*\d$', o) for o in stems): grupo.append((0, p, arq))
        if len(grupo) >= 2:
            grupo.sort()
            for _, p, _ in grupo: out[p] = grupo
    return out


def diagnostico(p):
    """B5: duração do vídeo x áudio do bruto (o original, se a conversão guardou). Cache em public/projetos/<p>/diagnostico.json."""
    d = f'public/projetos/{p}'
    f = next((x for x in (f'{d}/bruto-original.mov', f'{d}/bruto.mov') if os.path.exists(x)), None)
    if not f: return None
    st = os.stat(f); chave = [os.path.basename(f), st.st_size, int(st.st_mtime)]
    try:
        j = json.load(open(f'{d}/diagnostico.json', encoding='utf8'))
        if j.get('chave') == chave: return j
    except (OSError, ValueError): pass
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration', '-of', 'json', f], capture_output=True, text=True)
    dur = {}
    for s in json.loads(r.stdout or '{}').get('streams', []):
        try: dur.setdefault(s['codec_type'], float(s['duration']))
        except (KeyError, ValueError): pass
    j = dict(chave=chave, arquivo=f, dur_video=dur.get('video'), dur_audio=dur.get('audio'), convertido=os.path.exists(f'{d}/bruto-original.mov'))
    json.dump(j, open(f'{d}/diagnostico.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    return j


def imagens_criadora(cr):
    """Imagens da pasta da criadora no Drive (qualquer profundidade, raiz inclusive: a foto da Vanessa estava na raiz, 01/12)."""
    if cr not in _cache:
        out = []
        for dp, _, fs in os.walk(os.path.join(ORIGEM, cr)):
            for f in fs:
                rel = os.path.relpath(os.path.join(dp, f), ORIGEM).replace(os.sep, '/')
                if IMG.search(f) and not PULAR_IMG.search(rel): out.append(rel)
        _cache[cr] = sorted(out)
    return _cache[cr]


def refs_locais():
    if 'refs' not in _cache:
        out = []
        for d in os.scandir('public/projetos'):
            if d.is_dir():
                try: out += [f'public/projetos/{d.name}/{f.name}' for f in os.scandir(d.path) if f.name.lower().endswith(('.mp4', '.mov', '.webm'))]
                except OSError: pass
        _cache['refs'] = out
    return _cache['refs']


def linhas_diagnostico(p, cr, s):
    texto = '\n'.join(s['soltas'] + [' '.join(c) for c in s['cols']])
    editor = '\n'.join(s['soltas'] + [' '.join(c[1:]) for c in s['cols'] if len(c) >= 2])
    out = []
    try:
        j = diagnostico(p)
        if j and j['dur_video'] and j['dur_audio'] is None:
            out.append(f"BRUTO SEM ÁUDIO ({j['arquivo']}): AVISAR O USUÁRIO (_pendenciasUsuario tipo audio-bruto).")
        elif j and j['dur_video'] and j['dur_audio'] and abs(j['dur_video'] - j['dur_audio']) > 1:
            out.append(f"ÁUDIO {j['dur_audio']:.1f} s × VÍDEO {j['dur_video']:.1f} s ({j['arquivo']}): o trecho sem som não é recuperável; "
                       'AVISAR O USUÁRIO (_pendenciasUsuario tipo audio-bruto).')
    except Exception as e: out.append(f'(diagnóstico do bruto falhou: {e})')
    if re.search(r'\bfoto|imagem|envelhec', editor, re.I):
        try:
            ims = imagens_criadora(cr)
            if ims:
                out.append(f'IMAGENS NA PASTA DA CRIADORA NO DRIVE ({len(ims)}; a foto pedida pode ser de terceiro — confira; HEIC: ffmpeg -i x.HEIC -frames:v 1 x.jpg):')
                out += [f'  {ORIGEM}/{x}' for x in ims[:10]] + ([f'  ... e mais {len(ims) - 10}'] if len(ims) > 10 else [])
            else:
                out.append('IMAGENS NA PASTA DA CRIADORA NO DRIVE: nenhuma. Se o EDITOR pede foto DA CRIADORA: gerar do quadro e DESTACAR '
                           '(_pendenciasUsuario tipo foto-criadora). "Captura de tela" com link = baixar o link.')
        except Exception as e: out.append(f'(busca de imagens falhou: {e})')
    # Links "[ssstik.io_<id>.mp4](https://drive.google.com/file/d/<idDrive>/...)": o mesmo arquivo tem 2 ids; procura cópia local pelos dois.
    refs = {}
    for nome, link, idd in re.findall(r'\[([^\]]*)\]\((https?://drive\.google\.com/file/d/([\w-]+)[^)\s]*)\)', texto):
        refs.setdefault(nome.strip() or idd, (link, [i for i in re.findall(r'(\d{12,})', nome)] + [idd]))
    for i in re.findall(r'ssstik\.io_(\d+)', texto):
        if not any(i in ids for _, ids in refs.values()): refs.setdefault(f'ssstik.io_{i}', ('', [i]))
    if refs:
        out.append('REFS/ARQUIVOS CITADOS (cópia local, se já existe):')
        for nome, (link, ids) in refs.items():
            loc = [x for x in refs_locais() if any(i in x for i in ids)]
            out.append(f'  {nome}: ' + (', '.join(loc[:3]) if loc else
                       f'sem cópia local -> node scripts/baixar-drive.mjs "{link}" public/projetos/{p}' if link else 'sem cópia local (tikwm/ssstik)'))
    return out


def formato_ad():
    """scripts/formato-ad.py como módulo (o nome tem hífen)."""
    if 'formato' not in _cache:
        import importlib.util
        spec = importlib.util.spec_from_file_location('formato_ad', 'scripts/formato-ad.py')
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); _cache['formato'] = m
    return _cache['formato']


def casar():
    tri = lambda ws: {tuple(ws[i:i + 3]) for i in range(len(ws) - 2)}
    rots = {}
    arq_cas = f'{L}/casado.json'
    cas = json.load(open(arq_cas)) if os.path.exists(arq_cas) else {}
    try: par = partes(lista())
    except Exception as e: par = {}; print('partes: erro', e)
    duplas = []
    try:  # B7: lição nova no aprendizado sem lugar nas regras
        subprocess.run([sys.executable, 'scripts/aprendizado.py', 'pendentes', '--resumo'], timeout=20)
    except Exception: pass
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
        # Linhas novas logo abaixo do TÍTULO (D8 2 personagens/partes, L8 marca); as antigas ficam iguais.
        editor = ' '.join(' '.join(c[1:]) for c in s['cols'] if len(c) >= 2)
        copy = ' '.join(c[0] for c in s['cols'] if c)
        extra = []
        classe, rot2 = personagens(editor)
        if rot2: extra.append(rot2)
        irmaos = [q for _, q, _ in par.get(p, []) if q != p]
        if irmaos:
            g = par[p]
            extra.append('OUTRA PARTE DO MESMO AD: ' + ', '.join(f'{q} ({a})' for _, q, a in g if q != p))
            extra.append(f'NÃO EDITE AS PARTES SEPARADAS: um agente só (o de {g[0][1]}), orig-a = {g[0][1]} ({g[0][2]}), orig-b = {g[1][1]} ({g[1][2]}); '
                         'confirme pelo áudio quem pergunta e quem responde.')
        if classe or irmaos: duplas.append((p, classe or '-', ','.join(irmaos) or '-'))
        try: extra += linhas_marca(rel, s['titulo'], copy)
        except Exception as e: extra.append(f'(marca falhou: {e})')
        tela = (f'{p:16} {r}[{n}] {s["titulo"][:45]} {x:.2f}{aviso}' + (f'  [{classe}]' if classe else '') + (f'  [partes: {",".join(irmaos)}]' if irmaos else '')
              + ('  <-- MARCA DIVERGE' if any('DIVERGE' in e for e in extra) else ''))
        out = [f'PROJETO: {p}', f'ARQUIVO DA CRIADORA: {rel}', f'ROTEIRO: {L}/rot/{r} (e .html), seção [{n}] (casada pela fala, {x:.2f})',
               f'TÍTULO: {s["titulo"]}'] + extra + ['', 'LINHAS DO AD (headline, ref, instruções soltas):'] + ['  ' + y for y in s['soltas']] + ['', 'TABELA:']
        for c in s['cols']:
            out += (['  COPY: ' + c[0], '  EDITOR: ' + ' || '.join(c[1:]), ''] if len(c) >= 2 else ['  ' + c[0]])
        # L1: CHECKLIST item a item (o agente responde cada um no relatório; o verificador confere a mesma lista).
        its = itens_editor(s['cols']); hl = linhas_headline(s['soltas'])
        out += ['', 'CHECKLIST (responda item a item no relatório: feito / não feito e por quê; [padrão] = o montar-ads já faz):']
        out += [f'  {k}. ' + ('[padrão] ' if eh_padrao(it) else '') + it for k, it in enumerate(its, 1)]
        if hl is not None:
            out.append(f'  HEADLINE em {len(hl)} linha(s), uma por linha, sem quebrar nem juntar: ' + ' '.join(f'{k}) {t}' for k, t in enumerate(hl, 1)))
        try: diag = linhas_diagnostico(p, rel.split('/')[0], s)
        except Exception as e: diag = [f'(diagnóstico falhou: {e})']
        if diag: out += ['', 'DIAGNÓSTICO (gerado pelo lote.py casar):'] + ['  ' + y for y in diag]
        # B2: formato detectado (linha FORMATO logo abaixo do TÍTULO) + entrada/<lote>/brief-<p>.md (regras gerais + blocos do formato).
        fs = None
        try: fs = formato_ad().detectar('\n'.join(out))
        except Exception as e: print(f'   formato: erro {e}')
        if fs is not None:
            out.insert(next(i for i, y in enumerate(out) if y.startswith('TÍTULO: ')) + 1,
                       f'FORMATO (detectado por palavra-chave; regras dele em {L}/brief-{p}.md): ' + (', '.join(fs) or 'simples'))
        open(f'{L}/ficha-{p}.txt', 'w', encoding='utf8').write('\n'.join(out))
        if fs is not None:
            try: formato_ad().brief(f'{L}/ficha-{p}.txt')
            except Exception as e: print(f'   brief: erro {e}')
        print(tela + '  {' + (', '.join(fs) if fs else ('simples' if fs is not None else '?')) + '}')
    json.dump(cas, open(arq_cas, 'w'), indent=0)
    # D8: lista para o orquestrador lançar 1 agente por par e saber quem tem 2 personagens.
    open(f'{L}/duplas.tsv', 'w', encoding='utf8', newline='\n').write('projeto\tclasse\tirmaos\n' + ''.join(f'{a}\t{b}\t{c}\n' for a, b, c in duplas))


def nome_final(cr, rel):
    base = VIDEO.sub('', rel.split('/')[-1])
    base = re.sub(r'\s*video-\d{8}-\d{4}', '', base).strip()   # Letícia: "23 11 ad 06 video-20261127-1645"
    base = re.sub(r'\s*\(\d+\)$', '', base).strip()               # Larissa 26/11 "AD05 (1)": o "(1)" é cópia do Drive, não faz parte do nome
    if not re.search(r'\d\d[ ./-]\d\d', base):                   # data só na pasta (Fernanda "23 11/AD01.mov")
        # Procurar a data DENTRO de cada pasta do caminho, nunca atravessando a barra: "CONTA 01/22 11" dava "01/22" (02/12).
        dt = [m for parte in rel.split('/')[:-1] for m in re.findall(r'(?<!\d)(\d\d[ .-]\d\d)(?!\d)', parte)]
        if dt: base = f'{dt[-1]} {base}'
    return f'{CRIADORAS[cr][1]} {base}'


# Trello jVr48Aps (15/12/2026): produto FÍSICO sai SEM música; o nome da música sugerida vai no fim do nome do arquivo
# ("<Criadora> <data> <ad> - <música>"). No plano-ad.json: "_produtoFisico": true e "_musica": "Nome - Artista".
def planos_de(itens):
    out = []
    for p, _ in itens:
        try: out.append(json.load(open(f'src/projetos/{p}/plano-ad.json', encoding='utf8')))
        except (OSError, ValueError): pass
    return out


def musica_no_nome(nome, itens):
    """-> (nome com a música, é produto físico, música)"""
    pl = planos_de(itens)
    fisico = any(x.get('_produtoFisico') for x in pl)
    mus = next((str(x['_musica']) for x in pl if x.get('_musica')), '')
    mus = re.sub(r'\s+', ' ', re.sub(r'[<>:"/\\|?*\x00-\x1f]', ' ', mus)).strip(' .')[:80]
    return (f'{nome} - {mus}' if fisico and mus else nome), fisico, mus


def grupos():
    """Partes (-1, -2, b) do mesmo AD vão juntas, com o final do projeto da última parte."""
    gs = {}
    todos = {p for p, _ in lista()}
    for p, rel in lista():
        # partes "-1", "-2" do mesmo AD (v2211-ad05-1; Lívia 22 11 05 + 05.1 = li-2211-05 e li-2211-05-1): só quando o nome sem o sufixo também está na lista
        chave = re.sub(r'-\d$', '', p) if (re.search(r'ad\d\d-\d$', p) or re.sub(r'-\d$', '', p) in todos) else p
        # 02/12: "AD 05 - parte I" + "parte II" viraram la-2211-ad05 e la-2211-ad05b: o 'b' também é parte do mesmo AD
        # 03/12: só se as duas partes estiverem na MESMA pasta (Larissa 22/11: "AD 06 - Parte II" estava na pasta do AD 07 e é o
        # lado das respostas dele; juntar com o AD 06 levaria o original para o vídeo errado).
        pasta = rel.rsplit('/', 1)[0]
        if p.endswith('b') and p[:-1] in todos and any(q == p[:-1] and r.rsplit('/', 1)[0] == pasta for q, r in lista()): chave = p[:-1]
        gs.setdefault(chave, []).append((p, rel))
    return gs


# ---------- Pendências para o usuário (02/12, proposta L6) ----------
# O agente NÃO pergunta: quando o material não permite cumprir o roteiro, registra no plano-ad.json
#   "_pendenciasUsuario": [{"tipo", "pediu", "temos", "fez", "pergunta", "bloqueia"}]
# com tipo em TIPOS_PEND. `lote.py perguntas` junta tudo em entrada/<lote>/perguntas.md (o principal cola no fim da mensagem ao
# usuário) e `entregar` imprime a pendência ao lado de cada vídeo. Reter a entrega só com --reter (desligado: o usuário entrega e avisa).
TIPOS_PEND = ('foto-criadora', 'foto-produto', 'segundo-lado', 'pausa-som', 'audio-bruto', 'copy-nao-gravada', 'desvio-ref')


def pendencias(p):
    try: pl = json.load(open(f'src/projetos/{p}/plano-ad.json', encoding='utf8'))
    except (OSError, ValueError): return None  # sem plano
    ps = pl.get('_pendenciasUsuario') or []
    return [x if isinstance(x, dict) else {'tipo': 'outro', 'pergunta': str(x)} for x in ps]


def perguntas(imprimir=True):
    """-> {chave do grupo: [pendências]}; grava entrada/<lote>/perguntas.md."""
    linhas, res = [], {}
    for chave, itens in grupos().items():
        cr = itens[0][1].split('/')[0]
        nome = re.sub(r'\s*-\s*\d$', '', nome_final(cr, itens[0][1]))
        ps, sem_plano = [], []
        for p, _ in itens:
            x = pendencias(p)
            if x is None: sem_plano.append(p)
            else: ps += [dict(y, projeto=p) for y in x]
        tem_final = any(os.path.exists(f'out/{q}-final.mp4') for q in [chave] + [p for p, _ in itens])
        if len(sem_plano) == len(itens) and not tem_final:
            ps.append({'tipo': 'nao-editado', 'pergunta': 'não editado (sem plano-ad.json e sem final): ver o relatório do agente', 'projeto': chave})
        if not ps: continue
        res[chave] = ps
        for y in ps:
            tipo = y.get('tipo', '?') + ('' if y.get('tipo') in TIPOS_PEND + ('nao-editado',) else ' (tipo fora da lista)')
            partes_txt = [f"pediu: {y['pediu']}" if y.get('pediu') else '', f"temos: {y['temos']}" if y.get('temos') else '',
                          f"fez: {y['fez']}" if y.get('fez') else '', f"PERGUNTA: {y['pergunta']}" if y.get('pergunta') else '']
            linhas.append(f"- **{nome}** ({y['projeto']}) [{tipo}{', BLOQUEIA' if y.get('bloqueia') else ''}] " + '; '.join(s for s in partes_txt if s))
    os.makedirs(L, exist_ok=True)
    txt = (f'# Pendências para o usuário — lote {lote}\n\n' + '\n'.join(linhas) + '\n') if linhas else f'# Pendências para o usuário — lote {lote}\n\nNenhuma.\n'
    open(f'{L}/perguntas.md', 'w', encoding='utf8').write(txt)
    if imprimir: print(txt)
    return res


# ---------- Portão de entrega (02/12, proposta P2) ----------
# Mecânico e determinístico: a cópia no Drive tem de ter o mesmo tamanho e a mesma duração do out/ (senão é apagada: Letícia 23/11 07
# truncada, 01/12). Laudo do conferir-ad: só vale se for DESTE arquivo (mtime ±2 s e tamanho); bloqueia só os tipos mecânicos em
# BLOQUEIA; os outros reprovas saem como AVISO até a precisão deles ser medida contra a auditoria. Enquanto scripts/conferir-ad.py
# não existir no repositório, o portão do laudo só avisa. --forcar passa por cima (fica registrado em out/conferir/entregas.jsonl).
CONFERIR_AD = 'scripts/conferir-ad.py'
LAUDOS = 'out/conferir'
BLOQUEIA = {'arquivo', 'ffprobe', 'formato', 'audio-video', 'retranscricao'}


def duracao(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f], capture_output=True, text=True)
    try: return float(r.stdout.strip())
    except ValueError: return None


def copia_conferida(final, alvo):
    """copy2 + confere tamanho e duração da cópia; se não bate, apaga a cópia e devolve False."""
    shutil.copy2(final, alvo)
    a, b = duracao(final), duracao(alvo)
    if os.path.getsize(alvo) == os.path.getsize(final) and a is not None and b is not None and abs(a - b) <= 0.1: return True
    try: os.remove(alvo)
    except OSError: pass
    print(f'   ERRO: a cópia no destino não bate com {final} (tamanho/duração {b} x {a}); cópia apagada, originais NÃO movidos')
    return False


def portao(final):
    """-> (pode entregar, [mensagens], [tipos reprovados])"""
    if not os.path.exists(CONFERIR_AD):
        return True, [f'AVISO: {CONFERIR_AD} ainda não existe no repositório: entrega sem laudo (só a cópia é conferida)'], []
    q = os.path.basename(final)[:-len('-final.mp4')]
    lj = next((x for x in (f'{LAUDOS}/{q}.json', f'{LAUDOS}/{q}-final.json') if os.path.exists(x)), None)
    if not lj: return False, [f'NÃO ENTREGUE: falta conferência (python {CONFERIR_AD} {q})'], []
    try: j = json.load(open(lj, encoding='utf8'))
    except ValueError: return False, [f'NÃO ENTREGUE: laudo ilegível {lj}'], []
    st = os.stat(final); fj = j.get('final') or {}
    if abs(float(fj.get('mtime', 0)) - st.st_mtime) > 2 or int(fj.get('size', -1)) != st.st_size:
        return False, [f'NÃO ENTREGUE: o laudo {lj} é de outra versão do final (remontado depois): rode de novo python {CONFERIR_AD} {q}'], []
    if j.get('aceito_por_principal'):  # o principal aceitou as reprovas deste mesmo arquivo (conferir-ad --aceitar)
        return True, [f"aceito pelo principal: {j['aceito_por_principal']}"], [r.get('tipo') for r in j.get('reprova', []) if isinstance(r, dict)]
    rep = [r for r in j.get('reprova', []) if isinstance(r, dict)]
    bloq = [r for r in rep if r.get('tipo') in BLOQUEIA]
    msgs = [f"NÃO ENTREGUE: {r.get('tipo')}: {str(r.get('msg', ''))[:160]}" for r in bloq]
    msgs += [f"AVISO (não bloqueia hoje): {r.get('tipo')}: {str(r.get('msg', ''))[:160]}" for r in rep if r not in bloq]
    return not bloq, msgs, [r.get('tipo') for r in rep]


def registrar_entrega(**kw):
    os.makedirs(LAUDOS, exist_ok=True)
    with open(f'{LAUDOS}/entregas.jsonl', 'a', encoding='utf8') as h:
        h.write(json.dumps(dict(hora=datetime.datetime.now().isoformat(timespec='seconds'), lote=lote, **kw), ensure_ascii=False) + '\n')


def entregar():
    seco, forcar, reter = '--seco' in args, '--forcar' in args, '--reter' in args
    pend = perguntas(imprimir=False)
    for chave, itens in grupos().items():
        if soltos and chave not in soltos and not any(p in soltos for p, _ in itens): continue
        cr = itens[0][1].split('/')[0]
        final = next((f'out/{q}-final.mp4' for q in [chave] + [p for p, _ in reversed(itens)] if os.path.exists(f'out/{q}-final.mp4')), None)
        nome = re.sub(r'\s*-\s*\d$', '', nome_final(cr, itens[0][1]))
        nome, fisico, mus = musica_no_nome(nome, itens)
        origs = [os.path.join(ORIGEM, rel) for _, rel in itens]
        dest = pasta_final(cr, nome, criar=False)
        print(f'{chave:16} -> {dest}')
        for y in pend.get(chave, []): print(f"   PENDÊNCIA [{y.get('tipo')}]: {y.get('pergunta') or y.get('fez') or ''}"[:220])
        if fisico and not mus: print('   AVISO: produto físico sem "_musica" no plano: o nome da música não vai no arquivo')
        if not final: print('   FALTA o final'); continue
        falta = [o for o in origs if not os.path.exists(o)]
        alvo = os.path.join(dest, nome + '.mp4')
        if falta and os.path.exists(alvo):  # já entregue: só atualiza o final se foi remontado depois (pendência = só aviso)
            if os.path.getmtime(final) > os.path.getmtime(alvo) + 1 and not seco:
                ok, msgs, tipos = portao(final)
                for m in msgs: print('  ', m)
                if not ok and not forcar: continue
                if copia_conferida(final, alvo):
                    print('   final atualizado'); registrar_entrega(projeto=chave, alvo=alvo, atualizado=True, forcar=forcar and not ok, reprovas=tipos)
            else: print('   já entregue')
            continue
        if falta: print('   FALTA o original', falta); continue
        if reter and any(y.get('bloqueia') for y in pend.get(chave, [])):
            print('   FALTA resposta do usuário (--reter): ver entrada/<lote>/perguntas.md'); continue
        ok, msgs, tipos = portao(final)
        for m in msgs: print('  ', m)
        if not ok and not forcar: continue
        if not ok: print('   --forcar: entregando apesar do portão (registrado em out/conferir/entregas.jsonl; diga no relatório)')
        # 12/12 (lo-0812-7r): vídeo novo com o mesmo nome de um já entregue sobrescreveu o final E o original antigos.
        # Entrega nova nunca escreve por cima: outro vídeo com o mesmo nome vai para "<nome> (2)", "(3)"...
        def ocupado(d): return os.path.exists(os.path.join(d, nome + '.mp4')) or any(os.path.exists(os.path.join(d, os.path.basename(o))) for o in origs)
        if ocupado(dest):
            n = 2
            while ocupado(f'{dest} ({n})'): n += 1
            dest = f'{dest} ({n})'; alvo = os.path.join(dest, nome + '.mp4')
            print(f'   JÁ EXISTE entrega com esse nome: indo para {os.path.basename(dest)} (nada foi sobrescrito)')
        if seco: continue
        os.makedirs(dest, exist_ok=True)
        if not copia_conferida(final, alvo): continue
        for o in origs: shutil.move(o, os.path.join(dest, os.path.basename(o)))
        # Regra de 02/12: a pasta de origem que ficou vazia também sai (vai para a lixeira do Drive).
        for o in origs:
            for pv in apagar_origem_vazia(o): print('   pasta de origem apagada:', os.path.relpath(pv, ORIGEM))
        registrar_entrega(projeto=chave, alvo=alvo, forcar=forcar and not ok, reprovas=tipos)
        print('   ok')
    if pend:
        print(f'\nPENDÊNCIAS PARA O USUÁRIO ({L}/perguntas.md; cole no fim da mensagem final):')
        print(open(f'{L}/perguntas.md', encoding='utf8').read())


# ---------- Adiantar o trabalho dos agentes (02/12, propostas R2 + B5-B) ----------
# Depois do casar: literal.json (ads-literal, em série = 1 whisper-cli por vez), silencios.json (pausas-fala) e rosto.json
# (rosto-legenda) em paralelo de 4 na CPU. "Falta" = não existe, < 20 bytes ou mais velho que o bruto.mov; arquivo existente MAIS NOVO
# que o bruto nunca é tocado (pausas afinadas à mão sobrevivem ao vigia). Projetos com 2 personagens ou partes (duplas.tsv) ficam de
# fora: o bruto deles é trocado pelo duplas-lado. Uma falha num projeto vira "FALHOU" na linha dele e o resto segue.
def _falta(arq, bruto):
    try: st = os.stat(arq)
    except OSError: return True
    return st.st_size < 20 or st.st_mtime < os.path.getmtime(bruto)


def adiantar():
    from concurrent.futures import ThreadPoolExecutor
    pula = set()
    if os.path.exists(f'{L}/duplas.tsv'):
        pula = {l.split('\t')[0] for l in open(f'{L}/duplas.tsv', encoding='utf8').read().splitlines()[1:] if l.strip()}
    ps = [p for p, _ in lista() if os.path.exists(f'public/projetos/{p}/bruto.mov') and p not in pula
          and (not soltos or p in soltos)]
    est = {p: {} for p in ps}
    def cpu(p):
        b = f'public/projetos/{p}/bruto.mov'
        for arq, scr in (('silencios.json', 'pausas-fala.py'), ('rosto.json', 'rosto-legenda.py')):
            k = arq.split('.')[0]
            if not _falta(f'src/projetos/{p}/{arq}', b): est[p][k] = 'pulado'; continue
            r = subprocess.run([sys.executable, f'scripts/{scr}', p], capture_output=True, text=True, encoding="utf8", errors="replace")
            est[p][k] = 'ok' if r.returncode == 0 and os.path.exists(f'src/projetos/{p}/{arq}') else 'FALHOU'
    def cpu_seguro(p):
        try: cpu(p)
        except Exception as e: est[p]['erro'] = str(e)
    with ThreadPoolExecutor(4) as ex:
        futs = [ex.submit(cpu_seguro, p) for p in ps]
        for p in ps:  # literal: em série (fila da placa)
            b, lj = f'public/projetos/{p}/bruto.mov', f'src/projetos/{p}/literal.json'
            if not _falta(lj, b): est[p]['literal'] = 'pulado'; continue
            cmd_l = [sys.executable, 'scripts/ads-literal.py', p] + (['--refazer'] if os.path.exists(lj) else [])
            try:
                r = subprocess.run(cmd_l, capture_output=True, text=True, encoding="utf8", errors="replace", timeout=900)
                est[p]['literal'] = 'ok' if r.returncode == 0 and not _falta(lj, b) else 'FALHOU'
            except subprocess.TimeoutExpired: est[p]['literal'] = 'FALHOU (tempo)'
        for f in futs: f.result()
    for p in ps: print(f"{p:16} literal {est[p].get('literal')}, pausas {est[p].get('silencios')}, rosto {est[p].get('rosto')}")
    if pula: print('fora (2 personagens/partes, o agente faz depois do duplas-lado):', ', '.join(sorted(pula)))


# ---------- Fotos da criadora (02/12, proposta L4) ----------
FOTO_CRIADORA = re.compile(r'foto[^.\[\n]{0,25}(criadora|creator|dela)|envelhec', re.I)


def fotos():
    """scripts/fotos-criadora.py <p> (sem --envelhecer) nos projetos cuja ficha pede foto da criadora; nunca levanta exceção."""
    for p, _ in lista():
        if soltos and p not in soltos: continue
        try:
            t = open(f'{L}/ficha-{p}.txt', encoding='utf8').read()
            alvo = '\n'.join(l for l in t.splitlines() if l.startswith(('  EDITOR:', '  HEADLINE', '  Ref')))
            if not FOTO_CRIADORA.search(alvo): continue
            if os.path.exists(f'public/projetos/{p}/fotos/indice.json') and '--refazer' not in args: print(f'{p:16} fotos: já indexado'); continue
            r = subprocess.run([sys.executable, 'scripts/fotos-criadora.py', p, '--lote', lote], capture_output=True, text=True, encoding="utf8", errors="replace", timeout=600)
            res = [l for l in r.stdout.splitlines() if l.startswith(('PENDÊNCIA', 'sugestão', 'já tratadas'))] or r.stdout.splitlines()[:1]
            print(f'{p:16} fotos: ' + (' | '.join(x[:140] for x in res) if r.returncode == 0 else 'FALHOU ' + (r.stderr or '')[-200:]))
        except FileNotFoundError: pass
        except Exception as e: print(f'{p:16} fotos: erro {e}')


def tudo():
    if not listar(): return
    copiar(); roteiros(); preparar(); casar(); fotos(); adiantar()


if cmd == 'vigia':
    while True:
        try: tudo()
        except Exception as e: print('vigia: erro', e, flush=True)
        time.sleep(int(opc('--intervalo', 300)))
else:
    {'listar': listar, 'copiar': copiar, 'preparar': preparar, 'roteiros': roteiros, 'casar': casar, 'tudo': tudo, 'entregar': entregar,
     'perguntas': perguntas, 'adiantar': adiantar, 'fotos': fotos}.get(
        cmd, lambda: print(open(__file__, encoding='utf8').read().split('import json')[0]))()
