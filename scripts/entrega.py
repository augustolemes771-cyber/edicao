# Destino da entrega dos ADs das criadoras (regra do usuário de 29/11/2026, vale mais que augusto/):
#   CONTAS A POSTAR(ttk)/<pasta da criadora>/videos prontos/<nome do final>/  com o final editado + o(s) ORIGINAL(is).
# Sem pasta de lote. augusto/ fica só com o que já foi entregue até 27/11. Denner não é criador: não se edita.
# Uso nos entregar.py dos lotes:
#   sys.path.insert(0, 'scripts'); from entrega import pasta_final
#   dest = pasta_final('Fernanda', 'Fernanda 22-11 AD 05')   # cria as pastas se faltarem
import os, re, unicodedata

ORIGEM = 'G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)'
DESTINO = 'G:/.shortcut-targets-by-id/1GS8xOQVKTP7joNbHeRMjsu-XINq_G3zK/CONTAS A POSTAR(ttk)'
SUB = 'videos prontos'

# Nome da criadora (como na pasta de origem ou como o lote chama) -> pasta dela em CONTAS A POSTAR(ttk).
# As pastas de lá têm sufixos ("Karol-", "Fernanda(P)", "MARIANA - postar"): casa pelo começo do nome, sem acento e caixa.
APELIDOS = {'karol palhares': 'karol', 'vanessa': 'vanessa aranha'}
NAO_EDITAR = {'denner'}


def _norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z ]', ' ', s)).strip()


def pasta_criadora(criadora):
    chave = _norm(criadora)
    if chave in NAO_EDITAR:
        raise SystemExit(f'{criadora} não é criador: não se edita nem se entrega.')
    chave = APELIDOS.get(chave, chave)
    pastas = [p for p in os.listdir(DESTINO) if os.path.isdir(os.path.join(DESTINO, p))]
    achou = [p for p in pastas if _norm(p) == chave] or [p for p in pastas if _norm(p).startswith(chave) or chave.startswith(_norm(p))]
    if len(achou) != 1:
        raise SystemExit(f'Pasta de "{criadora}" em CONTAS A POSTAR(ttk): {achou or "nenhuma"} (pastas: {pastas})')
    return os.path.join(DESTINO, achou[0])


def pasta_final(criadora, nome, criar=True):
    dest = os.path.join(pasta_criadora(criadora), SUB, nome)
    if criar:
        os.makedirs(dest, exist_ok=True)
    return dest


IGNORAR = {'desktop.ini', '.ds_store', 'thumbs.db'}


def apagar_origem_vazia(arq_original, seco=False):
    """Regra do usuário de 02/12: depois de mover o original para "videos prontos", apaga a pasta de onde ele veio
    (e as pastas de cima que ficarem vazias), mas nunca a pasta da criadora nem uma pasta que ainda tenha outro arquivo.
    No Google Drive a pasta apagada vai para a lixeira (dá para recuperar por 30 dias). Devolve as pastas apagadas."""
    raiz = os.path.normcase(os.path.abspath(ORIGEM))
    pasta = os.path.dirname(os.path.abspath(arq_original))
    apagadas = []
    while True:
        rel = os.path.relpath(os.path.normcase(pasta), raiz)
        if rel.startswith('..') or os.sep not in rel:  # fora da origem, a própria origem ou a pasta da criadora: para
            break
        if not os.path.isdir(pasta):
            break
        resto = [n for n in os.listdir(pasta) if n.lower() not in IGNORAR]
        if resto:
            break
        if not seco:
            for n in os.listdir(pasta):
                os.remove(os.path.join(pasta, n))
            os.rmdir(pasta)
        apagadas.append(pasta)
        pasta = os.path.dirname(pasta)
    return apagadas


def fechar_manual(projeto, pasta, originais, seco=True, registro='out/conferir/entregas.jsonl'):
    """Regra do usuário de 16/12: entrega feita por cópia manual também tira a gravação da origem (depois de provar, byte a byte,
    que a cópia está na pasta entregue) e entra no registro. Devolve True se tudo fechou."""
    import datetime, filecmp, json
    dentro = lambda f, base: os.path.normcase(os.path.abspath(f)).startswith(os.path.normcase(os.path.abspath(base)) + os.sep)
    if not dentro(pasta, DESTINO): raise SystemExit(f'ERRO: a pasta entregue não fica em CONTAS A POSTAR(ttk): {pasta}')
    alvo = os.path.join(pasta, os.path.basename(os.path.normpath(pasta)) + '.mp4')
    if not os.path.isfile(alvo): raise SystemExit(f'ERRO: falta o vídeo editado {alvo}')
    final = f'out/{projeto}-final.mp4'
    if not os.path.isfile(final) or not filecmp.cmp(final, alvo, shallow=False): raise SystemExit(f'ERRO: o vídeo entregue não é igual a {final}')
    for o in originais:  # confere TODOS antes de tirar qualquer um
        if not dentro(o, ORIGEM): raise SystemExit(f'ERRO: a gravação não fica na origem: {o}')
        c = os.path.join(pasta, os.path.basename(o))
        if not os.path.isfile(o): raise SystemExit(f'ERRO: não achei a gravação {o}')
        if not os.path.isfile(c) or not filecmp.cmp(o, c, shallow=False): raise SystemExit(f'ERRO: a cópia entregue não é igual à gravação; nada foi tirado: {c}')
        print('cópia conferida:', os.path.basename(o))
    if seco:
        print('SIMULAÇÃO: nada foi tirado nem registrado (repita com --ok)'); return True
    ok = True
    for o in originais:
        try: os.remove(o)
        except OSError as e: ok = False; print(f'AVISO: não consegui tirar da origem ({e}): {o}'); continue
        print('tirado da origem:', o)
        for pv in apagar_origem_vazia(o): print('pasta de origem apagada:', os.path.relpath(pv, ORIGEM))
    os.makedirs(os.path.dirname(registro), exist_ok=True)
    with open(registro, 'a', encoding='utf8') as h:
        h.write(json.dumps(dict(hora=datetime.datetime.now().isoformat(timespec='seconds'), lote='manual', projeto=projeto, alvo=alvo, manual=True), ensure_ascii=False) + '\n')
    print('entrega registrada')
    return ok


if __name__ == '__main__' and len(__import__('sys').argv) > 1:
    # python scripts/entrega.py fechar <projeto> "<pasta entregue>" "<gravação na origem>" [outra gravação ...] [--ok]
    import sys
    v = [x for x in sys.argv[1:] if x != '--ok']
    if v[0] != 'fechar' or len(v) < 4 or any(x.startswith('-') for x in v):
        raise SystemExit('Uso: python scripts/entrega.py fechar <projeto> "<pasta entregue>" "<gravação na origem>" [...] [--ok]  (sem --ok só simula)')
    sys.exit(0 if fechar_manual(v[1], v[2], v[3:], seco='--ok' not in sys.argv) else 1)
elif __name__ == '__main__':
    # python scripts/entrega.py  -> mostra para onde vai cada criadora (sem criar nada)
    for c in ['Fernanda', 'Lorena', 'Vanessa Aranha', 'Karol Palhares', 'Aline', 'LARISSA', 'LIVIA', 'MARIANA',
              'Maria Clara', 'Letícia', 'Bruna', 'Danilow']:
        print(f'{c:15} -> {pasta_final(c, "", criar=False)}')
