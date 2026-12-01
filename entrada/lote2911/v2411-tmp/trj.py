import subprocess,sys,os,json,re
H=os.path.expanduser('~/.cache/edicao'); EXE=f'{H}/whisper-cuda-1.7.6/build/bin/whisper-cli.exe'; MOD=f'{H}/whisper.cpp/ggml-large-v3-turbo.bin'
f=sys.argv[1]
for a in sys.argv[2:]:
    s,e=map(float,a.split('-'))
    wav=f'{H}/v24-tmp.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s-0.1),'-t',str(e-s+0.3),'-i',f,'-ar','16000','-ac','1',wav],check=True)
    r=subprocess.run([EXE,'-m',MOD,'-f',wav,'-l','pt','-nt','--prompt','É... eu, eu tava, tava falando que... Não, pera.'],capture_output=True,text=True,encoding='utf8',errors='replace')
    print('%.2f-%.2f'%(s,e),'|',' '.join(r.stdout.split()))
