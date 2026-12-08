import re,os,sys,json,subprocess,urllib.request,urllib.parse,glob,time
lote=sys.argv[1]; d=f'entrada/lote{lote}/refs'; os.makedirs(d,exist_ok=True)
mapa={}
try: mapa=json.load(open(f'{d}/mapa.json',encoding='utf8'))
except Exception: pass
for f in glob.glob(f'entrada/lote{lote}/ficha-*.txt'):
    p=os.path.basename(f)[6:-4]; t=open(f,encoding='utf8').read()
    links=re.findall(r'\]\((https?://[^)\s]+)\)',t)+re.findall(r'(?<![\](])(https?://(?:vt|vm)\.tiktok\.com/\w+/?)',t)
    for u in links:
        u=u.replace('http://www.tiktok','https://www.tiktok')
        if 'docs.google' in u: continue
        m=mapa.setdefault(u,{'projetos':[],'arquivo':None})
        if p not in m['projetos']: m['projetos'].append(p)
for k,(u,m) in enumerate(mapa.items()):
    if m['arquivo'] and os.path.exists(m['arquivo']): continue
    try:
        if 'drive.google' in u:
            i=re.search(r'/d/([\w-]+)',u).group(1); sub=f'{d}/drive-{i[:8]}'; os.makedirs(sub,exist_ok=True)
            subprocess.run(['node','scripts/baixar-drive.mjs',u,sub],capture_output=True,timeout=300)
            fs=[x for x in os.listdir(sub)]; m['arquivo']=f'{sub}/{fs[0]}' if fs else None
        elif 'tiktok' in u:
            r=urllib.request.urlopen(urllib.request.Request('https://www.tikwm.com/api/?hd=1&url='+urllib.parse.quote(u,safe=''),headers={'User-Agent':'Mozilla/5.0'}),timeout=60)
            j=json.load(r); v=j['data'].get('hdplay') or j['data']['play']
            if v.startswith('/'): v='https://www.tikwm.com'+v
            out=f'{d}/tt-{j["data"]["id"]}.mp4'
            with urllib.request.urlopen(urllib.request.Request(v,headers={'User-Agent':'Mozilla/5.0'}),timeout=120) as r2: open(out,'wb').write(r2.read())
            m['arquivo']=out; time.sleep(1.2)
    except Exception as e: print('FALHOU',u,e)
    json.dump(mapa,open(f'{d}/mapa.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
for u,m in mapa.items(): print(m['arquivo'],'|',','.join(m['projetos']),'|',u)
