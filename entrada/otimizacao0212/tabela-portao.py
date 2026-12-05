"""Teste de aceitação do portão (scripts/conferir-ad.py) contra a auditoria/verificação de 02/12.

Uso: python entrada/otimizacao0212/tabela-portao.py [--gravar-base]
  Lê out/conferir/<p>.json (rode antes: python scripts/conferir-ad.py <p> para cada final) e
  entrada/otimizacao0212/dados/auditoria.json; escreve out/conferir/tabela-0212.txt (projeto x tipo x veredito).
  --gravar-base: grava entrada/otimizacao0212/qa-base.json (tipos de REPROVA por projeto) e copia os JSONs para
  entrada/otimizacao0212/esperado/ (referência que não depende dos finais, que ainda vão mudar).
  Sem --gravar-base: compara com a base e lista as diferenças (mudança de limiar tem de explicar cada uma).
Critério: nenhuma REPROVA em achado que um verificador recusou; nos aprovados pela auditoria, cada REPROVA tem de estar
conferida à mão na coluna NOTA (defeito real que a auditoria não viu) ou é falso positivo a corrigir.
"""
import glob, json, os, shutil, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(RAIZ)
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
D = 'entrada/otimizacao0212'
A = json.load(open(f'{D}/dados/auditoria.json', encoding='utf-8'))
# Conferido à mão em 02/12 (.ass x rev): reprovas em projetos que a auditoria aprovou e que são defeito real.
NOTA = {
    ('la-2211-ad01', 'legenda-falta'): 'REAL: .ass pula "eu acho que a sua pele" (BOM 4,71 -> TÁ PRECISANDO 4,90)',
    ('la-2211-ad01', 'legenda-sincronia'): 'REAL: mesmo trecho (a legenda corre 1,4 s à frente)',
    ('la-2211-ad02', 'legenda-falta'): 'REAL: .ass pula "tempo tá te" (SE O 22,35 -> COBRANDO 22,49; fala 22,69-23,35)',
    ('la-2211-ad02', 'legenda-sincronia'): 'REAL: COBRANDO MAIS RÁPIDO 0,9-1,6 s antes da fala',
    ('la-2211-ad03', 'legenda-falta'): 'REAL: .ass pula "EU DESCOBRI ALGO" (IDADE 5,66-6,49 -> MARAVILHOSO 6,49)',
    ('al-1611-ad04', 'ass-velho'): 'ARTEFATO DO TESTE: o .ass foi regerado às 17:09 por teste do montar-ads (render em out/teste)',
    ('la-2211-ad02', 'legenda-sincronia'): 'REAL: COBRANDO MAIS RÁPIDO 0,9-1,6 s antes da fala (o verificador recusou só legenda-tampa-rosto)',
    ('al-1311-ad03', 'retranscricao'): 'REAL: final remontado na correção sem retranscrever',
}
base_arq = f'{D}/qa-base.json'
base = json.load(open(base_arq, encoding='utf-8')) if os.path.exists(base_arq) else {}
linhas, nova, difs = [], {}, []
for f in sorted(glob.glob('out/conferir/*.json')):
    p = os.path.basename(f)[:-5]
    try: j = json.load(open(f, encoding='utf-8'))
    except ValueError: continue
    if 'reprova' not in j: continue
    au = A.get(f'audit:{p}')
    audit = 'sem auditoria' if au is None else ('aprovou' if not au.get('problemas') else f"{len(au['problemas'])} problema(s)")
    ver = {k.split(':', 2)[2]: v.get('confirmado') for k, v in A.items() if k.startswith(f'verif:{p}:')}
    tipos = sorted({r['tipo'] for r in j['reprova']}); nova[p] = tipos
    linhas.append(f"{p:14} {j['status']:10} {j.get('tempo_total_s', 0):5.1f}s  auditoria: {audit:14} verif: "
                  + (', '.join(f"{k}={'CONF' if v else 'recusado'}" for k, v in ver.items()) or '-'))
    for r in j['reprova']:
        nota = NOTA.get((p, r['tipo']), '')
        recus = [k for k, v in ver.items() if v is False and k == r['tipo']]
        flag = 'FALSO? (verificador recusou ' + ','.join(recus) + ')' if recus else ('CONFERIR (auditoria aprovou)' if audit == 'aprovou' and not nota else '')
        linhas.append(f"    REPROVA {r['tipo']:18} {r['msg'][:120]}  {flag} {nota}")
    linhas.append('    avisos: ' + ', '.join(sorted({a['tipo'] for a in j['aviso']})))
    if base and base.get(p) != tipos: difs.append(f'{p}: base {base.get(p)} -> agora {tipos}')
txt = '\n'.join(linhas) + '\n'
reprov = sum(1 for v in nova.values() if v)
txt += f'\n{len(nova)} finais, {reprov} reprovados, {len(nova) - reprov} aprovados\n'
if difs: txt += 'DIFERENÇAS em relação à qa-base.json:\n  ' + '\n  '.join(difs) + '\n'
open('out/conferir/tabela-0212.txt', 'w', encoding='utf-8').write(txt); print(txt)
if '--gravar-base' in sys.argv:
    json.dump(nova, open(base_arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    os.makedirs(f'{D}/esperado', exist_ok=True)
    for p in nova: shutil.copy2(f'out/conferir/{p}.json', f'{D}/esperado/{p}.json')
    print(f'base gravada: {base_arq} e {D}/esperado/')
