# Revisão de tomada errada ANTES de montar (melhoria de 29/11): retranscreve o BRUTO ao pé da letra (whisper-cli, palavra a palavra,
# sem contexto, com prompt de hesitações) e lista falas repetidas que não estão repetidas na copy, com o tempo NO BRUTO.
# O Whisper normal "limpa" a tomada errada (escreve uma vez só por cima das duas); este pega e o corte já entra no 1º plano.
# Uso: python scripts/ads-literal.py <p> [--refazer] [--vad] [--pares] [--transcricao arq.json] [--plano arq.json]   -> grava src/projetos/<p>/literal.json e imprime as suspeitas.
# 02/12:
#  - O whisper-cli roda dentro da fila "whisper" (scripts/vaga.py, WHISPER_VAGAS, padrão 3): 12 agentes ao mesmo tempo não
#    carregam 12 modelos na placa; quem espera vê "esperando vaga do whisper ...". O ffmpeg do wav fica fora da vaga.
#  - --vad liga o VAD Silero (EXPERIMENTAL, desligado por padrão): melhora o tempo das palavras, mas no teste de 02/12
#    (al-1611-ad03) ENGOLIU a tomada repetida "Bom, o magnésio está diretamente ligado ao..." que este script existe para achar.
#    Se o modelo ~/.cache/edicao/whisper.cpp/ggml-silero-v5.1.2.bin não existir, roda sem VAD e avisa.
#  - norm() iguala numeral e palavra ("3" = "três", "30" = "trinta") para não acusar repetição/falta à toa contra a copy.
import json, os, re, subprocess, sys, unicodedata
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(raiz)
sys.path.insert(0, os.path.join(raiz, 'scripts'))
from vaga import vaga
p = sys.argv[1]
H = os.path.expanduser('~/.cache/edicao')
EXE = f'{H}/whisper-cuda-1.7.6/build/bin/whisper-cli.exe'; MOD = f'{H}/whisper.cpp/ggml-large-v3-turbo.bin'
VAD = f'{H}/whisper.cpp/ggml-silero-v5.1.2.bin'
NUM = dict(zip('0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 30 40 50 60 70 80 90 100'.split(),
               'zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito '
               'dezenove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem'.split()))
NUM.update({'catorze': 'quatorze', 'uma': 'um', 'duas': 'dois', 'cento': 'cem'})
def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = re.sub(r'[^a-z0-9%$]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))
    return NUM.get(s, s)
saida = f'src/projetos/{p}/literal.json'
if not os.path.exists(saida) or '--refazer' in sys.argv:
    wav = f'{H}/lit-{p}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'public/projetos/{p}/bruto.mov', '-ar', '16000', '-ac', '1', wav], check=True)
    base = f'{H}/lit-{p}'
    extra = []
    if '--vad' in sys.argv:
        if os.path.exists(VAD): extra = ['--vad', '-vm', VAD, '-vt', '0.5', '-vsd', '250', '-vp', '60']
        else: print(f'aviso: sem o modelo do VAD ({VAD}); rode o transcrever.mjs com COM_VAD=1 uma vez para baixar. Seguindo sem VAD.')
    with vaga('whisper'):
        subprocess.run([EXE, '-m', MOD, '-f', wav, '-l', 'pt', '-ml', '1', '-sow', '-mc', '0', '-ojf', '-of', base,
                        '--prompt', 'É... eu, eu tava, tava falando que... Não, pera. É, é isso, isso aí.'] + extra,
                       check=True, capture_output=True)
    d = json.load(open(base + '.json', encoding='utf-8', errors='replace'))
    W = []
    for s in d['transcription']:
        t = s['text'].strip()
        if t and not t.startswith('['): W.append({'text': t, 'a': s['offsets']['from'] / 1000, 'b': s['offsets']['to'] / 1000})
    json.dump(W, open(saida, 'w', encoding='utf-8'), ensure_ascii=False)
    for x in (wav, base + '.json'):
        try: os.remove(x)
        except OSError: pass
W = [w for w in json.load(open(saida, encoding='utf-8')) if norm(w['text'])]
k = [norm(w['text']) for w in W]
pl = sys.argv[sys.argv.index('--plano') + 1] if '--plano' in sys.argv else f'src/projetos/{p}/plano-ad.json'
copy = [norm(x) for x in (json.load(open(pl, encoding='utf-8')).get('_copy', '') if os.path.exists(pl) else '').split() if norm(x)]
conta = lambda seq, l: sum(l[i:i + len(seq)] == seq for i in range(len(l) - len(seq) + 1))
vistos, out, faixas = set(), [], []
for n in (2, 3):
    for i in range(len(k) - n + 1):
        seq = k[i:i + n]
        if n == 2 and len(''.join(seq)) < 7: continue
        for j in range(i + 1, min(len(k) - n + 1, i + 25)):
            if k[j:j + n] == seq and conta(seq, k) > conta(seq, copy) and (round(W[i]['a']), round(W[j]['a'])) not in vistos:
                vistos.add((round(W[i]['a']), round(W[j]['a'])))
                out.append(f"  {W[i]['a']:6.2f} / {W[j]['a']:6.2f}  \"{' '.join(w['text'] for w in W[max(0, i - 5):j + n + 5])}\"")
                faixas.append([i, j + n - 1])
cort = [f"  {w['a']:6.2f}  \"{' '.join(x['text'] for x in W[max(0, i - 4):i + 5])}\"" for i, w in enumerate(W) if re.search(r'\w-$', w['text'])]
# 02/12: os pares soltos (129 linhas em al-1511-ad01) viram uma linha por faixa sobreposta. É SUSPEITA, não corte pronto:
# confira pela energia e escreva o "cortar" você mesmo (o algoritmo de corte automático testado hoje acertou 3 de 37).
faixas.sort(); fx = []
for i, j in faixas:
    if fx and i <= fx[-1][1] + 1: fx[-1][1] = max(fx[-1][1], j); fx[-1][2] += 1
    else: fx.append([i, j, 1])
print(f'== {p}: {len(fx)} faixa(s) com repetição fora da copy ({len(out)} pares), {len(cort)} palavras cortadas (tempo no bruto)')
for i, j, c in fx:
    txt = ' '.join(w['text'] for w in W[i:j + 1])
    print(f"  REPETIÇÃO SUSPEITA {W[i]['a']:.2f}-{W[j]['b']:.2f} s ({c} par(es)): \"{txt if len(txt) < 400 else txt[:200] + ' ... ' + txt[-180:]}\"")
if '--pares' in sys.argv:
    for o in out: print(o)
for o in cort: print(o)

# TOMADA ENGOLIDA (02/12): o Whisper normal (transcricao.json) escreve uma tomada só por cima de duas, ou põe um " x" no lugar
# de 10-15 s de fala (al-1611-ad04 54-65 s: literal 19 palavras, transcrição 1). Janelas de 10 s a cada 5 s: se o literal tem
# >= 5 palavras a mais, a faixa sai aqui. Só leitura: não grava plano nem transcrição. --transcricao <arq> testa outro arquivo.
arq_tr = sys.argv[sys.argv.index('--transcricao') + 1] if '--transcricao' in sys.argv else f'src/projetos/{p}/transcricao.json'
if os.path.exists(arq_tr):
    T = [{'text': w['text'].strip(), 'a': w['startMs'] / 1000, 'b': w['endMs'] / 1000} for w in json.load(open(arq_tr, encoding='utf-8'))]
    T = [w for w in T if norm(w['text']) and norm(w['text']) != 'x']
    cortar = json.load(open(pl, encoding='utf-8')).get('cortar', []) if os.path.exists(pl) else []
    meio = lambda w: (w['a'] + w['b']) / 2
    # o que já está num "cortar" do plano não conta (dos dois lados)
    fora = lambda L: [w for w in L if not any(ca <= meio(w) <= cb for ca, cb in cortar)]
    W, T = fora(W), fora(T)
    fim = max([w['b'] for w in W + T] or [0])
    jan, t0 = [], 0.0
    while t0 < fim:
        nl = sum(t0 <= meio(w) < t0 + 10 for w in W); nt = sum(t0 <= meio(w) < t0 + 10 for w in T)
        if nl - nt >= 5: jan.append([t0, t0 + 10])
        t0 += 5
    eng = []
    for a, b in jan:
        if eng and a <= eng[-1][1]: eng[-1][1] = b
        else: eng.append([a, b])
    eng = [[a, b] for a, b in eng if not any(ca <= a and b <= cb for ca, cb in cortar)]
    print(f'== {p}: {len(eng)} faixa(s) de TOMADA ENGOLIDA (literal x {os.path.basename(arq_tr)})')
    for a, b in eng:
        lw = [w for w in W if a <= meio(w) < b]; tw = [w for w in T if a <= meio(w) < b]
        print(f'  TOMADA ENGOLIDA {a:.0f}-{b:.0f} s do bruto: literal {len(lw)} palavras x transcrição {len(tw)}')
        print('    literal:    ' + ' '.join(f"{w['text']}({w['a']:.1f})" for w in lw))
        print('    transcrição: ' + (' '.join(f"{w['text']}({w['a']:.1f})" for w in tw) or '(nada)'))
    if eng:
        print('  -> conferir pela energia; cortar a janela ou corrigir a transcrição ANTES de montar (nunca montar com janela engolida)')
