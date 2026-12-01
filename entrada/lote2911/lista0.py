import os,re,sys
R='G:/.shortcut-targets-by-id/1wd5aD4PLLcLaBC4yBvvauHS2cM1YVbW0/CONTAS(FELIPE EDITAR)'
P={'Vanessa Aranha':'v','Letícia':'le-','LIVIA':'li-','Fernanda':'fe-','Lorena':'lo-'}
out=[]
for cr,pre in P.items():
  for dp,_,fs in os.walk(os.path.join(R,cr)):
    if 'EDITADOS' in dp.upper(): continue
    for f in fs:
      if not re.search(r'\.(mp4|mov)$',f,re.I): continue
      c=os.path.relpath(os.path.join(dp,f),R).replace(os.sep,'/')
      m=re.search(r'(\d\d)[ ./](\d\d)[^/]*?(?:AD|ad)\s*0?(\d)(?:-(\d))?',f) if cr!='Lorena' else None
      if cr=='Lorena': d,mo,n=re.search(r'(\d\d)\.(\d\d) (\d)\.mp4$',f,re.I).groups(); nome=f'lo-{d}{mo}-{n}'
      elif cr=='LIVIA': d,mo,n=re.search(r'(\d\d) (\d\d) (\d\d)\.mp4$',f,re.I).groups(); nome=f'li-{d}{mo}-{n}'
      elif cr=='Fernanda': d,mo=re.search(r'(\d\d) (\d\d)/',c).groups(); n=re.search(r'AD0?(\d)',f).group(1); nome=f'fe-{d}{mo}-ad0{n}'
      else:
        d,mo,n,parte=m.groups(); nome=f'{pre}{d}{mo}-ad0{n}'+(f'-{parte}' if parte else '')
      out.append((nome,c))
out.sort()
open('entrada/lote2911/lista.tsv','w',encoding='utf8',newline=chr(10)).write(''.join(f'{a}\t{b}\n' for a,b in out))
for a,b in out: print(a,b)
print(len(out))
