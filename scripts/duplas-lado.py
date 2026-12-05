# Duplas / "2 personagens" LADO A LADO, como uma CONVERSA (CORREÇÕES DO USUÁRIO 01/12): ref ssstik.io_1795437802040 = as duas
# pessoas lado a lado, o mais perto possível sem uma cobrir a outra, e uma fala depois da outra, sem sobrepor.
# A cena de quem RESPONDE fica em tela cheia (pode ser ampliada/deslocada com "fundo"); quem PERGUNTA entra recortada (máscara RVM)
# no lugar em que foi gravada (sem espelhar, tamanho real 1.0) ou deslocada com "recorte"/"x" do par (para fora da tela).
# NINGUÉM FICA CONGELADO: enquanto uma fala, a outra continua rodando ("ouvindo"): "idleQ" (quem pergunta, depois da pergunta) e
# "idleR" (quem responde, antes da resposta) = listas de trechos calados e no lugar da mesma tomada. Nada de vai-e-volta.
# Se a espera gravada é curta, o trecho contínuo é esticado com câmera lenta INTERPOLADA (minterpolate mci: quadros novos, sem
# repetir quadro nem tremer) até "lentoInterpMax" (6x); acima de 1,85x o script grava um AVISO para o usuário (exceção da regra de
# 01/12). Só acima de 6x ainda congela, e aí o checador REPROVA. "--sem-suave" (ou "suave": false) = comportamento antigo
# (até "lentoMax" 1,7x duplicando quadro e depois segura o quadro). A chave "suave": true dos configs antigos é aceita e ignorada.
#
# Uso (na raiz; render sempre pela fila: python scripts/gpu-vez.py -- python scripts/duplas-lado.py <config.json> ...):
#   python scripts/duplas-lado.py <config.json>          checa o config, renderiza public/projetos/<p>/bruto.mov, grava
#                                                         duplas-gancho.json + duplas.json e gera a FOLHA e 3 stills por par
#   --checar          só o checador + grafo (out/ass/<p>-duplas-checar.txt), sem ffmpeg: código 0 = ok, 2 = reprovado
#   --so-grafo        só escreve o grafo (diagnóstico; não para por reprovação). --grafo <arquivo> muda onde ele é escrito
#   --saida <mp4>     renderiza em outro arquivo (testes em out/teste/): não mexe em bruto.mov nem nos .json do projeto
#   --still T | --stills a,b,c | --folha [F]   só o gancho, sem render: 1 quadro, vários quadros num passe, ou a folha
#                     (contact sheet 6 colunas, F quadros/s, carimbo de tempo) — grafo em out/ass/<p>-duplas-gancho.txt
#   --sem-suave       câmera lenta antiga (duplica quadro). Use só para reproduzir um bruto antigo.
#   --mascaras        antes de tudo, gera as máscaras RVM só dos trechos usados (mascara_rvm.py --fonte --trechos, 0,5 s de
#                     margem, direto do original: nada de cortar mk-<p>/bruto.mov); pula se a existente já cobre e refaz se
#                     idleQ/idleR mudaram para fora dela. Config: "mascara": "public/projetos/mk-<p>/mascara.mp4" (e
#                     "mascaraR": "public/projetos/mk-<p>r/mascara.mp4" se quem responde gesticula na frente), SEM mascaraDe.
#   --permitir-congelamento "motivo" | --permitir-espelho "motivo" | --permitir-escala "motivo"   passa por cima do checador; o
#                     motivo vai para duplas.json e tem de ir para o relatório. Não use por reflexo: REPROVADO = espera não gravada
#                     além de 6x, espelho ou escala errada; troque o formato (tela cheia alternada, regra 01/12) antes.
#
# Chaves do config (todas opcionais menos projeto/fonteQ/fonteR/mascara/pares/resto):
#   "mascara": arquivo (+ "mascaraDe" = segundo do original em que ela começa) ou {"arquivo", "trechos": [[a, b], ...], "de"}
#              (máscara feita da concatenação dos trechos, a 30 fps).
#   "mascaraR": máscara RVM de quem RESPONDE, mesmas duas formas ("mascaraRDe" na forma texto). Com ela a OCLUSÃO (quem responde
#              na frente da mão de quem pergunta) é feita no próprio grafo: a silhueta passa pelo mesmo trim/lenta do fundo, é
#              dilatada e tirada da máscara do recorte. Mudar x/idle não exige refazer nada (dispensa o oclusao.py).
#              Copo de vidro na frente dela: o cenário aparece pelo copo (máscara RVM não vê vidro) — conferir na folha.
#   "restoFonte": "Q" = o corpo depois do gancho vem do arquivo das PERGUNTAS (padrão: das respostas).
#   "restoTrechos": [[a, b], ...] = o corpo vem de vários trechos (b null = até o fim); sem isso vale "resto".
#   "soPergunta": true no par = o recorte some quando a resposta começa (resposta gravada em close).
#   "congelaMax" (0,5 s), "lentoMax" (1,7), "lentoInterpMax" (6), "fundo" {escala, x, y}, "recorte" {x, y, escala, espelhar}.
#   "saiEntra": true | {"dur": 0.35, "apos": 0.08, "primeira": "tela"|"entra", "lado": "esquerda"|"direita", "px": N}
#              (PEDIDO DO USUÁRIO 03/12, le-2911-ad05/06/07: "depois que o recorte faz a pergunta, pode tirar da tela" / "o recorte
#              após terminar a fala pode sair do vídeo e aparece entrando no vídeo novamente quando for fazer a próxima pergunta").
#              Quem PERGUNTA desliza para fora pela borda do lado em que está "apos" s depois do fim da falaQ (em "dur" s, acelerando),
#              fica fora enquanto a outra responde e ENTRA deslizando pela mesma borda (desacelerando) logo antes da próxima pergunta:
#              o "q" do par é puxado para trás até falaQ[0] - dur (os quadros gravados logo antes da pergunta, em que ela se inclina
#              para o lugar), então a entrada acaba quando a fala começa e o gancho cresce ~dur s por par. A 1ª pergunta já começa na
#              tela ("primeira": "tela", padrão: o gancho abre na fala, sem 0,35 s vazios); "entra" faz ela entrar também.
#              Com saiEntra o "idleQ" do config é IGNORADO (sem câmera lenta de quem pergunta): o recorte roda o trecho contínuo
#              [q[1], q[1] + duração da resposta] só para a saída, fora da tela depois dela. "lado" e "px" (quanto deslizar) saem da
#              máscara (centro e borda do recorte em alguns quadros da pergunta e da saída) quando não vêm no config. A oclusão de
#              "mascaraR" vira um 2º overlay de quem responde por cima (mesmo resultado, mas acompanha o recorte em movimento).
#              Par "soPergunta" não usa saiEntra (continua sumindo seco). Sem a chave = comportamento antigo, byte a byte.
import argparse, copy, importlib.util, json, math, os, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location('duplas_conferir', os.path.join(RAIZ, 'scripts', 'duplas-conferir.py'))
dc = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(dc)

ap = argparse.ArgumentParser(description='duplas lado a lado (leia o cabeçalho do script)')
ap.add_argument('config')
ap.add_argument('--still'); ap.add_argument('--stills'); ap.add_argument('--folha', nargs='?', const=0.0, type=float)
ap.add_argument('--saida'); ap.add_argument('--grafo'); ap.add_argument('--so-grafo', action='store_true')
ap.add_argument('--checar', action='store_true'); ap.add_argument('--sem-suave', action='store_true')
ap.add_argument('--mascaras', action='store_true')
ap.add_argument('--permitir-congelamento'); ap.add_argument('--permitir-espelho'); ap.add_argument('--permitir-escala')
A = ap.parse_args()
for k in ('permitir_congelamento', 'permitir_espelho', 'permitir_escala'):
    v = getattr(A, k)
    if v is not None and not v.strip(): sys.exit(f'--{k.replace("_", "-")} exige o motivo escrito')
cfg = json.load(open(A.config, encoding='utf8'))
os.chdir(RAIZ)


def preparar_sai_entra(cfg):
    """"saiEntra": devolve (cfg com q puxado para trás e idleQ = trecho contínuo da saída, opções) ou (cfg, None) sem a chave.
    Mexe numa cópia: o checador e o --mascaras veem exatamente os trechos que o grafo usa."""
    se = cfg.get('saiEntra')
    if not se: return cfg, None
    op = {'dur': 0.35, 'apos': 0.08, 'primeira': 'tela', 'lado': None, 'px': None, **(se if isinstance(se, dict) else {})}
    if op['primeira'] not in ('tela', 'entra'): sys.exit('saiEntra.primeira: "tela" ou "entra"')
    if op['lado'] not in (None, 'esquerda', 'direita'): sys.exit('saiEntra.lado: "esquerda" ou "direita"')
    c = copy.deepcopy(cfg)
    for i, par in enumerate(c['pares']):
        if par.get('soPergunta'): continue
        qa, qb = par['q']; ra, rb = par['r']; fq0, fq1 = par.get('falaQ', par['q'])
        entra = i > 0 or op['primeira'] == 'entra'
        if entra: qa = min(qa, max(0.0, fq0 - op['dur']))
        par['q'] = [round(qa, 3), qb]
        par['idleQ'] = [[qb, round(qb + (rb - ra) + 0.05, 3)]]  # contínuo, sem lenta; depois da saída fica fora da tela
        par['_se'] = {'entra': op['dur'] if entra else 0.0, 'sai': round(fq1 - qa + op['apos'], 3)}
    return c, op


cfg, SE = preparar_sai_entra(cfg)
p = cfg['projeto']; d = f'public/projetos/{p}'
fq, fr = cfg['fonteQ'], cfg['fonteR']


def gerar_mascaras():
    """--mascaras: RVM só dos trechos que o gancho usa (união de pergunta + idleQ, e de idleR + resposta se houver "mascaraR"),
    com 0,5 s de margem, lendo direto do ORIGINAL (mascara_rvm.py --fonte --trechos). Pula se a máscara existente já cobre."""
    pl0, _ = dc.plano(cfg, A.sem_suave)
    venv = os.path.expanduser('~/.cache/edicao/venv-recorte/Scripts/python.exe')
    if not os.path.exists(venv): venv = os.path.expanduser('~/.cache/edicao/venv-recorte/bin/python')
    for chave, de_ch, fonte, pedacos in (
            ('mascara', 'mascaraDe', fq, [[(P['qa'], P['qb'])] + [(a, b) for a, b, _ in P['esc']] for P in pl0]),
            ('mascaraR', 'mascaraRDe', fr, [[(a, b) for a, b, _ in P['esp']] + [(P['ra'], P['rb'])] for P in pl0])):
        alvo = cfg.get(chave)
        if not alvo: continue
        if not isinstance(alvo, str): print(f'{chave}: forma {{arquivo, trechos}} no config, não gero'); continue
        pedidos = sorted((max(0.0, a - 0.5), b + 0.5) for par in pedacos for a, b in par)
        uniao = []
        for a, b in pedidos:  # junta o que está a menos de 1 s (o aquecimento do RVM é de 1 s)
            if uniao and a - uniao[-1][1] < 1.0: uniao[-1][1] = max(uniao[-1][1], b)
            else: uniao.append([a, b])
        info = os.path.splitext(alvo)[0] + '.json'
        if os.path.exists(alvo):
            if not os.path.exists(info):
                print(f'{chave}: {alvo} já existe e é do arquivo inteiro (sem {info}): mantida'); continue
            tem = json.load(open(info, encoding='utf-8')).get('trechos', [])
            falta = [u for u in pedidos if not any(t[0] - 1e-3 <= u[0] and u[1] <= t[1] + 1e-3 for t in tem)]
            if not falta: print(f'{chave}: {alvo} já cobre os trechos do gancho: mantida'); continue
            print(f'{chave}: a máscara não cobre {", ".join(f"{a:.2f}-{b:.2f}" for a, b in falta)}: refazendo')
        if cfg.get(de_ch) is not None:
            sys.exit(f'tire "{de_ch}" do config: com --mascaras o início vem de {info}')
        pasta_mk = os.path.basename(os.path.dirname(alvo))
        cmd = [venv, 'scripts/mascara_rvm.py', pasta_mk, '--fonte', fonte, '--saida', alvo,
               '--trechos', ','.join(f'{a:.3f}-{b:.3f}' for a, b in uniao)]
        print(chave, '->', ' '.join(cmd[1:]), flush=True)
        if subprocess.run(cmd).returncode: sys.exit(f'{chave}: mascara_rvm falhou')


if A.mascaras: gerar_mascaras()
MQ = dc.Mapa(cfg['mascara'], cfg.get('mascaraDe'))
MR = dc.Mapa(cfg['mascaraR'], cfg.get('mascaraRDe')) if cfg.get('mascaraR') else None
rc = {'espelhar': False, 'x': 0, 'y': 0, 'escala': 1.0, **cfg.get('recorte', {})}
fu = {'escala': 1.0, 'x': 0, 'y': 0, **cfg.get('fundo', {})}
GANCHO = bool(A.still or A.stills or A.folha is not None)


def medir_recorte():
    """saiEntra sem "lado"/"px": lê alguns quadros da máscara de quem pergunta (meio da pergunta, fim dela e fim da saída) e
    devolve (lado, px): lado pelo centro do recorte na tela, px = quanto deslizar para a borda mais distante sair (+ 30 px)."""
    W, H = 270, 480; cols = []
    for par in cfg['pares']:
        if par.get('soPergunta'): continue
        qa, qb = par['q']; X = par.get('x', rc['x']); fq1 = par.get('falaQ', par['q'])[1]
        for T in ((qa + qb) / 2, qb - 0.05, min(par['idleQ'][0][1], fq1 + SE['apos'] + SE['dur']) - 0.05):
            tm = MQ(T, T)[0]
            r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0.0, tm):.3f}', '-i', MQ.arquivo, '-frames:v', '1', '-vf',
                                f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True)
            b = r.stdout
            if len(b) < W * H: continue
            on = [x for x in range(W) if any(b[y * W + x] > 128 for y in range(0, H, 2))]
            if on: cols.append((on[0] * 1080 / W + X, (on[-1] + 1) * 1080 / W + X, sum(on) / len(on) * 1080 / W + X))
    if not cols: return 'esquerda', 1080
    lado = 'esquerda' if sum(c[2] for c in cols) / len(cols) < 540 else 'direita'
    px = max(c[1] for c in cols) if lado == 'esquerda' else 1080 - min(c[0] for c in cols)
    return lado, int(min(1080 + abs(min(0, rc['x'])), max(200, px + 30)))


if SE:
    if SE['lado'] is None or SE['px'] is None:
        _l, _p = medir_recorte()
        SE['lado'] = SE['lado'] or _l; SE['px'] = SE['px'] or _p
    print(f"saiEntra: recorte sai/entra pela {SE['lado']}, {SE['px']} px em {SE['dur']} s; 1ª pergunta "
          + ('já na tela' if SE['primeira'] == 'tela' else 'entrando'))


def x_anim(X, se):
    """expressão do overlay (t = tempo do par): entra (ease-out) em [0, entra], parado, sai (ease-in) em [sai, sai+dur], fora."""
    s = -1 if SE['lado'] == 'esquerda' else 1; W = SE['px']; D = SE['dur']; e, t1 = se['entra'], se['sai']
    off = (f"if(lt(t,{t1:.3f}),0,if(lt(t,{t1 + D:.3f}),{W}*pow((t-{t1:.3f})/{D},2),{W}))")
    if e > 0: off = f"if(lt(t,{e:.3f}),{W}*pow(1-t/{e:.3f},2),{off})"
    return f"'{X}{'+' if s > 0 else '-'}{off}'"

# ---- checador (antes de qualquer ffmpeg: economiza o render inteiro) ----
res = dc.conferir(cfg, A.sem_suave, {'congelamento': A.permitir_congelamento, 'espelho': A.permitir_espelho,
                                     'escala': A.permitir_escala})
dc.imprimir(res)
check_json = (os.path.splitext(A.saida)[0] + '-duplas-check.json') if A.saida else f'out/ass/{p}-duplas-check.json'
dc.gravar(res, check_json)
pl, SUAVE = dc.plano(cfg, A.sem_suave)

S = 'scale=1080:1920,setsar=1,fps=30'
MI = 'scale=1080:1920,setsar=1,format=yuv420p,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none'
# fundo ampliado e recortado (x/y = deslocamento do recorte de 1080x1920 dentro da imagem ampliada)
FU = (f",scale={round(1080 * fu['escala'] / 2) * 2}:{round(1920 * fu['escala'] / 2) * 2},crop=1080:1920:{fu['x']}:{fu['y']}"
      if fu['escala'] != 1.0 else '')
RC = (',hflip' if rc['espelhar'] else '') + (f",scale=iw*{rc['escala']}:ih*{rc['escala']}" if rc['escala'] != 1.0 else '')
g, seq = [], []
t = 0.0; palavras = []


def espalha(txt, a, b):
    w = txt.split(); dd = (b - a) / len(w)
    for k, x in enumerate(w):
        palavras.append({'text': ' ' + x, 'startMs': int((a + k * dd) * 1000), 'endMs': int((a + (k + 1) * dd) * 1000)})


def trilha(ent, lst, filt, nome, mapa=None):
    """Concatena os trechos [(a, b, lento)] da entrada ent (com filtros filt) no rótulo nome; mapa = tempo do original -> tempo
    do arquivo da entrada (máscaras). Lenta > 1 com SUAVE = minterpolate: entra 0,25 s a mais de fonte (o bidir precisa de
    quadros futuros; sem isso repete o último quadro ~9 vezes) e a saída é cortada em (b-a-1/30)·f, a duração que ele gera."""
    rot = []
    for k, (x0, y0, f) in enumerate(lst):
        x, y = mapa(x0, y0) if mapa else (x0, y0)
        r = f'{nome}_{k}'; rot.append(f'[{r}]')
        if SUAVE and f > 1.001:
            g.append(f"[{ent}:v]trim={x:.3f}:{y + 0.25:.3f},setpts={f:.4f}*(PTS-STARTPTS),{MI},"
                     f"trim=duration={(y - x - 1 / 30) * f:.3f},setpts=PTS-STARTPTS,{filt}[{r}]")
        else:
            g.append(f"[{ent}:v]trim={x:.3f}:{y:.3f},setpts={f:.4f}*(PTS-STARTPTS),{filt}[{r}]")
    g.append(f"{''.join(rot)}concat=n={len(rot)}:v=1:a=0[{nome}]" if len(rot) > 1 else f"{rot[0]}null[{nome}]")


def desloca(X):
    """máscara de quem responde (coordenadas do fundo) -> coordenadas do recorte sobreposto em x=X"""
    if X > 0: return f'crop={1080 - X}:1920:{X}:0,pad=1080:1920:0:0:black,'
    if X < 0: return f'pad={1080 - X}:1920:{-X}:0:black,crop=1080:1920:0:0,'
    return ''


# folga no fim só com SUAVE (o minterpolate pode entregar 1 quadro a menos); sem SUAVE o grafo é o antigo, byte a byte
PADF = ',tpad=stop_duration=0.5:stop_mode=clone' if SUAVE else ''
PADQ = 0.5 if SUAVE else 0.0
for P in pl:
    i, par = P['i'], P['par']
    qa, qb, ra, rb, dq, dr = P['qa'], P['qb'], P['ra'], P['rb'], P['dq'], P['dr']
    esp, congR, esc, congQ, X = P['esp'], P['congR'], P['esc'], P['congQ'], P['X']
    fundo = esp + [(ra, rb, 1.0)]
    trilha(1, fundo, f'{S}{FU}', f'f0{i}')
    g.append(f'[f0{i}]tpad=start_duration={congR:.3f}:start_mode=clone{PADF},trim=duration={dq + dr:.3f}[f{i}]')
    if P['so']:
        # recorte só durante a pergunta: depois a máscara fica preta (transparente); o vídeo segura o quadro, mas invisível
        trilha(0, [(qa, qb, 1.0)], f'{S}', f'pv{i}x')
        g.append(f'[pv{i}x]tpad=stop_duration={dr:.3f}:stop_mode=clone,trim=duration={dq + dr:.3f},format=rgba[pv{i}]')
        trilha(2, [(qa, qb, 1.0)], f'{S}', f'pm{i}x', MQ)
        g.append(f'[pm{i}x]tpad=stop_duration={dr:.3f}:stop_mode=add:color=black,trim=duration={dq + dr:.3f},format=gray,boxblur=1:1[pm{i}]')
    else:
        rec = [(qa, qb, 1.0)] + esc
        for ent, nome, fmt, mapa in ((0, f'pv{i}', 'rgba', None), (2, f'pm{i}', 'gray,boxblur=1:1', MQ)):
            trilha(ent, rec, f'{S}', nome + 'x', mapa)
            g.append(f'[{nome}x]tpad=stop_duration={congQ + PADQ:.3f}:stop_mode=clone,trim=duration={dq + dr:.3f},format={fmt}[{nome}]')
    pm = f'pm{i}'
    se = par.get('_se') if SE else None
    if se:
        # saiEntra: recorte com x animado; a oclusão vira um 2º overlay de quem responde (fundo com a máscara dela) por cima
        g.append(f'[pv{i}][pm{i}]alphamerge{RC}[pr{i}]')
        base = f'f{i}'
        if MR:
            trilha(3, fundo, f'{S}{FU}', f'rm{i}x', MR)
            g.append(f'[rm{i}x]tpad=start_duration={congR:.3f}:start_mode=clone{PADF},trim=duration={dq + dr:.3f},'
                     f'format=gray,dilation,dilation,dilation,dilation,gblur=sigma=3[rm{i}]')
            g.append(f'[f{i}]split=2[fb{i}][fo{i}];[fo{i}]format=rgba[fr{i}];[fr{i}][rm{i}]alphamerge[fa{i}]'); base = f'fb{i}'
        g.append(f"[{base}][pr{i}]overlay=x={x_anim(X, se)}:y={rc['y']}:eval=frame:shortest=1"
                 + (f'[c{i}];[c{i}][fa{i}]overlay=0:0:shortest=1,format=yuv420p[v{i}]' if MR else f',format=yuv420p[v{i}]'))
    elif MR:
        # silhueta de quem responde, no mesmo tempo do fundo; dilata ~9 px + desfoque e tira da máscara do recorte (oclusão)
        trilha(3, fundo, f'{S}{FU}', f'rm{i}x', MR)
        g.append(f'[rm{i}x]tpad=start_duration={congR:.3f}:start_mode=clone{PADF},trim=duration={dq + dr:.3f},'
                 f'format=gray,dilation,dilation,dilation,dilation,gblur=sigma=3,{desloca(X)}negate[rm{i}]')
        g.append(f'[pm{i}][rm{i}]blend=all_mode=multiply[pmo{i}]'); pm = f'pmo{i}'
    if not se:
        g.append(f'[pv{i}][{pm}]alphamerge{RC}[pr{i}]')
        g.append(f"[f{i}][pr{i}]overlay=x={X}:y={rc['y']}:shortest=1,format=yuv420p[v{i}]")
    g.append(f'[0:a]atrim={qa:.3f}:{qb:.3f},asetpts=PTS-STARTPTS[aq{i}];[1:a]atrim={ra:.3f}:{rb:.3f},asetpts=PTS-STARTPTS[ar{i}];'
             f'[aq{i}][ar{i}]concat=n=2:v=0:a=1[a{i}]')
    seq.append(f'[v{i}][a{i}]')
    fq0, fq1 = par.get('falaQ', par['q']); fr0, fr1 = par.get('falaR', par['r'])
    espalha(par['pergunta'], t + fq0 - qa, t + fq1 - qa); t += dq
    espalha(par['resposta'], t + fr0 - ra, t + fr1 - ra); t += dr
G = t
# corpo depois do gancho: "restoFonte" Q = arquivo das perguntas (Lívia 22/11 05/06), padrão R (Vanessa 22/11 AD 05-07)
ez = 0 if cfg.get('restoFonte', 'R').upper() == 'Q' else 1
trechos = cfg.get('restoTrechos')
if trechos:
    resto = trechos[0][0]
    for k, (a, b) in enumerate(trechos):
        fim = f':end={b:.3f}' if b else ''
        g.append(f'[{ez}:v]trim=start={a:.3f}{fim},setpts=PTS-STARTPTS,{S},format=yuv420p[vz{k}];'
                 f'[{ez}:a]atrim=start={a:.3f}{fim},asetpts=PTS-STARTPTS[az{k}]')
    z = ''.join(f'[vz{k}][az{k}]' for k in range(len(trechos))); nz = len(trechos)
else:
    resto = cfg['resto']
    g.append(f'[{ez}:v]trim=start={resto:.3f},setpts=PTS-STARTPTS,{S},format=yuv420p[vz];[{ez}:a]atrim=start={resto:.3f},asetpts=PTS-STARTPTS[az]')
    z, nz = '[vz][az]', 1
ent = ['-i', fq, '-i', fr, '-i', MQ.arquivo] + (['-i', MR.arquivo] if MR else [])
os.makedirs('out/ass', exist_ok=True)
FONTE = "fontfile='C\\:/Windows/Fonts/arial.ttf'"


def ffmpeg(args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *args]).returncode


def sel(ts):
    """select que pega o PRIMEIRO quadro com t >= T (por tempo, não por n: o grafo perde quadros nas emendas)"""
    return "select='" + '+'.join(f'gte(t,{T:.3f})*(lt(prev_t,{T:.3f})+isnan(prev_t))' for T in ts) + "'"


def folha_cadeia(F, dur, com_texto=True):
    n = max(1, math.ceil(dur * F / 6))
    txt = f",drawtext={FONTE}:text='%{{pts\\:hms}}':x=4:y=4:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.5" if com_texto else ''
    return f'fps={F},scale=180:-2{txt},tile=6x{n}', n


def renomeia_stills(tmp, ts, nomes):
    for k, (T, nome) in enumerate(zip(ts, nomes)):
        src = tmp % (k + 1)
        if os.path.exists(src): os.replace(src, nome); print(nome)
        else: print('faltou o quadro em', T)


# ---- só o gancho: --still / --stills / --folha (sem render) ----
if GANCHO:
    del g[-nz:]  # sem o corpo
    g.append(f"{''.join(seq)}concat=n={len(seq)}:v=1:a=1[v][a]")
    graf = A.grafo or f'out/ass/{p}-duplas-gancho.txt'
    if A.still:
        open(graf, 'w').write(';\n'.join(g))
        saida = f'out/still-{p}-duplas-{A.still}.jpg'
        if ffmpeg([*ent, '-/filter_complex', graf, '-map', '[v]', '-ss', A.still, '-frames:v', '1', saida, '-map', '[a]', '-f', 'null', '-']):
            print(p, 'ERRO'); sys.exit(1)
        print(saida); print('dica: --stills a,b,c ou --folha fazem vários quadros num passe só')
        sys.exit(0)
    ts = sorted(float(x) for x in A.stills.split(',')) if A.stills else []
    F = A.folha if A.folha else (2 if G <= 30 else 1)
    for com_texto in (True, False):
        gg = list(g); outs = []
        ramos = (['s'] if ts else []) + (['f'] if A.folha is not None else [])
        gg[-1] = gg[-1].replace('[v][a]', '[v0][a]')
        gg.append(f"[v0]split={len(ramos)}" + ''.join(f'[r{x}]' for x in ramos) if len(ramos) > 1 else f'[v0]null[r{ramos[0]}]')
        tmp = f'out/still-{p}-duplas-tmp%d.jpg'
        if ts:
            gg.append(f'[rs]{sel(ts)}[vs]'); outs += ['-map', '[vs]', '-fps_mode', 'passthrough', '-q:v', '2', tmp]
        if A.folha is not None:
            cad, nl = folha_cadeia(F, G, com_texto)
            gg.append(f'[rf]{cad}[folha]'); outs += ['-map', '[folha]', '-frames:v', '1', '-q:v', '4', f'out/still-{p}-duplas-folha.jpg']
        open(graf, 'w').write(';\n'.join(gg))
        if ffmpeg([*ent, '-/filter_complex', graf, *outs, '-map', '[a]', '-f', 'null', '-']) == 0: break
        if not com_texto or A.folha is None: print(p, 'ERRO'); sys.exit(1)
        print('drawtext falhou; folha sem carimbo de tempo')
    if ts: renomeia_stills(tmp, ts, [f'out/still-{p}-duplas-{T:g}.jpg' for T in ts])
    if A.folha is not None:
        print(f'LEIA out/still-{p}-duplas-folha.jpg ({F:g} quadros/s, 6 colunas: quadro k = {1 / F:g}·k s)'
              + ('' if com_texto else ' [sem carimbo]'))
    sys.exit(0)

g.append(f"{''.join(seq)}{z}concat=n={len(seq) + nz}:v=1:a=1[v][a]")
# --checar não escreve por cima do grafo do último render (out/ass/<p>-duplas-lado.txt é o registro do que foi renderizado)
graf = A.grafo or ((os.path.splitext(A.saida)[0] + '-grafo.txt') if A.saida else
                   f'out/ass/{p}-duplas-checar.txt' if A.checar else f'out/ass/{p}-duplas-lado.txt')
open(graf, 'w').write(';\n'.join(g))
if A.so_grafo: print('grafo:', graf); sys.exit(0)
if A.checar: print('grafo:', graf); sys.exit(2 if res['reprovado'] else 0)
if res['reprovado']:
    print(p, 'REPROVADO: nada renderizado (bruto.mov intacto). Corrija o config; --permitir-* só com motivo escrito no relatório.')
    sys.exit(2)

saida = A.saida or f'{d}/bruto.tmp'
if A.saida: os.makedirs(os.path.dirname(A.saida) or '.', exist_ok=True)
r = ffmpeg([*ent, '-/filter_complex', graf, '-map', '[v]', '-map', '[a]', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '18',
            '-g', '15', '-bf', '0', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-f', 'mp4', saida])
if r: print(p, 'ERRO'); sys.exit(1)
if not A.saida: os.replace(saida, f'{d}/bruto.mov'); saida = f'{d}/bruto.mov'

# ---- folha do gancho + 3 stills por par, num passe só sobre o vídeo PRONTO (não roda o grafo de novo) ----
tag = os.path.splitext(os.path.basename(A.saida))[0] if A.saida else p
ts, nomes = [], []
for P in pl:
    t0 = P['t']
    for suf, T in (('a', t0 + 0.2), ('b', t0 + P['dq'] + P['dr'] / 2), ('c', t0 + P['dq'] + P['dr'] - 0.07)):
        ts.append(round(T, 3)); nomes.append(f"out/still-{tag}-duplas-p{P['i'] + 1}-{suf}.jpg")
F = 2 if G <= 30 else 1
folha = f'out/still-{tag}-duplas-folha.jpg'; tmp = f'out/still-{tag}-duplas-tmp%d.jpg'
for com_texto in (True, False):
    cad, nl = folha_cadeia(F, G, com_texto)
    fc = f'[0:v]split=2[x][y];[x]{cad}[folha];[y]{sel(ts)}[s]'
    if ffmpeg(['-t', f'{G:.3f}', '-i', saida, '-filter_complex', fc, '-map', '[folha]', '-frames:v', '1', '-q:v', '4', folha,
               '-map', '[s]', '-fps_mode', 'passthrough', '-q:v', '2', tmp]) == 0:
        break
ordem = sorted(range(len(ts)), key=lambda k: ts[k])
renomeia_stills(tmp, [ts[k] for k in ordem], [nomes[k] for k in ordem])
print(f'LEIA {folha} (gancho inteiro a {F} quadros/s) e os stills por par acima; a folha serve para lado/cobertura/saída de quadro;'
      ' congelamento quem mede é o checador')

if A.saida:
    print(p, 'teste renderizado em', A.saida, '(bruto.mov e .json do projeto intactos); gancho até', round(G, 2), 's')
    sys.exit(0)
# palavras do gancho (o corpo vem da transcrição do bruto novo, feita depois)
json.dump(palavras, open(f'src/projetos/{p}/duplas-gancho.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
info = {'gancho': round(G, 2), 'resto': resto}
if trechos: info['restoTrechos'] = trechos
tg = 0.0; pares = []
for P in pl:
    par = P['par']; fq0, fq1 = par.get('falaQ', par['q']); fr0, fr1 = par.get('falaR', par['r'])
    pares.append({'q': [round(tg, 2), round(tg + P['dq'], 2)], 'falaQ': [round(tg + fq0 - P['qa'], 2), round(tg + fq1 - P['qa'], 2)],
                  'r': [round(tg + P['dq'], 2), round(tg + P['dq'] + P['dr'], 2)],
                  'falaR': [round(tg + P['dq'] + fr0 - P['ra'], 2), round(tg + P['dq'] + fr1 - P['ra'], 2)],
                  'lento': round(max(P['lentoR'], P['lentoQ']), 2)})
    tg += P['dq'] + P['dr']
if SE: info['saiEntra'] = {k: SE[k] for k in ('dur', 'apos', 'primeira', 'lado', 'px')}
info.update(pares=pares, suave=SUAVE, avisos=res['avisos'], congelado=res['congelado'],
            permitido={k: v for k, v in (('espelho', A.permitir_espelho), ('escala', A.permitir_escala)) if v})
json.dump(info, open(f'src/projetos/{p}/duplas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(p, 'duplas lado a lado ok; gancho até', round(G, 2), 's;', len(palavras), 'palavras no gancho')
if res['avisos']: print('AVISOS gravados em', f'src/projetos/{p}/duplas.json', '(levar para o relatório)')
