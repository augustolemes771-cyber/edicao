# Aprendizado -> regras (02/12, proposta B7): a lição fica onde é escrita (aprendizado.md) E chega onde é lida (regras-lote.md).
#
# Uso (na raiz do projeto):
#   python scripts/aprendizado.py add "<texto da lição>" --regras <seção|nenhuma> [--arquivo A] [--regras-arquivo R]
#       Acrescenta "- AAAA-MM-DD: <texto> [regras: <seção>]" ao aprendizado.md. Com uma seção (parte do título "## ..." do
#       regras-lote.md, ex. "Regras do usuário", "Formatos especiais", "Passo a passo"), acrescenta também "- (DD/MM) <texto>" no
#       fim dessa seção. --regras é OBRIGATÓRIO: quem escreve a lição decide na hora se ela muda alguma regra.
#   python scripts/aprendizado.py pendentes [--resumo] [--arquivo A] [--regras-arquivo R]
#       Lista as lições mais novas que o marcador "<!-- regras sincronizadas até AAAA-MM-DD -->" do regras-lote.md que não têm a
#       etiqueta "[regras: ...]". Só avisa (nunca bloqueia). --resumo imprime uma linha só, e nada se não houver pendentes
#       (é o que o `lote.py casar` chama no começo do lote).
import datetime, os, re, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A_PADRAO = os.path.join(RAIZ, 'biblioteca/temas/edicao-simples/aprendizado.md')
R_PADRAO = os.path.join(RAIZ, 'biblioteca/temas/edicao-simples/regras-lote.md')
MARCA = re.compile(r'<!--\s*regras sincronizadas até (\d{4}-\d\d-\d\d)\s*-->')
ETIQ = re.compile(r'\[regras:\s*[^\]]+\]\s*$')
args = sys.argv[1:]
opc = lambda n, p=None: args[args.index(n) + 1] if n in args and args.index(n) + 1 < len(args) else p


def pendentes(arq, regras):
    m = MARCA.search(open(regras, encoding='utf8').read())
    ate = m.group(1) if m else '0000-00-00'
    out = []
    for i, l in enumerate(open(arq, encoding='utf8').read().split('\n'), 1):
        d = re.match(r'- (\d{4}-\d\d-\d\d)', l)
        if d and d.group(1) > ate and not ETIQ.search(l): out.append((i, l))
    return ate, out


def add(texto, secao, arq, regras):
    hoje = datetime.date.today()
    linha = f'- {hoje.isoformat()}: {texto.strip()} [regras: {secao}]'
    t = open(arq, encoding='utf8').read()
    open(arq, 'w', encoding='utf8').write(t.rstrip('\n') + '\n' + linha + '\n')
    if secao.lower() == 'nenhuma': return print('aprendizado: +1 linha (regras: nenhuma)')
    ls = open(regras, encoding='utf8').read().split('\n')
    ini = next((i for i, l in enumerate(ls) if l.startswith('## ') and secao.lower() in l.lower()), None)
    if ini is None:
        sys.exit(f'seção "{secao}" não existe em {regras} (títulos: ' + '; '.join(l[3:] for l in ls if l.startswith('## ')) + ')')
    fim = next((i for i in range(ini + 1, len(ls)) if ls[i].startswith('## ')), len(ls))
    while fim > ini + 1 and not ls[fim - 1].strip(): fim -= 1
    ls.insert(fim, f'- ({hoje.strftime("%d/%m")}) {texto.strip()}')
    open(regras, 'w', encoding='utf8').write('\n'.join(ls))
    print(f'aprendizado: +1 linha; regras-lote, seção "{ls[ini][3:]}": +1 linha')


if __name__ == '__main__':
    arq, regras = opc('--arquivo', A_PADRAO), opc('--regras-arquivo', R_PADRAO)
    cmd = args[0] if args else ''
    if cmd == 'add':
        sec = opc('--regras')
        if len(args) < 2 or args[1].startswith('--') or not sec:
            sys.exit('uso: aprendizado.py add "<texto>" --regras <seção do regras-lote|nenhuma>  (--regras é obrigatório)')
        add(args[1], sec, arq, regras)
    elif cmd == 'pendentes':
        ate, ps = pendentes(arq, regras)
        if '--resumo' in args:
            if ps: print(f'AVISO aprendizado: {len(ps)} lição(ões) depois de {ate} sem lugar nas regras (python scripts/aprendizado.py pendentes)')
        else:
            print(f'Regras sincronizadas até {ate}; {len(ps)} lição(ões) sem etiqueta [regras: ...]:')
            for i, l in ps: print(f'  l.{i}: {l[:200]}')
    else:
        print(open(__file__, encoding='utf8').read().split('import datetime')[0])
