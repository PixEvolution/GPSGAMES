# python voices.py <model folder> <work folder> <part> <parts> <piper folder>: says every line in scripts.py. Needs: pip install kokoro-onnx soundfile, and tools/voice for the p voices
import sys,os,json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from scripts import *
dl,out=sys.argv[1:3];part=int(sys.argv[3]) if len(sys.argv)>3 else 0;of=int(sys.argv[4]) if len(sys.argv)>4 else 1
os.makedirs(out,exist_ok=True);k=Kokoro(dl+'/kokoro-v1.0.int8.onnx',dl+'/voices-v1.0.bin');J=[]
for s,q in DJ.items():
    v=q['v']
    for t in('id','dj'):J+=[(f'{s}-{t}{i}',[(*v,x)]) for i,x in enumerate(q[t])]
    for t in('wx','tm'):J+=[(f'{s}-{t}-{n}',[(*v,x)]) for n,x in q[t].items()]
    J+=[(inn(s,t),[(*v,x)]) for t,x in INTRO.get(s,{}).items()]
J+=[(f'{s}-{t}-{n}-{i+2}',[(*DJ[s]['v'],x)]) for t,Q in(('wx',WX2),('tm',TM2)) for s,l in Q.items() for i,q in enumerate(l) for n,x in q.items()]
J+=[(f'swap-t{i}',l) for i,l in enumerate(SWAP)]+[(f'swap-id{i}',[(*BE,x)]) for i,x in enumerate(SWAPID)]+[(f'haul-t{i}',l) for i,l in enumerate(HAUL)]+[(f'haul-id{i}',[(*DU,x)]) for i,x in enumerate(HAULID)]
import hashlib
# commercials: every part is read by somebody picked at random out of all the voices, and each one exists in two takes with different people
cast=lambda n,l,t:[('p'+x[0][1]+str(int(hashlib.md5(f'{n}{x[0]}{t}'.encode()).hexdigest()[:6],16)),*x[1:]) for x in l]
J+=[(f'ad-{n}{t}',cast(n,l,t)) for n,l in ADS.items() for t in('','-b')]+[(f'talk-t{i}',l) for i,l in enumerate(TALK)]+[(f'talk-id{i}',[(H,1.03,x)]) for i,x in enumerate(TALKID)]
J+=[(f'{s}-call{i}',l) for s,q in CALL.items() for i,l in enumerate(q)]
J+=[(f'loc-{i}',l) for i,l in enumerate(LOC)]
J+=[(f'gary-t{i}',l) for i,l in enumerate(GARY)]+[(f'gary-id{i}',[('af_aoede',1.03,x)]) for i,x in enumerate(GARYID)]
PD=sys.argv[5] if len(sys.argv)>5 else '';sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voice'));PM=None
def piper(v,sp,x):
    global PM
    import lib
    if PM is None:PM=lib.model(PD,'libritts')
    P=json.load(open(PD+'/plan.json'));Q=sorted((p for p in P if p['p']=='libritts' and p['wer']==0 and p['g']==v[1].upper()),key=lambda p:p['id']);w=lib.trim(lib.say(PM,x,Q[int(v[2:])*7%len(Q)]['s'],1/sp),22050);w=w/max(.02,np.sqrt((w*w).mean()))*.09
    return w
def res(w,a,b):return np.interp(np.arange(0,len(w),a/b),np.arange(len(w)),w)
def phone(w,sr):F=np.fft.rfft(w);q=np.fft.rfftfreq(len(w),1/sr);F[(q<320)|(q>3300)]=0;return np.tanh(np.fft.irfft(F,len(w))*5)*.2
for i,(n,l) in enumerate(J):
    f=f'{out}/{n}.wav'
    if i%of!=part or os.path.exists(f):continue
    a=[]
    for v,sp,x in l:
        if v[0]=='p':
            sr=24000;w=np.clip(res(piper(v,sp,x),22050,sr),-1,1);w=phone(w,sr) if n[:3]!='ad-' else w;a+=[w.astype('float32'),np.zeros(int(sr*.22))];continue
        w,sr=k.create(x,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us');a+=[w,np.zeros(int(sr*.22))]
    sf.write(f,np.concatenate(a[:-1]),sr)
