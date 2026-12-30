# python me.py <folder> <out> <part> <parts> : the voices a player can pick for their own character. Reads plan.json and chk-*.json, writes <out>/y/<id>.mp3 and me<part>.json
import sys,json,glob
from lines import ME
D,OUT,i,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);C={}
for f in glob.glob(D+'/chk-*.json'):
    p=f.split('/chk-')[1].rsplit('-',1)[0]
    for k,c in json.load(open(f)).items():C[p,k]=c
P=[v for v in json.load(open(D+'/plan.json')) if v['l']=='en' and v['wer']<=.07 and 'northern' not in v['p']];K=[]
for a,g,m in(('us','M',45),('us','F',45),('gb','M',16),('gb','F',16)):
    q=sorted((v for v in P if v['a']==a and v['g']==g),key=lambda v:C[v['p'],v['n']]['f0']);m=min(m,len(q));K+=[q[round(x*(len(q)-1)/max(1,m-1))] for x in range(m)] # evenly from the deepest to the highest
K.sort(key=lambda v:v['p']+v['id']);K=K[i*len(K)//n:(i+1)*len(K)//n]
import make as M
O=[]
for v in K:
    if v['p'] not in M.MD:M.MD.clear();M.MD[v['p']]=M.model(D,v['p'])
    e=M.out('y',v,[(c,j) for c,l in ME.items() for j in range(len(l))],M.MD[v['p']],{'en':ME})
    if e and e[0][0]=='try' and len(e)>=30:O.append([v['id'],v['g'],v['a'],round(C[v['p'],v['n']]['f0']),e])
json.dump(O,open(f'{OUT}/me{i}.json','w'));print(i,len(O),'of',len(K))
