# python voices.py <model folder> <work folder>: says every line in scripts.py. Needs: pip install kokoro-onnx soundfile
import sys,os,json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from scripts import *
dl,out=sys.argv[1:3];part=int(sys.argv[3]) if len(sys.argv)>3 else 0;of=int(sys.argv[4]) if len(sys.argv)>4 else 1
os.makedirs(out,exist_ok=True);k=Kokoro(dl+'/kokoro-v1.0.int8.onnx',dl+'/voices-v1.0.bin');J=[]
for s,q in DJ.items():
    v=q['v']
    for t in('id','dj'):J+=[(f'{s}-{t}{i}',[(*v,x)]) for i,x in enumerate(q[t])]
    for t in('wx','tm'):J+=[(f'{s}-{t}-{n}',[(*v,x)]) for n,x in q[t].items()]
J+=[('ad-'+n,l) for n,l in ADS.items()]+[(f'talk-t{i}',l) for i,l in enumerate(TALK)]+[(f'talk-id{i}',[(H,1.03,x)]) for i,x in enumerate(TALKID)]
for i,(n,l) in enumerate(J):
    f=f'{out}/{n}.wav'
    if i%of!=part or os.path.exists(f):continue
    a=[]
    for v,sp,x in l:
        w,sr=k.create(x,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us');a+=[w,np.zeros(int(sr*.22))]
    sf.write(f,np.concatenate(a[:-1]),sr)
