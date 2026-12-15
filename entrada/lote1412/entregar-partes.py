# Entrega manual dos ADs da Lorena gravados em 2 partes (lote.py agrupa errado as partes com nomes diferentes).
# Uso: python entrada/lote1412/entregar-partes.py <projeto> "<nome final>" "<rel parte 1>" "<rel parte 2>"
# Respeita o portão (portao_entrega.liberado), confere a cópia, move os 2 originais, apaga a origem vazia e registra.
import sys, os, shutil, json, datetime
sys.path.insert(0, 'scripts')
from entrega import ORIGEM, pasta_final, apagar_origem_vazia
from portao_entrega import liberado, copia_confere
p, nome, rels = sys.argv[1], sys.argv[2], sys.argv[3:]
final = f'out/{p}-final.mp4'
ok, msg = liberado(final); print(p, msg)
if not ok: sys.exit('NÃO ENTREGUE')
origs = [os.path.join(ORIGEM, r) for r in rels]
falta = [o for o in origs if not os.path.exists(o)]
if falta: sys.exit(f'FALTA original {falta}')
dest = pasta_final('Lorena', nome, criar=False)
if os.path.exists(dest): sys.exit(f'JÁ EXISTE {dest}')
os.makedirs(dest); alvo = os.path.join(dest, nome + '.mp4')
shutil.copy2(final, alvo)
ok, msg = copia_confere(final, alvo); print(msg)
if not ok: os.remove(alvo); sys.exit('cópia ruim, apagada')
for o in origs: shutil.move(o, os.path.join(dest, os.path.basename(o)))
for o in origs:
    for pv in apagar_origem_vazia(o): print('pasta de origem apagada:', pv)
with open('out/conferir/entregas.jsonl', 'a', encoding='utf8') as h:
    h.write(json.dumps(dict(hora=datetime.datetime.now().isoformat(timespec='seconds'), lote='lote1412', projeto=p, alvo=alvo, partes=rels), ensure_ascii=False) + '\n')
print('->', dest, '\nok')
