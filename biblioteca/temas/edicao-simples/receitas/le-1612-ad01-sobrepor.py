# Sobrepõe o PNG transparente do produto (B-roll "sem fundo") no final-base do montar-ads -> final.
# Tempos dos intervalos no BRUTO; convertidos para o final pelos trechos (out/ass/<p>-trechos.json) e pela velocidade.
# Uso: python out/le-1612-ad01-sobrepor.py <projeto> <png> <x> <y> <largura> <de1:ate1> [de2:ate2 ...]   (ate=fim -> até o fim)
# Regra 12/12: overlay=...:shortest=1 + -t <duração da base>, nunca -shortest com -loop 1.
import json, subprocess, sys
R = 'C:/Users/vanus/edicao-painel'
proj, png, x, y, lw = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
tr = json.load(open(f'{R}/out/ass/{proj}-trechos.json'))
vel = json.load(open(f'{R}/src/projetos/{proj}/plano-ad.json', encoding='utf8')).get('velocidade', 1.1)
base = f'{R}/out/{proj}-final-base.mp4'
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', base], capture_output=True, text=True).stdout)
def final(t):
    acc = 0.0
    for a, b in tr:
        if t < a: return acc / vel
        if t <= b: return (acc + t - a) / vel
        acc += b - a
    return acc / vel
en = []
for it in sys.argv[6:]:
    a, b = it.split(':')
    fa = final(float(a)); fb = dur + 1 if b == 'fim' else final(float(b))
    en.append(f'between(t,{fa:.3f},{fb:.3f})'); print(f'{it} -> final {fa:.3f}-{fb:.3f}')
flt = f"[1:v]scale={lw}:-1,format=rgba[p];[0:v][p]overlay={x}:{y}:enable='{'+'.join(en)}':shortest=1[v]"
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', base, '-loop', '1', '-i', png, '-filter_complex', flt, '-map', '[v]', '-map', '0:a',
                    '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '20', '-b:v', '0', '-c:a', 'copy', '-t', f'{dur:.3f}', '-r', '30',
                    '-movflags', '+faststart', f'{R}/out/{proj}-final.mp4'])
print('ok' if r.returncode == 0 else 'ERRO', f'{R}/out/{proj}-final.mp4')
