/* CARPG — Redline Digital. What the four tires do: they hold until they cannot, and then the car slides.
   Front and back tires are worked out on their own. Turn too hard and the front pushes wide. Pull the handbrake, or give a strong
   rear-wheel-drive car too much gas, and the back comes around. Steer into the slide and use the gas to hold it.
   The marks on the road, the tire smoke and the sound come from the same numbers. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),G=9.81;
/* side force of a tire at a slip angle, as a part of the most it can do. It peaks around 9 degrees and fades slowly after that */
const curve=a=>Math.sin(1.5*Math.atan(9.5*a));
/* ---------- the car itself: where its weight is, how high and how soft it sits ---------- */
function chassis(s,dk,q0){const c=String(s.cls||'')+' '+String(s.model||''),tr=/pickup|truck/i.test(c),van=/van/i.test(c),suv=/sport utility|suv|special purpose/i.test(c),sp=/two.?seater|subcompact|mini-?compact/i.test(c)&&(q0||9)<8||!tr&&!suv&&!van&&(q0||9)<5.6,old=s.y<1988?1:s.y<2000?.45:0,ev=s.fuel==='E';
  const fw=ev?.5:dk==='F'?.61:dk==='A'?.57:tr?.575:sp?.53:.54,h=(ev?.46:tr?.72:suv||van?.68:sp?.49:.55)+old*.02,soft=(tr?1.25:suv||van?1.3:sp?.72:1)*(1+.3*old)*(ev?.85:1);
  return{fw,h,soft,fr:9.6/Math.sqrt(soft),dm:.5-.13*old-(tr?.05:0),ky:tr||van?1.2:ev?1:suv?1.12:1.04,abs:ev||s.y>=(tr?1996:1999)||s.y>=1992&&/luxury|large|midsize/i.test(c),fk:dk==='F'?.955:dk==='A'?.97:.985,rk:1.035+(tr?-.02:0),/* cars built to go fast come with a differential that ties the back wheels together */lsd:sp||(q0||9)<5.8?.5:.1}}
/* the body on its springs: it follows the push late, goes a little too far, and settles */
const spring=(p,v,to,w,d,h)=>{v+=((to-p)*w*w-2*d*w*v)*h;return[p+v*h,v]};
/* ---------- four wheels ----------
   Every wheel has its own weight on it, its own speed and its own grip. The engine turns the driven ones, the brakes slow all four, the handbrake holds the back two,
   and what the road gives back is what moves the car. Nothing in here knows what a drift is: it happens when the back wheels ask for more than they have.
   A tire has one amount of grip for everything. What it spends on pushing or braking is gone for the turn. */
const FC=1.4,FB=2.08,KP=.1,AP=.155,grip=q=>Math.sin(FC*Math.atan(FB*q));
/* me.v = forward, me.vy = sideways to the right, me.w = how fast it turns (rad/s), me.u = how fast each tire's tread moves (front left, front right, back left, back right)
   o: drv = what the engine asks of the driven wheels, brk = 0..1, res = air, rolling and the hill (all m/s2), cap = the most the driven wheels hold straight ahead, hp = the helpers: {tcs,esc,dft} */
function turn(me,o){let v=me.v,vy=me.vy||0,w=me.w||0,r=me.r,x=0,z=0;const C=o.ch||{fw:.55,h:.55,soft:1,fr:9.6,dm:.45,ky:1.04,abs:1,fk:.97,rk:1.03,lsd:.1},hp=o.hp||{},a=o.wb*(1-C.fw),b=o.wb*C.fw,K=a*b*C.ky,tw=o.tw||1.55,hw=tw/2,n=Math.max(1,Math.ceil(o.dt/.0032)),h=o.dt/n,st=o.st,A=o.A;
  const dF=o.dk==='F',dA=o.dk==='A',D=hp.dft?drift(me,o,o.dt):me.df=0,into=(o.raw||0)*(me.dd||1),hl=C.h/o.wb,fs=dF?1:dA?.42:0,loose=o.hb||me.dh>0||D>0,/* loose ground gives way: a tire has to slip more before it bites, and no two wheels stand on the same dirt */kp=KP*(o.off?2:1),ap=AP*(o.off?1.7:1),dg=(me.dst||0)*1.9;
  const U=me.u&&me.u.length===4?me.u:[v,v,v,v],SY=me.sy||(me.sy=[0,0,0,0]),PB=me.pb4||(me.pb4=[1,1,1,1]);let lt=me.lt||0,lv=me.lv||0,ro=me.rl||0,rv=me.rv||0,tc=me.tc==null?1:me.tc,lat=0,lon=0,af=0,ar=0,qf=0,qr=0,absk=0;
  /* tires that push hold as well as the car is known to pull away */const share=dA?1:dF?Math.max(.3,C.fw-hl*Math.min(1,o.cap/G)):Math.max(.3,1-C.fw+hl*Math.min(1,o.cap/G)),kx=cl((o.cap||A)*1.2/(A*share),.5,3.2),mD=.05,mN=.024,cs=Math.cos(st),sn=Math.sin(st),lost=1-(o.jolt||0),bias=C.abs?.64:.7;
  const vs=v;for(let i=0;i<n;i++){const sp=Math.hypot(v,vy),k=cl((sp-1.6)/2.4,0,1),bt=Math.atan2(vy,Math.max(1,Math.abs(v)));
    /* gas puts weight on the back, braking puts it on the front, a turn puts it on the outside, and it takes the springs a moment */
    [lt,lv]=spring(lt,lv,cl(lon/G,-1.2,1.2),C.fr,C.dm+.12,h);[ro,rv]=spring(ro,rv,cl(lat/G,-1.3,1.3)*k,C.fr*.86,C.dm,h);const ff=cl(C.fw-hl*lt,.2,.88),fr=1-ff,tr=ro*C.h/tw,rf=dF?.56:.53;
    /* stability control: it compares where you steer with how the car turns, and brakes one wheel to bring it back */let e4=[0,0,0,0],cut=1;
    if(hp.esc&&!loose&&v>5){const lim=A*.96/sp,wr=cl(v*Math.tan(st)/(o.wb*(1+.0022*v*v)),-lim,lim),e=w-wr,os=Math.abs(bt)>.07&&(e*w>0&&Math.abs(e)>.1||Math.abs(bt)>.16);if(os){const q=cl((Math.abs(bt)-.05)*9+Math.abs(e)*2,0,1);e4[w>0?0:1]=q*A*.4;cut=1-q*.9}else if(Math.abs(wr)>Math.abs(w)+.16&&sp>8){const q=cl((Math.abs(wr)-Math.abs(w)-.12)*3,0,1);e4[w>0?3:2]=q*A*.1;cut=1-q*.75}me.escOn=cut<.8?1:0}
    let T=(o.drv||0)*(1+mD*(dA?4:2))*((o.drv||0)*v>0?1.14:1);/* the engine turns the wheels themselves too */const uD=dF?(U[0]+U[1])/2:dA?(U[0]+U[1]+U[2]+U[3])/4:(U[2]+U[3])/2;/* traction control lets go of the gas when the driven wheels run away */if(hp.tcs&&!loose&&T*v>=0){const s0=(Math.abs(uD)-Math.abs(v))/Math.max(Math.abs(v),2.2);tc=cl(tc+(s0>.12?-(s0-.1)*20:(.12-s0)*28)*h,.06,1);if(T*uD>0)T*=tc*cut}else tc=Math.min(1,tc+6*h);
    let X4=0,Y4=0,M4=0;af=ar=0;qf=qr=0;
    for(let j=0;j<4;j++){const F=j<2,R=j&1,xf=F?a:-b,xr=R?hw:-hw,vx=v-w*xr,vz=vy+w*xf,c=F?cs:1,s=F?sn:0,vl=vx*c+vz*s,vt=-vx*s+vz*c,Dn=Math.max(Math.abs(vl),1.6),z0=(F?C.fw:1-C.fw)/2,N=Math.max(.015,(F?ff:fr)/2-(R?1:-1)*tr*(F?rf:1-rf)),mu=A*N*lost*(o.mu?o.mu[j]:1)*(F?C.fk:C.rk)*cl(1-.13*(N/z0-1),.72,1.12)*(o.off?1+.2*Math.sin(dg+j*2.3)*Math.sin(dg*.37+j*1.1):1),drvn=F?fs>0:fs<1,w4=o.wr?o.wr[j]*cl(vl*2,-1,1):0;/* wr: water or mud that holds this wheel back */
      /* a tire has to roll a bit before it pulls sideways */SY[j]+=(-vt/Dn-SY[j])*(1-Math.exp(-Math.max(sp,2)*h/.34));const sy=cl(SY[j],-4,4),sx=cl((U[j]-vl)/Dn,-6,6),gx=drvn&&sx*T>0?kx:1,qx=sx/kp,qy=sy/ap,q=Math.hypot(qx,qy)+1e-6,f=mu*grip(q)/q,Fx=f*qx*gx,Fy=f*qy;if(F){qf=Math.max(qf,Math.abs(qy),q*.55);af+=Math.atan(sy)/2}else{qr=Math.max(qr,q);ar+=Math.atan(sy)/2}
      let m=drvn?mD:mN,t=drvn?T*(F?fs:1-fs)/2:0;if(drvn){/* the differential: an open one lets one wheel spin, a tight one ties the two together */const o2=U[j^1],lk=(C.lsd||.1)*Math.abs(T)*.5+(C.lsd>.2||D?.5:.1);t+=cl((o2-U[j])*5,-lk,lk);if(dA)t+=cl(((F?(U[2]+U[3]):(U[0]+U[1]))/2-U[j])*3,-1.2,1.2)}
      let B=(o.brk||0)*(o.bm||9)*(F?bias:1-bias)/2;if(C.abs&&B>0&&sp>1.6){const lk=(Math.abs(vl)-Math.abs(U[j]))/Dn;PB[j]=cl(PB[j]+(lk>.14?-16:6)*h,.12,1);if(PB[j]<.8)absk=1;B*=PB[j]}else PB[j]=1;B+=e4[j];if(o.hb&&!F)B+=A*.75;if(o.hold)B+=9;
      const me4=m+h*Math.abs(f*gx/(kp*Dn));let u=U[j]+h*(t-Fx)/me4;const db=h*B/me4;u=Math.abs(u)<=db?0:u-Math.sign(u)*db;U[j]=u;
      const Lx=(Fx-w4*.25)*c-Fy*s,Ly=(Fx-w4*.25)*s+Fy*c;X4+=Lx;Y4+=Ly;M4+=xf*Ly-xr*Lx}
    lon=X4;lat=Y4;let v1=v+(X4+vy*w*k+(o.push||0))*h;/* standing still: nothing moves until something is stronger than what holds it */const rs=(o.drag||0)*h;v1=Math.abs(v1)<=rs?0:v1-Math.sign(v1)*rs;if((o.brk>.05||o.hold||o.hb)&&Math.abs(v)<.35&&(v>0)!==(v1>0))v1=0;v=v1;
    vy+=(Y4-v*w)*h*k;w+=M4/K*h*k;/* air and rubber slow every spin a little */w*=Math.exp(-h*(.25+(Math.abs(bt)>.9?(Math.abs(bt)-.9)*5:0)));w=cl(w,-3.2,3.2);
    /* drift help: hands and feet that keep the angle you ask for. More wheel into the turn is more angle, less is less, the other way swings it over */
    if(D&&!o.hb){const d=me.dd,g=dF?.7:1,want=(into>0?.42+.32*into:.42*(1+into*1.9))*g,er=want+Math.atan2(vy,Math.max(1,v))*d,wt=cl(lat/Math.max(4,sp)+d*cl(er*3.4,-1.5,1.5),-2.4,2.4);w+=(wt-w)*(1-Math.exp(-h/.13))*D;v+=Math.abs(lat*Math.sin(bt))*.45*cl(o.gas*1.2,0,1)*(dF?.3:1)*D*h}
    /* walking pace: the wheels simply roll where they point */if(k<1){const w0=v*Math.tan(st)/o.wb,q=(1-Math.exp(-h/.035))*(1-k);w+=(w0-w)*q;vy+=(w0*b-vy)*q}
    const rm=r+w*h/2;x+=(Math.sin(rm)*v+Math.cos(rm)*vy)*h;z+=(-Math.cos(rm)*v+Math.sin(rm)*vy)*h;r+=w*h}
  if(!(Math.abs(v)<200)||!(Math.abs(vy)<200)||!(Math.abs(w)<9)){v=cl(me.v||0,-60,90)||0;vy=w=0;x=z=0;r=me.r;U.fill(v);SY.fill(0)}
  me.u=U;me.v=v;me.vy=vy;me.w=w;me.lt=lt;me.lv=lv;me.rl=ro;me.rv=rv;me.lat=lat;me.lon=lon;me.tc=tc;me.absk=absk;me.uw=dF?(U[0]+U[1])/2:dA?(U[0]+U[1]+U[2]+U[3])/4:(U[2]+U[3])/2;/* what you see: nose and lean, in radians */me.pi=lt*.043*C.soft;me.ro=ro*.058*C.soft;
  const sp=Math.hypot(v,vy);me.beta=sp>2.5?Math.atan2(vy,Math.abs(v)):0;/* where the front wheels would point if you let go of the steering wheel in a slide */me.free=sp>3&&v>0?Math.atan2(vy+w*a,v):0;me.ar=sp>2.5?ar:0;me.af=sp>2.5?af:0;
  me.lock=sp>1&&(Math.abs(U[2])<sp*.3&&(o.hb||o.brk>.5))?1:0;me.sld=sp>1.2||Math.abs(me.uw)>3?Math.max(cl((qr-1.35)/2.2,0,1)*cl(Math.max(sp,Math.abs(me.uw))/6,0,1),me.lock?.75*cl(sp/5,0,1):0):0;me.sldF=sp>4?cl((qf-1.4)/1.8,0,1):0;me.lkF=sp>2&&Math.abs(U[0])<sp*.2&&Math.abs(U[1])<sp*.2?1:0;
  return{x,z,r:r-me.r}}
/* the drift helper. It wakes up when the back is already out (handbrake, or a strong car on the gas) and you stay on the gas. A front-wheel-drive car has no push at the back, so there it only lasts a moment.
   me.df = how much it helps, me.dd = which way it turns (1 right) */
function drift(me,o,dt){const b=me.beta||0,e=Math.abs(b),sp=Math.hypot(me.v,me.vy||0),F=o.dk==='F',raw=o.raw||0;if(o.hb)me.dh=.9;else me.dh=Math.max(0,(me.dh||0)-dt);me.dg=o.gas>.2?.3:Math.max(0,(me.dg||0)-dt);
  if(!(me.df>0)){me.dt=0;if(sp<6||me.v<2||o.hb)return me.df=0;if(!(e>.13&&me.dg>0&&(me.dh>0||!F&&!(o.hp&&(o.hp.esc||o.hp.tcs))&&o.gas>.6&&e>.2&&raw*-b>0)))return me.df=0;me.dd=b<0?1:-1;me.df=.01}
  if(e>.06)me.dd=b<0?1:-1;me.dt+=dt;const hold=me.dg>0&&sp>4.5&&me.v>1&&(e>.07||Math.abs(raw)>.3)&&!(o.brk>.3)&&!(F&&me.dt>1.5);me.df=cl(me.df+(o.hb?0:hold?6:-5)*dt,0,1);return me.df}
/* how far the wheels turn for your hands. Small moves are fine at speed, and full lock asks for a bit more than the tires hold.
   With steering help the car also catches a slide for you. Without it the wheel does what a real one does: it wants to point where the car goes when you let go, and the rest is yours */
function aim(raw,me,o){const sp=Math.hypot(me.v,me.vy||0),kin=Math.atan(o.wb*o.A/(sp*sp+.01)),fr=me.free||0,same=raw*fr>0;let m=Math.min(.6,kin*.97+.03+.075*cl(sp/12,0,1));const c=Math.min(.6,kin*.9+.014),sl=cl((Math.abs(me.ar||0)-.09)/.14,0,1)*(me.v>3?1:0),help=o.help!==0;
  if(me.df>0&&!o.wheel){const D=me.df,s0=fr+raw*.24;return{st:cl(s0*D+(raw*c+fr*.3)*(1-D),-.66,.66),mx:Math.max(.02,m)}}
  /* a real steering wheel, or no help: the same hand always gives the same turn, and in a slide you get all the lock you need to catch it yourself */
  /* no help and no wheel on the desk: your thumb is the steering wheel, all of it, at any speed. Too much at speed and the front washes out or the back comes around. Keys cannot turn it halfway, so they get less at speed */
  if(!help&&!o.wheel){const M=o.keys?Math.min(.6,kin*1.7+.1):.6,k=sl*.5*Math.pow(1-Math.abs(raw),2);return{st:cl(M*(.3*raw+.7*raw*Math.pow(Math.abs(raw),1.1))*(1-k*.5)+fr*k,-.66,.66),mx:M}}
  if(o.wheel||!help){if(same)m+=Math.max(0,Math.min(.62,Math.abs(fr)*1.35+.12)-m)*sl;const k=sl*(help?.18+.2*o.skill:.7*Math.pow(1-Math.abs(raw),2)),q=o.wheel?raw*m:raw*c+raw*Math.abs(raw)*Math.max(0,m-c);return{st:cl(q*(1-k*.5)+fr*k,-.66,.66),mx:Math.max(.02,m)}}
  const q=raw*c+raw*Math.abs(raw)*Math.max(0,m-c),k=sl*(.62+.26*o.skill)*(1-.45*Math.max(0,-Math.sign(fr)*raw));
  return{st:cl(q*(1+k*1.1)+fr*k,-.66,.66),mx:Math.max(.02,m)}}
/* ---------- an automatic gearbox and the engine in front of it ----------
   The engine is strong in the middle of its range, so every gear pulls, fades and hands over to the next. Off the line the fluid coupling slips and multiplies the push.
   How strong the engine is gets worked out so that 0 to 60 takes as long as in the real car */
const GRS={3:[7.4,13,21.5],4:[6.3,11.4,17.6,26],5:[5.4,9.2,14,20,27.5],6:[4.6,8,12.3,17.2,23.5,31.5],8:[4,6.3,9.3,12.4,15.9,20.6,25.4,31.5]};
const tqA=(x,dz)=>x>1.02?0:dz?cl(1.02-2.1*(x-.5)*(x-.5),.3,1.02):cl(1-1.15*(x-.64)*(x-.64),.3,1);
function gears(s,z,top,cap){cap=Math.max(cap,26.8/z*1.45);const ev=s.fuel==='E',dz=s.fuel==='D',n=ev?1:s.y<1982?3:s.y<2004?4:s.y<2009?5:s.y<2016?6:8,red=ev?14000:dz?3800:s.y<1990?4900:s.cyl>=8?5900:6400,b={auto:1,ev,dz,n,red,idle:ev?0:dz?680:740,s:[0],g:1,sh:0,w:0,rpm:0,G:0,tm:s.y<1995?.42:s.y<2010?.3:.17,top};
  if(ev)b.s.push(top*1.02/red);else{const k=(dz?.95:1)*5800/red;/* the same road speed at a lower redline: longer gears */for(const m of GRS[n])b.s.push(m*k*.447/1000)}
  let lo=.4,hi=70;for(let i=0;i<22;i++){const Q=(lo+hi)/2;let t=0,v=0;const q=Object.assign({},b,{K:Q,g:1,G:1,s:b.s});while(v<26.8&&t<80){v=Math.max(0,v+(Math.min(cap*.95,pull(q,v,1,.02))-(.16+v*.018+v*v*.0006))*.02);t+=.02}if(t>z)lo=Q;else hi=Q}b.K=(lo+hi)/2;b.g=1;b.w=b.sh=0;return b}
/* how hard it pushes right now (m/s2). Off the gas it holds the car back */
function pull(b,v,G,dt,o){v=Math.max(0,v);b.G+=(G-b.G)*(1-Math.exp(-dt/(G>b.G?.09:.06)));const g0=b.g,p=b.G*b.G*(1.6-.6*b.G);b.w-=dt;if(b.sh>0)b.sh-=dt;
  const rp=g=>v/b.s[g];if(!b.ev&&b.w<=0&&!(o&&o.hold)){const up=b.red*(.335+.6*p),dn=b.red*(.2+.52*p);if(b.g<b.n&&rp(b.g)>up){b.g++;b.w=.55}else if(b.g>1&&rp(b.g)<dn&&rp(b.g-1)<up*.93){/* foot to the floor: it drops as many gears as it can */b.g--;while(b.g>1&&G>.85&&rp(b.g-1)<b.red*.8)b.g--;b.w=G>.6?.9:.5}if(b.g!==g0){b.sh=b.tm;b.kick=b.g>g0?1:-1}}
  /* the coupling: below about 25 mph the engine turns faster than the wheels do */const w0=rp(b.g),st=b.ev?0:b.red*(b.dz?.42:.38),fl=b.idle+(st-b.idle)*b.G,want=b.ev?w0:Math.max(w0,w0<fl?fl*.72+w0*.28+(w0<st*.5?0:0):w0,b.idle),sr=b.ev?1:cl(w0/Math.max(1,want),0,1),mul=1+.85*Math.pow(1-sr,1.3);
  b.rpm+=(want-b.rpm)*(1-Math.exp(-dt/(b.sh>0?b.tm*.55:.07)));const x=want/b.red,T=b.ev?Math.min(1,b.vb?b.vb/Math.max(b.vb,v):13/Math.max(13,v)):tqA(x,b.dz),k=b.sh>0?(b.ev?1:.25):1,sg=b.ev?.1:b.s[b.g];
  let F=b.K*.00224*b.G*T*mul*k/(b.ev?.0031*1.6:sg);if(b.G<.06&&v>1.5)F-=(b.ev?.75:(.1+.42*x)*Math.min(3,b.s[Math.min(3,b.n)]/sg)*.62)*cl((v-1.5)/3,0,1);return F*(v>b.top*.93?cl((b.top-v)/(b.top*.07),0,1):1)}
/* ---------- the road under you: small bumps all the time, a jolt over a curb ---------- */
function road(me,o){const sp=Math.abs(me.v),d=me.dst=((me.dst||0)+sp*o.dt)%1e4,am=(o.off?.034:o.rough||.0045)*cl(sp/7,0,1),f=o.off?1.25:.62,b=Math.sin(d*f)*.5+Math.sin(d*f*2.37+1.3)*.32+Math.sin(d*f*5.1+.4)*.18,c=Math.sin(d*f*.83+2)*.6+Math.sin(d*f*3.1)*.4;
  if(me.ofw!=null&&me.ofw!==o.off&&sp>2){me.jh=cl(sp*.011,.03,.17);me.jt=0;me.kb=1}me.ofw=o.off;me.jt=(me.jt||0)+o.dt;const j=(me.jh||0)*Math.exp(-me.jt*5.5)*Math.sin(me.jt*21);if(me.jt>1.1)me.jh=0;
  me.hv=(b*am*.55+j*.5)*1;me.pb=b*am*.16+j*.12;me.rb=c*am*.22+j*.08;me.shk=cl(am*9*(o.off?1:.5)+(me.jh||0)*Math.exp(-me.jt*4)*4+(me.sld||0)*.1+(me.absk?.12:0),0,1);return o.off?.02+.03*Math.abs(b):0}
/* ---------- marks, smoke, sound ---------- */
const N=420,SM=46;let M=null,at=0,last=[null,null],pt=0,pi=0,parts=[];
function make(T,sc){const g=new T.BufferGeometry(),p=new Float32Array(N*4*3),c=new Float32Array(N*4*4),ix=[];for(let i=0;i<N;i++)ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,4));g.setIndex(ix);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=2;
  const s=document.createElement('canvas');s.width=s.height=32;const x=s.getContext('2d'),q=x.createRadialGradient(16,16,2,16,16,15);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.6,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);const t=new T.CanvasTexture(s);
  const gs=new T.BufferGeometry();gs.setAttribute('position',new T.BufferAttribute(new Float32Array(SM*3),3));gs.setAttribute('color',new T.BufferAttribute(new Float32Array(SM*4),4));const ps=new T.Points(gs,new T.PointsMaterial({map:t,size:2.3,sizeAttenuation:true,vertexColors:true,transparent:true,depthWrite:false}));ps.frustumCulled=false;ps.renderOrder=5;
  sc.add(m);sc.add(ps);parts=[];at=0;last=[null,null];return{sc,m,ps}}
/* called for every picture. me = the car you drive, or null */
function draw(ts,dt,me,o){const V=window.CF3D;if(!V||!V.port)return;const w=V.world();if(!w.scene)return;const on=me&&o&&(me.sld>.04||me.sldF>.05);if(!M&&!on)return;const T=V.dbg().T;if(!T)return;if(!M||M.sc!==w.scene)M=make(T,w.scene);
  if(on&&o.O!==M.O){M.O=o.O;M.m.geometry.attributes.color.array.fill(0);last=[null,null]}
  const P=M.m.geometry.attributes.position,C=M.m.geometry.attributes.color,H=(x,z)=>V.port.roadY(x,z,Math.sin(me.r),-Math.cos(me.r),me.y)+.035;
  if(on&&me.sld>.12&&!o.off&&o.wet>.6){const s=Math.sin(me.r),c=-Math.cos(me.r),bx=me.x-s*o.wb*.5,bz=me.z-c*o.wb*.5,al=cl(me.sld*.62,.1,.55),vl=Math.hypot(me.v,me.vy)||1,dx=(s*me.v+Math.cos(me.r)*me.vy)/vl,dz=(c*me.v+Math.sin(me.r)*me.vy)/vl;[-1,1].forEach((e,i)=>{const x=bx+Math.cos(me.r)*e*(o.W-.16),z=bz+Math.sin(me.r)*e*(o.W-.16),l=last[i];if(l&&Math.hypot(x-l.x,z-l.z)<.28)return;const q={x,z,a:al,l:[x-dz*.1,H(x-dz*.1,z+dx*.1),z+dx*.1],r:[x+dz*.1,H(x+dz*.1,z-dx*.1),z-dx*.1]};if(l&&Math.hypot(x-l.x,z-l.z)<3){const k=at*4;P.array.set([...l.l,...l.r,...q.l,...q.r],k*3);for(let j=0;j<4;j++)C.array.set([.03,.03,.035,j<2?l.a:q.a],(k+j)*4);at=(at+1)%N;/* the oldest one goes */for(let j=0;j<4;j++)C.array[(at*4+j)*4+3]=0;P.needsUpdate=C.needsUpdate=true}last[i]=q})}else last=[null,null];
  /* smoke: more when the tires slide faster. Dust on dirt, spray on a wet road */
  pt-=dt;if(on&&me.sld>.3&&pt<=0&&Math.hypot(me.v,me.vy)+(me.sld>.5?3:0)>4){pt=(w.LOW>1?.09:.045)/Math.max(.4,me.sld);pi=1-pi;const e=pi?1:-1,s=Math.sin(me.r),c=-Math.cos(me.r),x=me.x-s*o.wb*.5+Math.cos(me.r)*e*(o.W-.1),z=me.z-c*o.wb*.5+Math.sin(me.r)*e*(o.W-.1),col=o.off?[.5,.42,.31]:o.wet<.85?[.72,.76,.8]:[.86,.86,.87];if(parts.length>=SM)parts.shift();parts.push({x,y:H(x,z)+.75,z,vx:(s*me.v+Math.cos(me.r)*me.vy)*.22+(Math.random()-.5),vz:(c*me.v+Math.sin(me.r)*me.vy)*.22+(Math.random()-.5),t:0,L:.8+Math.random()*.7,a:cl(me.sld*(o.wet<.85&&!o.off?.3:.5),.1,.5),col})}
  const q=M.ps.geometry.attributes,dk=o&&o.dark?.45:1;if(parts.length||M.had){M.had=parts.length;parts=parts.filter(p=>(p.t+=dt)<p.L);for(let i=0;i<SM;i++){const p=parts[i];if(!p){q.color.array[i*4+3]=0;continue}p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=(.55+p.t*.5)*dt;p.vx*=1-1.4*dt;p.vz*=1-1.4*dt;const f=1-p.t/p.L;q.position.array.set([p.x,p.y,p.z],i*3);q.color.array.set([p.col[0]*dk,p.col[1]*dk,p.col[2]*dk,p.a*f*Math.min(1,p.t*9)],i*4)}q.position.needsUpdate=q.color.needsUpdate=true}}
/* the sound: a howl on dry road, a hiss on a wet one, a rumble on dirt */
let snd=null;function sound(me,o){const F=window.CFS,ac=F&&F.on()&&F.ctx&&F.ctx();if(!ac||ac.state!=='running'){return}const s=me?Math.max(me.sld||0,(me.sldF||0)*.7,/* the tires start to sing before they let go */Math.abs(me.v)>6?cl((Math.max(Math.abs(me.af||0),Math.abs(me.ar||0))-.085)/.1,0,1)*.34:0):0;if(!snd&&s<.1)return;if(!snd||snd.ac!==ac){const n=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const b=ac.createBufferSource();b.buffer=n;b.loop=true;const f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),g1=ac.createGain(),g2=ac.createGain(),o1=ac.createOscillator(),g3=ac.createGain();f1.type='bandpass';f1.Q.value=9;f2.type='lowpass';f2.frequency.value=700;o1.type='triangle';g1.gain.value=g2.gain.value=g3.gain.value=0;b.connect(f1);f1.connect(g1);g1.connect(ac.destination);b.connect(f2);f2.connect(g2);g2.connect(ac.destination);o1.connect(g3);g3.connect(ac.destination);b.start();o1.start();snd={ac,f1,g1,g2,g3,o1}}
  const t=ac.currentTime,v=me?Math.hypot(me.v,me.vy||0):0,dry=o&&!o.off&&o.wet>.85,p=620+Math.min(v,30)*13+s*160+Math.random()*50;snd.f1.frequency.setTargetAtTime(p,t,.05);snd.o1.frequency.setTargetAtTime(p*1.01,t,.05);snd.g1.gain.setTargetAtTime(dry&&s>.1?s*.42:0,t,.05);snd.g3.gain.setTargetAtTime(dry&&s>.2?s*.022:0,t,.05);snd.g2.gain.setTargetAtTime(!dry&&s>.1?s*.16:0,t,.07)}
function calm(){last=[null,null];if(snd){const t=snd.ac.currentTime;for(const g of[snd.g1,snd.g2,snd.g3])g.gain.setTargetAtTime(0,t,.05)}}
window.CFTIRE={turn,aim,chassis,gears,pull,road,draw,sound,calm,curve,n:()=>[at,parts.length]};
})();
