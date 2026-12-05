# -*- coding: utf-8 -*-
"""Refaz public/projetos/al-1311-ad03/bruto.mov trocando os 45 quadros CONGELADOS (depois de "Tá soltando pum podre?")
por IMAGEM EM MOVIMENTO, sem mexer no áudio nem na duração.

Regra de 02/12: imagem parada durante efeito sonoro é defeito (usar câmera lenta do trecho vizinho).

Como está o bruto congelado (2ª rodada da auditoria): vídeo = bruto-sem-pausa quadros 0-64, quadro 64 repetido 45x,
quadros 65+; áudio = sem-pausa deslocado +0,1017 s com 1,500 s de silêncio digital em 2,1667 s (quadro 65).
"podre?" acaba em ~1,99 s do bruto; a fala seguinte ("Tá com CC") volta em 4,12 s do bruto = quadro 78,6 do sem-pausa.
Nos quadros 61-71 do sem-pausa a mão cai e volta borrada (câmera lenta disso vira borrão); nos 72-78 ela está com a mão
firme no peito, inclinando-se para a câmera, calada. Então:
  saída = sem-pausa 0-71 (normal) + câmera lenta (interpolação de movimento) dos quadros 72-78,9 esticados em 52 quadros
          + sem-pausa 79+ (normal).  65 quadros antes do corte original + 45 inseridos = 72 + 52 - 79: a fala "Tá" volta no
          quadro de saída 124 = 4,133 s, exatamente onde o áudio a tem. Total 5868 quadros, igual ao bruto congelado.
  zoom 1,00 -> 1,06 (suave) ao longo da câmera lenta e volta a 1,00 nos 15 quadros seguintes (sem corte).
  áudio: copiado do bruto congelado (stream copy), nada muda de sincronia.
Uso: python entrada/reeditar0212/camera-lenta-al-1311-ad03.py [--so-trecho saida.mov]
"""
import os, shutil, subprocess, sys

P = 'public/projetos/al-1311-ad03'
SP = f'{P}/bruto-sem-pausa.mov'
BRUTO = f'{P}/bruto.mov'
GUARDADO = f'{P}/bruto-congelado-0212.mov'
K, FIM, N, VOLTA = 72, 79, 52, 15          # quadros do sem-pausa: lento de K até FIM (exclusivo), em N quadros; VOLTA = zoom de volta
F = N / (FIM - K)
# Rampa de velocidade: quadros 72-77 a 8,5x constante (42,5 quadros de saída) e 77-79 desacelerando de 8,5x até 1x
# (9,5 quadros), para a volta à velocidade normal não dar tranco: T(k)=8.5k (k<=5); 42.5+8.5(k-5)-1.875(k-5)^2 (5<=k<=7);
# 52+(k-7) depois. T(7)=52 = o quadro 79 cai exatamente no 1º quadro normal.
RAMPA = 'if(lte(N,5),8.5*N,if(lte(N,7),42.5+8.5*(N-5)-1.875*(N-5)*(N-5),52+(N-7)))'
INTERP = 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:search_param=48'
def zoom(expr_p, de, para):
    s = f'(3*pow({expr_p},2)-2*pow({expr_p},3))'
    z = f'({de}+({para}-{de})*{s})'
    return f"scale=w='trunc(iw*{z}/2)*2':h='trunc(ih*{z}/2)*2':eval=frame:flags=lanczos,crop=1080:1920"

so_trecho = '--so-trecho' in sys.argv
if so_trecho:
    saida = sys.argv[sys.argv.index('--so-trecho') + 1]
    ini_norm = max(0, K - 15); fim_norm = FIM + VOLTA + 15
else:
    saida = BRUTO
    ini_norm = 0; fim_norm = None
    if not os.path.exists(GUARDADO):
        shutil.move(BRUTO, GUARDADO); print('guardado', GUARDADO)
    elif os.path.exists(BRUTO):
        os.remove(BRUTO)  # rodada repetida: o guardado é o congelado original

audio_src = GUARDADO if os.path.exists(GUARDADO) else BRUTO
segD = f'[s3]trim=start_frame={FIM + VOLTA}' + (f':end_frame={fim_norm}' if fim_norm else '') + ',setpts=PTS-STARTPTS[d]'
graf = ';'.join([
    '[0:v]split=4[s0][s1][s2][s3]',
    f'[s0]trim=start_frame={ini_norm}:end_frame={K},setpts=PTS-STARTPTS[a]',
    f"[s1]trim=start_frame={K}:end_frame={FIM + 3},setpts='{RAMPA}/30/TB',{INTERP},trim=end_frame={N},setpts=N/30/TB,"
    + zoom(f'(n/{N - 1})', 1.0, 1.06) + '[b]',
    f'[s2]trim=start_frame={FIM}:end_frame={FIM + VOLTA},setpts=PTS-STARTPTS,' + zoom(f'((n+1)/{VOLTA})', 1.06, 1.0) + '[c]',
    segD,
    '[a][b][c][d]concat=n=4:v=1:a=0,setpts=N/30/TB,format=yuv420p[v]',
])
cmd = ['ffmpeg', '-v', 'error', '-stats', '-y', '-i', SP, '-i', audio_src, '-filter_complex', graf, '-map', '[v]']
if not so_trecho: cmd += ['-map', '1:a', '-c:a', 'copy']
cmd += ['-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-threads', '16', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
        '-fps_mode', 'passthrough', '-video_track_timescale', '30000', '-movflags', '+faststart', saida]
print(' '.join(cmd)); subprocess.run(cmd, check=True)
n = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames',
                    '-of', 'csv=p=0', saida], capture_output=True, text=True).stdout.strip()
print('quadros:', n, '(esperado 5868)' if not so_trecho else '')
