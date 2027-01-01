import subprocess,glob,json,os,concurrent.futures as cf
L=json.load(open('lines.json',encoding='utf8'));os.makedirs('vo',exist_ok=True)
def go(a):
    k,i=a;n=f"{k}_{i+1:02d}";tempo={'guide':1.04,'ad':1.06}[k]
    af=f"aresample=48000,atempo={tempo},highpass=f=75,equalizer=f=260:t=q:w=1.1:g=-2,equalizer=f=3400:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:knee=4:makeup=2,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.012:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.03:detection=peak,areverse,loudnorm=I=-19:TP=-1.5"
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'vo/raw/{n}.wav','-af',af,'-ar','48000','-ac','1',f'vo/{n}.wav'],check=True)
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'vo/{n}.wav']));return k,i,d
out={k:[0]*len(v) for k,v in L.items()}
with cf.ThreadPoolExecutor(4) as ex:
    for k,i,d in ex.map(go,[(k,i) for k in L for i in range(len(L[k]))]): out[k][i]=round(d,4)
json.dump(out,open('vo/dur.json','w'));print(out,{k:round(sum(v),1) for k,v in out.items()})
