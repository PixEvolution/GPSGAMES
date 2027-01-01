"""Real race tracks for CARPG, out of OpenStreetMap extracts (r<i>.osm beside list.json). python3 -I build.py <folder> <out.js>
   Ways that meet end to end become one line. A line is written as steps in millionths of a degree, base 90."""
import sys,os,json,math,xml.etree.ElementTree as E
src,out=sys.argv[1:3];A=json.load(open(src+'/list.json'))
MX=('otocross','MX','Wick','Glen Helen','Unadilla')
CH=''.join(chr(c) for c in range(35,127) if chr(c) not in '\\`')  # 90 signs
def num(v):
    v=(v<<1)^(v>>31) if v>=0 else ((-v)<<1)-1
    s=''
    while True:
        d=v%45;v//=45
        s+=CH[d+(45 if v else 0)]
        if not v:return s
def simp(p,e):
    if len(p)<3:return p
    a,b=p[0],p[-1];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);m=0;k=0
    for i in range(1,len(p)-1):
        q=p[i];d=abs((q[0]-a[0])*dy-(q[1]-a[1])*dx)/l if l>1e-9 else math.hypot(q[0]-a[0],q[1]-a[1])
        if d>m:m,k=d,i
    return simp(p[:k+1],e)[:-1]+simp(p[k:],e) if m>e else [a,b]
res=[];rep=[]
for i,(n,la,lo,_,_) in enumerate(A):
    f=f'{src}/r{i}.osm'
    if not os.path.exists(f):rep.append((n,'no data'));continue
    try:r=E.parse(f).getroot()
    except E.ParseError:rep.append((n,'broken'));continue
    for x in 'bcd':  # a big one comes in more than one piece
        if os.path.exists(f'{src}/r{i}{x}.osm'):
            have={w.get('id') for w in r.iter('way')};r.extend([e for e in E.parse(f'{src}/r{i}{x}.osm').getroot() if e.tag=='node' or e.tag=='way' and e.get('id') not in have])
    N={x.get('id'):(float(x.get('lat')),float(x.get('lon'))) for x in r.iter('node')};W=[]
    for w in r.iter('way'):
        t={x.get('k'):x.get('v') for x in w.iter('tag')}
        if t.get('highway')!='raceway' or t.get('area')=='yes':continue
        sp=t.get('sport','');nm=t.get('name','')
        if 'kart' in sp or 'kart' in nm.lower() or sp in('rc_car','model_aerodrome','cycling','bmx','horse_racing','running') or 'rc ' in nm.lower():continue
        ids=[x.get('ref') for x in w.iter('nd') if x.get('ref') in N]
        if len(ids)<2:continue
        su=t.get('surface','');mx='motocross' in sp or 'otocross' in nm
        k='m' if mx or su in('dirt','ground','sand','earth','clay','unpaved') and any(q in n for q in MX) else 'd' if su in('dirt','ground','sand','earth','clay','unpaved','gravel') else 'p' if 'pit' in nm.lower() or t.get('service') else 'r'
        drag='drag' in nm.lower() or 'drag' in sp
        try:wd=float(t.get('width','0').split(' ')[0])
        except ValueError:wd=0
        L=0
        if t.get('bridge') not in(None,'no'):L=max(1,int(float(t.get('layer','1') or 1)))
        if t.get('tunnel') not in(None,'no'):L=-1
        W.append([ids,('g' if drag else k),L,1 if t.get('oneway')=='yes' else 0,wd,nm])
    # join: at every spot the two ends that run on straightest belong together, one name before another
    def ang(ids,e):  # the way out of its end
        p=ids if e==0 else ids[::-1];o=N[p[0]];k=1;c=math.cos(o[0]*math.pi/180)
        while k<len(p)-1 and math.hypot((N[p[k]][1]-o[1])*c,N[p[k]][0]-o[0])*111320<12:k+=1
        q=N[p[k]];return math.atan2(q[0]-o[0],(q[1]-o[1])*c)
    while True:
        best=None;E0={}
        for i2,w in enumerate(W):
            if w[0][0]!=w[0][-1]:
                for e in(0,1):E0.setdefault(w[0][-e],[]).append((i2,e))
        for nd,l in E0.items():
            for x in range(len(l)):
                for y in range(x):
                    (i2,e),(j2,f)=l[x],l[y];a,b=W[i2],W[j2]
                    if i2==j2 or a[1]!=b[1] or a[2]!=b[2] or a[3] and b[3] and e==f:continue
                    d=abs(math.pi-abs((ang(a[0],e)-ang(b[0],f)+math.pi)%(2*math.pi)-math.pi))
                    if d>.5 and not(len(l)==2 and d<1.2):continue
                    s2=d+(0 if a[5]==b[5] else .35)
                    if best is None or s2<best[0]:best=(s2,i2,e,j2,f)
        if not best:break
        _,i2,e,j2,f=best;a,b=W[i2],W[j2]
        if a[3] or not b[3]:pa=a[0] if e==1 else a[0][::-1]
        else:pa=a[0][::-1] if e==0 else a[0]
        pb=b[0] if f==0 else b[0][::-1]
        ids=pa+pb[1:]
        if a[3] and e==0 or b[3] and f==1:ids=ids[::-1]
        W[i2]=[ids,a[1],a[2],a[3]|b[3],max(a[4],b[4]),a[5]];del W[j2]
    mlat=111320;mlon=mlat*math.cos(la*math.pi/180);ws=[];tot=0;big=0
    for ids,k,L,one,wd,_ in W:
        p=[((N[q][1]-lo)*mlon,(N[q][0]-la)*mlat) for q in ids]
        ln=sum(math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]) for j in range(1,len(p)))
        if ln<12:continue
        cl=ids[0]==ids[-1];h=len(p)//2
        s=simp(p[:h+1],.18)[:-1]+simp(p[h:],.18) if cl else simp(p,.18)
        # an oval turns one way all around and never sharply
        ov=0
        if cl and ln>380 and k in'rd':
            tr=ab=0;mr=1e9
            for j in range(len(s)-1):
                a=s[j-1 if j else len(s)-2];b=s[j];c=s[j+1];u=math.atan2(b[1]-a[1],b[0]-a[0]);v=math.atan2(c[1]-b[1],c[0]-b[0]);d=(v-u+math.pi)%(2*math.pi)-math.pi
                tr+=d;ab+=abs(d)
            if abs(abs(tr)-2*math.pi)<.05 and ab<2*math.pi*1.16:ov=1
        x=y=0;o=''
        for q in s:
            X=round((q[0]/mlon+lo)*1e6)-round(lo*1e6);Y=round((q[1]/mlat+la)*1e6)-round(la*1e6);o+=num(X-x)+num(Y-y);x,y=X,Y
        tot+=ln;big=max(big,ln)
        ws.append([k+('o' if ov else '')+(str(L) if L>0 else 't' if L<0 else ''),round(wd) if 5<=wd<=30 else 0,o])
    rep.append((n,len(ws),round(tot),round(big),''.join(sorted({w[0] for w in ws},key=str))))
    if tot>300:res.append([n,round(la*1e6),round(lo*1e6),ws])
js='/* CARPG — Redline Digital. Real race tracks: the line of every circuit, oval and motocross track, from OpenStreetMap (© OpenStreetMap contributors, ODbL).\n   Made by tools/tracks/build.py. Without this file the tracks are only names. */\n(typeof window===\'undefined\'?self:window).CFCIRD='+json.dumps(res,ensure_ascii=False,separators=(',',':'))+';\n'
open(out,'w').write(js);print(len(res),len(js))
for q in rep:print(*q)
