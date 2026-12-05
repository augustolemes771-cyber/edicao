"""Formato do AD pela ficha + brief por projeto (02/12, proposta B2).

Uso (na raiz do projeto):
  python scripts/formato-ad.py entrada/<lote>/ficha-<p>.txt [...]   imprime os formatos detectados de cada ficha
  python scripts/formato-ad.py --teste                              teste de ouro (fichas reais); sai com 1 se divergir
  python scripts/formato-ad.py --brief entrada/<lote>/ficha-<p>.txt [--formato a,b]
        grava entrada/<lote>/brief-<p>.md (é o que o `lote.py casar` chama para cada ficha)

Formatos: duplas, tela-cheia-alternada, clipe-ref, fundo, headline, sem-legenda, foto, envelhecida, som, mutar.
A detecção roda só sobre a coluna EDITOR (sem os itens genéricos do AD) e as linhas soltas da seção; nunca sobre a COPY.

O brief ACRESCENTA, não substitui: brief-<p>.md = regras-lote.md inteiro MENOS a seção "Formatos especiais" (regras do usuário 1-12
e passo a passo intactos) + os blocos dos formatos detectados (tirados da própria regras-lote.md, então a regra tem um lugar só) +
um índice "se o EDITOR pede X e o bloco não está aqui" + a ficha. Formato não detectado nunca esconde regra geral.
"""
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGRAS = os.path.join(RAIZ, 'biblioteca/temas/edicao-simples/regras-lote.md')
# Itens genéricos do AD (os mesmos de lote.py / entrada/lote1711/esp.py): não indicam formato.
GEN = ('PARA CRIADORES', 'Grave o vídeo onde', 'Só se atente', 'formato das legendas', 'formato da Headline e legendas', 'formato da headline e legendas',
       'Se tiver o produto, mostra', 'Se a criadora não tiver o produto', 'Seta apontando')

PADROES = [  # (formato, regex) — ordem = ordem no brief
    ('tela-cheia-alternada', r'tela cheia|toda a tela|takes diferentes|takes alternados'),
    ('duplas', r'2 personagens|\bduplas?\b|avatar [12]|voz do lado'),
    ('clipe-ref', r'tela dividida igual|mesmo v[ií]deo acima|cariani|simpsons|desenho|v[ií]deo do especialista|coloca (o|esse|este) v[ií]deo d'),
    ('fundo', r'(v[ií]deo|segundos?)[^.]{0,40}\bde fundo'),
    ('headline', r'(coloca|com|tbm|tamb[ée]m)\b.{0,15}headline|headline (com|igual|no formato|tbm|tamb[ée]m)'),
    ('sem-legenda', r'sem legenda'),
    ('foto', r'(coloca|p[õo]e)\s+(essa |a )?foto|foto d[ao] cria|foto dela|foto da creator|foto envelhec'),
    ('envelhecida', r'envelhec'),
    ('som', r'\bsom\b|barulho|ronc|efeito sonoro'),
    ('mutar', r'\bmut(e|ar|ada|ado)\b|proibid'),
]

# Bloco de cada formato: título de bullet de "Formatos especiais" da regras-lote (trecho do texto em negrito) e/ou nº de regra do
# usuário a repetir, e linhas próprias quando a regras-lote ainda não tem seção para o formato.
BLOCOS = {
    'duplas': (['Duplas / 2 personagens'], [11], []),
    'tela-cheia-alternada': (['2 personagens em TELA CHEIA'], [11], []),
    'clipe-ref': ([], [5], [
        'Clipe da ref em tela dividida (lições dos vídeos devolvidos em 02/12: lo-2711-2, li-2911-07, v2811-ad07, v3011-ad01):',
        '- Use o MESMO clipe que está em cima na ref e só no trecho em que a ref mostra a tela dividida (meça os cortes da ref; não o vídeo inteiro).',
        '- Crop só da região do clipe: sem a tarja de texto/headline da ref e sem o corpo do apresentador (meça a linha y do clipe nos quadros da ref).',
        '- Se a ref toca o clipe COM o som dele enquanto ela fica calada, use `"audio": true` nesse intervalo; o clipe sai no instante em que ela volta a falar.',
        '- Confira a entrada: nenhum quadro do criador da ref aparece antes do clipe.']),
    'fundo': (['Vídeo de fundo'], [], []),
    'headline': ([], [], [
        'Headline: o MESMO nº de linhas da ficha (`HEADLINE em N linhas`), sem quebrar nem juntar (al-1511-ad04 saiu em 3 com 2 na ficha).',
        'Estilo pela ref citada; enquanto houver clipe da ref em cima, a headline não pode sumir antes do pedido (lo-2711-2).']),
    'sem-legenda': ([], [], ['"Sem legenda" = `"semLegenda": true` no plano-ad (seta e B-roll continuam).']),
    'foto': ([], [9], ['Foto DA CRIADORA: a ficha lista em DIAGNÓSTICO as imagens da pasta inteira dela no Drive; sem nenhuma = `_pendenciasUsuario` foto-criadora (regra 12).']),
    'envelhecida': ([], [9], []),
    'som': (['Ronco/som na pausa'], [10], []),
    'mutar': ([], [6], []),
}


def ler(f):
    return open(f, encoding='utf8').read().replace('\r\n', '\n')


def partes_ficha(txt):
    """-> (soltas, itens EDITOR não genéricos) a partir do texto da ficha-<p>.txt."""
    m = re.search(r'LINHAS DO AD[^\n]*\n(.*?)\nTABELA:', txt, re.S)
    soltas = [l.strip() for l in (m.group(1).split('\n') if m else []) if l.strip()]
    itens = []
    for l in re.findall(r'^  EDITOR: (.*)$', txt, re.M):
        for x in re.split(r'(?=(?:Criadora|EDITOR)\s*:)', l):
            x = x.strip(' |')
            if x and not (any(g in x for g in GEN) and 'http' not in x): itens.append(x)
    return soltas, itens


def detectar(txt):
    soltas, itens = partes_ficha(txt)
    alvo = '\n'.join(soltas + itens)
    fs = [f for f, rx in PADROES if re.search(rx, alvo, re.I)]
    hl = [l for l in soltas if re.match(r'HEADLINE\s*:', l, re.I)]
    if hl and not all(re.match(r'HEADLINE\s*:\s*(sem|n[ãa]o)\b', l, re.I) for l in hl) and 'headline' not in fs: fs.append('headline')
    if re.search(r'sem headline', alvo, re.I) and not hl and 'headline' in fs: fs.remove('headline')
    if 'tela-cheia-alternada' in fs and 'duplas' in fs: fs.remove('duplas')  # exclusão mútua (CORREÇÃO DO USUÁRIO 01/12)
    ordem = [f for f, _ in PADROES]
    return sorted(fs, key=ordem.index)


def secoes_regras():
    """-> (texto sem 'Formatos especiais', {regra n: texto}, {bullet título: texto})"""
    t = ler(REGRAS)
    m = re.search(r'^## Formatos especiais.*?(?=^## |\Z)', t, re.M | re.S)
    geral = t.replace(m.group(0), '') if m else t
    bullets = {}
    if m:
        for b in re.split(r'\n(?=- \*\*)', m.group(0)):
            tt = re.match(r'- \*\*(.+?)\*\*', b)
            if tt: bullets[tt.group(1)] = b.strip()
    regras = {}
    um = re.search(r'^## Regras do usuário.*?(?=^## )', t, re.M | re.S)
    if um:
        for b in re.split(r'\n(?=\d+\. )', um.group(0)):
            n = re.match(r'(\d+)\. ', b)
            if n: regras[int(n.group(1))] = b.strip()
    return geral.strip(), regras, bullets


def brief(ficha, forcar=()):
    txt = ler(ficha)
    fs = detectar(txt)
    for f in forcar:
        if f and f not in fs: fs.append(f)
    geral, regras, bullets = secoes_regras()
    out = [f'# Brief de {os.path.basename(ficha)[6:-4]} (gerado por scripts/formato-ad.py; formato: {", ".join(fs) or "simples"})', '',
           geral, '', f'## Regras do SEU formato ({", ".join(fs) or "nenhum formato especial detectado: AD simples"})']
    vistos = set()
    for f in fs:
        tit, ns, extra = BLOCOS[f]
        out.append(f'\n### {f}')
        for n in ns:
            if n in regras and n not in vistos: out.append(f'(repete a regra do usuário {n}) ' + regras[n]); vistos.add(n)
        for k, b in bullets.items():
            if any(x in k for x in tit) and k not in vistos: out.append(b); vistos.add(k)
        out += extra
    faltam = [f for f, _ in PADROES if f not in fs]
    out += ['', '## Índice (detecção é por palavra-chave e pode errar)',
            'Se o EDITOR/linhas soltas pedem um destes e o bloco não está acima, leia em biblioteca/temas/edicao-simples/regras-lote.md: '
            + '; '.join(f'{f} -> ' + (', '.join(BLOCOS[f][0]) or ('regra ' + ','.join(map(str, BLOCOS[f][1])) if BLOCOS[f][1] else 'regras gerais'))
                        for f in faltam) + '.',
            '', '## Ficha', '', txt]
    destino = os.path.join(os.path.dirname(ficha), 'brief-' + os.path.basename(ficha)[6:-4] + '.md')
    open(destino, 'w', encoding='utf8', newline='\n').write('\n'.join(out) + '\n')
    return destino, fs


OURO = {  # ficha -> formatos esperados (casos de 02/12; ver revisor B2)
    'entrada/lote0212e/ficha-al-1311-ad01.txt': [], 'entrada/lote0212e/ficha-al-1511-ad01.txt': [],
    'entrada/lote0212e/ficha-la-2211-ad01.txt': [], 'entrada/lote0212e/ficha-la-2211-ad05.txt': ['duplas'],
    'entrada/lote0112/ficha-fe-2311-ad04.txt': ['tela-cheia-alternada'], 'entrada/lote2911/ficha-v2411-ad05.txt': ['fundo'],
    'entrada/lote2911/ficha-lo-2711-2.txt': ['clipe-ref', 'headline'], 'entrada/lote0112/ficha-li-2911-07.txt': ['clipe-ref'],
    'entrada/lote0112/ficha-v2811-ad07.txt': ['clipe-ref'], 'entrada/lote0212e/ficha-al-1511-ad04.txt': ['headline'],
    'entrada/lote0212e/ficha-fe-2611-ad04.txt': ['headline', 'foto', 'envelhecida'], 'entrada/lote0212e/ficha-al-1311-ad03.txt': ['som'],
    'entrada/lote0212e/ficha-v3011-ad03.txt': ['sem-legenda'],
}


def teste():
    ruim = 0
    for f, esp in OURO.items():
        arq = os.path.join(RAIZ, f)
        if not os.path.exists(arq): print('FALTA', f); ruim += 1; continue
        got = detectar(ler(arq))
        ok = got == esp; ruim += not ok
        print(('ok   ' if ok else 'ERRO ') + f'{f}: {got}' + ('' if ok else f'  (esperado {esp})'))
    print('teste de ouro:', 'PASSOU' if not ruim else f'{ruim} divergência(s)')
    return ruim


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(0)
    if '--teste' in a: sys.exit(1 if teste() else 0)
    forcar = a[a.index('--formato') + 1].split(',') if '--formato' in a else []
    fichas = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] != '--formato')]
    for f in fichas:
        if '--brief' in a:
            d, fs = brief(f, forcar); print(f'{d}: {", ".join(fs) or "simples"}')
        else:
            print(f'{f}: {", ".join(detectar(ler(f))) or "simples"}')
