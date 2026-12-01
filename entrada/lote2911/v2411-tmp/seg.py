import subprocess,sys,numpy as np
f,ini,fim=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); thr=float(sys.argv[4]) if len(sys.argv)>4 else -42
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(ini),'-t',str(fim-ini),'-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.int16).astype(float)/32768
h=800
n=len(a)//h
db=[20*np.log10(np.sqrt(np.mean(a[i*h:(i+1)*h]**2))+1e-9) for i in range(n)]
on=[d>thr for d in db]
segs=[];s=None
for i,o in enumerate(on):
    if o and s is None:s=i
    if not o and s is not None:
        segs.append([s,i]);s=None
if s is not None:segs.append([s,n])
# merge gaps < 0.35s
m=[]
for s,e in segs:
    if m and (s-m[-1][1])*0.05<0.35:m[-1][1]=e
    else:m.append([s,e])
for s,e in m:
    if (e-s)*0.05>0.15:print('%.2f-%.2f (%.2f) pico %.0f'%(ini+s*0.05,ini+e*0.05,(e-s)*0.05,max(db[s:e])))
