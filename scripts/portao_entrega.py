"""Trava da entrega pelo portão de qualidade (02/12). Usado pelo scripts/lote.py entregar; também roda sozinho.

Uso como módulo (no lote.py entregar, logo depois de achar `final` e antes de copiar):
    import portao_entrega
    ok, msg = portao_entrega.liberado(final)              # out/conferir/<p>.json aprovado (ou aceito_por_principal)
    if not ok and not forcar: print('   NÃO ENTREGUE:', msg); continue      # e mesmo teste na rota "final atualizado"
    if not ok: print('   ENTREGUE COM --forcar:', msg, '| motivo:', motivo)  # --forcar exige --motivo "..."
    ...shutil.copy2(final, alvo)...
    ok, msg = portao_entrega.copia_confere(final, alvo)    # ffprobe abre a cópia no Drive e o tamanho bate
    if not ok: os.remove(alvo); print('   ERRO:', msg); continue
Uso solto:  python scripts/portao_entrega.py <p> [<p> ...]     mostra se cada final está liberado
"""
import json
import os
import subprocess
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def projeto_do_final(final):
    b = os.path.basename(final)
    return b[:-len('-final.mp4')] if b.endswith('-final.mp4') else os.path.splitext(b)[0]


def liberado(final, saida_dir='out/conferir'):
    """(True, msg) se out/conferir/<p>.json existe, é DESTE arquivo (mtime ±2 s e mesmo tamanho) e está aprovado
    ou tem aceito_por_principal. Caminhos relativos à raiz do repositório."""
    fin = final if os.path.isabs(final) else os.path.join(RAIZ, final)
    p = projeto_do_final(final)
    arq = os.path.join(RAIZ, saida_dir, f'{p}.json')
    if not os.path.exists(fin): return False, f'falta {final}'
    if not os.path.exists(arq): return False, f'FALTA conferir-ad (python scripts/conferir-ad.py {p})'
    try: j = json.load(open(arq, encoding='utf-8'))
    except Exception as e: return False, f'{arq} ilegível: {e}'
    f = j.get('final') or {}
    if abs(f.get('mtime', 0) - os.path.getmtime(fin)) > 2 or f.get('size') != os.path.getsize(fin):
        return False, f'QA velho: o final mudou depois da conferência (rode de novo python scripts/conferir-ad.py {p})'
    if j.get('aprovado'): return True, f'aprovado ({len(j.get("aviso", []))} aviso)'
    if j.get('aceito_por_principal'): return True, f'aceito pelo principal: {j["aceito_por_principal"]}'
    tipos = sorted({r['tipo'] for r in j.get('reprova', [])})
    return False, f'REPROVADO no portão ({", ".join(tipos)}); veja {saida_dir}/{p}.json'


def copia_confere(final, alvo, tol=0.1):
    """Confere a cópia entregue (Drive): abre no ffprobe, duração igual (±tol) e mesmo tamanho em bytes."""
    def dur(x):
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', x], capture_output=True, text=True)
        try: return float(r.stdout.strip())
        except ValueError: return None
    if not os.path.exists(alvo): return False, f'a cópia {alvo} não existe'
    if os.path.getsize(alvo) != os.path.getsize(final): return False, 'cópia com tamanho diferente do out/ (truncada?)'
    da, df = dur(alvo), dur(final)
    if da is None: return False, 'a cópia não abre no ffprobe'
    if df is None or abs(da - df) > tol: return False, f'duração da cópia {da} s x final {df} s'
    return True, 'cópia confere'


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    ruim = 0
    for p in sys.argv[1:]:
        ok, msg = liberado(f'out/{p}-final.mp4')
        ruim += not ok
        print(f'{p:16} {"LIBERADO" if ok else "BARRADO "} {msg}')
    sys.exit(1 if ruim else 0)
