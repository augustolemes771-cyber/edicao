# uso: bash stills.sh <config> <tag> t1 t2 ...
cfg=$1; tag=$2; shift 2; ins=""; fil=""; n=0; lab=""
for t in "$@"; do python scripts/duplas-lado.py $cfg --still $t >/dev/null || echo erro $t; mv out/still-fe-2311-ad04-duplas-$t.jpg out/still-fe-2311-ad04-$tag-$t.jpg; ins="$ins -i out/still-fe-2311-ad04-$tag-$t.jpg"; fil="$fil[$n]scale=240:-1[s$n];"; lab="$lab[s$n]"; n=$((n+1)); done
ffmpeg -v error -y $ins -filter_complex "${fil}${lab}hstack=$n" out/still-fe-2311-ad04-$tag.jpg
