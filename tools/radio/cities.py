# python cities.py <model folder> <work folder> <part> <parts> : every radio host says the name of every town in cities.json, one mp3 per town with all hosts in it
# python cities.py pack <work folder> : writes ../../radio/cities.json. Needs: pip install kokoro-onnx soundfile, ffmpeg
# cities.json: [name, lat, lng, country] from GeoNames (geonames.org, CC BY 4.0), thinned out so that every place in the country has one not far away
import sys,os,json,subprocess as sp,unicodedata as U,re
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(here,'..','..','radio','c');C=json.load(open(here+'/cities.json'))
from scripts import N,R,D,H
SAY=[('nite',N,1.12,'All night long in {}.'),('low',R,.98,'Rolling slow through {}.'),('torq',D,1.06,'Hey {}! Turn it up!'),('rock','bm_lewis',1.08,'Loud and clear in {}.'),('talk',H,1.03,'On the air in {}.'),('gary','af_aoede',1.03,'{}, we are sorry in advance.')]
HERE=['your town','your part of town','neighbor','your town','your town','Everybody']
def name(n):
    n=re.sub(r'^St\.? ','Saint ',n).replace('’',"'").replace('‘','');n=n.replace('Köln','Cologne');return ''.join(c for c in U.normalize('NFD',n) if not U.combining(c)) if not n.isascii() else n
AIR='highpass=f=110,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=4:attack=5:release=90:makeup=2'
if sys.argv[1]=='pack':
    w=sys.argv[2];json.dump({'h':[s[0] for s in SAY],'c':[[c[0],c[1],c[2],json.load(open(f'{w}/{i}.json'))] for i,c in enumerate(C)],'here':json.load(open(w+'/here.json'))},open(os.path.join(out,'..','cities.json'),'w'),separators=(',',':'),ensure_ascii=False);sys.exit()
import numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
import onnxruntime as rt
dl,w,part,of=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);os.makedirs(w,exist_ok=True);os.makedirs(out,exist_ok=True)
so=rt.SessionOptions();so.intra_op_num_threads=1;so.inter_op_num_threads=1
k=Kokoro.from_session(rt.InferenceSession(dl+'/kokoro-v1.0.onnx',so,providers=['CPUExecutionProvider']),dl+'/voices-v1.0.bin')
def cut(a,sr):
    e=np.where(np.abs(a)>.012)[0];return a[max(0,e[0]-int(.03*sr)):e[-1]+int(.1*sr)] if len(e) else a
for i,c in [*enumerate(C),('here',None)]:
    if (0 if i=='here' else i)%of!=part or os.path.exists(f'{w}/{i}.json'):continue
    a=[];T=[];t=0
    for j,(s,v,q,x) in enumerate(SAY):
        y,sr=k.create(x.format(name(c[0]) if c else HERE[j]),voice=v,speed=q,lang='en-gb' if v[0]=='b' else 'en-us');y=cut(y,sr);y=y/max(.02,np.sqrt((y*y).mean()))*.1;d=len(y)/sr;T.append([round(t+.12,2),round(d+.2,2)]);a+=[np.zeros(int(.22*sr)),y,np.zeros(int(.22*sr))];t+=int(.22*sr)*2/sr+d
    f=f'{w}/{i}.wav';sf.write(f,np.clip(np.concatenate(a),-1,1),sr);sp.run(['ffmpeg','-v','fatal','-y','-i',f,'-af',AIR+',volume=2.2,alimiter=limit=.84:level=0','-ac','1','-ar','24000','-map_metadata','-1','-fflags','+bitexact','-b:a','32k',f'{out}/{i}.mp3'],check=True);os.remove(f);json.dump(T,open(f'{w}/{i}.json','w'))
