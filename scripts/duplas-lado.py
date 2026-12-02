# Duplas / "2 personagens" LADO A LADO, como uma CONVERSA (CORREÇÕES DO USUÁRIO 01/12): ref ssstik.io_1795437802040 = as duas
# pessoas lado a lado, o mais perto possível sem uma cobrir a outra, e uma fala depois da outra, sem sobrepor.
# A cena de quem RESPONDE fica em tela cheia (pode ser ampliada/deslocada com "fundo"); quem PERGUNTA entra recortada (máscara RVM)
# no lugar em que foi gravada (sem espelhar) ou deslocada com "recorte"/"x" do par (para fora da tela, sobrando a cabeça ao lado).
# NINGUÉM FICA CONGELADO: enquanto uma fala, a outra continua rodando ("ouvindo"): "idleQ" (quem pergunta, depois da pergunta) e
# "idleR" (quem responde, antes da resposta) = listas de trechos calados e no lugar da mesma tomada. Nada de vai-e-volta (parecia
# looping): se a espera gravada é curta, junta outros trechos calados, depois deixa até 1,7x mais lento e, por último, congela o resto.
# Depois do gancho segue o arquivo das respostas a partir de "resto", em tela cheia. Grava as palavras do gancho em duplas-gancho.json.
# Uso (na raiz): python scripts/duplas-lado.py <config.json> [--still T]   (--still: só um quadro do gancho, para conferir o lado)
import json, os, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
cfg = json.load(open(sys.argv[1], encoding='utf8'))
p = cfg['projeto']; d = f'public/projetos/{p}'
fq, fr, masc, m0 = cfg['fonteQ'], cfg['fonteR'], cfg['mascara'], cfg.get('mascaraDe', 0.0)
rc = {'espelhar': False, 'x': 0, 'y': 0, 'escala': 1.0, **cfg.get('recorte', {})}
fu = {'escala': 1.0, 'x': 0, 'y': 0, **cfg.get('fundo', {})}
S = 'scale=1080:1920,setsar=1,fps=30'
# fundo ampliado e recortado (x/y = deslocamento do recorte de 1080x1920 dentro da imagem ampliada)
FU = (f",scale={round(1080 * fu['escala'] / 2) * 2}:{round(1920 * fu['escala'] / 2) * 2},crop=1080:1920:{fu['x']}:{fu['y']}"
      if fu['escala'] != 1.0 else '')
RC = (',hflip' if rc['espelhar'] else '') + (f",scale=iw*{rc['escala']}:ih*{rc['escala']}" if rc['escala'] != 1.0 else '')
g, seq = [], []
t = 0.0; palavras = []
def espalha(txt, a, b):
    w = txt.split(); dd = (b - a) / len(w)
    for k, x in enumerate(w):
        palavras.append({'text': ' ' + x, 'startMs': int((a + k * dd) * 1000), 'endMs': int((a + (k + 1) * dd) * 1000)})
def pecas(lista, dur, do_fim=False):
    """Trechos calados e no lugar que enchem dur SEM ir e voltar (o vai-e-volta parecia looping, correção do usuário 01/12).
    lista = [[a, b], ...] na ordem em que entram; do_fim: o último termina colado na fala (fundo antes da resposta), senão o
    primeiro começa colado na fala (recorte depois da pergunta). Se a soma for curta, tudo fica até LENTO_MAX vezes mais lento;
    se ainda faltar, o último quadro segura o resto. Devolve (trechos [(a, b, lento)], segundos congelados)."""
    if lista and isinstance(lista[0], (int, float)): lista = [lista]
    tot = sum(b - a for a, b in lista)
    if tot >= dur:  # sobra: corta a ponta longe da fala
        out, falta = [], dur
        seq = list(reversed(lista)) if do_fim else list(lista)
        for a, b in seq:
            L = min(falta, b - a)
            if L < 0.034: break
            out.append((b - L, b, 1.0) if do_fim else (a, a + L, 1.0)); falta -= L
        return (list(reversed(out)) if do_fim else out), 0.0
    f = min(LENTO_MAX, dur / tot)
    return [(a, b, f) for a, b in lista], dur - tot * f
LENTO_MAX = cfg.get('lentoMax', 1.7)
def trilha(ent, lst, filt, nome):
    """Concatena os trechos da entrada ent (com filtros filt) no rótulo nome."""
    rot = []
    for k, (x, y, f) in enumerate(lst):
        r = f'{nome}_{k}'; rot.append(f'[{r}]')
        g.append(f"[{ent}:v]trim={x:.3f}:{y:.3f},setpts={f:.4f}*(PTS-STARTPTS),{filt}[{r}]")
    g.append(f"{''.join(rot)}concat=n={len(rot)}:v=1:a=0[{nome}]" if len(rot) > 1 else f"{rot[0]}null[{nome}]")
for i, par in enumerate(cfg['pares']):
    qa, qb = par['q']; ra, rb = par['r']
    dq, dr = qb - qa, rb - ra
    # fundo: espera ao vivo (antes da resposta) + resposta; se faltar espera, congela o começo
    esp, congR = pecas(par['idleR'], dq, do_fim=True) if 'idleR' in par else ([], dq)
    trilha(1, esp + [(ra, rb, 1.0)], f'{S}{FU}', f'f0{i}')
    g.append(f'[f0{i}]tpad=start_duration={congR:.3f}:start_mode=clone,trim=duration={dq + dr:.3f}[f{i}]')
    # recorte: pergunta + escuta ao vivo (idleQ); se faltar escuta, segura o último quadro. Máscara com os mesmos trechos.
    esc, congQ = pecas(par['idleQ'], dr) if 'idleQ' in par else ([], dr)
    rec = [(qa, qb, 1.0)] + esc
    for ent, nome, fmt, off in ((0, f'pv{i}', 'rgba', 0.0), (2, f'pm{i}', 'gray,boxblur=1:1', m0)):
        trilha(ent, [(x - off, y - off, f) for x, y, f in rec], f'{S}', nome + 'x')
        g.append(f'[{nome}x]tpad=stop_duration={congQ:.3f}:stop_mode=clone,trim=duration={dq + dr:.3f},format={fmt}[{nome}]')
    print(f'par {i + 1}: espera do fundo {sum(y - x for x, y, f in esp):.2f}s x{(esp[0][2] if esp else 0):.2f} (congela {congR:.2f}s); '
          f'escuta do recorte {sum(y - x for x, y, f in esc):.2f}s x{(esc[0][2] if esc else 0):.2f} (congela {congQ:.2f}s)')
    g.append(f'[pv{i}][pm{i}]alphamerge{RC}[pr{i}]')
    g.append(f"[f{i}][pr{i}]overlay=x={par.get('x', rc['x'])}:y={rc['y']}:shortest=1,format=yuv420p[v{i}]")
    g.append(f'[0:a]atrim={qa:.3f}:{qb:.3f},asetpts=PTS-STARTPTS[aq{i}];[1:a]atrim={ra:.3f}:{rb:.3f},asetpts=PTS-STARTPTS[ar{i}];'
             f'[aq{i}][ar{i}]concat=n=2:v=0:a=1[a{i}]')
    seq.append(f'[v{i}][a{i}]')
    fq0, fq1 = par.get('falaQ', par['q']); fr0, fr1 = par.get('falaR', par['r'])
    espalha(par['pergunta'], t + fq0 - qa, t + fq1 - qa); t += dq
    espalha(par['resposta'], t + fr0 - ra, t + fr1 - ra); t += dr
G = t
resto = cfg['resto']
g.append(f'[1:v]trim=start={resto:.3f},setpts=PTS-STARTPTS,{S},format=yuv420p[vz];[1:a]atrim=start={resto:.3f},asetpts=PTS-STARTPTS[az]')
still = sys.argv[sys.argv.index('--still') + 1] if '--still' in sys.argv else None
if still: g[-1:] = []; g.append(f"{''.join(seq)}concat=n={len(seq)}:v=1:a=1[v][a]")  # só o gancho
else: g.append(f"{''.join(seq)}[vz][az]concat=n={len(seq) + 1}:v=1:a=1[v][a]")
os.makedirs('out/ass', exist_ok=True)
open(f'out/ass/{p}-duplas-lado.txt', 'w').write(';\n'.join(g))
saida = f'out/still-{p}-duplas-{still}.jpg' if still else f'{d}/bruto.tmp'
extra = ['-map', '[v]', '-ss', still, '-frames:v', '1', saida, '-map', '[a]', '-f', 'null', '-'] if still else [
    '-map', '[v]', '-map', '[a]', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '18', '-g', '15', '-bf', '0',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-f', 'mp4', saida]
r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', fq, '-i', fr, '-i', masc,
                    '-/filter_complex', f'out/ass/{p}-duplas-lado.txt', *extra])
if r.returncode: print(p, 'ERRO'); sys.exit(1)
if still: print(saida); sys.exit(0)
os.replace(saida, f'{d}/bruto.mov')
# palavras do gancho (o corpo vem da transcrição do bruto novo, feita depois)
json.dump(palavras, open(f'src/projetos/{p}/duplas-gancho.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'gancho': round(G, 2), 'resto': resto}, open(f'src/projetos/{p}/duplas.json', 'w'))
print(p, 'duplas lado a lado ok; gancho até', round(G, 2), 's;', len(palavras), 'palavras no gancho')
