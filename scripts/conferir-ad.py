"""Portão de qualidade de um AD pronto (02/12): mede o final e REPROVA a entrega quando há defeito mensurável.

Uso:
  python scripts/conferir-ad.py <p> [opções]
      --arquivo out/x.mp4      confere outro arquivo (padrão out/<p>-final.mp4)
      --saida-dir DIR          onde gravar <p>.json e <p>-folha.jpg (padrão out/conferir)
      --transcrever            retranscreve o final antes (node scripts/transcrever.mjs rev-<p> <final>, pela fila do Whisper)
                               quando src/projetos/rev-<p>/transcricao.json falta ou é mais velho que o final
      --sem-rosto              pula o YuNet (rosto x legenda/fotos/headline)
      --aviso tipo1,tipo2      rebaixa esses tipos para AVISO nesta rodada (ex.: --aviso seta-atraso,legenda-sincronia)
      --folha-completa         folha = mosaico do vídeo inteiro (1 quadro a cada 3 s) em vez dos quadros dirigidos
      --relatorio              imprime o relatório do agente (projeto, duração, status, copy não gravada, seta x CTA,
                               cortes de tomada errada, headline); usa o JSON se ele for deste final, senão confere antes
Saída (código): 0 = APROVADO, 1 = REPROVADO, 2 = arquivo inválido (não abre, sem vídeo/áudio, < 1 MB).
Grava <saida-dir>/<p>.json: {aprovado, ok, status, reprova[], aviso[] (= falhas/avisos), medidas, final{mtime,size},
quadros[{t,motivo,arquivo}], quadros_omitidos, folha, desvios, plano_resumo, tempos}. Cada achado: {tipo, msg, t}.
O scripts/lote.py entregar só entrega com esse JSON aprovado e com mtime/size iguais aos do final (scripts/portao_entrega.py).
Lê do montar-ads: out/ass/<p>.ass, -trechos.json (tempo bruto <-> final), -info.json (CTA, origem da seta, vel = cta/cta_final)
e -render.json (qual arquivo saiu de qual montagem, vel exata). .ass de outra montagem que não a deste final = REPROVA ass-velho e
os achados de legenda/seta viram aviso (não valem para este final).

O que mede (sem rodar Whisper no vídeo inteiro; pequenas janelas de whisper-cli confirmam o que for duvidoso, no máx. 6):
  ffprobe/formato/duração · áudio decodificado (rabo, buracos digitais, trechos mudos, sons/split/fundo pedidos) ·
  legenda (.ass) x fala (rev-<p>): sincronia, palavra falada que a legenda nunca destaca, palavra na tela que ninguém fala,
  grupo relâmpago, token 'x' · nome de produto errado na tela (dicionário único do scripts/lote_nomes.py) · frase repetida ·
  copy x final (copy cortada = estava no bruto; copy não gravada = aviso para o usuário) · seta (regra do montar-ads, pixels) ·
  congelamento (criadora, duplas, efeitos) · rosto tampado por legenda/foto/headline, foto fora da tela.
Severidade por tipo: dicionário SEVERIDADE abaixo. Achado "fraco" (indeterminado ou abaixo do limiar) é sempre aviso.
"""
import concurrent.futures
import difflib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import unicodedata

import numpy as np

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
sys.path.insert(0, os.path.join(RAIZ, 'scripts'))
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')

# ---------------------------------------------------------------------------------------------------------------------
# Severidade por tipo. 'reprova' = barra a entrega (quando o achado é forte); 'aviso' = vai para o relatório.
# Até o montar-ads corrigir a causa (P5, 02/12), ficam em aviso: legenda-relampago, audio-buraco (salvo forte), rabo
# (folga curta; "termina no meio de um som" continua reprovando), seta-atraso, legenda-falta de 1-2 palavras.
SEVERIDADE = {
    'arquivo': 'reprova', 'ffprobe': 'reprova', 'formato': 'reprova', 'audio-video': 'reprova',
    'audio-mudo': 'reprova', 'som-pedido': 'reprova', 'retranscricao': 'reprova',
    'legenda-lixo': 'reprova', 'legenda-sincronia': 'reprova', 'legenda-falta': 'reprova', 'legenda-sobra': 'reprova',
    'nome-errado': 'reprova', 'frase-repetida': 'reprova', 'copy-cortada': 'reprova', 'transcricao-editada': 'reprova',
    'seta': 'reprova', 'seta-atraso': 'aviso', 'congelado': 'reprova', 'foto-fora': 'reprova',
    'foto-tampa-rosto': 'reprova', 'legenda-tampa-rosto': 'reprova', 'rabo': 'reprova',
    'audio-buraco': 'reprova',  # só quando forte (fala dos dois lados e o buraco não existe no bruto)
    'legenda-relampago': 'aviso', 'copy-nao-gravada': 'aviso', 'copy-faltando': 'aviso', 'legenda-dupla': 'aviso',
    'cabeca-cortada': 'aviso', 'inicio': 'aviso', 'ass': 'aviso', 'meta': 'aviso', 'janela': 'aviso', 'folha': 'aviso',
    'transcricao-suspeita': 'aviso', 'orig': 'aviso', 'ass-velho': 'reprova',
}
# Uma linha de "como corrigir" por tipo (vai no JSON e na saída; o brief e o regras-lote apontam para cá).
COMO_CORRIGIR = {
    'arquivo': 'remonte (gpu-vez + montar-ads); o final não existe ou está truncado',
    'ffprobe': 'remonte; arquivo sem vídeo ou sem áudio',
    'formato': 'o final tem de ser 1080x1920 a 30 fps: confira o montar-ads/duplas usado',
    'audio-video': 'remonte; se persistir, o áudio acaba antes do vídeo (asetnsamples/apad no montar-ads)',
    'audio-mudo': 'trecho sem som: clipe da ref/split/fundo com áudio mudo ou "mutar" largo demais no plano',
    'som-pedido': 'o som/split/fundo com audio pedido não se ouve: confira arquivo, volume e "audio" no plano',
    'retranscricao': 'retranscreva o final: python scripts/conferir-ad.py <p> --transcrever',
    'legenda-lixo': "token 'x' do Whisper na legenda: apague a palavra no transcricao.json ou corte o trecho",
    'legenda-sincronia': 'tempos do transcricao.json errados nesse trecho: whisper-cli na janela do bruto e corrija startMs/endMs',
    'legenda-falta': 'a fala existe e a legenda pula: acrescente as palavras (com tempo do whisper-cli na janela do bruto) no transcricao.json',
    'legenda-sobra': 'a legenda mostra o que não é falado: apague essas palavras do transcricao.json ou corte o trecho',
    'nome-errado': 'nome de produto errado na tela: python scripts/lote_nomes.py <p> e remonte (forma nova: nomes.json)',
    'frase-repetida': 'tomada repetida: ponha o trecho da tomada errada em "cortar" (fica a ÚLTIMA) e remonte',
    'copy-cortada': 'trecho da copy que está no bruto saiu do final: "manter" [[a,b]] no bruto ou desfaça o "cortar"',
    'transcricao-editada': 'palavras da copy foram apagadas do transcricao.json: restaure do transcricao-orig.json',
    'seta': 'seta ausente/curta: CTA não achado ou render velho; remonte e confira o .ass',
    'seta-atraso': 'a seta entra depois da palavra do CTA: transcrição do bruto deslocada perto do CTA (corrija o tempo)',
    'congelado': 'imagem parada: trecho de duplas/efeito sem vídeo; confira duplas.json/sons e remonte',
    'foto-fora': 'box da foto/produto sai de 1080x1920: ajuste "box" no plano',
    'foto-tampa-rosto': 'foto/produto/headline em cima do rosto: mude "box"/"modo" ou o y da headline',
    'legenda-tampa-rosto': 'legenda em cima do rosto: rode rosto-legenda.py ou ajuste legendaY',
    'rabo': 'o final termina no meio de um som: ajuste o fim (manter/cortar) para fechar depois da última palavra',
    'audio-buraco': 'buraco de silêncio digital no meio da fala: emenda ruim; confira cortar/manter perto do tempo',
    'ass-velho': 'o .ass/trechos são de outra montagem (montar-ads rodou depois deste render): remonte o final e confira de novo',
}

# ---------------------------------------------------------------------------------------------------------------------
args = sys.argv[1:]
if not args or args[0].startswith('-'):
    print(__doc__); sys.exit(2)
proj = args[0]
opc = lambda n, p=None: args[args.index(n) + 1] if n in args and args.index(n) + 1 < len(args) else p
final = opc('--arquivo', f'out/{proj}-final.mp4')
SD = opc('--saida-dir', 'out/conferir'); os.makedirs(SD, exist_ok=True)
REBAIXA = set(x for x in (opc('--aviso', '') or '').split(',') if x)
MAX_JANELAS = 6
t0 = time.time()
R = {'projeto': proj, 'arquivo': final, 'reprova': [], 'aviso': [], 'medidas': {'janelas_ouvidas': 0, 'janelas_falhas': []},
     'tempos': {}, 'severidade_rebaixada': sorted(REBAIXA)}
ARQ_JSON = f'{SD}/{proj}.json'
# .ass/trechos de OUTRA montagem (montar-ads rodado depois do render, ex.: --checar ou render de teste em out/teste): os achados
# que dependem dos tempos do .ass viram aviso e entra a reprova 'ass-velho' (remonte para o final bater com o plano atual).
ASS_VELHO = {'sim': False}
TIPOS_DO_ASS = {'legenda-sincronia', 'legenda-falta', 'legenda-sobra', 'legenda-lixo', 'legenda-relampago', 'legenda-dupla',
                'seta', 'seta-atraso', 'legenda-tampa-rosto', 'foto-tampa-rosto', 'nome-errado'}


def achado(tipo, msg, t=None, forte=True):
    """Registra um achado. Vira REPROVA só se for forte, o tipo for 'reprova' e não tiver sido rebaixado por --aviso."""
    if ASS_VELHO['sim'] and tipo in TIPOS_DO_ASS: forte = False; msg += ' [.ass de outra montagem: não vale para este final]'
    sev = 'reprova' if forte and SEVERIDADE.get(tipo, 'aviso') == 'reprova' and tipo not in REBAIXA else 'aviso'
    d = {'tipo': tipo, 'msg': msg}
    if t is not None: d['t'] = [round(t[0], 2), round(t[1], 2)] if isinstance(t, (tuple, list)) else round(t, 2)
    R[sev].append(d)


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))


def marca(k): R['tempos'][k] = round(time.time() - t0, 1)


def grava_e_sai(cod):
    json.dump(R, open(ARQ_JSON, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(R, ensure_ascii=False, indent=1)); sys.exit(cod)


STOP = set('a o e é de da do das dos em no na nos nas um uma uns umas que se eu me te você vocês ele ela eles elas nós '
           'pra para por com sem mas ou isso esse essa este esta aqui ali lá já não sim só tão tá ta também muito mais '
           'meu minha seu sua ao aos à às como quando porque pois então aí né foi vai ser ter tem estou está'.split())
STOP = {norm(w) for w in STOP}

# ---------------------------------------------------------------------------------------------------------------------
# --relatorio com JSON já feito para ESTE final: só imprime.
def relatorio_de(R_, plano_):
    m = R_.get('medidas', {})
    print(f"PROJETO: {R_['projeto']}   ARQUIVO: {R_['arquivo']}")
    print(f"DURAÇÃO: vídeo {m.get('dur_video', 0):.2f} s, áudio {m.get('dur_audio', 0):.2f} s   "
          f"PORTÃO: {R_.get('status')} ({len(R_['reprova'])} reprova, {len(R_['aviso'])} aviso)")
    sem_leg = plano_.get('semLegenda')
    for r in R_['reprova']:
        if sem_leg and r['tipo'].startswith('legenda'): continue
        print(f"  REPROVA {r['tipo']}: {r['msg']}")
    cng = [a for a in R_['aviso'] if a['tipo'] == 'copy-nao-gravada']
    if cng:
        print('AVISO AO USUÁRIO (copy que a criadora não gravou; não está no bruto):')
        for a in cng: print('  - ' + a['msg'].split('"')[1] if '"' in a['msg'] else '  - ' + a['msg'])
    if 'seta_inicio' in m:
        print(f"SETA: entra em {m['seta_inicio']:.1f} s" + (f", CTA \"{m.get('cta_palavra')}\" em {m['cta_rev']:.1f} s" if m.get('cta_rev') is not None else ', CTA não achado no rev'))
    cortes = m.get('cortes_tomada', [])
    if cortes:
        print('CORTES DE TOMADA ERRADA (tempo no bruto: texto):')
        for c in cortes[:15]: print(f"  {c['de']:.1f}-{c['ate']:.1f} s: {c['texto'][:140]}")
    hl = plano_.get('headline')
    if hl: print('HEADLINE (como ficou no plano; compare com a ficha):', ' / '.join(hl.get('linhas') or [hl.get('texto', '')]))
    outros = [a for a in R_['aviso'] if a['tipo'] not in ('copy-nao-gravada',) and not (sem_leg and a['tipo'].startswith('legenda'))]
    if outros:
        print('AVISOS:')
        for a in outros[:20]: print(f"  {a['tipo']}: {a['msg'][:160]}")
    print('O agente acrescenta: o que o roteiro pedia e o que foi feito; se mostra o produto; o que fugiu da ficha/ref.')


arq_plano = f'src/projetos/{proj}/plano-ad.json'
plano = json.load(open(arq_plano, encoding='utf-8')) if os.path.exists(arq_plano) else {}
if '--relatorio' in args and os.path.exists(ARQ_JSON) and os.path.exists(final):
    J = json.load(open(ARQ_JSON, encoding='utf-8'))
    if abs(J.get('final', {}).get('mtime', 0) - os.path.getmtime(final)) < 2 and J['final'].get('size') == os.path.getsize(final):
        relatorio_de(J, plano); sys.exit(0 if J.get('aprovado') else 1)

# ---------- 0. arquivos ----------
if not os.path.exists(final) or os.path.getsize(final) < 1e6:
    achado('arquivo', f'{final} não existe ou tem menos de 1 MB'); grava_e_sai(2)
arq_rev = f'src/projetos/rev-{proj}/transcricao.json'
arq_ass = f'out/ass/{proj}.ass'
arq_meta = f'out/ass/{proj}-meta.json'
arq_trechos = f'out/ass/{proj}-trechos.json'
mt_final = os.path.getmtime(final)
R['final'] = {'mtime': mt_final, 'size': os.path.getsize(final)}
R['desvios'] = plano.get('_desvios', [])
R['plano_resumo'] = {'headline': bool(plano.get('headline')), 'fotos': len(plano.get('fotos', [])), 'produto': len(plano.get('produto', [])),
                     'split': len(plano.get('split', [])), 'fundo': len(plano.get('fundo', [])), 'sons': len(plano.get('sons', [])),
                     'semLegenda': bool(plano.get('semLegenda')), 'duplas': os.path.exists(f'src/projetos/{proj}/duplas.json')}
# velocidade e CTA: os que o montar-ads usou. out/ass/<p>-info.json (montar-ads 02/12: cta = s editado, cta_final = s no
# final => vel = cta/cta_final; seta_origem/cta_fallback) ou o antigo out/ass/<p>-meta.json {vel}; sem nenhum, a do plano
# (o --vel do montar-ads não fica gravado em outro lugar).
arq_info = f'out/ass/{proj}-info.json'
meta = None
for arq_m in (arq_info, arq_meta):
    if os.path.exists(arq_m):
        try: meta = json.load(open(arq_m, encoding='utf-8')); meta['_arq'] = arq_m; break
        except ValueError: pass
vel = None
if meta:
    if meta.get('vel'): vel = float(meta['vel'])
    elif meta.get('cta') and meta.get('cta_final'): vel = round(float(meta['cta']) / float(meta['cta_final']), 3)
    if meta.get('cta_fallback'): achado('seta', f"o montar-ads não achou o CTA (seta em total-12, {meta['_arq']}): confira a transcrição perto do CTA ou ponha \"seta\" no plano", forte=False)
    R['medidas'].update(seta_origem=meta.get('seta_origem'), info=meta['_arq'])
if not vel:
    vel = float(plano.get('velocidade', 1.1))
    if os.path.exists(arq_ass): achado('meta', f'sem {arq_info}: velocidade {vel} tirada do plano (se montou com --vel, a conferência de tempo erra)')
R['medidas']['vel'] = vel

if '--transcrever' in args and (not os.path.exists(arq_rev) or os.path.getmtime(arq_rev) < mt_final - 1):
    os.makedirs(f'src/projetos/rev-{proj}', exist_ok=True)
    print(f'{proj}: retranscrevendo o final (fila do Whisper)...', flush=True)
    env = dict(os.environ, ELEVENLABS_API_KEY='')
    subprocess.run(['node', 'scripts/transcrever.mjs', f'rev-{proj}', final], env=env)
    marca('transcrever')
rev = None
if not os.path.exists(arq_rev): achado('retranscricao', f'falta {arq_rev}: rode com --transcrever')
elif os.path.getmtime(arq_rev) < mt_final - 1: achado('retranscricao', f'{arq_rev} é mais velho que o final: rode com --transcrever')
else: rev = [w for w in json.load(open(arq_rev, encoding='utf-8')) if w['text'].strip()]
# Coerência .ass x final: out/ass/<p>-render.json (montar-ads 02/12) diz qual arquivo saiu de qual montagem.
arq_render = f'out/ass/{proj}-render.json'
rj = None
if os.path.exists(arq_render):
    try: rj = json.load(open(arq_render, encoding='utf-8'))
    except ValueError: rj = None
rj_deste = bool(rj) and os.path.normcase(os.path.abspath(rj.get('saida', ''))) == os.path.normcase(os.path.abspath(final))     and rj.get('size') == os.path.getsize(final)
if rj_deste:
    if rj.get('vel'): vel = float(rj['vel']); R['medidas']['vel'] = vel
    if os.path.exists(arq_trechos) and rj.get('trechos_md5'):
        import hashlib
        md5_t = hashlib.md5(json.dumps(json.load(open(arq_trechos))).encode()).hexdigest()
        ASS_VELHO['sim'] = md5_t != rj['trechos_md5']
elif os.path.exists(arq_ass) and os.path.getmtime(arq_ass) > mt_final + 2:
    ASS_VELHO['sim'] = True
R['medidas']['render_json_deste_final'] = rj_deste
if ASS_VELHO['sim']:
    # forte só quando há manifesto: o deste final com trechos diferentes, ou um render MAIS NOVO de outro arquivo (a última montagem
    # do agente não é o final). Projeto antigo sem render.json (antes de 02/12): só aviso, o .ass pode ter sido regerado por --checar.
    forte_av = bool(rj) and (rj_deste or rj.get('mtime', 0) > mt_final + 2)
    achado('ass-velho', f'{arq_ass} é de outra montagem (mais novo que o final' + (f'; o último render foi {rj.get("saida")}' if rj and not rj_deste else '') +
           ('' if rj else '; sem render.json') + '): legenda e seta conferidas só como aviso', forte=forte_av)

# transcrição do bruto: a ORIGINAL (antes das edições do agente) decide copy cortada x não gravada
arq_tb = f'src/projetos/{proj}/transcricao.json'
arq_orig = f'src/projetos/{proj}/transcricao-orig.json'
TB = json.load(open(arq_tb, encoding='utf-8')) if os.path.exists(arq_tb) else []
if os.path.exists(arq_tb) and not os.path.exists(arq_orig):
    shutil.copy2(arq_tb, arq_orig)
    achado('orig', f'{arq_orig} não existia: copiado do transcricao.json atual (o preparar deve salvar o original antes das edições)')
TO = json.load(open(arq_orig, encoding='utf-8')) if os.path.exists(arq_orig) else TB

# ---------- 1. ffprobe ----------
pr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration,width,height,r_frame_rate', '-of', 'json', final],
                    capture_output=True, text=True)
try: st = json.loads(pr.stdout)['streams']
except Exception: st = []
v = next((s for s in st if s['codec_type'] == 'video'), None); a = next((s for s in st if s['codec_type'] == 'audio'), None)
if not v or not a: achado('ffprobe', 'arquivo sem vídeo ou sem áudio (moov?)'); grava_e_sai(2)
dur_v, dur_a = float(v.get('duration', 0)), float(a.get('duration', 0))
R['medidas'].update(dur_video=dur_v, dur_audio=dur_a, res=f"{v['width']}x{v['height']}", fps=v['r_frame_rate'])
if (v['width'], v['height']) != (1080, 1920): achado('formato', f"{v['width']}x{v['height']} em vez de 1080x1920")
if v['r_frame_rate'] not in ('30/1', '30000/1001'): achado('formato', f"fps {v['r_frame_rate']}")
if abs(dur_v - dur_a) > 0.1: achado('audio-video', f'vídeo {dur_v:.3f} s x áudio {dur_a:.3f} s')
marca('ffprobe')

# ---------- tempo do bruto <-> tempo do final (trechos mantidos pelo montar-ads) ----------
SEG = json.load(open(arq_trechos)) if os.path.exists(arq_trechos) else None


def editado_aprox(t_bruto):
    if SEG is None: return None
    acc = 0
    for a_, b_ in SEG:
        if t_bruto < a_: return acc / vel
        if t_bruto <= b_: return (acc + t_bruto - a_) / vel
        acc += b_ - a_
    return acc / vel


def bruto_aprox(t_final):
    if SEG is None: return None
    alvo = t_final * vel; acc = 0
    for a_, b_ in SEG:
        if acc + (b_ - a_) >= alvo: return a_ + (alvo - acc)
        acc += b_ - a_
    return SEG[-1][1] if SEG else None


# ---------- 2. áudio decodificado: rabo, buracos, trechos mudos ----------
def energia(arquivo, de=None, dur=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', f'{max(0, de):.3f}'] if de is not None else []) + (['-t', f'{dur:.3f}'] if dur else []) + \
          ['-i', arquivo, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    x_ = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
    n_ = 160
    E_ = 20 * np.log10(np.sqrt(np.mean(x_[:len(x_) // n_ * n_].reshape(-1, n_) ** 2, axis=1)) + 1e-9) if len(x_) >= n_ else np.array([])
    return x_, E_


x, E = energia(final)
dur_dec = len(x) / 16000; R['medidas']['dur_audio_decodificado'] = round(dur_dec, 3)
if dur_v - dur_dec > 0.15: achado('audio-video', f'áudio decodificado acaba em {dur_dec:.3f} s, vídeo em {dur_v:.3f} s (últimos quadros mudos)', t=dur_dec)
elif dur_v - dur_dec > 0.06: achado('audio-video', f'áudio decodificado acaba {dur_v - dur_dec:.2f} s antes do vídeo', t=dur_dec, forte=False)
fala = float(np.percentile(E, 90)); piso = float(np.percentile(E, 10))
lim_voz = max(piso + 8, fala - 22)
voz = np.where(E > lim_voz)[0]
if len(voz):
    fim_voz = (voz[-1] + 1) * 0.01; folga = dur_dec - fim_voz
    R['medidas'].update(fim_voz=round(fim_voz, 3), folga_fim=round(folga, 3), nivel_fala_dB=round(fala, 1), piso_dB=round(piso, 1))
    ult = float(E[-3:].mean())
    if ult > fala - 12: achado('rabo', f'o arquivo termina no meio de um som ({ult:.0f} dB nos últimos 30 ms, fala {fala:.0f} dB)', t=dur_dec - 0.05)
    elif folga < 0.12: achado('rabo', f'folga depois da última fala {folga:.2f} s (regra ≈ 0,13 s a 1,1x)', t=dur_dec - 0.05, forte=False)
    ini_voz = voz[0] * 0.01
    if ini_voz < 0.03: achado('inicio', f'fala começa em {ini_voz:.2f} s: onset pode estar cortado', t=0.3)
fonte_bruto = f'public/projetos/{proj}/bruto.mov'
mudo = E < -58
i = 0; buracos = []; buracos_fortes = []; mudos_longos = []
while i < len(mudo):
    if mudo[i]:
        j = i
        while j < len(mudo) and mudo[j]: j += 1
        d = (j - i) * 0.01
        if 0.03 <= d < 1.0 and i > 5 and j < len(mudo) - 5 and E[i - 5:i].mean() > -50 and E[j:j + 5].mean() > -50:
            buracos.append((round(i * 0.01, 2), round(d, 2)))
            # forte: fala dos DOIS lados (50 ms acima do nível de voz) e o buraco não existe no bruto no ponto correspondente
            if E[i - 5:i].mean() > lim_voz and E[j:j + 5].mean() > lim_voz: buracos_fortes.append((i * 0.01, d))
        if d >= 1.0 and j < len(mudo) - 3: mudos_longos.append((round(i * 0.01, 2), round(j * 0.01, 2)))
        i = j
    else: i += 1
fortes = []
for tb_, d_ in buracos_fortes[:6]:
    tbr = bruto_aprox(tb_ + d_ / 2)
    if tbr is None or not os.path.exists(fonte_bruto): continue
    _, Eb = energia(fonte_bruto, tbr - 0.4, 0.8)
    run = mx = 0
    for e_ in Eb:
        run = run + 1 if e_ < -58 else 0; mx = max(mx, run)
    if mx < 3: fortes.append((round(tb_, 2), round(d_, 2)))
R['medidas'].update(buracos=buracos[:20], buracos_fortes=fortes)
for tb_, d_ in fortes: achado('audio-buraco', f'buraco de silêncio digital de {d_:.2f} s no meio da fala em {tb_:.2f} s (não existe no bruto: emenda)', t=tb_)
if buracos and len(buracos) > len(fortes):
    achado('audio-buraco', f'{len(buracos) - len(fortes)} buraco(s) curtos de silêncio digital em emendas/pausas: {buracos[:5]}', t=buracos[0][0], forte=False)
for a_, b_ in mudos_longos[:5]: achado('audio-mudo', f'trecho sem som algum {a_}-{b_} s (clipe da ref mudo? v2811-ad07/li-2911-07)', t=(a_, b_))
for s_ in plano.get('sons', []):
    a_ = editado_aprox(s_['de'])
    if a_ is None: continue
    b_ = a_ + s_['dur'] / vel
    seg = E[int(a_ * 100):int(b_ * 100)]
    if len(seg) and seg.mean() < -45: achado('som-pedido', f"som '{os.path.basename(s_['arquivo'])}' em {a_:.1f}-{b_:.1f} s não se ouve ({seg.mean():.0f} dB)", t=(a_, b_))
for k_ in ('split', 'fundo'):
    for it in plano.get(k_, []):
        if not it.get('audio'): continue
        a_, b_ = editado_aprox(it['de']), editado_aprox(it.get('ate', it['de'] + it.get('dur', 5)))
        if a_ is None or b_ is None: continue
        seg = E[int(a_ * 100):int(b_ * 100)]
        if len(seg) and np.percentile(seg, 80) < -45: achado('som-pedido', f'{k_} com audio em {a_:.1f}-{b_:.1f} s está mudo ({np.percentile(seg, 80):.0f} dB)', t=(a_, b_))
marca('audio')

# ---------- confirmação por janela: whisper-cli no trecho do FINAL ----------
H = os.path.expanduser('~/.cache/edicao'); EXE = f'{H}/whisper-cuda-1.7.6/build/bin/whisper-cli.exe'; MODW = f'{H}/whisper.cpp/ggml-large-v3-turbo.bin'
_ouvidos = {}
_vez = {'checado': False}


def _whisper_vez_rodando():
    try:
        r = subprocess.run(['powershell', '-NoProfile', '-Command',
                            "(Get-CimInstance Win32_Process -Filter \"Name='powershell.exe' or Name='pwsh.exe'\" | Where-Object { $_.CommandLine -match 'whisper-vez' }).Count"],
                           capture_output=True, text=True, timeout=20)
        return (r.stdout.strip() or '0') != '0'
    except Exception: return None


def ouvir(a_, b_):
    """Palavras (norm) que o whisper-cli ouve no final entre a_ e b_. None = indeterminado (falhou, estourou o tempo ou
    passou do limite de janelas): quem chama nunca reprova com None."""
    k_ = (round(a_, 1), round(b_, 1))
    if k_ in _ouvidos: return _ouvidos[k_]
    if R['medidas']['janelas_ouvidas'] >= MAX_JANELAS:
        R['medidas']['janelas_falhas'].append([k_[0], k_[1], 'limite de janelas']); return None
    if not _vez['checado']:
        _vez['checado'] = True; vz = _whisper_vez_rodando(); R['medidas']['whisper_vez'] = vz
        if vz is False: print('  aviso: whisper-vez.ps1 não está rodando (janelas do whisper-cli sem fila)', flush=True)
    R['medidas']['janelas_ouvidas'] += 1
    wav = f'{SD}/{proj}-janela.wav'
    try:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, a_):.2f}', '-t', f'{b_ - max(0, a_):.2f}', '-i', final, '-ar', '16000', '-ac', '1', wav],
                       capture_output=True, timeout=60)
        r = subprocess.run([EXE, '-m', MODW, '-f', wav, '-l', 'pt', '-nt'], capture_output=True, timeout=90)
        txt = r.stdout.decode('utf-8', 'replace').strip()
        if r.returncode != 0 or not txt: raise RuntimeError(f'retorno {r.returncode}, {len(txt)} caracteres')
    except Exception as e:
        R['medidas']['janelas_falhas'].append([k_[0], k_[1], str(e)[:80]]); _ouvidos[k_] = None; return None
    _ouvidos[k_] = [norm(w) for w in txt.split() if norm(w)]
    return _ouvidos[k_]


def fracao_ausente(palavras, a_, b_):
    """Fração das palavras (>= 3 letras) que o whisper-cli NÃO ouve na janela; None = indeterminado."""
    seq = [w for w in palavras if len(w) >= 3]
    if not seq: return 0.0
    ouv = ouvir(a_, b_)
    if ouv is None: return None
    return sum(1 for w in seq if w not in ouv) / len(seq)


# ---------- 3. legenda (.ass) x fala (rev) ----------
def tsec(s):
    h, m, s2 = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(s2)


ass_words = []; seta_ev = []; hl_ev = []; textos_tela = []
if os.path.exists(arq_ass):
    for l in open(arq_ass, encoding='utf-8'):
        if not l.startswith('Dialogue:'): continue
        c = l.split(',', 9); a_, b_, st_, txt = tsec(c[1]) / vel, tsec(c[2]) / vel, c[3], c[9].strip()
        if st_ == 'Seta': seta_ev.append((a_, b_)); continue
        if st_ == 'Pombo': continue  # enfeite da legenda "pop" (desenho vetorial, sem texto)
        textos_tela.append((a_, re.sub(r'\{[^}]*\}', '', txt).replace('\\N', ' ')))
        if st_ in ('HlPreta', 'HlAmarela', 'Caixa', 'CaixaTopo'): hl_ev.append((a_, b_, st_, txt)); continue
        if st_ == 'Verm': continue  # texto por cima; a palavra falada está na VermCaixa
        m = re.search(r'\\pos\(540,(\d+)\)', txt); y = int(m.group(1)) if m else 1200
        toks = [(tg, t) for tg, t in re.findall(r'(\{[^}]*\})?([^{}\s]+)', txt) if not (tg == '' and t.startswith(chr(92)))]
        if st_ == 'VermCaixa': falada = [t for tag, t in toks if tag and 'alpha&H00&' in tag]
        elif st_ == 'Roxo': falada = [t for tag, t in toks if tag and '3a&H00&' in tag]
        elif st_ == 'Pop': falada = [t for _, t in toks]  # 1 palavra por evento
        else: falada = [t for tag, t in toks if tag and 'E6FF' in tag]
        if falada: ass_words.append(dict(t=falada[0], a=a_, b=b_, y=y, grupo=' '.join(t for _, t in toks)))
    W2 = []
    for w in ass_words:  # o mesmo destaque quebrado em eventos seguidos (POS) vira um só
        if W2 and W2[-1]['t'] == w['t'] and W2[-1]['grupo'] == w['grupo'] and abs(W2[-1]['b'] - w['a']) < 0.02: W2[-1]['b'] = w['b']
        else: W2.append(w)
    ass_words = W2
    G = []
    for w in ass_words:
        if G and G[-1]['grupo'] == w['grupo'] and w['a'] - G[-1]['b'] < 0.05: G[-1]['b'] = w['b']; G[-1]['n'] += 1
        else: G.append(dict(grupo=w['grupo'], a=w['a'], b=w['b'], n=1))
    rel = [(round(g['a'], 1), round(g['b'] - g['a'], 2), g['grupo']) for g in G if g['b'] - g['a'] < 0.25 and len(g['grupo'].split()) >= 2]
    R['medidas']['legenda_relampago'] = rel[:20]
    if rel: achado('legenda-relampago', f'{len(rel)} grupo(s) de legenda < 0,25 s na tela (ilegíveis): {rel[:4]}', t=rel[0][0])
else:
    achado('ass', f'sem {arq_ass}: não dá para conferir legenda e seta (duplas/tela cheia montadas fora do montar-ads?)')
R['medidas']['palavras_legenda'] = len(ass_words)

if rev is not None and ass_words and not plano.get('semLegenda'):
    ka = [norm(w['t']) for w in ass_words]; kr = [norm(w['text']) for w in rev]; tr = [w['startMs'] / 1000 for w in rev]
    sm = difflib.SequenceMatcher(None, ka, kr, autojunk=False)
    pares = []; faltam = []; sobram = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal': pares += list(zip(range(i1, i2), range(j1, j2)))
        elif tag == 'replace' and (i2 - i1) == (j2 - j1): pares += list(zip(range(i1, i2), range(j1, j2)))  # grafia do Whisper
        else:
            if tag == 'replace' and difflib.SequenceMatcher(None, ''.join(ka[i1:i2]), ''.join(kr[j1:j2])).ratio() >= 0.6:
                pares += list(zip(range(i1, i2), range(j1, j1 + min(i2 - i1, j2 - j1)))); continue
            if j2 > j1 and (j2 - j1) >= 2: faltam.append((tr[j1], tr[j2 - 1] + 0.4, ' '.join(w['text'].strip() for w in rev[j1:j2])))
            if i2 > i1: sobram.append((ass_words[i1]['a'], ' '.join(w['t'] for w in ass_words[i1:i2])))
    dts = [(ass_words[i]['a'], ass_words[i]['a'] - tr[j], ass_words[i]['t']) for i, j in pares]
    ruins = []
    for k in range(len(dts) - 4):
        jan = dts[k:k + 5]; med = float(np.median([d for _, d, _ in jan]))
        if abs(med) > 0.6: ruins.append((round(jan[0][0], 1), round(med, 2), ' '.join(t for _, _, t in jan)))
    blocos = []
    for t_, d_, txt in ruins:
        if blocos and t_ - blocos[-1][1] < 2.0: blocos[-1][1] = t_; blocos[-1][2] = max(blocos[-1][2], abs(d_))
        else: blocos.append([t_, t_, abs(d_), txt])
    R['medidas'].update(legenda_casadas=len(pares), legenda_desvio_mediano=round(float(np.median([abs(d) for _, d, _ in dts])), 2) if dts else None)
    for b_ in blocos:
        achado('legenda-sincronia', f'legenda fora da fala {b_[0]:.1f}-{b_[1] + 1:.1f} s (até {b_[2]:.1f} s): "{b_[3]}"',
               t=(b_[0], b_[1] + 1), forte=b_[2] > 1.0)  # só duração (> 3 s a 0,6-1,0 s) = aviso: o rev do Whisper erra até ~1 s
    for ta_, tb_, txt in faltam:
        n_ = len(txt.split())
        if n_ >= 5: achado('legenda-falta', f'palavras faladas que a legenda nunca destaca em {ta_:.1f} s: "{txt}"', t=ta_); continue
        # 1-2 palavras, ou 3-4 quase só de palavras curtas/comuns ("é que se", "Eu vou te"): aviso (o .ass costuma só deslocar)
        if n_ < 3 or len([w for w in map(norm, txt.split()) if w not in STOP and len(w) >= 3]) < 2:
            achado('legenda-falta', f'palavras faladas que a legenda nunca destaca em {ta_:.1f} s: "{txt}"', t=ta_, forte=False); continue
        fa = fracao_ausente([norm(w) for w in txt.split()], ta_ - 1.0, tb_ + 1.0)  # 3-4 palavras: confirma que a fala existe
        if fa is None: achado('legenda-falta', f'legenda pula "{txt}" em {ta_:.1f} s [janela indeterminada]', t=ta_, forte=False)
        elif fa <= 0.4: achado('legenda-falta', f'palavras faladas que a legenda nunca destaca em {ta_:.1f} s: "{txt}" [whisper-cli ouve]', t=ta_)
        else: achado('legenda-falta', f'rev ouviu "{txt}" em {ta_:.1f} s, mas o whisper-cli na janela não', t=ta_, forte=False)
    for t_, txt in sobram:
        ws = txt.split()
        if any(norm(w) == 'x' for w in ws): achado('legenda-lixo', f'legenda com token que não é palavra em {t_:.1f} s: "{txt}" (placeholder do Whisper)', t=t_)
        elif len(ws) >= 3:
            fa = fracao_ausente([norm(w) for w in ws], t_ - 1.5, t_ + 1.5 + 0.35 * len(ws))
            if fa is None: achado('legenda-sobra', f'legenda mostra palavras não ouvidas pelo rev em {t_:.1f} s: "{txt}" [janela indeterminada]', t=t_, forte=False)
            elif fa >= 0.6: achado('legenda-sobra', f'legenda mostra palavras que não são faladas em {t_:.1f} s: "{txt}" [whisper-cli confirma]', t=t_)
        elif len(ws) >= 2: achado('legenda-sobra', f'legenda mostra palavras não ouvidas (pelo rev) em {t_:.1f} s: "{txt}"', t=t_, forte=False)
    for k in range(1, len(ass_words)):
        if norm(ass_words[k]['t']) == norm(ass_words[k - 1]['t']) and len(norm(ass_words[k]['t'])) > 1:
            j = [j_ for i_, j_ in pares if i_ == k]
            if not j or not (j[0] and norm(rev[j[0] - 1]['text']) == norm(rev[j[0]]['text'])):
                achado('legenda-dupla', f'palavra duplicada na legenda em {ass_words[k]["a"]:.1f} s: "{ass_words[k]["grupo"]}"', t=ass_words[k]['a'])
marca('legenda')

# ---------- 3b. nome de produto errado na tela (dicionário único: scripts/lote_nomes.py + nomes.json) ----------
try:
    import lote_nomes
    _regras = []
    for r_ in lote_nomes.carregar():
        if r_.get('re') == r'\bCovid[ae]?\b': continue  # "COVID" pode ser a palavra mesmo
        r2 = dict(r_); r2['_re'] = re.compile(r_.get('re') or r_['par'], re.IGNORECASE)
        _regras.append(r2)
    permitidos = {norm(x) for x in plano.get('_nomesPermitidos', [])}
    tela = list(textos_tela)
    hl = plano.get('headline') or {}
    for ln in (hl.get('linhas') or []) + ([hl['texto']] if hl.get('texto') else []): tela.append((hl.get('de', 0), ln))
    for k_ in ('fotos', 'produto'):
        for it in plano.get(k_, []):
            for c_ in ('texto', 'caixa', 'titulo'):
                if isinstance(it.get(c_), str): tela.append((editado_aprox(it.get('de', 0)) or 0, it[c_]))
    vistos = set()
    for t_, txt in tela:
        if txt in vistos: continue
        vistos.add(txt)
        Wt = [{'text': ' ' + p_, 'startMs': 0, 'endMs': 0} for p_ in txt.split()]
        log = []
        lote_nomes.aplicar([dict(w) for w in Wt], _regras, log)
        for _, _, de_, para_ in log:
            if norm(de_) != norm(para_) and norm(de_) not in permitidos:
                achado('nome-errado', f'nome errado na tela em {t_:.1f} s: "{de_}" (certo: "{para_}") em "{txt[:60]}"', t=t_)
except Exception as e:
    achado('nome-errado', f'não deu para conferir nomes: {e}', forte=False)
marca('nomes')

# ---------- 4. frase repetida e copy x final (no rev) ----------
copy_bruta = [x_ for x_ in re.split(r'\s+', plano.get('_copy', '')) if norm(x_)]  # com acento, para o relatório
copy = [norm(x_) for x_ in copy_bruta]
if rev is not None:
    revn = [(norm(w['text']), w['startMs'] / 1000) for w in rev if norm(w['text'])]
    kr = [k for k, _ in revn]; trn = [t for _, t in revn]
    conta = lambda seq, l: sum(l[i:i + len(seq)] == seq for i in range(len(l) - len(seq) + 1))
    vistos = set(); rep_feitas = 0
    for i in range(len(kr) - 3):
        seq = kr[i:i + 4]
        if len(''.join(seq)) < 10 or i in vistos: continue
        for j in range(i + 1, min(len(kr) - 3, i + 45)):
            if kr[j:j + 4] == seq and conta(seq, kr) > conta(seq, copy):
                vistos.update(range(i, j + 4)); t_, tj_ = trn[i], trn[j]
                ouv = ouvir(t_ - 1, tj_ + 4)
                if ouv is None: achado('frase-repetida', f'"{" ".join(seq)}" parece dita 2x em ~{t_:.0f} s [janela indeterminada]', t=t_, forte=False)
                elif conta(seq, ouv) >= 2: achado('frase-repetida', f'"{" ".join(seq)}" dita 2x em ~{t_:.0f} s e {tj_:.0f} s e não repete na copy (tomada errada?) [whisper-cli confirma]', t=(t_, tj_))
                else: achado('frase-repetida', f'"{" ".join(seq)}" parecia repetida em ~{t_:.0f} s pelo rev, mas o whisper-cli na janela não repete', t=t_, forte=False)
                break

    def no_bruto(seq, ta_, tb_):
        """O trecho da copy está no bruto ORIGINAL dentro da janela do bruto que corresponde a [ta_, tb_] do final (±3 s)?"""
        ba, bb = bruto_aprox(ta_), bruto_aprox(tb_)
        if ba is None or not TO: return None
        kb = [norm(w['text']) for w in TO if ba - 3 <= w['startMs'] / 1000 <= bb + 3 and norm(w['text'])]
        seq = [w for w in seq if len(w) >= 3]
        if not kb or not seq: return False
        m = difflib.SequenceMatcher(None, seq, kb, autojunk=False).get_matching_blocks()
        return sum(b.size for b in m) / len(seq) >= 0.6 and max(b.size for b in m) >= min(3, len(seq))

    if copy:
        sm = difflib.SequenceMatcher(None, copy, kr, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            falt = copy[i1:i2]; txt = ' '.join(copy_bruta[i1:i2])[:160]
            if tag in ('delete', 'replace') and (i2 - i1) - (j2 - j1) >= 3 and len([w for w in falt if len(w) >= 3]) >= 3:
                ta_ = trn[max(0, j1 - 1)] - 1.5 if j1 < len(trn) else dur_v - 8
                tb_ = (trn[j2] if j2 < len(trn) else dur_v) + 1.5
                fa = fracao_ausente(falt, ta_, tb_)
                if fa is None: achado('copy-faltando', f'rev não ouviu "{txt}" ({ta_:.0f}-{tb_:.0f} s) [janela indeterminada]', t=(ta_, tb_)); continue
                if fa < 0.6: achado('copy-faltando', f'rev não ouviu "{txt[:80]}", mas o whisper-cli na janela {ta_:.0f}-{tb_:.0f} s ouve: ok', t=(ta_, tb_)); continue
                nb = no_bruto(falt, ta_, tb_)
                fortes_ = len([w for w in falt if w not in STOP and len(w) >= 3]) >= 2
                if nb and fortes_: achado('copy-cortada', f'copy que está no BRUTO (perto de {bruto_aprox(ta_):.0f} s) e não está no final ({ta_:.0f}-{tb_:.0f} s): "{txt}" [whisper-cli confirma]', t=(ta_, tb_))
                elif nb: achado('copy-cortada', f'copy curta/comum ausente do final ({ta_:.0f}-{tb_:.0f} s): "{txt}"', t=(ta_, tb_), forte=False)
                else: achado('copy-nao-gravada', f'copy que a criadora não gravou (não está no bruto nem no final): "{txt}" -> avisar o usuário', t=(ta_, tb_))
            elif tag == 'delete' and (i2 - i1) == 2:
                achado('copy-faltando', f'2 palavras da copy não ouvidas: "{txt}"', t=trn[min(j1, len(trn) - 1)] if trn else None)
        R['medidas'].update(copy_palavras=len(copy), final_palavras=len(kr))
# palavras da copy apagadas do transcricao.json pelo agente (mascara copy cortada como não gravada)
if TO is not TB and TB and copy:
    from collections import Counter
    co, ca, cc = Counter(norm(w['text']) for w in TO), Counter(norm(w['text']) for w in TB), set(copy)
    perdidas = [w for w in cc if w not in STOP and len(w) >= 4 and co[w] > ca[w]]
    if perdidas: achado('transcricao-editada', f'palavras da copy apagadas do transcricao.json (estão no original): {perdidas[:8]}', forte=len(perdidas) >= 2)
# tokens suspeitos na transcrição usada
if TB:
    sus = [(round(w['startMs'] / 1000, 1), w['text'].strip()) for w in TB if w['text'].strip() == 'x' or
           (w.get('confidence') is not None and w['confidence'] < 0.3 and norm(w['text']) not in set(copy))]
    if sus: achado('transcricao-suspeita', f'{len(sus)} palavra(s) suspeita(s) no transcricao.json (x ou confiança < 0,3 fora da copy): {sus[:8]}')
marca('copy')

# ---------- 5. seta (mesma regra do montar-ads 02/12: 1ª palavra-chave depois de 50%, ou botão + laranja) ----------
# O montar-ads põe a seta no INÍCIO da frase do CTA (até 4 s antes da palavra): seta antes da palavra é normal; só atraso conta.
CTA_KW = {'link', 'carrinho', 'clica', 'clicar', 'clique', 'aperta', 'apertar', 'sacolinha'}
if seta_ev:
    seta_ev.sort(); s_ini, s_fim = seta_ev[0][0], max(b for _, b in seta_ev)
    R['medidas'].update(seta_inicio=round(s_ini, 2), seta_fim=round(s_fim, 2))
    if dur_v - s_fim > 0.5: achado('seta', f'seta acaba em {s_fim:.1f} s, vídeo em {dur_v:.1f} s', t=s_fim)
    if rev is not None:
        cta = None
        for n_, w in enumerate(rev):
            prox = norm(rev[n_ + 1]['text']) if n_ + 1 < len(rev) else ''
            if w['startMs'] / 1000 > dur_v * 0.5 and (norm(w['text']) in CTA_KW or (norm(w['text']) == 'botao' and prox == 'laranja')):
                cta = w; break
        if cta:
            t_cta = cta['startMs'] / 1000
            R['medidas'].update(cta_rev=round(t_cta, 2), cta_palavra=cta['text'].strip())
            if s_ini - t_cta > 0.8: achado('seta-atraso', f'seta entra em {s_ini:.1f} s, {s_ini - t_cta:.1f} s depois de "{cta["text"].strip()}" ({t_cta:.1f} s): transcrição do bruto deslocada no CTA', t=(t_cta, s_ini))
            elif s_ini - t_cta > 0.4: achado('seta-atraso', f'seta {s_ini - t_cta:.1f} s depois de "{cta["text"].strip()}"', t=(t_cta, s_ini), forte=False)
        else: R['medidas'].update(cta_rev=None)

    def laranja(t):
        r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', final, '-frames:v', '1', '-vf', 'crop=240:300:60:1400', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        if len(r) != 240 * 300 * 3: return -1
        im = np.frombuffer(r, dtype=np.uint8).reshape(300, 240, 3).astype(int)
        return int(((im[:, :, 0] > 200) & (im[:, :, 1] > 90) & (im[:, :, 1] < 190) & (im[:, :, 2] < 90)).sum())
    p1, p2 = laranja(min(dur_v - 0.1, s_ini + 0.3)), laranja(dur_v - 0.25)
    R['medidas'].update(seta_pixels=[p1, p2])
    if 0 <= p1 < 800: achado('seta', f'seta não aparece no quadro {s_ini + 0.3:.1f} s ({p1} px laranja)', t=s_ini + 0.3)
    if 0 <= p2 < 800: achado('seta', f'seta não aparece no último quadro ({p2} px laranja)', t=dur_v - 0.25)
elif os.path.exists(arq_ass): achado('seta', 'nenhum evento de seta no .ass')
marca('seta')


# ---------- 6. congelamento (freezedetect em regiões) ----------
def freezes(crop, de=0, ate=None, d=0.5):
    cmd = ['ffmpeg', '-hide_banner', '-nostats', '-threads', '4', '-ss', f'{de:.2f}'] + (['-t', f'{ate - de:.2f}'] if ate else []) + \
          ['-i', final, '-an', '-vf', f'scale=270:480,{crop},freezedetect=n=0.003:d={d}', '-f', 'null', '-']
    sd = subprocess.run(cmd, capture_output=True, text=True).stderr
    ini = [float(t) for t in re.findall(r'freeze_start: ([\d.]+)', sd)]; fim = [float(t) for t in re.findall(r'freeze_end: ([\d.]+)', sd)]
    if len(fim) < len(ini): fim.append(ate - de if ate else dur_v - de)
    return [(round(a_ + de, 2), round(b_ + de, 2)) for a_, b_ in zip(ini, fim)]


fz = freezes('crop=270:240:0:240')
dup = R['plano_resumo']['duplas']
_still = []
for k_ in ('fotos', 'produto'):
    for it in plano.get(k_, []):
        if it.get('modo', 'topo') == 'topo':
            a_, b_ = editado_aprox(it['de']), editado_aprox(it['ate'])
            if a_ is not None and b_ is not None: _still.append((a_ - 0.3, b_ + 0.3))
_intencional = lambda a_, b_: any(a_ < y_ and b_ > x_ for x_, y_ in _still)
fz_top = []
if dup:
    g = min(30, dur_v)
    fz_top = [('topo-esq',) + f for f in freezes('crop=135:240:0:0', 0, g, 0.4)] + [('topo-dir',) + f for f in freezes('crop=135:240:135:0', 0, g, 0.4)]
for s_ in plano.get('sons', []):
    a_ = editado_aprox(s_['de'])
    if a_ is not None:
        fz_top += [('efeito-tela',) + f for f in freezes('crop=270:480:0:0', max(0, a_ - 0.3), min(dur_v, a_ + s_['dur'] / vel + 0.5), 0.3)]
R['medidas'].update(congelado_baixo=fz, congelado_outros=fz_top)
for a_, b_ in fz:
    if b_ - a_ >= 0.5 and not (dur_v - b_ < 0.2 and b_ - a_ < 1.0): achado('congelado', f'criadora parada {a_}-{b_} s ({b_ - a_:.1f} s)', t=(a_, b_))
for reg, a_, b_ in fz_top:
    if _intencional(a_, b_): continue
    fraco = reg.startswith('topo') and a_ < 0.5 and b_ - a_ < 0.6  # 1º quadro das duplas ainda entrando
    achado('congelado', f'{reg}: imagem parada {a_}-{b_} s ({b_ - a_:.1f} s)', t=(a_, b_), forte=not fraco)
marca('congelado')

# ---------- 7. rosto x legenda/fotos/headline, fotos dentro da tela ----------
boxes = []
for k_ in ('fotos', 'produto'):
    for it in plano.get(k_, []):
        if it.get('modo') in ('caixa', 'canto') and it.get('box'):
            x_, y_, w_, h_ = it['box']
            if x_ < 0 or y_ < 0 or x_ + w_ > 1080 or y_ + h_ > 1920: achado('foto-fora', f'{k_} box {it["box"]} sai da tela 1080x1920', t=editado_aprox(it['de']))
            a_, b_ = editado_aprox(it['de']), editado_aprox(it['ate'])
            if a_ is not None and b_ is not None: boxes.append((a_, b_, x_, y_, w_, h_, f'{k_} {os.path.basename(it.get("img", ""))}'))
for a_, b_, st_, txt in hl_ev:
    m = re.search(r'\\pos\(540,(\d+)\)', txt); y_ = int(m.group(1)) if m else 380
    boxes.append((a_, b_, 60, y_ - 50, 960, 100, f'headline {st_}'))
ROSTOS = []  # (t, x, y, w, h) em 1080x1920, 4 q/s — reaproveitado na folha
if '--sem-rosto' not in args:
    import cv2
    MODF = os.path.expanduser('~/.cache/edicao/face_detection_yunet_2023mar.onnx')
    Lw, Lh, FPS = 270, 480, 4
    det = cv2.FaceDetectorYN_create(MODF, '', (Lw, Lh), 0.6)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '4', '-i', final, '-an', '-vf', f'fps={FPS},scale={Lw}:{Lh}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    k = 0; n_fr = Lw * Lh * 3; tampa_leg = []; tampa_box = {}; corta_cabeca = []; sem_rosto = 0; total_fr = 0
    MEIA = 125 if plano.get('estiloLegenda') == 'roxo' else 42 if plano.get('estiloLegenda') == 'vermelho' else 52

    def inter(ax, ay, aw, ah, bx, by, bw, bh):
        ix = max(0, min(ax + aw, bx + bw) - max(ax, bx)); iy = max(0, min(ay + ah, by + bh) - max(ay, by)); return ix * iy
    while True:
        b = p.stdout.read(n_fr)
        if len(b) < n_fr: break
        t = k / FPS; k += 1; total_fr += 1
        _, f = det.detect(np.frombuffer(b, dtype='uint8').reshape(Lh, Lw, 3))
        if f is None or not len(f): sem_rosto += 1; continue
        fx, fy, fw, fh = [float(q) * 4 for q in max(f, key=lambda r: r[2] * r[3])[:4]]
        ROSTOS.append((t, fx, fy, fw, fh))
        area = fw * fh
        if fy < 2: corta_cabeca.append(round(t, 1))
        leg = [w for w in ass_words if w['a'] <= t < w['b']]
        if leg and not plano.get('semLegenda'):
            ly = leg[0]['y']; lw = min(1000, 40 + 28 * len(leg[0]['grupo']))
            if inter(fx, fy, fw, fh, 540 - lw / 2, ly - MEIA, lw, 2 * MEIA) > 0.12 * area: tampa_leg.append(round(t, 1))
        for a_, b_, x_, y_, w_, h_, nome in boxes:
            if a_ <= t < b_:
                cob = inter(fx, fy, fw, fh, x_, y_, w_, h_) / area
                if cob > 0.10: tampa_box.setdefault(nome, []).append((round(t, 1), round(cob, 2)))
    p.wait()
    R['medidas'].update(quadros_rosto=total_fr - sem_rosto, quadros_total=total_fr, legenda_tampa_rosto=tampa_leg[:20],
                        foto_tampa_rosto={k_: v_[:10] for k_, v_ in tampa_box.items()}, cabeca_cortada=corta_cabeca[:10])
    if len(tampa_leg) >= 3: achado('legenda-tampa-rosto', f'legenda em cima do rosto em {len(tampa_leg)} quadros (4/s): {tampa_leg[:8]}', t=tampa_leg[0], forte=len(tampa_leg) >= 8)
    for nome, ts_ in tampa_box.items():
        forte = [t_ for t_, c_ in ts_ if c_ >= 0.25]
        achado('foto-tampa-rosto', f'{nome} em cima do rosto em {len(ts_)} quadros (4/s), {len(forte)} com > 25% do rosto coberto: {ts_[:6]}', t=ts_[0][0], forte=len(forte) >= 4)
    if len(corta_cabeca) >= 4: achado('cabeca-cortada', f'alto da cabeça encostado na borda em {len(corta_cabeca)} quadros: {corta_cabeca[:6]}', t=corta_cabeca[0])
marca('rosto')


# ---------- 8. folha de quadros dirigida (P8) ----------
def fala_em(t, raio=0.5):
    return ' '.join(w['text'].strip() for w in (rev or []) if t - raio <= w['startMs'] / 1000 <= t + raio)


def legenda_em(t):
    g = [w for w in ass_words if w['a'] <= t < w['b']]
    return g[0]['grupo'] if g else ''


def folha_dirigida():
    from PIL import Image, ImageDraw, ImageFont
    TETO, CW, CH = 16, 270, 480
    fixos = [(0.3, 'início'), (max(0, dur_v - 0.1), 'último quadro')]
    if 'seta_inicio' in R['medidas']: fixos.append((min(dur_v - 0.1, R['medidas']['seta_inicio'] + 0.3), 'seta'))
    for k_ in ('produto', 'fotos', 'split', 'fundo'):
        for it in plano.get(k_, []):
            a_ = editado_aprox(it.get('de', 0))
            if a_ is not None: fixos.append((min(dur_v - 0.1, a_ + 0.3), f'{k_} {os.path.basename(str(it.get("img") or it.get("video") or ""))[:18]}'))
    if hl_ev: fixos.append((min(dur_v - 0.1, hl_ev[0][0] + 0.3), 'headline'))
    cand = []
    for sev, lista in (('REPROVA', R['reprova']), ('aviso', R['aviso'])):
        for r in lista:
            if 't' not in r: continue
            tt = r['t']; t_ = (tt[0] + tt[1]) / 2 if isinstance(tt, list) else tt
            cand.append((min(max(0, t_), dur_v - 0.1), f'{sev} {r["tipo"]}'))
    escolhidos, omitidos = [], []

    def perto(t_, mot):
        return any((abs(t_ - q) < 3 and m.split()[-1] == mot.split()[-1]) or abs(t_ - q) < 0.3 for q, m in escolhidos)
    for t_, mot in fixos + cand:
        if perto(t_, mot): continue
        (escolhidos if len(escolhidos) < TETO else omitidos).append((t_, mot))
    if len(escolhidos) < 8:  # duplas/sem .ass/semLegenda: completa com quadros espaçados por igual
        falta = 8 - len(escolhidos)
        for kk in range(falta): escolhidos.append(((kk + 0.5) * dur_v / falta, 'grade'))
    escolhidos.sort()

    def tira(tm):
        r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{tm[0]:.2f}', '-i', final, '-frames:v', '1', '-vf', f'scale={CW}:{CH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        return np.frombuffer(r, dtype=np.uint8).reshape(CH, CW, 3) if len(r) == CW * CH * 3 else np.zeros((CH, CW, 3), np.uint8)
    with concurrent.futures.ThreadPoolExecutor(4) as ex: ims = list(ex.map(tira, escolhidos))
    try: fonte = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 18); fpeq = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 15)
    except Exception: fonte = fpeq = ImageFont.load_default()
    cols = 4; rows = math.ceil(len(escolhidos) / cols)
    folha = Image.new('RGB', (cols * CW, rows * CH), (20, 20, 20))
    quadros = []
    for n_, ((t_, mot), im) in enumerate(zip(escolhidos, ims)):
        luma = float(im.mean())
        pim = Image.fromarray(im); dr = ImageDraw.Draw(pim)
        if ROSTOS:
            rr = min(ROSTOS, key=lambda q: abs(q[0] - t_))
            if abs(rr[0] - t_) <= 0.5: dr.rectangle([rr[1] / 4, rr[2] / 4, (rr[1] + rr[3]) / 4, (rr[2] + rr[4]) / 4], outline=(0, 255, 0), width=2)
        cor = (255, 80, 80) if mot.startswith('REPROVA') else (255, 220, 0) if mot.startswith('aviso') else (255, 255, 255)
        dr.rectangle([0, 0, CW, 24], fill=(0, 0, 0)); dr.text((4, 2), f'{t_:.1f} s  {mot}'[:34], font=fonte, fill=cor)
        linhas = []
        fl = fala_em(t_)
        if fl: linhas.append('fala: ' + fl)
        lg = legenda_em(t_)
        if lg: linhas.append('leg: ' + lg)
        y0 = CH - 20 * min(4, sum(math.ceil(len(l_) / 30) for l_ in linhas)) - 4
        if linhas: dr.rectangle([0, y0 - 2, CW, CH], fill=(0, 0, 0))
        yy = y0
        for l_ in linhas:
            for parte in [l_[q:q + 30] for q in range(0, len(l_), 30)][:2]:
                if yy < CH - 16: dr.text((4, yy), parte, font=fpeq, fill=(230, 230, 230)); yy += 20
        folha.paste(pim, ((n_ % cols) * CW, (n_ // cols) * CH))
        quadros.append({'t': round(t_, 2), 'motivo': mot, 'luma': round(luma, 1)})
    arq = f'{SD}/{proj}-folha.jpg'
    folha.save(arq, quality=85)
    for q in quadros: q['arquivo'] = arq
    R['quadros'] = quadros; R['quadros_omitidos'] = [{'t': round(t_, 2), 'motivo': m} for t_, m in omitidos]
    return arq


try:
    if '--folha-completa' in args:
        folha = f'{SD}/{proj}-folha.jpg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '4', '-i', final, '-vf',
                        f'fps=1/3,scale=160:-1,tile={max(1, math.ceil(dur_v / 15))}x5', '-frames:v', '1', folha])
    else:
        folha = folha_dirigida()
    R['folha'] = folha
except Exception as e:
    achado('folha', f'folha de quadros falhou: {e}')
marca('folha')

# ---------- cortes de tomada errada (para o relatório): palavras do bruto original fora dos trechos mantidos ----------
if SEG and TO:
    cortes = []
    for (a1, b1), (a2, b2) in zip(SEG, SEG[1:]):
        ws = [w['text'].strip() for w in TO if b1 < (w['startMs'] + w['endMs']) / 2000 < a2 and w['text'].strip() != 'x']
        if len(ws) >= 2: cortes.append({'de': round(b1, 2), 'ate': round(a2, 2), 'texto': ' '.join(ws)})
    R['medidas']['cortes_tomada'] = cortes

# ---------- veredito ----------
R['aprovado'] = R['ok'] = not R['reprova']
R['status'] = 'APROVADO' if R['aprovado'] else 'REPROVADO'
R['falhas'], R['avisos'] = R['reprova'], R['aviso']
if os.path.exists(ARQ_JSON):  # o aceite do principal vale enquanto o final for o mesmo
    try:
        J = json.load(open(ARQ_JSON, encoding='utf-8'))
        if J.get('aceito_por_principal') and J.get('final') == R['final']: R['aceito_por_principal'] = J['aceito_por_principal']
    except Exception: pass
R['tempo_total_s'] = round(time.time() - t0, 1)
json.dump(R, open(ARQ_JSON, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if '--relatorio' in args:
    relatorio_de(R, plano)
else:
    print(f"== {proj}: {R['status']} em {R['tempo_total_s']} s  ({final}, {dur_v:.2f} s)  -> {ARQ_JSON}")
    for r in R['reprova']: print(f"  REPROVA {r['tipo']} | {r['msg']}\n          como corrigir: {COMO_CORRIGIR.get(r['tipo'], '-')}")
    for r in R['aviso']: print('  aviso  ', r['tipo'], '|', r['msg'][:220])
    if R.get('folha'): print(f"  folha (LEIA a imagem: legenda, rosto, B-roll/foto/split, headline, seta, duplas): {R['folha']}")
    print('  tempos:', R['tempos'])
sys.exit(0 if R['aprovado'] else 1)
