"""Corrige na transcrição os nomes que o Whisper erra (aparecem na legenda) e lista o que conferir.

Uso:
  python scripts/lote_nomes.py <projeto> [<projeto> ...]     corrige src/projetos/<p>/transcricao.json
      --seco             só mostra o que mudaria (não grava nada)
      -v                 mostra cada troca
      --arquivo X.json   usa outra transcrição (1 projeto; a copy continua sendo a do projeto). Com --seco não grava.
  python scripts/lote_nomes.py --testar    roda só os exemplos do dicionário
  python scripts/lote_nomes.py --tabela    imprime o dicionário como tabela (para o brief dos agentes)

O que faz, nesta ordem (rodar duas vezes não muda nada na segunda):
  1. Dicionário único biblioteca/temas/edicao-simples/nomes.json (formato explicado no "_leia" de lá). Os exemplos do
     JSON rodam ao carregar: se algum falhar, o script para com erro (regex ruim não entra calado).
  2. Junta duas palavras pela copy ("mono" + "hidratada" -> "monohidratada") só com condições estritas: a junção é uma
     palavra só de letras da copy, com >= 6 letras; a 1a palavra não termina em pontuação; o par não aparece seguido na
     copy; as duas não estão as duas na copy. Texto = forma escrita na copy + pontuação final da 2a palavra.
  3. Suspeitas (sem aplicar): palavra fora da copy, >= 6 letras, semelhança >= 0,8 com uma palavra da copy (até 10),
     sem as flexões óbvias (uma é começo da outra, ou só muda a/o/e/s/m no fim).
  2 e 3 vão para src/projetos/<p>/nomes-suspeitas.txt (linhas JUNTOU e SUSPEITA); a ficha e o conferir mostram esse arquivo.

Copy: plano-ad.json "_copy"; se não houver, as linhas "COPY:" de entrada/<lote>/ficha-<p>.txt (a ficha mais nova).
rev-<p> usa a copy de <p>; a 2a parte de uma dupla (li-2211-05-1, la-2211-ad05b) usa a do projeto principal.
Não faz correção genérica por semelhança: o teste de 02/12 deu 860 sugestões, quase todas flexões legítimas.
"""
import difflib
import glob
import json
import os
import re
import sys
import unicodedata

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DICIO = os.path.join(RAIZ, 'biblioteca/temas/edicao-simples/nomes.json')
PONT = '.,!?;:…"“”\'()'


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))


def carregar():
    regras = json.load(open(DICIO, encoding='utf-8'))['trocas']
    for r in regras:
        r['_re'] = re.compile(r.get('re') or r['par'])
        for k in ('seguinte', 'anterior'):
            if k in r: r['_' + k] = re.compile(r[k])
    return regras


def aplicar(W, regras, log):
    """Passo 1: dicionário. Altera W (lista de palavras) e devolve a nova lista."""
    for i, w in enumerate(W):
        for r in regras:
            if 're' not in r: continue
            if '_seguinte' in r and not (i + 1 < len(W) and r['_seguinte'].search(W[i + 1]['text'].strip())): continue
            if '_anterior' in r and not (i and r['_anterior'].search(W[i - 1]['text'].strip())): continue
            nt = r['_re'].sub(r['por'], w['text'])
            if nt != w['text']:
                log.append(('TROCOU', w, w['text'].strip(), nt.strip()))
                w['text'] = nt
    out = []
    for w in W:
        if out:
            a = out[-1]
            s = a['text'].strip() + ' ' + w['text'].strip()
            for r in regras:
                m = r['_re'].search(s) if 'par' in r else None
                if m and m.end() > len(a['text'].strip()) + 1:
                    nt = a['text'][:len(a['text']) - len(a['text'].lstrip())] + r['_re'].sub(r['por'], s, count=1)
                    log.append(('TROCOU', a, s, nt.strip()))  # "par" do dicionário: troca conferida, não vai p/ suspeitas
                    juntar(a, w, nt)
                    break
            else:
                out.append(w)
            continue
        out.append(w)
    return out


def juntar(a, b, texto):
    a['text'] = texto
    a['endMs'] = b['endMs']
    if a.get('confidence') is not None and b.get('confidence') is not None:
        a['confidence'] = min(a['confidence'], b['confidence'])


def ler_copy(p):
    """Texto da copy do projeto (ou '' se não achar)."""
    cands = [p[4:]] if p.startswith('rev-') else [p]
    base = re.sub(r'(-\d+|b)$', '', cands[0])
    if base != cands[0]: cands.append(base)
    for q in cands:
        f = os.path.join(RAIZ, f'src/projetos/{q}/plano-ad.json')
        if os.path.exists(f):
            try:
                c = json.load(open(f, encoding='utf-8')).get('_copy')
            except ValueError:
                c = None
            if c: return c if isinstance(c, str) else ' '.join(map(str, c))
        fichas = sorted(glob.glob(os.path.join(RAIZ, f'entrada/*/ficha-{q}.txt')), key=os.path.getmtime)
        if fichas:
            linhas = [re.sub(r'^\s*COPY:\s*(Copy:\s*)?', '', l) for l in open(fichas[-1], encoding='utf-8') if l.strip().startswith('COPY:')]
            if linhas: return ' '.join(l.strip() for l in linhas)
    return ''


def vocab(copy):
    toks = copy.split()
    nt = [norm(t) for t in toks]
    escrita = {}
    for t in toks:
        nucleo = t.strip(PONT)
        if nucleo.isalpha(): escrita.setdefault(norm(nucleo), nucleo)
    partes = {norm(x) for t in toks if '-' in t for x in t.split('-')}  # "pós-treino": "treino" também é da copy
    return (set(nt) | partes) - {''}, {(nt[i], nt[i + 1]) for i in range(len(nt) - 1)}, escrita


def juntar_pela_copy(W, copy, log):
    """Passo 2."""
    todas, pares, escrita = vocab(copy)
    out = []
    for w in W:
        if out:
            a = out[-1]
            ta, tb = a['text'].strip(), w['text'].strip()
            na, nb = norm(ta), norm(tb)
            alvo = escrita.get(na + nb)
            if (alvo and na and nb and len(na + nb) >= 6 and ta[-1:].isalnum() and (na, nb) not in pares
                    and not (na in todas and nb in todas)):
                if ta[:1].isupper() and alvo[:1].islower(): alvo = alvo[:1].upper() + alvo[1:]
                fim = tb[len(tb.rstrip(PONT)):]
                nt = a['text'][:len(a['text']) - len(a['text'].lstrip())] + alvo + fim
                log.append(('JUNTOU', a, f'{ta} {tb}', nt.strip()))
                juntar(a, w, nt)
                continue
        out.append(w)
    return out


SUFIXOS = ('andos', 'endos', 'indos', 'ando', 'endo', 'indo', 'adas', 'ados', 'idas', 'idos', 'ada', 'ado', 'ida', 'ido',
           'inhas', 'inhos', 'inha', 'inho', 'acoes', 'coes', 'acao', 'cao', 'aram', 'eram', 'iram', 'ava', 'ia', 'ou', 'ei',
           'iu', 'ar', 'er', 'ir', 'am', 'em')


def raiz(x):
    x = x.rstrip('s')
    for suf in SUFIXOS:
        if x.endswith(suf) and len(x) - len(suf) >= 4: x = x[:-len(suf)]; break
    return x[:-1] if x[-1:] in ('a', 'o', 'e') else x


def flexao(a, b):
    """semana/semanas, funcionou/funciona, experimentei/experimentar, abaixando/abaixo: não é erro de nome.
    plantar/plantago, retinal/retinol, garcinha/garcinia continuam suspeitas (radicais diferentes)."""
    if a.startswith(b) or b.startswith(a): return True
    if a[:-2] + 'ais' == b or b[:-2] + 'ais' == a: return True  # especial/especiais
    return raiz(a) == raiz(b)


def suspeitas(W, copy, maximo=10):
    """Passo 3: palavras fora da copy parecidas com uma palavra da copy."""
    todas, _, _ = vocab(copy)
    longas = [t for t in todas if len(t) >= 6 and not t.isdigit()]
    achou = {}
    for w in W:
        n = norm(w['text'])
        if len(n) < 6 or n in todas or n in achou: continue
        m = difflib.get_close_matches(n, longas, n=1, cutoff=0.8)
        if m and not flexao(n, m[0]): achou[n] = (difflib.SequenceMatcher(None, n, m[0]).ratio(), w, m[0])
    return sorted(achou.values(), key=lambda x: -x[0])[:maximo]


def testar(regras):
    erros = []
    for r in regras:
        for ent, sai in r.get('exemplos', []):
            W = [{'text': ' ' + t, 'startMs': k, 'endMs': k + 1} for k, t in enumerate(ent.split(' '))]
            obt = ' '.join(w['text'].strip() for w in aplicar(W, regras, []))
            if obt != sai: erros.append(f'{r.get("re") or r.get("par")}: "{ent}" deu "{obt}", esperado "{sai}"')
    if erros: sys.exit('nomes.json: exemplo falhou\n  ' + '\n  '.join(erros))


def tabela(regras):
    print('| Whisper escreve (regex) | Vira | Só se |\n|---|---|---|')
    for r in regras:
        cond = ' '.join(f'{k}: `{r[k]}`' for k in ('seguinte', 'anterior') if k in r) or ('2 palavras' if 'par' in r else '')
        print(f'| `{r.get("re") or r["par"]}` | {r["por"]} | {cond} |')


def seg(ms): return f'{ms / 1000:.2f}s'


def projeto(p, regras, seco, verbose, arquivo=None):
    arq = arquivo or os.path.join(RAIZ, f'src/projetos/{p}/transcricao.json')
    W = json.load(open(arq, encoding='utf-8'))
    if not isinstance(W, list):  # formato de outro transcritor (dict com "words"): não é o do Whisper da fila
        print(f'{p}: transcrição não é lista de palavras (pulado)'); return [], []
    antes = json.dumps(W, ensure_ascii=False)
    log = []
    W = aplicar(W, regras, log)
    copy = ler_copy(p)
    if copy: W = juntar_pela_copy(W, copy, log)
    sus = suspeitas(W, copy) if copy else []
    mudou = json.dumps(W, ensure_ascii=False) != antes
    nt = sum(1 for x in log if x[0] == 'TROCOU'); nj = len(log) - nt
    print(f'{p}: {nt} trocas, {nj} junções, {len(sus)} suspeitas' + ('' if copy else ' (sem copy: só o dicionário)') + (' [seco]' if seco else ''))
    if verbose or seco:
        for tipo, w, de, para in log: print(f'   {tipo} {seg(w["startMs"])} "{de}" -> "{para}"')
        for r, w, c in sus: print(f'   SUSPEITA {seg(w["startMs"])} "{w["text"].strip()}" (copy: {c}, {r:.2f})')
    if seco: return log, sus
    if mudou:
        json.dump(W, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if copy and not arquivo:
        fs = os.path.join(RAIZ, f'src/projetos/{p}/nomes-suspeitas.txt')
        velhas = [l.rstrip('\n') for l in open(fs, encoding='utf-8') if l.startswith('JUNTOU')] if os.path.exists(fs) else []
        novas = [f'JUNTOU {seg(w["startMs"])} "{de}" -> "{para}"' for tipo, w, de, para in log if tipo == 'JUNTOU']
        linhas = ['# Nomes a conferir na legenda (scripts/lote_nomes.py). JUNTOU = 2 palavras viraram 1; SUSPEITA = fora da copy, parecida com:']
        linhas += list(dict.fromkeys(velhas + novas))
        linhas += [f'SUSPEITA {seg(w["startMs"])} "{w["text"].strip()}" (copy: {c}, {r:.2f})' for r, w, c in sus]
        open(fs, 'w', encoding='utf-8').write('\n'.join(linhas) + '\n')
    return log, sus


def main(argv):
    regras = carregar()
    testar(regras)
    if '--testar' in argv: print(f'nomes.json: {len(regras)} regras, exemplos ok'); return
    if '--tabela' in argv: tabela(regras); return
    seco, verbose = '--seco' in argv, '-v' in argv
    arquivo = None
    if '--arquivo' in argv:
        k = argv.index('--arquivo'); arquivo = argv[k + 1]; argv = argv[:k] + argv[k + 2:]
    ps = [a for a in argv if not a.startswith('-')]
    if arquivo and len(ps) != 1: sys.exit('--arquivo pede 1 projeto')
    for p in ps: projeto(p, regras, seco, verbose, arquivo)


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1:])
