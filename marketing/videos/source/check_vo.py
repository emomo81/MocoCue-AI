import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-']),np.float32)
    s,_=m.transcribe(a,language='en',beam_size=1)
    print('##',f)
    for x in s: print(f'{x.start:6.1f}',x.text.strip(),flush=True)
