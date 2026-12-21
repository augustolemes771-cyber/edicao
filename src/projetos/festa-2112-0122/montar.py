"""Monta o vídeo do DJ (~60 s): cortes na batida, som das próprias filmagens.
Uma etapa de ffmpeg por vez, prioridade baixa e 4 threads (a Sala de Controle precisa continuar fluida).
Uso: python src/projetos/festa-2112-0122/montar.py  ->  public/projetos/festa-2112-0122/video.mp4
"""
import pathlib, subprocess, numpy as np

RAIZ = pathlib.Path(__file__).resolve().parents[3]
PUB = RAIZ / 'public/projetos/festa-2112-0122'
CLIPES, TMP = PUB / 'clipes', PUB / 'tmp'
TMP.mkdir(exist_ok=True)
FPS = 30
BX = subprocess.BELOW_NORMAL_PRIORITY_CLASS

# Cada bloco: som contínuo de um clipe (o do paredão) e os planos por cima: (clipe, início, batidas).
# 'S' no lugar do início = plano do próprio clipe do som, em sincronia.
BLOCOS = [
    dict(som=('1856', 26.0), seg=19.0, texto='SENTE O GRAVE', planos=[
        ('1861', 0.3, 4), ('1856', 16.2, 2), ('1856', 0.6, 2), ('1858', 8.0, 2), ('1856', 6.0, 2), ('1851', 2.0, 2),
        ('1856', 28.2, 2), ('1852', 2.4, 2), ('1858', 12.2, 2), ('1856', 22.4, 2), ('1851', 8.2, 2), ('1856', 14.2, 2),
        ('1858', 0.4, 2), ('1856', 30.2, 2), ('1856', 4.2, 2), ('1858', 10.0, 2)]),
    dict(som=('1860', 60.0), seg=20.0, texto='A NOITE É NOSSA', planos=[
        ('1860', 62.2, 2), ('1860', 86.2, 2), ('1860', 56.2, 2), ('1860', 6.2, 2), ('1860', 64.2, 1), ('1860', 66.2, 1),
        ('1860', 90.2, 2), ('1852', 14.2, 2), ('1860', 8.4, 2), ('1852', 4.2, 2), ('1860', 92.2, 2), ('1859', 4.6, 2),
        ('1860', 34.2, 2), ('1851', 20.2, 2), ('1860', 94.2, 1), ('1860', 74.2, 1), ('1852', 18.2, 2), ('1860', 88.2, 2),
        ('1860', 68.2, 1), ('1860', 62.8, 1), ('1860', 12.2, 2)]),
    dict(som=('1863', 14.0), seg=21.0, texto='VEM PRA FESTA', planos=[
        ('1863', 'S', 4), ('1865', 0.4, 2), ('1861', 2.6, 2), ('1863', 'S', 2), ('1864', 1.6, 2), ('1858', 28.0, 1),
        ('1856', 34.2, 1), ('1863', 'S', 4), ('1865', 2.2, 2), ('1860', 86.8, 2), ('1864', 5.0, 2), ('1856', 26.4, 1),
        ('1856', 32.2, 1), ('1863', 'S', 99)]),
]


def roda(args, **kw):
    return subprocess.run(args, check=True, creationflags=BX, **kw)


def clipe(n):
    return str(CLIPES / f'IMG_{n}.mp4')


def batida(n, ini, seg):
    """(período, deslocamento da 1a batida) do trecho, por autocorrelação dos ataques graves."""
    r = roda(['ffmpeg', '-v', 'error', '-ss', str(ini), '-t', str(seg), '-i', clipe(n), '-af', 'lowpass=f=180',
              '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], stdout=subprocess.PIPE)
    a = np.frombuffer(r.stdout, np.float32)
    passo = 80  # 10 ms
    e = np.array([np.sqrt(np.mean(a[i:i + 320] ** 2)) for i in range(0, len(a) - 320, passo)])
    atq = np.maximum(np.diff(e), 0)
    t = np.arange(len(atq))

    def nota(p):  # soma dos ataques numa grade de período p (em passos de 10 ms), melhor fase
        fases = np.arange(0, p, 1.0)
        v = [np.interp(np.arange(f, len(atq) - 1, p), t, atq).mean() for f in fases]
        i = int(np.argmax(v))
        return v[i], fases[i]

    periodos = np.arange(6000 / 140, 6000 / 115, 0.05)  # 115 a 140 bpm
    notas = [nota(p) for p in periodos]
    i = int(np.argmax([x[0] for x in notas]))
    return periodos[i] / 100, notas[i][1] / 100


segmentos, audios, marcas, t_total = [], [], [], 0.0
for b, bloco in enumerate(BLOCOS):
    n_som, ini = bloco['som']
    per, fase = batida(n_som, ini, bloco['seg'])
    ini += fase
    batidas = int(round(bloco['seg'] / per))
    print(f'bloco {b + 1}: {60 / per:.1f} bpm, {batidas} batidas', flush=True)
    quadro0, usadas, ultimo = round(t_total * FPS), 0, False
    for k, (n, onde, q) in enumerate(bloco['planos']):
        if usadas >= batidas:
            break
        q = min(q, batidas - usadas)
        if k == len(bloco['planos']) - 1:
            q = batidas - usadas
        f0 = round((t_total + usadas * per) * FPS)
        f1 = round((t_total + (usadas + q) * per) * FPS)
        quadros = f1 - f0
        ss = ini + usadas * per if onde == 'S' else onde
        novo = k == 0  # início de bloco: clarão e tremida
        forte = novo or q == 1
        z = f"1+{0.16 if novo else 0.09}*exp(-on/{5 if novo else 3.5})+0.0009*on"
        treme = f"+{22 if novo else 10}*sin(on*2.3)*exp(-on/5)" if forte else ''
        vf = (f"zoompan=z='{z}':x='iw/2-iw/zoom/2{treme}':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps={FPS},"
              f"eq=contrast=1.06:saturation=1.18")
        if novo and b:
            vf += ',fade=t=in:st=0:d=0.22:color=white'
        arq = TMP / f's{len(segmentos):02d}.mp4'
        roda(['ffmpeg', '-v', 'error', '-y', '-threads', '4', '-filter_threads', '4', '-ss', f'{ss:.3f}', '-i', clipe(n),
              '-an', '-vf', vf, '-frames:v', str(quadros), '-c:v', 'h264_nvenc', '-preset', 'p4', '-cq', '20', '-b:v', '0',
              '-pix_fmt', 'yuv420p', str(arq)])
        segmentos.append(arq)
        usadas += q
    dur = (round((t_total + batidas * per) * FPS) - quadro0) / FPS
    wav = TMP / f'a{b}.wav'
    roda(['ffmpeg', '-v', 'error', '-y', '-ss', f'{ini:.3f}', '-i', clipe(n_som), '-t', f'{dur:.4f}', '-vn', '-af',
          f'loudnorm=I=-12:TP=-1.5:LRA=9,aresample=48000,apad,atrim=0:{dur:.4f},afade=t=in:d=0.03,afade=t=out:st={dur - 0.04:.3f}:d=0.04',
          '-ac', '2', str(wav)])
    audios.append(wav)
    marcas.append((t_total, dur, per, bloco['texto']))
    t_total += dur
    print(f'bloco {b + 1} pronto ({dur:.1f} s)', flush=True)


def hms(t):
    return f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'


POP = r'{\fscx135\fscy135\t(0,140,\fscx100\fscy100)\fad(40,120)}'
ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1080', 'PlayResY: 1920', '', '[V4+ Styles]',
       'Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Italic,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV',
       'Style: T,Arial Black,108,&H00FFFFFF,&H00A0107A,&H80000000,-1,-1,1,6,4,2,60,60,430', '', '[Events]',
       'Format: Layer,Start,End,Style,Text']
for i, (t0, dur, per, texto) in enumerate(marcas):
    ult = i == len(marcas) - 1
    a = t0 + dur - 8 * per if ult else t0 + 4 * per
    z = t0 + dur if ult else a + 6 * per
    ass.append(f'Dialogue: 0,{hms(a)},{hms(z)},T,{POP}{texto}')
(TMP / 'texto.ass').write_text('\n'.join(ass), encoding='utf-8')

(TMP / 'v.txt').write_text(''.join(f"file '{s.name}'\n" for s in segmentos))
(TMP / 'a.txt').write_text(''.join(f"file '{s.name}'\n" for s in audios))
roda(['ffmpeg', '-v', 'error', '-y', '-threads', '4', '-filter_threads', '4', '-f', 'concat', '-safe', '0', '-i', 'v.txt',
      '-f', 'concat', '-safe', '0', '-i', 'a.txt', '-vf', f'ass=texto.ass,fade=t=out:st={t_total - 0.5:.2f}:d=0.5',
      '-af', f'afade=t=out:st={t_total - 0.8:.2f}:d=0.8', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '21', '-b:v', '0',
      '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', str(PUB / 'video.mp4')], cwd=TMP)
print(f'pronto: {t_total:.1f} s, {len(segmentos)} planos')
