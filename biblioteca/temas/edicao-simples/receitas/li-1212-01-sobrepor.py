# B-roll do pote SEM FUNDO flutuando (PNG com alfa) por cima de out/<p>-final-base.mp4 -> out/<p>-final.mp4.
# Uso (pela fila da placa): python scripts/gpu-vez.py -- python out/li-1212-01-sobrepor.py <p> <de_bruto> <segundos_final> <x> <y> <largura>
import sys, json, subprocess
p, de_b, dur, X, Y, L = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
tr = json.load(open(f'out/ass/{p}-trechos.json'))
vel = json.load(open(f'src/projetos/{p}/plano-ad.json', encoding='utf8')).get('velocidade', 1.1)
acc = 0.0
for a, b in tr:
    if a <= de_b <= b: acc += de_b - a; break
    if b < de_b: acc += b - a
t0 = round(acc / vel, 3); t1 = round(t0 + dur, 3)
base = f'out/{p}-final-base.mp4'
D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', base], capture_output=True, text=True).stdout)
png = f'public/projetos/{p}/produto-flutuando.png'
fc = (f"[1:v]scale={L}:-1,format=rgba,fade=t=in:st={t0}:d=0.25:alpha=1,fade=t=out:st={t1 - 0.25}:d=0.25:alpha=1[pr];"
      f"[0:v][pr]overlay=x={X}:y='{Y}+14*sin(2*PI*(t-{t0})/1.8)':enable='between(t,{t0},{t1})':shortest=1:format=auto,format=yuv420p[v]")
cmd = ['ffmpeg', '-v', 'error', '-y', '-i', base, '-loop', '1', '-framerate', '30', '-i', png, '-filter_complex', fc,
       '-map', '[v]', '-map', '0:a', '-c:v', 'h264_nvenc', '-preset', 'p5', '-cq', '20', '-b:v', '0', '-r', '30', '-c:a', 'copy',
       '-t', f'{D:.3f}', '-movflags', '+faststart', f'out/{p}-final.mp4']
print('produto', t0, '->', t1, 's do final; base', D)
subprocess.run(cmd, check=True)
