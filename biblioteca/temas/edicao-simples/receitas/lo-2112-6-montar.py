# scripts/montar-ads.py sem alterá-lo: a legenda de uma personagem some no corte para a outra (trocas de out/<p>-mapa.json, tempos no bruto)
import json,re,sys
arq='C:/Users/vanus/edicao-painel/scripts/montar-ads.py';src=open(arq,encoding='utf-8').read()
tr=[m['novo'][0] for m in json.load(open('C:/Users/vanus/edicao-painel/out/lo-2112-6-mapa.json'))][1:]
alvo="    fim_g = min(fim_g, max(editado(g[-1]['b']), g[-1]['ta']) + 0.5)";assert src.count(alvo)==1
src=src.replace(alvo,alvo+f"\n    for _s in {tr}:\n        _e = editado(_s)\n        if g[-1]['ta'] < _e < fim_g: fim_g = _e - 0.05")
sys.argv=[arq,'lo-2112-6']+sys.argv[1:]
exec(compile(src,arq,'exec'),{'__file__':arq,'__name__':'__main__'})
