# python build.py <voices folder> <songs folder> : makes ../../radio/*.mp3 and stations.json
# Songs of your own: put them in tools/radio/songs/<station>/Artist - Title.mp3 (rock, nite, low, torq). They join the rotation. Write where each one comes from in songs/LICENSES.txt.
import sys,os,json,subprocess as sp,glob,re,random
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(here,'..','..','radio');os.makedirs(out,exist_ok=True)
from scripts import *
V,M=sys.argv[1:3]
AIR='highpass=f=110,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=4:attack=5:release=90:makeup=2'
def ff(a):sp.run(['ffmpeg','-v','fatal','-y',*a],check=True)
def dur(f):
    r=sp.run(['ffmpeg','-v','error','-i',f,'-f','s16le','-ac','1','-ar','8000','-'],capture_output=True,check=True).stdout;return round(len(r)/16000,2)
END=['-ac','1','-ar','32000','-map_metadata','-1','-fflags','+bitexact']
def say(n,bed=None):
    f=f'{out}/{n}.mp3';w=f'{V}/{n}.wav'
    if bed:# an ad talks over quiet music that comes up at the end
        d=dur(w)+1.6;ff(['-i',w,'-ss',str(bed[1]),'-i',f'{M}/{bed[0]}.wav','-filter_complex',f'[0]{AIR},adelay=500,apad=pad_dur=1.1,asplit[v][k];[1]highpass=f=140,volume=0.55,atrim=0:{d}[b];[b][k]sidechaincompress=threshold=0.015:ratio=9:attack=30:release=350[q];[v][q]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5,afade=t=out:st={d-.5}:d=0.5',*END,'-b:a','48k',f])
    else:ff(['-i',w,'-af',AIR+',loudnorm=I=-15:TP=-1.5,adelay=120,apad=pad_dur=0.25',*END,'-b:a','40k',f])
    return n,dur(f)
# a full song of your own stays in stereo. It is cut into pieces of 40 seconds, so a phone never has to unpack all of it. A piece starts and ends LAP seconds early and late, and the radio blends them
PC,LAP=40,.1
def long(n,src):
    w=f'{M}/{n}.wav';ff(['-i',src,'-map','0:a:0','-af','loudnorm=I=-14.5:TP=-1.5:LRA=11','-ac','2','-ar','44100','-map_metadata','-1',w]);T=os.path.getsize(w);T=(T-44)/4/44100;k=max(1,round(T/PC));L=[]
    for g in glob.glob(f'{out}/{n}*.mp3'):os.remove(g)
    for i in range(k):
        a=i*PC;e=T if i==k-1 else a+PC;s0=round((a-(LAP if i else 0))*44100);s1=round((e+(0 if i==k-1 else LAP))*44100);ff(['-i',w,'-af',f'atrim=start_sample={s0}:end_sample={s1},asetpts=N/SR/TB','-b:a','128k','-map_metadata','-1','-fflags','+bitexact',f'{out}/{n}-{i}.mp3']);L.append([f'{n}-{i}',round(e-a,2)])
    return n,L
# the Community Board: the opening line, then quiet music for the computer to talk over
def board(a):
    i,bed=a;n=f'loc-{i}';w=f'{V}/{n}.wav';d=dur(w);ff(['-i',w,'-ss',str(bed[1]),'-i',f'{M}/{bed[0]}.wav','-filter_complex',f"[0]{AIR},adelay=250,apad=pad_dur=14[v];[1]highpass=f=140,atrim=0:{d+12.5},volume='if(lt(t,{d+.3}),0.12,0.2)':eval=frame,afade=t=out:st={d+11.5}:d=1[q];[v][q]amix=inputs=2:duration=shortest:normalize=0",*END,'-b:a','48k',f'{out}/{n}.mp3']);return n,[dur(f'{out}/{n}.mp3'),round(d+.45,2)]
def song(a):
    n,src,t=a
    if '-x' in n:return long(n,src)
    f=f'{out}/{n}.mp3';own=src.startswith(M);eq=('bass=g=-5:f=90,equalizer=f=1500:t=q:w=.8:g=4,treble=g=5:f=4500,' if n[:4]=='nite' else 'bass=g=-4:f=80,equalizer=f=1800:t=q:w=.8:g=3,treble=g=4:f=4500,' if n[:3]=='low' else 'treble=g=2:f=5000,') if own else ''
    ff(['-i',src,'-vn','-af',eq+'loudnorm=I=-15:TP=-1.5',*END,'-b:a','64k' if own else '80k',f]);return n,dur(f)
# songs are numbered in the order they stand in LICENSES.txt: a new one goes at the end, so the others keep their files
LIC=open(here+'/songs/LICENSES.txt').read()
NM={'rock':[],'nite':['Boost Leak','Night Shift','Third Gear'],'low':['Sunday Wash','Slow Roll','Corner Store'],'torq':['Ten Millimeter','Jack Stand','Ran When Parked']}
SG=[(f'{s}-{i+1}',f'{M}/{s}-{i+1}.wav',{'a':'Redline Sound','t':t}) for s,l in NM.items() for i,t in enumerate(l)]
for s in NM:
    for i,f in enumerate(sorted(glob.glob(f'{here}/songs/{s}/*.*'),key=lambda f:(LIC.find(s+'/'+os.path.basename(f))%10**9,f))):
        a,_,t=os.path.splitext(os.path.basename(f))[0].partition(' - ');SG.append((f'{s}-x{i+1}',f,{'a':a if t else '','t':t or a}))
BED={'ron':('torq-2',22),'lube':('low-3',14),'tow':('low-1',0),'dash':('nite-3',14),'law':('low-2',0),'tint':('low-3',30),'ins':('low-2',30),'wash':('nite-2',2),'gym':('torq-1',30),'dine':('low-1',46),'part':('torq-2',8),'psa':('nite-1',0),'body':('torq-3',10),'batt':('nite-2',30),'yard':('torq-1',6),'cof':('low-1',20),'tire':('torq-2',40),'mov':('low-3',2),'stor':('low-2',12),'driv':('low-3',44)}
W=[(f'{s}-{t}{i}',None) for s,q in DJ.items() for t in('id','dj') for i in range(len(q[t]))]+[(f'{s}-{t}-{n}',None) for s,q in DJ.items() for t in('wx','tm') for n in q[t]]+[(f'{s}-{t}-{n}-{i+2}',None) for t,Q in(('wx',WX2),('tm',TM2)) for s,l in Q.items() for i,q in enumerate(l) for n in q]+[(f'{a}-{t}{i}',None) for a,l,d in(('swap',SWAP,SWAPID),('haul',HAUL,HAULID)) for t,q in(('t',l),('id',d)) for i in range(len(q))]+[(inn(s,t),None) for s,q in INTRO.items() for t in q]+[(f'ad-{n}{t}',BED.get(n) or list(BED.values())[i*5%12]) for i,n in enumerate(ADS) for t in('','-b')]+[(f'gary-t{i}',None) for i in range(len(GARY))]+[(f'gary-id{i}',None) for i in range(len(GARYID))]+[(f'talk-t{i}',None) for i in range(len(TALK))]+[(f'talk-id{i}',None) for i in range(len(TALKID))]+[(f'{s}-call{i}',None) for s,q in CALL.items() for i in range(len(q))]
# KEEP=1 python build.py ... : makes only what is not there yet, for example one new song
if os.environ.get('KEEP'):
    O={x['f']:x for s in json.load(open(out+'/stations.json'))['st'] for x in s['l'] if 'f' in x};say0,song0,board0=say,song,board
    def say(n,bed=None):f=f'{out}/{n}.mp3';return(n,O[n]['d'] if n in O else dur(f)) if os.path.exists(f) else say0(n,bed)
    def song(a):
        n=a[0];k=sorted((f for f in O if f.startswith(n+'-')),key=lambda f:int(f.rsplit('-',1)[1]))
        if k:return n,[[f,O[f]['d']] for f in k]
        return(n,O[n]['d']) if n in O else song0(a)
    def board(a):n=f'loc-{a[0]}';return(n,[dur(f'{out}/{n}.mp3'),O[n]['s']]) if n in O else board0(a)
with ThreadPoolExecutor(4) as p:D=dict([*p.map(lambda a:say(*a),W),*p.map(song,SG),*p.map(board,enumerate([('low-1',10),('nite-2',10),('low-3',20)]))])
BD=[];
def loc():
    i=len(BD);BD.append(1);n=f'loc-{i%3}';return{'k':'loc','f':n,'d':max(D[n][0],D[ALT[i%len(ALT)]]),'s':D[n][1],'x':ALT[i%len(ALT)]}
one=lambda f,k,**x:{'k':k,'f':f,'d':D[f],**x}
def full(n,t):return [{'k':'song','f':f,'d':d,**t,**({'c':1} if i else {})} for i,(f,d) in enumerate(D[n])] if isinstance(D[n],list) else [one(n,'song',**t)]
def pick(s,k,g,r=0):v={n:f'{s}-{k}-{n}'+('' if r%3==0 else f'-{r%3+1}') for n in g};return{'k':k,'v':v,'d':max(D[f] for f in v.values())}
AD=[n+t for t in('','-b') for n in ADS];ALT=sorted((n for n in(f'ad-{a}' for a in AD) if D[n]<20),key=lambda n:-D[n])[:8];ai=0;ST=[]
def ad():
    global ai;ai+=1;return one('ad-'+AD[(ai-1)*7%len(AD)],'ad')
for s,fm,n,g,c in(('rock','106.5','Redline Rock Radio','90s and 2000s rock','#ff2e2e'),('nite','94.1','Nite Run','Jungle, drum and bass','#39c0d8'),('low','101.7','The Lowdown','Slow and low','#c6359c'),('torq','97.9','The Torque','Garage rock','#e8842e')):
    q=DJ[s];sg=[a for a in SG if a[0].startswith(s+'-')];L=[];dj=cn=an=0;rnd=random.Random(s);last=None
    # long enough that every line is heard once before the first one comes again. The songs come in a new order every round
    for r in range(-(-2*len(q['dj'])//len(sg))):
        o=sg[:]
        if r:
            rnd.shuffle(o)
            if o[0] is last:o.append(o.pop(0))
        last=o[-1]
        for j,a in enumerate(o):
            i=r*len(sg)+j;t=a[2]['t'];L+=[one(inn(s,t),'dj')] if t in INTRO.get(s,{}) and r%2==0 else [];L+=full(a[0],a[2]);m=i%4;u=i//4
            if m==0:L+=[one(f'{s}-dj{dj%len(q["dj"])}','dj'),ad()];dj+=1
            elif m==1:L+=[one(f'{s}-call{u%len(CALL[s])}','dj'),pick(s,'wx',q['wx'],u)]
            elif m==2:L+=[ad(),one(f'{s}-dj{dj%len(q["dj"])}','dj')];dj+=1
            else:L+=[pick(s,'tm',q['tm'],u),ad(),one(f'{s}-id{u%len(q["id"])}','id')]
    ST.append({'id':s,'fm':fm,'n':n,'g':g,'c':c,'l':L})
L=[]
for i in range(len(TALK)):
    if i%2==0:L.append(one(f'talk-id{i//2%len(TALKID)}','id'))
    L+=[one(f'talk-t{i}','talk'),ad()]
ST.append({'id':'talk','fm':'1610','am':1,'n':'Under the Hood','g':'Car talk and advice','c':'#e0b83f','l':L})
L=[]
for i in range(len(GARY)):
    if i%3==0:L.append(one(f'gary-id{i//3%len(GARYID)}','id'))
    L+=[one(f'gary-t{i}','talk'),ad()]
ST.append({'id':'gary','fm':'880','am':1,'n':'Gary Unfiltered','g':'Angry talk','c':'#b23fe0','l':L})
for s,fm,n,g,c,l,d in(('swap','1240','Swap Shop','People sell strange things','#4fae6a',SWAP,SWAPID),('haul','710','The Long Haul','Stories for the night road','#7d8fb8',HAUL,HAULID)):
    L=[]
    for i in range(len(l)):L+=([one(f'{s}-id{i//3%len(d)}','id')] if i%3==0 else [])+[one(f'{s}-t{i}','talk')]+([ad()] if s=='swap' or i%2 else [])
    ST.append({'id':s,'fm':fm,'am':1,'n':n,'g':g,'c':c,'l':L})
# the host says the name of the town you are near: cities.py, one file for each town. A fixed length, so the stations stay in step everywhere
def town(l):
    o=[]
    for x in l:
        if x['k'] in('id','wx','tm') and s['id'] not in('swap','haul'):o.append({'k':'city','d':3.1})
        if x['k']!='city':o.append(x)
    return o
for s in ST:s['l']=town(s['l'])
import hashlib
hs=hashlib.md5()
for q in sorted(os.listdir(out)):
    if q.endswith('.mp3'):hs.update(open(out+'/'+q,'rb').read())
json.dump({'v':hs.hexdigest()[:8],'st':ST},open(out+'/stations.json','w'),separators=(',',':'))
for s in ST:print(s['id'],len(s['l']),'parts',round(sum(x['d'] for x in s['l'])/60,1),'min')
