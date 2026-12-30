# python pick.py <folder> : which voices are good enough, and who says what. Writes plan.json
import sys,json,glob,hashlib,random
from lib import *
from lines import *
D=sys.argv[1];SEX=json.load(open(D+'/sex.json'));V=[]
for f in sorted(glob.glob(D+'/chk-*.json')):
    p=f.split('/chk-')[1].rsplit('-',1)[0];L=PACKS[p][0]
    if p[2:]=='mls':continue # listened to them: mostly not words
    for n,c in json.load(open(f)).items():
        if c.get('err') or c['wer']>.36 or not 60<c['f0']<330 or c['d']>9.5:continue
        g=ARCTIC.get(n) if p=='arctic' else ('F' if n[1:] in VF else 'M') if p=='vctk' else {'M':'M','F':'F'}.get(n) if p=='es1' else ONE.get(p) or SEX.get(p+'/'+n)
        if g in(None,'?'):g='F' if c['f0']>190 else 'M' if c['f0']<140 else None
        if not g or g=='M' and c['f0']>185 or g=='F' and c['f0']<135:continue # the list and the ear do not agree
        V.append(dict(p=p,n=n,s=c['s'],l=L,g=g,wer=c['wer'],a='gb' if p in('vctk','aru') or 'en_GB' in p else 'us' if L=='en' else ''))
# languages with only a few voices: the same speakers a little higher and lower, so a street does not sound like two people
for v in [v for v in V if v['l']!='en']:
    for q in(.86,.93,1.08,1.16):V.append(dict(v,q=q,n=v['n']+f'*{q}'))
r=random.Random(7);seen={}
for v in V:
    v['id']=hashlib.md5((v['p']+v['n']).encode()).hexdigest()[:5];assert v['id'] not in seen;seen[v['id']]=1
    P=PED[v['l']];O=[]
    for k,n in TAKE.items():
        q=[(c,i) for c in(('wet','night') if k=='x' else (k,)) for i in range(len(P[c]))];r.shuffle(q);O+=q[:n]
    v['ped']=O
S={}
for v in V:S.setdefault(v['l']+v['a']+v['g'],[]).append(v)
W={'enusM':170,'enusF':110,'engbM':32,'engbF':32}
for k,l in S.items():
    r.shuffle(l);l.sort(key=lambda v:v['wer'])
    for v in l[:W.get(k,20)]:v['sell']=[(c,i) for c,q in SELL[v['l']].items() for i in r.sample(range(len(q)),min(len(q),3 if c=='why' else 1))]
json.dump(V,open(D+'/plan.json','w'));print(len(V),{k:len(l) for k,l in S.items()},'sellers',sum('sell' in v for v in V))
