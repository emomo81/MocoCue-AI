import json,sys,numpy as np
from scipy.signal import butter,sosfilt,resample_poly
from scipy.io import wavfile
SR=48000; F=sys.argv[1]; ev=json.load(open(f'events-{F}.json',encoding='utf8')); D=ev['DUR']; N=int(round(D*SR)); rng=np.random.default_rng(7)
flt=lambda x,f,t,o=2: sosfilt(butter(o,f,t,fs=SR,output='sos'),x,axis=0)
hz=lambda m:440*2**((m-69)/12)
mus=np.zeros((N+SR*4,2)); fx=np.zeros((N+SR*4,2))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR); 
    if i<0 or i>=len(b): return
    x=x[:len(b)-i]; b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
def ep(m,d,v=1):
    t=np.arange(int(d*SR))/SR; f=hz(m); return v*np.sin(2*np.pi*f*t+1.3*np.exp(-t*5)*np.sin(2*np.pi*f*2*t))*np.exp(-t*1.5)*np.minimum(1,t*150)*np.minimum(1,(d-t)*20)
def pad(m,d):
    t=np.arange(int(d*SR))/SR; x=sum(((hz(m)*(1+c)*t+p)%1)*2-1 for c,p in((-.003,.1),(.002,.5),(.004,.8)))/3
    return flt(x,900,'low')*np.minimum(1,t*1.6)*np.minimum(1,(d-t)*2)
def bell(m,d=1.6): t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*hz(m)*t)+.35*np.sin(2*np.pi*hz(m)*2.76*t)*np.exp(-t*6))*np.exp(-t*3.6)*np.minimum(1,t*400)
def noise(d): return rng.standard_normal(int(d*SR))
def kick(): t=np.arange(int(.3*SR))/SR; return np.sin(2*np.pi*(48*t+6.5*(1-np.exp(-t*32))))*np.exp(-t*13)
def snap(): x=noise(.16); t=np.arange(len(x))/SR; return flt(x,[1200,5200],'band')*np.exp(-t*34)
def hat(): x=noise(.06); t=np.arange(len(x))/SR; return flt(x,7500,'high')*np.exp(-t*85)
bpm={'guide':92,'ad':104}[F]; B=60/bpm; prog=[[53,60,64,67],[52,59,62,67],[50,57,60,65],[55,58,62,65]] if F=='guide' else [[57,60,64,67],[53,60,64,69],[48,60,64,67],[55,59,62,69]]
endT=ev['SC'][-1][1]; drums0=ev['SC'][1][1]; bar=4*B; k=0; t=0.
while t<D-.3:
    ch=prog[k%4]; last=t>=endT-.01; d=min(bar,D-t)
    for i,m in enumerate(ch): put(mus,pad(m,d+.25),t,.05,(-.5,.5,-.2,.3)[i])
    for h in (0,1.5,2.5) if k%2==0 else (0,1.5,3): [put(mus,ep(m+12,min(1.5,D-t)),t+h*B+.008*i,.05,(-.3,.3,-.1,.1)[i]) for i,m in enumerate(ch)]
    for h in (0,1.5,2): x=ep(ch[0]-12 if ch[0]>50 else ch[0],B*.9); put(mus,x,t+h*B,.15)
    for j,o in enumerate((0,2,1,3,2,3,1,2)): put(mus,ep(ch[o]+24,.5),t+j*B/2,.022,.5*(-1)**j)
    for b in range(4):
        T=t+b*B
        if T<drums0-.05 or T>=D-1.6: continue
        if b in(0,2): put(mus,kick(),T,.3)
        if b in(1,3): put(mus,snap(),T,.16)
        for s in(0,.56): put(mus,hat(),T+s*B,.035,.3)
    t+=bar;k+=1
def sfx(ty,t):
    if ty=='click': x=noise(.03); n=np.arange(len(x))/SR; put(fx,flt(x,[1500,6000],'band')*np.exp(-n*260),t,.55); n=np.arange(int(.05*SR))/SR; put(fx,np.sin(2*np.pi*240*n)*np.exp(-n*90),t,.2)
    elif ty in('key','scratch'):
        x=noise(.05 if ty=='scratch' else .025); n=np.arange(len(x))/SR; put(fx,flt(x,[2500,7000] if ty=='scratch' else [900,4200],'band')*np.exp(-n*(70 if ty=='scratch' else 220)),t,.1 if ty=='scratch' else .26,rng.uniform(-.2,.2))
    elif ty=='whoosh': x=noise(.45); n=np.linspace(0,1,len(x)); put(fx,flt(x,[500,3200],'band')*np.sin(np.pi*n)**2,t-.15 if t>.15 else t,.14)
    elif ty=='cut' and t>0: x=noise(.3); n=np.linspace(0,1,len(x)); put(fx,flt(x,[400,2200],'band')*np.sin(np.pi*n)**2,t-.1,.07)
    elif ty=='tick': put(fx,bell(84,.3),t,.05)
    elif ty=='pop': n=np.arange(int(.12*SR))/SR; put(fx,np.sin(2*np.pi*(420*n+900*n*n))*np.exp(-n*32),t,.2)
    elif ty=='shutter':
        for o in(0,.07): x=noise(.04); n=np.arange(len(x))/SR; put(fx,flt(x,[1000,8000],'band')*np.exp(-n*120),t+o,.45)
    elif ty in('chime','hit'):
        for i,m in enumerate((72,76,79,84)): put(fx,bell(m),t+i*.07,.075,(-.4,.4,-.2,.2)[i])
        if ty=='hit': put(fx,kick(),t,.45)
for e in ev['EVENTS']: sfx(e['type'],e['t'])
mus=mus[:N];fx=fx[:N]
vo=np.zeros(N); act=np.zeros(N,bool)
for L in ev['VO']:
    _,x=wavfile.read(f"vo/{F}_{L['i']:02d}.wav"); x=x/32768.; i=int(L['start']*SR); x=x[:N-i]; vo[i:i+len(x)]+=x; act[max(0,i-int(.1*SR)):i+len(x)]=True
vo=flt(vo,70,'high')
# duck: smooth gate, fast down / slow up
g=act[::480].astype(float); e=np.zeros(len(g)); c=0
for i,a in enumerate(g): c+=(a-c)*(1-np.exp(-.01/(.06 if a>c else .35))); e[i]=c
duck=10**(-7*np.interp(np.arange(N),np.arange(len(g))*480,e)/20)
mus*=duck[:,None]
rms=lambda x:np.sqrt(np.mean(x**2)); vo*=.12/rms(vo[act]); mus*=(.12*10**(-15/20))/rms(mus[act].mean(1)); fx*=.5
m=mus+fx+vo[:,None]; n=int(.5*SR); m[-n:]*=np.linspace(1,0,n)[:,None]**1.5
def kw(x): # BS.1770 K-weighting at 48k
    a=sosfilt([[1.53512485958697,-2.69169618940638,1.19839281085285,1,-1.69065929318241,.73248077421585]],x,axis=0); return sosfilt([[1,-2,1,1,-1.99004745483398,.99007225036621]],a,axis=0)
def lufs(x):
    y=kw(x);w=int(.4*SR);h=w//4; p=np.array([np.sum(np.mean(y[i:i+w]**2,0)) for i in range(0,len(y)-w,h)]); l=-.691+10*np.log10(p+1e-12); q=p[l>-70]; r=-.691+10*np.log10(q.mean())-10; return -.691+10*np.log10(p[l>r].mean())
from scipy.ndimage import minimum_filter1d,uniform_filter1d
def limit(x,c=10**(-3/20)):
    pk=np.max(np.abs(resample_poly(x,4,1,axis=0)).reshape(len(x),4,2),axis=(1,2)); gr=np.minimum(1,c/np.maximum(pk,1e-9)); return x*uniform_filter1d(minimum_filter1d(gr,481),241)[:,None]
y=m
for _ in range(4): y=limit(m:=m*10**((-14-lufs(y))/20)) if _ else limit(m*10**((-14-lufs(m))/20)) 
print(F,'LUFS',round(lufs(y),2),'peak',round(20*np.log10(np.abs(y).max()),2),'dur',len(y)/SR)
wavfile.write(f'out/{F}.wav',SR,(y*32767).astype(np.int16))
