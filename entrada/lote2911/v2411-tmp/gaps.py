import subprocess,sys,numpy as np
f,ini,fim=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); thr=float(sys.argv[4])
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(ini),'-t',str(fim-ini),'-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.int16).astype(float)/32768; h=400
n=len(a)//h
db=np.array([20*np.log10(np.sqrt(np.mean(a[i*h:(i+1)*h]**2))+1e-9) for i in range(n)])
s=None
for i in range(n+1):
    low = i<n and db[i]<thr
    if low and s is None:s=i
    if not low and s is not None:
        if (i-s)*0.025>=0.08:print('pausa %.3f-%.3f (%.2f) min %.0f'%(ini+s*0.025,ini+i*0.025,(i-s)*0.025,db[s:i].min()))
        s=None
