# python make.py <folder> <out> <part> <parts> : says the lines of plan.json, listens to every one of them, and writes one small mp3 per voice
import sys,json,os,subprocess,difflib
from lib import *
from lines import *
import sherpa_onnx as so
D,OUT,i,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);V=json.load(open(D+'/plan.json'));V.sort(key=lambda v:v['p']+v['id']);V=V[i*len(V)//n:(i+1)*len(V)//n]
w=f'{D}/dl/whisper/base-';RC={};MD={}
def rec(L):
    if L not in RC:RC.clear();RC[L]=so.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language=L,num_threads=1)
    return RC[L]
cl=lambda t:re.sub(r'[\W_]','',t.lower())
def hear(v,sr,L):
    x=np.concatenate([np.concatenate([a.astype('float32'),np.zeros(int(sr*.3),'float32')]) for a in L]);R=rec(v['l']);st=R.create_stream();st.accept_waveform(sr,np.concatenate([np.zeros(sr//4,'float32'),x]));R.decode_stream(st);return cl(st.result.text)
norm=lambda a:a/max(.02,np.sqrt((a*a).mean()))*.1
def one(v,m,t,pace,k):
    sr=m.config.sample_rate;q=v.get('q',1);a=trim(say(m,t,v['s'],pace*q,[.6,.45,.75,.3][k]),sr)
    if q!=1:a=np.interp(np.arange(0,len(a),q),np.arange(len(a)),a)
    return a if .16<len(a)/sr<1.2+len(t)*.13 else None
need=lambda t:.78 if len(t)>22 else .5
def lines(v,m,T,pace):
    """says all of them, listens to up to 24 seconds at once, and says the ones that did not come through again"""
    sr=m.config.sample_rate;A=[one(v,m,t,pace,0) for t in T];ok=[None]*len(T);G=[[]];s=0
    for i,a in enumerate(A):
        if a is None:continue
        d=len(a)/sr+.3
        if s+d>24:G.append([]);s=0
        G[-1].append(i);s+=d
    for g in G:
        if not g:continue
        h=hear(v,sr,[A[i] for i in g]);full='';own=[]
        for i in g:c=cl(T[i]);full+=c;own+=[i]*len(c)
        n={i:0 for i in g}
        for b in difflib.SequenceMatcher(None,full,h,False).get_matching_blocks():
            if b.size>1:
                for j in range(b.a,b.a+b.size):n[own[j]]+=1
        for i in g:
            if n[i]/max(1,len(cl(T[i])))>=max(.7,need(T[i])):ok[i]=norm(A[i])
    for i,t in enumerate(T):
        for k in range(1,4):
            if ok[i] is not None:break
            a=one(v,m,t,pace,k)
            if a is not None and difflib.SequenceMatcher(None,cl(t),hear(v,sr,[a])).ratio()>=need(t):ok[i]=norm(a)
    return ok
def out(kind,v,L,m,X):
    sr=m.config.sample_rate;gap=np.zeros(int(sr*.18));P=[gap[:int(sr*.05)]];E=[];r=(int(v['id'],16)%21-10)/100;at=.05
    for (c,j),a in zip(L,lines(v,m,[X[v['l']][c][j].split('|')[0] for c,j in L],1.02+r)):
        if a is None:continue
        f=int(sr*.006);a=np.tanh(a*1.1);a[:f]*=np.linspace(0,1,f);a[-f*4:]*=np.linspace(1,0,f*4);d=round(len(a)/sr,2);E.append([c,j,round(at,2),d]);P+=[a,gap];at+=(len(a)+len(gap))/sr
    if not E:return None
    os.makedirs(f'{OUT}/{kind}',exist_ok=True);x=(np.clip(np.concatenate(P),-1,1)*32000).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-ar','22050','-b:a','24k','-write_xing','0','-map_metadata','-1',f"{OUT}/{kind}/{v['id']}.mp3"],input=x,check=True);return E
if __name__=='__main__':
    O={}
    for v in V:
        if v['p'] not in MD:MD.clear();MD[v['p']]=model(D,v['p'])
        m=MD[v['p']];O[v['id']]={'l':v['l'],'a':v['a'],'g':v['g'],'p':out('p',v,v['ped'],m,PED),'s':out('s',v,v['sell'],m,SELL) if 'sell' in v else None};open(f'{OUT}/log{i}','a').write(v['id']+'\n')
    json.dump(O,open(f'{OUT}/part{i}.json','w'));print(i,len(O),'done')
