# Checador do config de DUPLAS (lado a lado) ANTES do render: lê só o config (sem decodificar vídeo) e diz, por par, quanto
# cada uma fica em câmera lenta e quanto ainda CONGELA, a pausa entre as falas e as emendas que dão salto de pose.
# É o mesmo cálculo que o scripts/duplas-lado.py usa para montar o grafo (o duplas-lado importa as funções daqui), então o que
# este checador diz é exatamente o que vai sair no render.
#
# Uso (na raiz):  python scripts/duplas-conferir.py <config.json> [--sem-suave] [--permitir-congelamento "motivo"]
#                     [--permitir-espelho "motivo"] [--permitir-escala "motivo"]
#   saída: tabela por par + REPROVADO/AVISOS + out/ass/<p>-duplas-check.json; código 2 quando reprovado, 0 quando ok.
#
# REPROVA (regras do usuário de 24/11, 01/12 e 02/12):
#   - alguém parado (quadro congelado) mais de "congelaMax" s (padrão 0,5) num par; par "soPergunta" não conta o recorte;
#   - recorte espelhado (espelhar=true) ou em escala diferente de 1.0 (0,8 para não sobrepor é proibido; escala só se os rostos
#     medidos nas duas cenas diferem, com --permitir-escala "motivo");
#   - "mascaraR" com recorte espelhado/escala/y (a oclusão no grafo só sabe deslocar em x);
#   - máscara com "trechos" em que um pedaço usado atravessa a fronteira de dois trechos (quadro errado na máscara);
#   - máscara mais CURTA que o pedaço usado (o ffmpeg segura o último quadro da máscara com o vídeo andando: recorte errado).
# AVISA (texto pronto para o relatório / _nota): câmera lenta acima de 1,85x (exceção da regra de 01/12: AVISAR O USUÁRIO),
#   congelamento de 0,3-0,5 s, pausa entre falas < 0,15 s, emenda de trechos não contíguos (salto provável), fundo > 1,25x,
#   lenta sem interpolar (--sem-suave: quadro duplicado = tremor).
# Câmera lenta: por padrão a espera curta é esticada com minterpolate (quadros novos, sem duplicar) até "lentoInterpMax" (6x);
#   com --sem-suave (ou "suave": false no config) vale o antigo: até "lentoMax" (1,7x) duplicando quadros e depois congela.
import json, os, sys

LENTO_AVISO = 1.85
FPS = 30


def norm(lista):
    if not lista: return []
    return [lista] if isinstance(lista[0], (int, float)) else lista


def pecas(lista, dur, do_fim=False, suave=False, lento_max=1.7, lento_interp=6.0):
    """Trechos calados e no lugar que enchem `dur` s SEM ir e voltar (o vai-e-volta parecia looping, correção do usuário 01/12).
    lista = [[a, b], ...] na ordem em que entram; do_fim: o último termina colado na fala (fundo antes da resposta), senão o
    primeiro começa colado na fala (recorte depois da pergunta). Se a soma for curta: com suave, câmera lenta interpolada até
    lento_interp; sem suave, até lento_max duplicando quadros. Devolve (trechos [(a, b, lento)], segundos que ainda congelam)."""
    lista = norm(lista)
    tot = sum(b - a for a, b in lista)
    if tot <= 0: return [], dur
    if tot >= dur:  # sobra: corta a ponta longe da fala
        out, falta = [], dur
        seq = list(reversed(lista)) if do_fim else list(lista)
        for a, b in seq:
            L = min(falta, b - a)
            if L < 0.034: break
            out.append((b - L, b, 1.0) if do_fim else (a, a + L, 1.0)); falta -= L
        return (list(reversed(out)) if do_fim else out), 0.0
    if suave:
        # o minterpolate só gera quadros até o ÚLTIMO quadro gravado: cada trecho de n quadros esticado f vezes dura (n-1)·f/30,
        # ou seja, cada trecho perde 1 quadro (trim=duration=(b-a-1/30)*f no grafo): com k trechos, o útil é tot - k/30.
        util = max(tot - len(lista) / FPS, 1 / FPS)
        f = min(lento_interp, dur / util)
        return [(a, b, f) for a, b in lista], max(0.0, dur - util * f)
    f = min(lento_max, dur / tot)
    return [(a, b, f) for a, b in lista], dur - tot * f


def suave_de(cfg, sem_suave):
    """Câmera lenta interpolada é o padrão (02/12); --sem-suave ou "suave": false no config voltam ao antigo."""
    return not sem_suave and cfg.get('suave', True) is not False


class Mapa:
    """Tempo do arquivo ORIGINAL -> tempo no arquivo da máscara. Aceita "arquivo" + deslocamento ("mascaraDe"/"mascaraRDe" ou
    "de") ou {"arquivo", "trechos": [[a, b], ...], "de"}: a máscara foi feita da concatenação desses trechos a 30 fps (como o
    quadro_r() do oclusao-trechos.py). Um pedaço usado que atravessa a fronteira de dois trechos é erro (quadro errado)."""

    def __init__(self, spec, de=None):
        self.erros = []
        if isinstance(spec, dict):
            self.arquivo = spec['arquivo']; self.de = spec.get('de', de or 0.0); self.trechos = spec.get('trechos')
            return
        self.arquivo, self.de, self.trechos = spec, de or 0.0, None
        # máscara feita pelo mascara_rvm.py --fonte/--trecho(s): o JSON ao lado diz de onde ela veio (02/12)
        info = os.path.splitext(spec)[0] + '.json'
        if os.path.exists(info):
            j = json.load(open(info, encoding='utf-8'))
            if j.get('trechos'):
                if de is not None and abs(de - j.get('de', 0.0)) > 1e-3:
                    self.erros.append(f'"mascaraDe" {de} no config, mas {info} diz que a máscara começa em {j.get("de")} s '
                                      '(tire o mascaraDe do config: ele é lido do JSON)')
                self.trechos = j['trechos']; self.de = j.get('de', 0.0)

    def __call__(self, x, y):
        if not self.trechos:
            return x - self.de, y - self.de
        off = 0.0
        for a, b in self.trechos:
            if a - 1e-3 <= x < b:
                if y > b + 1e-3:
                    self.erros.append(f'pedaço {x:.2f}-{y:.2f} s atravessa o fim do trecho [{a}, {b}] da máscara {self.arquivo}')
                return off + (x - a), off + (y - a)
            off += round((b - a) * FPS) / FPS
        self.erros.append(f'pedaço {x:.2f}-{y:.2f} s está fora dos trechos da máscara {self.arquivo}')
        return x, y


def duracao(arquivo):
    """Duração do vídeo (ffprobe), None se não existe/não deu para ler."""
    if not os.path.exists(arquivo): return None
    try:
        import subprocess
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arquivo],
                           capture_output=True, text=True, timeout=30)
        return float(r.stdout.strip())
    except Exception:
        return None


def plano(cfg, sem_suave=False):
    """Para cada par: trechos do fundo (esp) e do recorte (esc), congelamentos, fatores de lenta. Base do grafo e do checador."""
    suave = suave_de(cfg, sem_suave)
    lmax, linterp = cfg.get('lentoMax', 1.7), cfg.get('lentoInterpMax', 6.0)
    rc = {'espelhar': False, 'x': 0, 'y': 0, 'escala': 1.0, **cfg.get('recorte', {})}
    out, t = [], 0.0
    for i, par in enumerate(cfg['pares']):
        qa, qb = par['q']; ra, rb = par['r']; dq, dr = qb - qa, rb - ra
        esp, congR = pecas(par['idleR'], dq, True, suave, lmax, linterp) if 'idleR' in par else ([], dq)
        if par.get('soPergunta'): esc, congQ = [], 0.0
        else: esc, congQ = pecas(par['idleQ'], dr, False, suave, lmax, linterp) if 'idleQ' in par else ([], dr)
        fat = lambda L: max((f for _, _, f in L), default=0.0)
        out.append(dict(i=i, par=par, qa=qa, qb=qb, ra=ra, rb=rb, dq=dq, dr=dr, t=t, esp=esp, congR=congR, esc=esc, congQ=congQ,
                        lentoR=fat(esp), lentoQ=fat(esc), X=par.get('x', rc['x']), so=bool(par.get('soPergunta'))))
        t += dq + dr
    return out, suave


def conferir(cfg, sem_suave=False, permitir=None):
    permitir = permitir or {}
    pl, suave = plano(cfg, sem_suave)
    rc = {'espelhar': False, 'x': 0, 'y': 0, 'escala': 1.0, **cfg.get('recorte', {})}
    fu = {'escala': 1.0, **cfg.get('fundo', {})}
    cmax = cfg.get('congelaMax', 0.5)
    reprov, avisos, linhas, congelado = [], [], [], []

    def freio(motivo_chave, texto, registro=None):
        if permitir.get(motivo_chave):
            avisos.append(f'{texto} (PERMITIDO: {permitir[motivo_chave]})')
            if registro: congelado.append({**registro, 'motivo': permitir[motivo_chave]})
        else:
            reprov.append(texto)

    if rc['espelhar']:
        freio('espelho', 'recorte ESPELHADO (espelhar=true): proibido pelas regras de 01/12 (recorte no lugar em que foi gravado)')
    if rc['escala'] != 1.0:
        freio('escala', f"recorte em escala {rc['escala']}: tamanho real 1.0 (regra 24/11 e 02/12); diferente de 1.0 só se os rostos "
                        'medidos nas duas cenas diferem (--permitir-escala "motivo"); 0,8 para não sobrepor é proibido')
    if cfg.get('mascaraR') and (rc['escala'] != 1.0 or rc['y'] != 0 or rc['espelhar']):
        reprov.append('mascaraR exige recorte em escala 1.0, y 0, sem espelhar (a oclusão no grafo só desloca em x)')
    if fu['escala'] > 1.25:
        avisos.append(f"fundo ampliado {fu['escala']}x (> 1,25x): conferir nitidez e se a cabeça de quem responde não foi cortada")
    for nome, chave, de in (('mascara', 'mascara', 'mascaraDe'), ('mascaraR', 'mascaraR', 'mascaraRDe')):
        if not cfg.get(chave): continue
        m = Mapa(cfg[chave], cfg.get(de)); fim, onde, fim_pad = 0.0, None, 0.0
        for p in pl:
            usados = [(p['qa'], p['qb'], 1.0)] + p['esc'] if chave == 'mascara' else p['esp'] + [(p['ra'], p['rb'], 1.0)]
            for a, b, f in usados:
                y = m(a, b)[1]
                if y > fim: fim, onde = y, (p['i'] + 1, a, b)
                fim_pad = max(fim_pad, y + (0.25 if suave and f > 1.001 else 0.0))  # o minterpolate lê 0,25 s a mais
        for e in dict.fromkeys(m.erros): reprov.append(f'{nome}: {e}')
        # máscara mais curta que o pedaço usado = o ffmpeg segura o último quadro da máscara com o vídeo andando (recorte errado;
        # achado em 02/12 no fe-2311-ad01: máscara de 13,3 s e idleQ até 13,7 s)
        dur = None if m.erros else duracao(m.arquivo)
        if dur is not None and fim > dur + 1.5 / FPS:
            reprov.append(f'{nome}: {m.arquivo} acaba em {dur:.2f} s (tempo da máscara), mas o par {onde[0]} usa até {fim:.2f} s '
                          f'(pedaço {onde[1]:.2f}-{onde[2]:.2f} s do original): refaça a máscara cobrindo o trecho (duplas-lado.py --mascaras)')
        elif dur is not None and fim_pad > dur + 1.5 / FPS:
            avisos.append(f'{nome}: {m.arquivo} acaba em {dur:.2f} s e a câmera lenta interpolada lê até {fim_pad:.2f} s: os últimos '
                          'quadros da lenta podem sair com a máscara parada; conferir o fim do trecho (ou --mascaras com margem)')

    for k, p in enumerate(pl):
        n, par = p['i'] + 1, p['par']
        linhas.append(f"par {n}: fundo espera {sum(b - a for a, b, _ in p['esp']):.2f}s x{p['lentoR']:.2f} congela {p['congR']:.2f}s | "
                      f"recorte escuta {sum(b - a for a, b, _ in p['esc']):.2f}s x{p['lentoQ']:.2f} congela {p['congQ']:.2f}s"
                      + (' | recorte só na pergunta' if p['so'] else ''))
        for lado, cong, idle, quem in (('fundo', p['congR'], 'idleR', 'quem responde (antes da resposta)'),
                                      ('recorte', p['congQ'], 'idleQ', 'quem pergunta (depois da pergunta)')):
            if cong > cmax:
                freio('congelamento', f'par {n}: {quem} CONGELA {cong:.2f} s; faltam {cong:.2f} s de {idle} contínuo gravado'
                      + ('' if suave else '; tire o --sem-suave (câmera lenta interpolada, regra 02/12)')
                      + ' ou mude o formato (tela cheia alternada, regra 01/12)', {'par': n, 'lado': lado, 's': round(cong, 2)})
            elif cong > 0.3:
                avisos.append(f'par {n}: {quem} fica parado {cong:.2f} s (abaixo de {cmax} s, mas visível): conferir na folha')
        for lado, f, esp, fala in (('quem responde', p['lentoR'], p['esp'], p['dq']), ('quem pergunta', p['lentoQ'], p['esc'], p['dr'])):
            if f > LENTO_AVISO:
                avisos.append(f'AVISAR O USUÁRIO: par {n}, {lado} em câmera lenta {f:.2f}x (passa de 1,85x): a criadora não gravou a '
                              f'espera ({sum(b - a for a, b, _ in esp):.2f} s gravados para {fala:.2f} s de fala da outra)')
            elif f > 1.001 and not suave:
                avisos.append(f'par {n}: {lado} lenta {f:.2f}x SEM interpolar (quadro duplicado = tremor); tire o --sem-suave')
        fq0, fq1 = par.get('falaQ', par['q']); fr0, fr1 = par.get('falaR', par['r'])
        gap = (p['qb'] - fq1) + (fr0 - p['ra'])
        if gap < 0.15:
            avisos.append(f'par {n}: só {gap:.2f} s entre o fim da pergunta e o começo da resposta (< 0,15 s): parece atropelado')
        if k + 1 < len(pl):
            nx = pl[k + 1]; nq0 = nx['par'].get('falaQ', nx['par']['q'])[0]
            gap2 = (p['rb'] - fr1) + (nq0 - nx['qa'])
            if gap2 < 0.15:
                avisos.append(f'par {n}->{n + 1}: só {gap2:.2f} s entre o fim da resposta e a próxima pergunta (< 0,15 s)')
        for quem, usadas, t0 in (('fundo (idleR)', p['esp'], p['t'] + p['congR']), ('recorte (idleQ)', p['esc'], p['t'] + p['dq'])):
            tt = t0
            for (a1, b1, f1), (a2, b2, f2) in zip(usadas, usadas[1:]):
                tt += (b1 - a1) * f1
                if abs(a2 - b1) > 0.05:
                    avisos.append(f'par {n}: emenda não contígua no {quem} ({b1:.2f} s -> {a2:.2f} s do original): salto de pose '
                                  f'provável em {tt:.2f} s do gancho; conferir na folha')
    res = {'projeto': cfg['projeto'], 'suave': suave, 'reprovado': bool(reprov), 'motivos': reprov, 'avisos': avisos,
           'congelado': congelado, 'pares': [{'par': p['i'] + 1, 'congR': round(p['congR'], 3), 'congQ': round(p['congQ'], 3),
                                               'lentoR': round(p['lentoR'], 3), 'lentoQ': round(p['lentoQ'], 3),
                                               'soPergunta': p['so']} for p in pl],
           'linhas': linhas}
    return res


def imprimir(res):
    for l in res['linhas']: print(l)
    print('câmera lenta:', 'interpolada (minterpolate)' if res['suave'] else 'ANTIGA (--sem-suave: duplica quadro)')
    for a in res['avisos']: print('  AVISO:', a)
    if res['reprovado']:
        print('REPROVADO (não renderiza):')
        for m in res['motivos']: print('  -', m)
    else:
        print('config OK' + (f" ({len(res['avisos'])} aviso(s))" if res['avisos'] else ''))


def args_permitir(argv):
    def val(flag):
        if flag in argv:
            i = argv.index(flag)
            if i + 1 >= len(argv) or argv[i + 1].startswith('--') or not argv[i + 1].strip():
                sys.exit(f'{flag} exige o motivo escrito: {flag} "motivo"')
            return argv[i + 1]
        return None
    return {'congelamento': val('--permitir-congelamento'), 'espelho': val('--permitir-espelho'), 'escala': val('--permitir-escala')}


def gravar(res, caminho):
    os.makedirs(os.path.dirname(caminho) or '.', exist_ok=True)
    json.dump(res, open(caminho, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1].startswith('--'): sys.exit(__doc__ or 'uso: python scripts/duplas-conferir.py <config.json>')
    cfg = json.load(open(sys.argv[1], encoding='utf8'))
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    res = conferir(cfg, '--sem-suave' in sys.argv, args_permitir(sys.argv))
    imprimir(res)
    gravar(res, f"out/ass/{cfg['projeto']}-duplas-check.json")
    sys.exit(2 if res['reprovado'] else 0)
