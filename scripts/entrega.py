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


if __name__ == '__main__':
    # python scripts/entrega.py  -> mostra para onde vai cada criadora (sem criar nada)
    for c in ['Fernanda', 'Lorena', 'Vanessa Aranha', 'Karol Palhares', 'Aline', 'LARISSA', 'LIVIA', 'MARIANA',
              'Maria Clara', 'Letícia', 'Bruna', 'Danilow']:
        print(f'{c:15} -> {pasta_final(c, "", criar=False)}')
