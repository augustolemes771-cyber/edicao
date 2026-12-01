# Assim que cada vídeo termina de copiar: converte se a taxa for variável (NVENC, até 4 por vez) e transcreve (Whisper turbo na placa, 3 por vez).
cd /c/Users/vanus/edicao-painel
L=entrada/lote2911
conv(){ p=$1; d=public/projetos/$p
  fr=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate,avg_frame_rate -of csv=p=0 $d/bruto.mov | head -1)
  r=${fr%%,*}; a=${fr##*,}
  tr=$(ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of csv=p=0 $d/bruto.mov | head -1)
  ok=$(python -c "r=eval('$r');a=eval('$a');print(int(abs(r-a)<0.05 and abs(r-30)<0.05))")
  case "$tr" in arib-std-b67|smpte2084) ok=0; vf="fps=30,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p";; *) vf="fps=30,format=yuv420p";; esac
  if [ "$ok" != 1 ]; then
    [ -s $d/bruto-original.mov ] || mv $d/bruto.mov $d/bruto-original.mov
    ffmpeg -v error -y -i $d/bruto-original.mov -vf "$vf" -c:v h264_nvenc -preset p4 -cq 19 -g 15 -bf 0 -c:a aac -b:a 192k -ar 48000 $d/bruto.tmp.mp4
    mv $d/bruto.tmp.mp4 $d/bruto.mov; echo "$p convertido ($fr $tr)"
  else echo "$p cfr"; fi
  touch $d/.convertido; }
export -f conv
feito=" "
while :; do
  pend=0; novos=""
  for p in $(cut -f1 $L/lista.tsv); do
    case "$feito" in *" $p "*) continue;; esac
    pend=1; [ -s public/projetos/$p/bruto.mov ] || continue
    novos="$novos $p"; feito="$feito$p "
  done
  if [ -n "$novos" ]; then
    printf '%s\n' $novos | xargs -P 4 -I{} bash -c 'conv {}'
    node scripts/fila-transcricao.mjs $novos --paralelo 3 --porjob 2 --limite 0.92 2>&1 | grep -v começou
  fi
  [ $pend = 0 ] && break
  sleep 10
done
echo FIM
