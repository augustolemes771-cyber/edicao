# Confere o plano-ad.json contra a ficha do roteiro ANTES de montar (02/12: 6 defeitos devolvidos/auditados hoje eram campo do
# plano que contrariava o roteiro: foto envelhecida que não entrou, headline quando o roteiro dizia "Sem Headline", etc.).
# O montar-ads chama este script no início (e no --so-cortes); FALHA bloqueia a montagem, salvo --forcar com "_avisos" no plano.
# O verificador roda o mesmo script com --relatorio.
#
# Uso: python scripts/checar-plano.py <projeto> [--plano arq.json] [--ficha arq.txt] [--relatorio]
#   saída 0 = sem FALHA (pode ter AVISO); 1 = FALHA.
#   Com "_avisos" ou "_roteiro" no plano explicando o pedido, F1/F2/F5/F6 viram AVISO (F3 nunca).
#
# FALHA (só regras de alta precisão; validadas nos 36 planos aprovados de 02/12 = 0 FALHA):
#   F1  EDITOR pede foto envelhecida e nenhuma fotos[].img tem "envelhecid" no NOME do arquivo
#   F2  EDITOR diz "Sem Headline" e o plano tem headline (ou foto com "headline" no nome)
#   F3  arquivo citado no plano (split/fundo/sons/fotos/produto) não existe, ou "audio" aponta para arquivo sem faixa de áudio
#       (o clipe mudo sobre pausa mantida e o fundo que acaba antes da fala são checados no montar-ads, que tem os tempos editados)
#   F5  EDITOR fala em 2 personagens/duplas/avatar e não há config de duplas (entrada/*/<p>*duplas*.json, public/projetos/<p>/
#       duplas.json) nem "_formato" no plano
#   F6  EDITOR diz "sem legenda" e o plano não tem "semLegenda": true
# AVISO (confira olhando): nº de linhas da headline x bloco HEADLINE da ficha; headline como PNG em fotos; nome da imagem do
#   produto sem nenhuma palavra do TÍTULO da ficha.
# Não pega: clipe errado da ref, foto que só existe na ref, crop pegando a borda da ref, B-roll fora do assunto (olhe a folha).
import glob, json, os, re, subprocess, sys, unicodedata

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(raiz)
args = sys.argv[1:]
proj = args[0]
opc = lambda n, p=None: args[args.index(n) + 1] if n in args else p
arq_plano = opc('--plano', f'src/projetos/{proj}/plano-ad.json')
plano = json.load(open(arq_plano, encoding='utf-8')) if os.path.exists(arq_plano) else None
base = re.sub(r'(-teste.*|b)$', '', proj)

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')

fichas = sorted(glob.glob(f'entrada/*/ficha-{proj}.txt') or glob.glob(f'entrada/*/ficha-{base}.txt'), key=os.path.getmtime)
arq_ficha = opc('--ficha', fichas[-1] if fichas else None)
falhas, avisos, ok = [], [], []
if plano is None:
    print(f'{proj}: sem plano-ad.json ({arq_plano})'); sys.exit(1)
if not arq_ficha:
    print(f'{proj}: sem ficha em entrada/*/ficha-{proj}.txt: só as checagens de arquivos')
    ficha = ''
else:
    ficha = open(arq_ficha, encoding='utf-8').read()
# Trechos "EDITOR: ..." da coluna EDITOR (sem a copy, que fala de "envelhecimento" e "legenda" à toa).
linha_ed = '\n'.join(l for l in ficha.splitlines() if l.strip().startswith('EDITOR:') or ' EDITOR:' in l)
editor = [norm(x.split('Criadora:')[0]) for x in re.split(r'EDITOR:', linha_ed)[1:]]
ed = ' | '.join(editor)
titulo = norm((re.search(r'^T[ÍI]TULO:\s*(.*)$', ficha, re.M) or [None, ''])[1])
hl_ficha = re.search(r'HEADLINE:\s*(.*?)\n\s*\n', ficha, re.S)
hl = plano.get('headline')
fotos = plano.get('fotos', [])
nome = lambda x: os.path.basename(str(x.get('img', ''))).lower()

# F1 foto envelhecida
if 'envelhec' in ed:
    if not any('envelhecid' in nome(f) for f in fotos):
        falhas.append('F1 o EDITOR pede foto envelhecida ("' + next(e for e in editor if 'envelhec' in e).strip()[:90]
                      + '") e nenhuma foto do plano tem "envelhecid" no nome')
    else: ok.append('F1 foto envelhecida: ' + ', '.join(nome(f) for f in fotos if 'envelhecid' in nome(f)))
# F2 sem headline
if 'sem headline' in ed:
    if (hl and (hl.get('linhas') or hl.get('texto'))) or any('headline' in nome(f) for f in fotos):
        falhas.append('F2 o EDITOR diz "Sem Headline" e o plano tem headline')
    else: ok.append('F2 sem headline: ok')
# F3 arquivos
def tem_audio(f):
    return bool(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', f],
                               capture_output=True, text=True).stdout.strip())
usados = [(f'split[{i}]', s.get('video'), s.get('audio')) for i, s in enumerate(plano.get('split', []))] \
    + [(f'fundo[{i}]', s.get('video'), s.get('audio')) for i, s in enumerate(plano.get('fundo', []))] \
    + [(f'sons[{i}]', s.get('arquivo'), True) for i, s in enumerate(plano.get('sons', []))] \
    + [(f'{k}[{i}]', s['img'], False) for k in ('fotos', 'produto') for i, s in enumerate(plano.get(k, [])) if s.get('img')]
for rot, f, au in usados:
    if not f: falhas.append(f'F3 {rot} sem arquivo'); continue
    arq = f.rsplit('@', 1)[0] if '@' in f and not os.path.exists(f) else f
    if not os.path.exists(arq): falhas.append(f'F3 {rot}: arquivo não existe: {arq}')
    elif au and not tem_audio(arq): falhas.append(f'F3 {rot}: "audio" mas {arq} não tem faixa de áudio (recorte feito sem -c:a?)')
if usados and not any(x.startswith('F3') for x in falhas): ok.append(f'F3 {len(usados)} arquivo(s) do plano existem')
# F5 duplas
if re.search(r'2 personage|duas personage|duplas|avatar', ed):
    cfg = glob.glob(f'entrada/*/{base}*duplas*.json') + glob.glob(f'entrada/*/{proj}*duplas*.json') \
        + glob.glob(f'public/projetos/{proj}/duplas*.json') + glob.glob(f'public/projetos/{base}/duplas*.json')
    if not cfg and not plano.get('_formato'):
        falhas.append('F5 o EDITOR pede 2 personagens/duplas e não há config de duplas nem "_formato" no plano')
    else: ok.append('F5 duplas: ' + (cfg[0] if cfg else plano['_formato']))
# F6 sem legenda
if re.search(r'sem legenda', ed):
    if not plano.get('semLegenda'): falhas.append('F6 o EDITOR diz "sem legenda" e o plano não tem "semLegenda": true')
    else: ok.append('F6 sem legenda: ok')
# AVISOS
if hl_ficha and hl and hl.get('linhas'):
    n_f = len([l for l in hl_ficha.group(1).splitlines() if l.strip()])
    if n_f != len(hl['linhas']):
        avisos.append(f'headline com {len(hl["linhas"])} linha(s) no plano e {n_f} na ficha: confira a quebra pela ref')
if hl_ficha and not hl and any('headline' in nome(f) for f in fotos):
    avisos.append('headline como PNG em fotos: confira na folha de quadros')
if hl_ficha and not hl and not any('headline' in nome(f) for f in fotos) and 'sem headline' not in ed:
    avisos.append('a ficha tem HEADLINE e o plano não tem headline')
pal = {w for w in re.findall(r'[a-z0-9]{4,}', titulo) if w not in ('para',)}
for i, p_ in enumerate(plano.get('produto', [])):
    if p_.get('img') and pal and not any(w in norm(nome(p_)) for w in pal):
        avisos.append(f'produto[{i}] {nome(p_)} não tem nenhuma palavra do título "{titulo.strip()}": confira a marca')

# Pedido legítimo que contraria a regra (02/12: F1 barrou uma foto "cansada" que o usuário pediu sem "envelhecid" no nome):
# com "_avisos" ou "_roteiro" no plano explicando, F1/F2/F5/F6 viram AVISO. F3 (arquivo inexistente/sem áudio) continua FALHA.
just = plano.get('_avisos') or plano.get('_roteiro')
if just:
    txt = '; '.join(just) if isinstance(just, list) else str(just)
    for x in [x for x in falhas if not x.startswith('F3')]:
        falhas.remove(x); avisos.append(f'{x} (justificado no plano: {txt[:120]})')
for x in falhas: print(f'FALHA {x}')
for x in avisos: print(f'AVISO {x}')
if '--relatorio' in args:
    for x in ok: print(f'OK    {x}')
print(f'{proj}: checar-plano {"FALHA" if falhas else "ok"} ({len(falhas)} falha(s), {len(avisos)} aviso(s); ficha {arq_ficha or "-"})')
sys.exit(1 if falhas else 0)
