# python index.py <out folder of make.py> <game folder> : puts the recordings in voices/ and writes voices/index.json, which cf-voice.js reads
import sys,json,glob,shutil,os,hashlib
from lines import *
from lib import PACKS
O,G=sys.argv[1:3];T=G+'/voices';V={};L={};n=0;need=[]
no={hashlib.md5((p+'0').encode()).hexdigest()[:5] for p in PACKS if 'BY-SA' in PACKS[p][1]} # share-alike: left out
for l in PED:
    d={'p':PED[l],'s':SELL[l]};L[l]={k:[[c,q.split('|')[0]]+[(q.split('|')+[''])[1],i] for c,a in x.items() for i,q in enumerate(a)] for k,x in d.items()}
at={l:{k:{(q[0],q[3]):i for i,q in enumerate(L[l][k])} for k in 'ps'} for l in L}
for f in sorted(glob.glob(O+'/part*.json')):
    for i,v in json.load(open(f)).items():
        if not v['p'] or i in no:continue
        e=lambda k:[x for c,j,s,d in v[k] for x in(at[v['l']][k][(c,j)],d)] if v[k] else 0
        V.setdefault(v['l'],{}).setdefault(v['a']+v['g'],[]).append([i,e('p'),e('s')] if v['s'] else [i,e('p')]);n+=1;need.append('p/'+i)
        if v['s']:need.append('s/'+i)
Y=[];L['en']['y']=[[c,q,'',i] for c,l in ME.items() for i,q in enumerate(l)];ay={(q[0],q[3]):i for i,q in enumerate(L['en']['y'])}
for f in sorted(glob.glob(O+'/me?.json')):
    for i,g,a,h,e in json.load(open(f)):Y.append([i,g,a,h,[x for c,j,s,d in e for x in(ay[(c,j)],d)]]);need.append('y/'+i)
Y.sort(key=lambda y:y[3])
shutil.rmtree(T,ignore_errors=True)
for q in need:os.makedirs(os.path.dirname(f'{T}/{q}'),exist_ok=True);shutil.copy(f'{O}/{q}.mp3',f'{T}/{q}.mp3')
json.dump({'v':1,'V':V,'L':L,'Y':Y},open(T+'/index.json','w',encoding='utf8'),separators=(',',':'),ensure_ascii=False)
print(n,'voices',{l:{k:len(x) for k,x in q.items()} for l,q in V.items()},'for the player',len(Y),'files',len(need),'MB',round(sum(os.path.getsize(f'{T}/{q}.mp3') for q in need)/1e6,1))
