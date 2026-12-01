cd /c/Users/vanus/edicao-painel
R='G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)'
cp1(){ p=$1; c=$2; d=public/projetos/$p; mkdir -p $d; [ -s $d/bruto.mov ] && { echo "$p já"; return; }
  cp "$R/$c" $d/bruto.part && mv $d/bruto.part $d/bruto.mov && echo "COPIADO $p $(du -h $d/bruto.mov|cut -f1)"; }
export -f cp1; export R
tr '\t' '\n' < entrada/lote2911/lista.tsv | xargs -d '\n' -n 2 -P 6 bash -c 'cp1 "$0" "$1"'
echo FIM
