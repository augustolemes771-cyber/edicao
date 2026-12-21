# Monta o vídeo base do aftermovie (cortes na grade de 135 BPM) e a lista de cortes que as peças leem.
# Uso: python src/projetos/festa-2112-0122/montar.py   (áudio do mix entra depois, por mix.py)
import json, os, re, subprocess, sys
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
P = os.path.dirname(os.path.abspath(__file__))
TMP = os.path.join(RAIZ, 'out/gusta/seg'); os.makedirs(TMP, exist_ok=True)
DEST = os.path.join(RAIZ, 'public/projetos/festa-2112-0122'); os.makedirs(DEST, exist_ok=True)
plano = json.load(open(os.path.join(P, 'plano.json'), encoding='utf-8'))
BPM, FPS = plano['bpm'], 30
q = lambda b: round(b * 60 / BPM * FPS)
HDR = 'libplacebo=tonemapping=bt.2390:colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv:format=yuv420p'
ENC = ['-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', '17', '-b:v', '0', '-profile:v', 'high', '-g', '15', '-bf', '0',
       '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-an', '-video_track_timescale', '30000']

def seg(nome, clipe, ini, n, vel, extra='', congela=0, grade=''):
    # n quadros de saída; consome n*vel/30 s da fonte. congela = quadros finais repetindo o último.
    sai = os.path.join(TMP, nome + '.mp4')
    tocar = n - congela
    f = f'setpts=(PTS-STARTPTS)/{vel},fps={FPS},scale=2160:3840:flags=lanczos,{HDR}{grade}{extra},tpad=stop_mode=clone:stop={congela + 3}'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{ini:.4f}', '-t', f'{tocar * vel / FPS + (0 if congela else 0.3):.4f}',
                        '-i', os.path.join(RAIZ, 'entrada/gusta', clipe + '.MOV'), '-vf', f, '-frames:v', str(n), *ENC, sai])
    assert r.returncode == 0, nome
    return sai

def zoom(txt, b, n):
    v = [float(x.replace(',', '.')) for x in re.findall(r'\b\d,\d\d\b', txt)] or [1.0]
    m = re.search(r'(?:punch|jump-cut) para.*?na batida (\d+(?:,\d+)?)', txt)
    if m:
        return {'tipo': 'punch', 'z0': v[0], 'z1': v[1], 'em': (q(float(m[1].replace(',', '.'))) - q(b)) / FPS}
    if txt.startswith('degraus') or txt.startswith('saltos'):
        return {'tipo': 'degraus', 'z': v}
    return {'tipo': 'linear', 'z0': v[0], 'z1': v[-1]}

b, pos, cortes, partes = 0.0, [], [], {}
for c in plano['cortes']:
    pos.append(b); b += c['batidas']
total = b
# por clipe (o maior primeiro): libera a cópia local assim que os cortes dele ficam prontos (disco cheio; original no Drive)
ordem = sorted(range(len(pos)), key=lambda i: (plano['cortes'][i]['clipe'] != 'IMG_1860', plano['cortes'][i]['clipe'], i))
for k, i in enumerate(ordem):
    c, b, arquivos = plano['cortes'][i], pos[i], []
    n = q(b + c['batidas']) - q(b)
    nome, ini, vel = f'{i:03d}', c['fonte_ini'], c['velocidade']
    # planos de pista: clarear e tirar ruído (indicado no plano)
    ev = re.search(r'\+(0,\d) ?(?:a \+0,7 )?EV', c['efeitos'])
    grade = f',eq=gamma={1 + float(ev[1].replace(",", ".")) * 0.45:.2f},hqdn3d=2:1.5:3:3' if ev else ''
    e = c['efeitos'] + ' ' + c['transicao']
    if b == 3.0:  # rewind: metade para a frente, metade ao contrário
        h = n // 2
        arquivos += [seg(nome + 'a', c['clipe'], ini, n - h, vel, grade=grade), seg(nome + 'b', c['clipe'], ini, h, vel, extra=',reverse', grade=grade)]
    elif b == 15.0:  # vácuo: congela na metade
        arquivos.append(seg(nome, c['clipe'], ini, n, vel, congela=n - (q(15.5) - q(15.0)), grade=grade))
    elif b == 87.0:  # stutter: o mesmo trecho duas vezes
        h = n // 2
        arquivos += [seg(nome + 'a', c['clipe'], ini, h, vel, grade=grade), seg(nome + 'b', c['clipe'], ini, n - h, vel, grade=grade)]
    else:
        arquivos.append(seg(nome, c['clipe'], ini, n, vel, grade=grade))
    cortes.append({'i': i, 'batida': b, 'batidas': c['batidas'], 'q0': q(b), 'q1': q(b + c['batidas']), 'clipe': c['clipe'], 'fonte': ini,
                   'vel': vel, 'foco': [c['foco_x'], c['foco_y']], 'zoom': zoom(c['zoom'], b, n), 'transicao': c['transicao'],
                   'efeitos': c['efeitos'], 'secao': c['secao'], 'zoomTexto': c['zoom']})
    partes[i] = arquivos
    prox = plano['cortes'][ordem[k + 1]]['clipe'] if k + 1 < len(ordem) else None
    if os.environ.get('APAGAR') and prox != c['clipe']:
        os.remove(os.path.join(RAIZ, 'entrada/gusta', c['clipe'] + '.MOV')); print('pronto', c['clipe'], flush=True)
cortes.sort(key=lambda x: x['i'])
arquivos = [a for i in range(len(pos)) for a in partes[i]]
b = total
lista = os.path.join(TMP, 'lista.txt')
open(lista, 'w').write(''.join(f"file '{a.replace(os.sep, '/')}'\n" for a in arquivos))
json.dump({'bpm': BPM, 'fps': FPS, 'quadros': q(b), 'drops': [0, 16, 40, 52, 88], 'cortes': cortes},
          open(os.path.join(P, 'cortes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# vídeo com o áudio atual (mix.wav se já existir; senão silêncio)
mix = os.path.join(RAIZ, 'out/gusta/mix.wav')
aud = ['-i', mix] if os.path.exists(mix) else ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, *aud, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                '-c:a', 'aac', '-b:a', '320k', '-t', f'{q(b) / FPS:.4f}', '-movflags', '+faststart', os.path.join(DEST, 'video.mp4')], check=True)
for a in arquivos: os.remove(a)
print('quadros', q(b))
