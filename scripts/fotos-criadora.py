"""Índice das fotos DA CRIADORA (02/12, proposta L4): acha a foto que o roteiro pede ("foto dela envelhecida, está no drive")
em vez de o agente procurar só em <Criadora>-edt/Imagem original (v2611-ad06: a foto estava na raiz e saiu "indisponível").

Uso (na raiz do projeto):
  python scripts/fotos-criadora.py <projeto|criadora> [--so-listar] [--lote L] [--envelhecer]
    <projeto>      ex.: v2611-ad06 (a criadora sai do prefixo; com --lote usa a pasta da lista.tsv)
    <criadora>     ex.: "Vanessa Aranha", vanessa
    --so-listar    só imprime o índice (nada é gravado)
    --envelhecer   gera a grade SUAVE (IDADE=55, SUAVE=1, forças 0.28/0.33, seeds 7/11) em .painel/<slug>/ref/env/ e grava
                   .painel/<slug>/ref/<slug>-envelhecida.jpg SÓ se não existir (planos entregues apontam para esse caminho: nunca
                   sobrescrever). O look padrão do envelhecimento ainda é PENDÊNCIA DO USUÁRIO (a Vanessa pediu "cansada", não
                   envelhecida, em 02/12): o agente escolhe pela folha e avisa.
  python scripts/lote.py fotos [--lote L]   roda este script (sem --envelhecer) nos projetos cuja ficha pede foto da criadora.

Onde procura (só foto da criadora; "Captura de tela" da ficha = médico/terceiro, baixe o link à parte):
  CONTAS(FELIPE EDITAR)/<pasta da criadora>/** (raiz incluída; pula PRODUTOS, COPIES, augusto, DENNER, EDITADOS, videos prontos),
  CONTAS A POSTAR(ttk)/<pasta da criadora>*/** fora de "videos prontos", e .painel/<slug>/ref/.
  HEIC é convertido com ffmpeg (cópia temporária local); rosto pelo YuNet (~/.cache/edicao/face_detection_yunet_2023mar.onnx).
  Arquivo com "envelhecid" ou "cansada" no nome = já tratado: use esse e não gere de novo.

Grava (sem --so-listar): public/projetos/<p>/fotos/indice.json (caminho, data, dimensões, rostos, caixa do rosto, tratada),
  public/projetos/<p>/fotos/folha.jpg (miniaturas numeradas para CONFERIR quem é) e public/projetos/<p>/foto-criadora.jpg = a
  mais recente com 1 rosto, marcada "sugestao": true no índice (o agente confirma pela folha; pasta pode ter foto de terceiros).
  Zero fotos: imprime a linha para `_pendenciasUsuario` (tipo foto-criadora) — o comportamento atual (quadro do vídeo envelhecido)
  continua, mas o aviso ao usuário é obrigatório.
Idempotente: rodar de novo não refaz conversões já feitas (cache em ~/.cache/edicao/fotos/) nem a grade de envelhecimento.
"""
import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
sys.path.insert(0, os.path.join(RAIZ, 'scripts'))
ORIGEM = 'G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)'
DESTINO = 'G:/.shortcut-targets-by-id/1GS8xOQVKTP7joNbHeRMjsu-XINq_G3zK/CONTAS A POSTAR(ttk)'
try:
    from entrega import ORIGEM, DESTINO  # mesma constante da entrega, se existir
except Exception:
    pass
CACHE = os.path.expanduser('~/.cache/edicao/fotos')
YUNET = os.path.expanduser('~/.cache/edicao/face_detection_yunet_2023mar.onnx')
IMG = re.compile(r'\.(jpe?g|png|heic|heif|webp)$', re.I)
PULAR = re.compile(r'(^|/)(augusto|PRODUTOS[^/]*|COPIES|DENNER|videos prontos)(/|$)|EDITADOS', re.I)
TRATADA = re.compile(r'envelhecid|cansada', re.I)
# Prefixo do projeto -> pasta da criadora no Drive (o mesmo CRIADORAS do lote.py).
PREFIXO = {'v': 'Vanessa Aranha', 'le-': 'Letícia', 'li-': 'LIVIA', 'fe-': 'Fernanda', 'lo-': 'Lorena', 'la-': 'LARISSA',
           'mc-': 'Maria Clara', 'al-': 'Aline', 'ka-': 'Karol Palhares', 'ma-': 'MARIANA', 'br-': 'Bruna', 'da-': 'Danilow'}
args = sys.argv[1:]
opc = lambda n, p=None: args[args.index(n) + 1] if n in args and args.index(n) + 1 < len(args) else p


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))


def criadora_de(alvo):
    """-> (pasta da criadora no Drive, slug de .painel, projeto ou None)"""
    if os.path.isdir(os.path.join(ORIGEM, alvo)): return alvo, slug(alvo), None
    for pasta in PREFIXO.values():
        if norm(pasta).startswith(norm(alvo)) or norm(alvo) == slug(pasta): return pasta, slug(pasta), None
    lote = opc('--lote')
    if lote:
        for l in open(f'entrada/lote{lote}/lista.tsv', encoding='utf8'):
            p, rel = l.rstrip('\r\n').split('\t')[:2]
            if p == alvo: return rel.split('/')[0], slug(rel.split('/')[0]), alvo
    for pre in sorted(PREFIXO, key=len, reverse=True):
        if alvo.startswith(pre) and (pre != 'v' or re.match(r'v\d', alvo)): return PREFIXO[pre], slug(PREFIXO[pre]), alvo
    sys.exit(f'não sei de quem é "{alvo}" (use o nome da pasta da criadora no Drive ou --lote)')


def slug(pasta):
    """Nome da pasta em .painel (vanessa, leticia, livia, fernanda, lorena, larissa...)."""
    return norm(pasta.split()[0])


def varrer(pasta, sl):
    achados = []
    base = os.path.join(ORIGEM, pasta)
    for dp, dns, fs in os.walk(base):
        rel_dir = os.path.relpath(dp, base).replace(os.sep, '/')
        dns[:] = [d for d in dns if not PULAR.search(f'{rel_dir}/{d}')]
        achados += [('drive', os.path.join(dp, f).replace(os.sep, '/')) for f in fs if IMG.search(f)]
    pn = f'.painel/{sl}/ref'  # só o 1º nível: as subpastas são grades/quadros de trabalho dos agentes
    if os.path.isdir(pn): achados += [('painel', f'{pn}/{f}') for f in sorted(os.listdir(pn)) if IMG.search(f)]
    if os.path.isdir(DESTINO):  # CONTAS A POSTAR: pastas que começam com o primeiro nome da criadora ("Fernanda(P)", "LARISSA -")
        for d in os.listdir(DESTINO):
            if norm(d).startswith(slug(pasta)):
                for dp, dns, fs in os.walk(os.path.join(DESTINO, d)):
                    dns[:] = [x for x in dns if not PULAR.search(x)]
                    achados += [('postar', os.path.join(dp, f).replace(os.sep, '/')) for f in fs if IMG.search(f)]
    return achados


def jpg_local(f):
    """Caminho legível pelo cv2/PIL: HEIC -> JPG via ffmpeg (cache por hash do caminho+mtime)."""
    if not re.search(r'\.hei[cf]$', f, re.I): return f
    os.makedirs(CACHE, exist_ok=True)
    st = os.stat(f); h = hashlib.md5(f'{f}|{st.st_size}|{int(st.st_mtime)}'.encode()).hexdigest()[:12]
    saida = os.path.join(CACHE, h + '.jpg')
    if not os.path.exists(saida):
        with tempfile.TemporaryDirectory() as td:  # cópia local: ffmpeg + Drive virtual + acento no caminho dão erro às vezes
            tmp = os.path.join(td, 'x' + os.path.splitext(f)[1]); shutil.copy2(f, tmp)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-frames:v', '1', '-q:v', '2', saida], check=True)
    return saida


def rostos(arq):
    import cv2
    import numpy as np
    img = cv2.imdecode(np.fromfile(arq, dtype=np.uint8), cv2.IMREAD_COLOR)  # imread falha com acento (Letícia)
    if img is None: return None, []
    h, w = img.shape[:2]; k = 640 / max(h, w); peq = cv2.resize(img, (int(w * k), int(h * k)))
    if not os.path.exists(YUNET): return (w, h), None
    det = cv2.FaceDetectorYN.create(YUNET, '', (peq.shape[1], peq.shape[0]), 0.8)
    _, fs = det.detect(peq)
    caixas = [[int(v / k) for v in f[:4]] for f in (fs if fs is not None else []) if f[2] / k > 0.06 * w]
    return (w, h), caixas


def folha(itens, saida):
    from PIL import Image, ImageDraw
    n = len(itens); cols = min(6, n); lin = (n + cols - 1) // cols; W, H = 200, 260
    out = Image.new('RGB', (cols * W, lin * H), 'white'); d = ImageDraw.Draw(out)
    for i, it in enumerate(itens):
        try:
            im = Image.open(it['_local']).convert('RGB'); im.thumbnail((W - 8, H - 30))
            out.paste(im, ((i % cols) * W + 4, (i // cols) * H + 4))
        except Exception: pass
        d.text(((i % cols) * W + 6, (i // cols) * H + H - 24), f"{i + 1}. {os.path.basename(it['caminho'])[:24]}", fill='black')
    out.save(saida, quality=85)


def envelhecer(foto, sl):
    """Grade SUAVE em .painel/<slug>/ref/env/; <slug>-envelhecida.jpg só se não existir. Falha = aviso, nunca trava."""
    dest = f'.painel/{sl}/ref/env'
    if os.path.isdir(dest) and any(f.lower().endswith(('.jpg', '.png')) for f in os.listdir(dest)):
        print(f'grade já existe em {dest}: não gero de novo')
    else:
        py = os.path.expanduser('~/.cache/edicao/venv-ia/Scripts/python.exe')
        if not os.path.exists(py): return print('AVISO: venv-ia não existe; sem envelhecimento automático')
        env = dict(os.environ, HF_HOME=os.path.expanduser('~/.cache/edicao/hf'), IDADE='55', SUAVE='1')
        r = subprocess.run([sys.executable, 'scripts/gpu-vez.py', '--', py, 'scripts/envelhecer.py', foto, dest, '0.28,0.33', '7,11'], env=env)
        if r.returncode: return print('AVISO: envelhecer.py falhou; siga com a foto original e avise')
    alvo = f'.painel/{sl}/ref/{sl}-envelhecida.jpg'
    gerados = sorted(f for f in os.listdir(dest) if f.lower().endswith(('.jpg', '.png'))) if os.path.isdir(dest) else []
    if os.path.exists(alvo): print(f'{alvo} já existe: NÃO sobrescrevo (planos entregues apontam para ele)')
    elif gerados:
        suave = next((f for f in gerados if '28' in f and '7' in f), gerados[0])
        shutil.copy2(os.path.join(dest, suave), alvo); print(f'{alvo} <- {suave} (suave; confira a grade em {dest})')


def main():
    alvos = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] != '--lote')]
    if not alvos: return print(__doc__)
    pasta, sl, p = criadora_de(alvos[0])
    itens = []
    for rot, f in varrer(pasta, sl):
        it = {'caminho': f, 'origem': rot, 'data': datetime.datetime.fromtimestamp(os.path.getmtime(f)).isoformat(timespec='seconds'),
              'tratada': bool(TRATADA.search(os.path.basename(f)))}
        try:
            it['_local'] = jpg_local(f); dim, cx = rostos(it['_local'])
            it['dimensoes'] = list(dim) if dim else None; it['rostos'] = None if cx is None else len(cx); it['caixaRosto'] = cx[0] if cx else None
        except Exception as e:
            it['erro'] = str(e)[:120]
        itens.append(it)
    itens.sort(key=lambda x: x['data'], reverse=True)
    print(f'{pasta} ({sl}): {len(itens)} imagem(ns)')
    for i, it in enumerate(itens, 1):
        print(f"  {i}. [{it['origem']}] {it['caminho']}  {it.get('dimensoes')}  rostos={it.get('rostos')}"
              + ('  JÁ TRATADA' if it['tratada'] else '') + (f"  ERRO {it['erro']}" if it.get('erro') else ''))
    drive = [it for it in itens if it['origem'] != 'painel']
    if not drive:
        print(f'PENDÊNCIA: não há foto da {pasta} em nenhuma pasta do Drive' + (f' (o .painel/{sl}/ref só tem imagens feitas pelos agentes, '
              'em geral quadros do vídeo)' if itens else '') + '. Registre no plano-ad.json: '
              '"_pendenciasUsuario": [{"tipo": "foto-criadora", "pediu": "...", "temos": "nenhuma foto no Drive", "fez": "...", '
              '"pergunta": "Mandar uma foto e remontar, ou aceitar o que foi usado? [mandar foto] [aceitar]", "bloqueia": false}]')
    if '--so-listar' in args or not p: return
    d = f'public/projetos/{p}/fotos'; os.makedirs(d, exist_ok=True)
    # Sugestão = a foto do DRIVE mais recente com 1 rosto (original, sem tratamento); as já tratadas ficam listadas para reutilizar.
    tratadas = [it for it in itens if it['tratada'] and it.get('rostos')]
    sug = next((it for it in drive if it.get('rostos') == 1 and not it['tratada']), None)
    if tratadas: print('já tratadas (reutilize se o look serve' + ('; Vanessa = CANSADA, não envelhecida' if sl == 'vanessa' else '') + '):', ', '.join(t['caminho'] for t in tratadas[:6]))
    if sug:
        sug['sugestao'] = True
        shutil.copy2(sug['_local'], f'public/projetos/{p}/foto-criadora.jpg')
        print(f"sugestão (CONFIRA na folha): {sug['caminho']} -> public/projetos/{p}/foto-criadora.jpg")
    if itens: folha(itens, f'{d}/folha.jpg'); print(f'folha: {d}/folha.jpg')
    json.dump({'criadora': pasta, 'slug': sl, 'gerado': datetime.datetime.now().isoformat(timespec='seconds'),
               'itens': [{k: v for k, v in it.items() if not k.startswith('_')} for it in itens]},
              open(f'{d}/indice.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    if '--envelhecer' in args:
        if tratadas: print(f"já existe foto tratada ({tratadas[0]['caminho']}): não gero")
        elif sug: envelhecer(sug['_local'], sl)


if __name__ == '__main__':
    main()
