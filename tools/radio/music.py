# python music.py <out folder> [name]: the station songs, made from nothing with math. No samples, nobody else's music.
import sys,os,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,lfilter
SR=32000;out=sys.argv[1];os.makedirs(out,exist_ok=True)
hz=lambda n:440*2**((n-69)/12)
def filt(x,f,kind='low',o=2):return sosfilt(butter(o,np.clip(np.array(f,float)/(SR/2),.0005,.98),kind,output='sos'),x)
def env(n,a,d,s=0.,r=.02):
    t=np.arange(n)/SR;e=np.minimum(t/max(a,1e-4),1)*(s+(1-s)*np.exp(-np.maximum(t-a,0)/d));k=min(n,int(r*SR));e[-k:]*=np.linspace(1,0,k);return e
def saw(f,n,ph=0.):p=(np.cumsum(np.broadcast_to(f,n))/SR+ph)%1;return 2*p-1
def sq(f,n,w=.5):return np.where((np.cumsum(np.broadcast_to(f,n))/SR)%1<w,1.,-1.)
def sin(f,n):return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,n))/SR)
class Song:
    def __init__(s,bpm,bars,seed,swing=0.):s.b=60/bpm;s.bars=bars;s.r=np.random.default_rng(seed);s.sw=swing;s.L=int((bars*4*s.b+3)*SR);s.bus={}
    def at(s,bar,step):# step in sixteenths
        q=bar*16+step;t=q*s.b/4
        if int(q)%2 and s.sw:t+=s.sw*s.b/4
        return int(t*SR)
    def put(s,name,i,x,g=1.):
        B=s.bus.setdefault(name,np.zeros(s.L));e=min(s.L,i+len(x))
        if i<s.L:B[i:e]+=x[:e-i]*g
def crush(x,bits=10,hold=2):x=np.round(x*2**bits)/2**bits;return np.repeat(x[::hold],hold)[:len(x)]
def kick(p=48,l=.32,c=1.):n=int(l*SR);t=np.arange(n)/SR;x=np.sin(2*np.pi*(p*t+ (150-p)/38*(1-np.exp(-38*t))))*np.exp(-t/(l*.33));x[:60]+=np.linspace(.5*c,0,60);return np.tanh(x*1.7)
def snare(r,tone=190,l=.2,br=1.):n=int(l*SR);t=np.arange(n)/SR;w=r.normal(size=n);return np.tanh((.75*np.sin(2*np.pi*(tone*t+1.4*(1-np.exp(-40*t))))*np.exp(-t/.06)+filt(w,[900,9500],'band')*np.exp(-t/(l*.32))*br)*1.3)*.9
def clap(r):n=int(.22*SR);w=filt(r.normal(size=n),[900,5200],'band');t=np.arange(n)/SR;e=np.exp(-t/.06)
def hat(r,l=.05,f=7000):n=int(l*SR);return filt(r.normal(size=n),f,'high')*np.exp(-np.arange(n)/SR/(l*.3))*.6
def crash(r):n=int(1.8*SR);t=np.arange(n)/SR;return filt(r.normal(size=n),4200,'high')*np.exp(-t/.5)*.45
def verb(x,mix=.2,dec=.8,seed=3):
    r=np.random.default_rng(seed);n=int(dec*2*SR);ir=r.normal(size=n)*np.exp(-np.arange(n)/SR/(dec*.35));ir=filt(ir,5000);ir/=np.sqrt((ir**2).sum());m=1<<int(np.ceil(np.log2(len(x)+n)));return x+mix*np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(ir,m),m)[:len(x)]
def echo(x,d,fb=.4,mix=.35):
    y=np.zeros(len(x)+1);k=int(d*SR);y=x.copy();w=x.copy()
    for i in range(1,5):
        w=np.concatenate([np.zeros(k),w[:-k]])*fb;y+=w*mix/fb
    return y
def duck(L,hits,amt=.55,rel=.16):
    e=np.ones(L);n=int(rel*3*SR);c=1-amt*np.exp(-np.arange(n)/SR/rel)
    for i in hits:
        k=min(n,L-i)
        if k>0:e[i:i+k]=np.minimum(e[i:i+k],c[:k])
    return e
def finish(s,name,mix,hot=1.5):
    x=sum(s.bus[k]*g for k,g in mix.items() if k in s.bus);x=filt(x,35,'high');x/=np.sqrt((x**2).mean())*5.2;x=np.tanh(x*hot)/np.tanh(hot)*.92
    e=int(2.6*SR);x[-e:]*=np.linspace(1,0,e)**1.5;sf.write(f'{out}/{name}.wav',x,SR);print(name,round(len(x)/SR,1),flush=True)
# ---- jungle / drum & bass ----
def jungle(name,seed,bpm,root,prog,lead,dark):
    s=Song(bpm,72,seed);r=s.r;K=[];kk=kick(52,.22);sn=[snare(r,215,.17),snare(r,240,.12,.7),snare(r,205,.2)];hh=[hat(r,.045,6500) for _ in range(4)];oh=hat(r,.22,6000);cr=crash(r)
    pats=[([0,2,10,11],[4,12],[7,9,15]),([0,2,10],[4,12,14],[7,9]),([0,2,10,11],[4,12],[7,9,15]),([0,3,10],[4,10.5,13],[6,8,9,14])]
    for b in range(s.bars):
        full=8<=b<32 or 40<=b<68;half=b<8 or 32<=b<40;kp,sp,gh=pats[b%4]
        if full or (half and b%8>=4):
            for i in kp:s.put('dr',s.at(b,i),kk,1.);K.append(s.at(b,i))
            for i in sp:s.put('dr',s.at(b,i),sn[int(r.integers(3))],.85)
            for i in gh:s.put('dr',s.at(b,i),sn[1],.2+.16*r.random())
            if b%8==7:# a chopped roll at the end of the phrase
                for i in np.arange(12,16,.5 if r.random()<.6 else .333):s.put('dr',s.at(b,0)+int(i*s.b/4*SR),sn[1],.3+.12*(i-12))
        if not half or b%8>=2:
            for i in range(0,16,2 if full else 4):s.put('hh',s.at(b,i),hh[int(r.integers(4))],.5+.3*(i%4==2))
            if full:
                for i in(3,11,13):
                    if r.random()<.5:s.put('hh',s.at(b,i),hh[0],.3)
                s.put('hh',s.at(b,14),oh,.35)
        if b in(8,24,40,56):s.put('hh',s.at(b,0),cr)
        c=prog[(b//2)%len(prog)]
        if b%2==0:# wide soft chord
            n=int(s.b*8*SR*1.02);x=sum(saw(hz(root+24+c+q)*(1+d),n,r.random()) for q in dark for d in(-.004,.003,.0061));sw=700+900*np.sin(np.pi*((b%16)/16));s.put('pad',s.at(b,0),filt(x,sw)*env(n,.5,30,1,.5)*.12)
        if full:# two saws that beat against each other: the bass of those years
            for st,l,o in[(0,3,0),(3,3,0),(6,4,12 if b%4==3 else 0),(10,2,0),(12,4,7 if b%2 else 0)]:
                if r.random()<.88:
                    n=int(l*s.b/4*SR*.96);f=hz(root+c+o);x=saw(f*1.006,n,.1)+saw(f*.994,n,.6);cut=260+500*r.random()+(500 if b>=40 else 0);s.put('bass',s.at(b,st),np.tanh(filt(x,cut)*1.8)*env(n,.004,2,.9)*.6+sin(f/1.,n)*env(n,.004,2,.9)*.7)
        if (16<=b<32 or 48<=b<68) or half and b>=4:# a small melody, or stabs
            for st,q,l in lead[(b//1)%len(lead)]:
                n=int(l*s.b/4*SR+.12*SR);f=hz(root+36+q);x=(sq(f,n,.32)+.6*saw(f*1.005,n));s.put('ld',s.at(b,st),filt(x,2600)*env(n,.004,.16,.12)*.35)
        if half and b%4==0 or b%16==15:
            for st in(0,3,6):
                n=int(.3*SR);x=sum(saw(hz(root+36+c+q),n,r.random()) for q in(0,3,7,10));s.put('st',s.at(b,st),filt(x,[300,3200],'band')*env(n,.002,.09)*.22)
    d=duck(s.L,K,.5,.09);s.bus['dr']=crush(np.tanh(verb(s.bus['dr'],.05,.3)*1.5),9,2);s.bus['pad']=verb(s.bus['pad'],.5,1.6)*d;s.bus['bass']*=d;s.bus['ld']=verb(echo(s.bus['ld'],s.b*.75,.5,.5),.3,1.2);s.bus['st']=verb(echo(s.bus['st'],s.b*.75,.55,.6),.4,1.4)
    finish(s,name,{'dr':1.05,'hh':.42,'bass':.62,'pad':.75,'ld':.55,'st':.8},1.7)
# ---- slow and low: G-funk ----
def funk(name,seed,bpm,root,ch,riff,whis,br):
    s=Song(bpm,40,seed,.22);r=s.r;K=[];kk=kick(46,.42);sn=snare(r,180,.24);h1=hat(r,.05,7500);h2=hat(r,.2,7000)
    cn=int(.22*SR);cw=filt(r.normal(size=cn),[900,5200],'band');tt=np.arange(cn)/SR;cl=cw*(np.exp(-tt/.05)+.8*np.exp(-np.abs(tt-.012)/.004)+.8*np.exp(-np.abs(tt-.024)/.004))*.5
    for b in range(s.bars):
        full=4<=b<18 or 20<=b<39
        if full:
            for i in([0,7,10] if b%2==0 else [0,3,10,13]):s.put('dr',s.at(b,i),kk);K.append(s.at(b,i))
        if b>=2 and b<39:
            for i in(4,12):s.put('dr',s.at(b,i),sn,.7);s.put('dr',s.at(b,i),cl,.9)
            for i in range(0,16,2):s.put('hh',s.at(b,i),h1,.4+.25*(i%4==2))
            if b%2:s.put('hh',s.at(b,14),h2,.5);s.put('hh',s.at(b,15),h1,.3)
        c=ch[b%len(ch)]
        for st,l in((0,6),(7,3),(11,4)):# soft electric piano
            n=int(l*s.b/4*SR+.3*SR)
            for q in c[1]:
                f=hz(root+36+c[0]+q);x=np.sin(2*np.pi*f*np.arange(n)/SR+1.3*np.exp(-np.arange(n)/SR/.25)*np.sin(2*np.pi*f*2*np.arange(n)/SR));s.put('ep',s.at(b,st)+int(r.random()*.012*SR),x*env(n,.004,.9,0,.08)*(1+.18*np.sin(2*np.pi*4.8*np.arange(n)/SR))*.16)
        if b>=2:
            for st,l,o in riff[b%len(riff)]:
                n=int(l*s.b/4*SR);f=hz(root+c[0]+o);fr=f*(1-.05*np.exp(-np.arange(n)/SR/.03));x=saw(fr,n)+.7*sq(fr,n,.4);e=np.arange(n)/SR;w=np.tanh((filt(x,240)+filt(x,[300,900],'band')*np.exp(-e/.09)*.9)*1.1);s.put('bass',s.at(b,st),(w*.7+sin(f,n)*.5)*env(n,.005,1.6,.7))
        if 8<=b<18 or 24<=b<38:# the high whistle everybody knows from that time
            for st,q,l in whis[b%len(whis)]:
                n=int(l*s.b/4*SR);f0=hz(root+60+q);t=np.arange(n)/SR;f=f0*(1-.07*np.exp(-t/.045))*(1+.009*np.sin(2*np.pi*5.6*t)*np.minimum(t/.25,1));s.put('wh',s.at(b,st),(sin(f,n)*.8+.14*saw(f,n))*env(n,.03,4,.9,.05)*.3)
        if br and (12<=b<18 or 28<=b<38):
            for st in(4,12):
                n=int(.35*SR);x=sum(saw(hz(root+48+c[0]+q)*(1+.004*r.random()),n,r.random()) for q in c[1][:3]);s.put('ep',s.at(b,st+2),filt(x,2200)*env(n,.02,.14)*.1)
    d=duck(s.L,K,.3,.1);s.bus['dr']=crush(np.tanh(verb(s.bus['dr'],.08,.4)*1.3),10,2);s.bus['ep']=verb(s.bus['ep'],.25,1.)*d;s.bus['wh']=verb(echo(s.bus['wh'],s.b*.5,.35,.3),.25,1.2);n=s.L;p=r.random(n)>.9997;s.bus['vin']=filt(p*r.normal(size=n)*3+r.normal(size=n)*.012,[700,6500],'band')
    finish(s,name,{'dr':1.,'hh':.4,'bass':.62,'ep':1.15,'wh':.5,'vin':.35},1.4)
# ---- rock: plucked strings through a hot amp ----
def pluck(r,f,n,damp=.5):
    N=max(2,int(round(SR/f-.5)));b=r.uniform(-1,1,N);x=np.zeros(n);x[:N]=b;a=np.zeros(N+2);a[0]=1;g=.996;a[N]=-g*(1-damp);a[N+1]=-g*damp;return lfilter([1],a,x)
def amp(x,g):x=filt(x,90,'high');x=np.tanh(x*g);x=np.tanh((filt(x,[250,5200],'band')*1.2+filt(x,900)*.6)*1.8);return filt(filt(x,4300,o=4),110,'high')
def rock(name,seed,bpm,root,verse,chorus,solo,half):
    s=Song(bpm,60,seed);r=s.r;kk=kick(58,.24,1.8);sn=snare(r,200,.26,1.15);h=hat(r,.05,6500);o=hat(r,.3,5200);cr=crash(r);tm=[kick(p,.35) for p in(120,95,75)];cache={}
    def chord(q,l,mute):
        k=(q,l,mute)
        if k not in cache:
            n=int(l*s.b/4*SR);x=sum(pluck(r,hz(root+q+i)*(1+d),n,.5 if not mute else .55) for i in(0,7,12) for d in(-.0015,.0015));cache[k]=x*env(n,.001,.05 if mute else 5,0 if mute else .6,.015)
        return cache[k]
    for b in range(s.bars):
        sec='i' if b<4 else 'v' if b<16 or 28<=b<36 else 'c' if b<28 or b>=48 and b<58 or 36<=b<40 else 's' if b<48 else 'e'
        rf=(chorus if sec in'cs' else verse)[b%4]
        if sec!='e':
            for st,q,l,m in rf:s.put('g1',s.at(b,st)+int(r.random()*.004*SR),chord(q,l,m),1);s.put('g2',s.at(b,st)+int((.008+r.random()*.006)*SR),chord(q,l,m),1)
            for st,q,l,m in rf:
                n=int(l*s.b/4*SR);x=pluck(r,hz(root-12+q),n,.62);s.put('bass',s.at(b,st),x*env(n,.002,3,.7))
        if sec=='e' and b==58:
            for w in('g1','g2'):s.put(w,s.at(b,0),chord(0,24,0))
            s.put('dr',s.at(b,0),kk);s.put('hh',s.at(b,0),cr)
        if sec in'ics' or sec=='v':
            kp,sp=([0,6,8,10],[4,12]) if not half or sec!='v' else([0,3,10],[8])
            if sec=='i':kp,sp=[0,8],[4,12] if b>1 else []
            if sec=='c':kp=[0,2,6,8,10,14]
            for i in kp:s.put('dr',s.at(b,i),kk)
            for i in sp:s.put('dr',s.at(b,i),sn,.95)
            for i in range(0,16,2 if sec!='c' else 4):s.put('hh',s.at(b,i),o if sec=='c' or sec=='s' and i%4==0 else h,.65)
            if b%4==0 and b>3:s.put('hh',s.at(b,0),cr)
            if b%8==7:
                for i in range(8,16):s.put('dr',s.at(b,i),(sn if i<11 else tm[min(2,(i-11)//2)]),.8)
        if sec=='s' or sec=='c' and b>=52:
            for st,q,l in solo[b%len(solo)]:
                n=int(l*s.b/4*SR*1.1);t=np.arange(n)/SR;f=hz(root+24+q)*(1-.055*np.exp(-t/.05))*(1+.007*np.sin(2*np.pi*5.8*t)*np.minimum(t/.2,1));s.put('ld',s.at(b,st),(saw(f,n)*.7+.3*sq(f,n))*env(n,.004,1.6,.6)*.5)
    g=np.tanh(amp(s.bus['g1'],7)+amp(s.bus['g2'],9))*.8;s.bus['gt']=g;s.bus['ld']=verb(echo(amp(s.bus['ld'],5),s.b*.75,.35,.35),.2,1.);s.bus['bass']=np.tanh(filt(s.bus['bass'],900)*2.2);s.bus['dr']=np.tanh(verb(s.bus['dr'],.16,.6)*1.4)
    finish(s,name,{'dr':1.,'hh':.5,'bass':.5,'gt':.62,'ld':.6},1.6)
m7=(0,3,7,10);M7=(0,4,7,11);d7=(0,4,7,10)
T={
 'nite-1':lambda:jungle('nite-1',11,168,33,[0,0,-4,-2],[[(0,12,3),(3,15,3),(6,14,2),(10,10,4)],[(0,7,4),(6,10,4)],[(0,12,3),(3,15,3),(6,17,2),(10,19,4)],[(2,15,4),(8,12,6)]],(0,3,7,14)),
 'nite-2':lambda:jungle('nite-2',23,172,31,[0,3,-2,-4],[[(0,0,2),(4,3,2),(7,7,2),(12,5,3)],[(2,3,2),(6,0,4)],[(0,0,2),(4,3,2),(7,10,2),(12,7,3)],[(0,12,6),(8,10,6)]],(0,3,7,10)),
 'nite-3':lambda:jungle('nite-3',37,164,36,[0,5,-3,-5],[[(0,7,2),(2,12,2),(6,10,2),(8,7,2),(12,3,4)],[(4,5,4),(10,7,4)]],(0,3,7,10,14)),
 'low-1':lambda:funk('low-1',5,92,33,[(0,m7),(0,m7),(5,d7),(-2,d7)],[[(0,3,0),(3,1,12),(6,2,0),(8,2,-5),(10,3,0),(14,2,10)],[(0,3,0),(4,2,0),(7,2,12),(10,2,7),(13,3,3)]],[[(0,3,4),(4,5,2),(6,7,6)],[(0,10,3),(3,7,5),(10,5,5)],[(0,3,8),(10,0,4)],[(0,-2,6),(8,0,7)]],0),
 'low-2':lambda:funk('low-2',17,86,31,[(0,m7),(-4,M7),(3,M7),(-2,d7)],[[(0,4,0),(6,1,0),(7,3,12),(10,2,0),(14,2,-2)],[(0,6,0),(7,2,7),(10,4,0)]],[[(0,7,6),(6,10,2),(8,12,7)],[(0,10,4),(4,7,8)],[(0,5,4),(4,7,4),(8,3,7)],[(2,2,4),(8,0,7)]],1),
 'low-3':lambda:funk('low-3',29,96,35,[(0,m7),(5,m7),(0,m7),(7,m7)],[[(0,2,0),(2,2,0),(5,1,12),(6,2,10),(10,2,0),(12,2,3),(14,2,5)],[(0,2,0),(3,2,0),(6,4,-5),(10,2,0),(13,3,7)]],[[(0,12,2),(2,10,2),(4,7,8)],[(4,3,4),(8,5,7)],[(0,7,10)],[(2,10,4),(8,7,7)]],1),
 'torq-1':lambda:rock('torq-1',3,148,40,[[(0,0,1,1),(1,0,1,1),(2,0,2,0),(4,0,1,1),(5,0,1,1),(6,3,2,0),(8,0,1,1),(9,0,1,1),(10,5,2,0),(12,3,4,0)]]*3+[[(0,0,1,1),(1,0,1,1),(2,0,2,0),(4,0,1,1),(6,-2,4,0),(10,0,6,0)]],[[(0,0,8,0),(8,0,8,0)],[(0,-4,8,0),(8,-4,8,0)],[(0,3,8,0),(8,3,8,0)],[(0,-2,8,0),(8,-2,4,0),(12,-2,4,0)]],[[(0,0,2),(2,3,2),(4,5,2),(6,7,6),(12,10,4)],[(0,12,4),(4,10,2),(6,7,2),(8,5,4),(12,7,4)],[(0,15,4),(4,12,4),(8,10,2),(10,12,2),(12,7,4)],[(0,10,2),(2,7,2),(4,5,2),(6,3,2),(8,0,8)]],0),
 'torq-2':lambda:rock('torq-2',19,112,38,[[(0,0,6,0),(6,0,1,1),(7,0,1,1),(8,3,3,0),(11,1,3,0),(14,0,2,1)],[(0,0,6,0),(6,0,2,1),(8,-2,4,0),(12,1,4,0)]]*2,[[(0,0,8,0),(8,3,8,0)],[(0,5,8,0),(8,3,8,0)],[(0,0,8,0),(8,-4,8,0)],[(0,-2,12,0),(12,1,4,0)]],[[(0,12,6),(6,10,2),(8,7,8)],[(0,5,3),(3,7,3),(6,3,10)],[(0,12,2),(2,15,6),(8,14,2),(10,12,6)],[(0,10,4),(4,7,4),(8,0,8)]],1),
 'torq-3':lambda:rock('torq-3',41,172,43,[[(0,0,2,0),(2,0,2,1),(4,0,2,1),(6,5,2,0),(8,5,2,1),(10,3,2,0),(12,3,2,1),(14,3,2,1)]]*4,[[(0,5,16,0)],[(0,0,16,0)],[(0,7,16,0)],[(0,3,8,0),(8,7,8,0)]],[[(i,q,2) for i,q in zip(range(0,16,2),(0,3,5,7,10,7,5,3))],[(0,12,8),(8,10,4),(12,7,4)],[(i,q,2) for i,q in zip(range(0,16,2),(12,10,7,10,12,15,12,10))],[(0,7,6),(6,5,2),(8,0,8)]],0),
}
for n in(sys.argv[2:] or T):T[n]()
