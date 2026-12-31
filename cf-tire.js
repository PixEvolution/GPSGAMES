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
  return{fw,h,soft,fr:9.6/Math.sqrt(soft),dm:.5-.13*old-(tr?.05:0),ky:tr||van?1.2:ev?1:suv?1.12:1.04,abs:ev||s.y>=(tr?1996:1999)||s.y>=1992&&/luxury|large|midsize/i.test(c),fk:dk==='F'?.955:dk==='A'?.97:.985,rk:1.035+(tr?-.02:0)}}
/* the body on its springs: it follows the push late, goes a little too far, and settles */
const spring=(p,v,to,w,d,h)=>{v+=((to-p)*w*w-2*d*w*v)*h;return[p+v*h,v]};
/* a drift. Pull the handbrake in a turn (or give a strong rear-wheel-drive car a lot of gas) and stay on the gas: the car keeps its angle, and your hands choose how much.
   Steer into the turn for more angle, the other way for less, far the other way and it swings over to the other side. Off the gas it straightens out.
   A front-wheel-drive car has no push at the back, so there it only lasts a moment. me.df = how much it drifts, me.dd = which way it turns (1 right) */
function drift(me,o,dt){const b=me.beta||0,e=Math.abs(b),sp=Math.hypot(me.v,me.vy||0),F=o.dk==='F',raw=o.raw||0;if(o.hb)me.dh=.9;else me.dh=Math.max(0,(me.dh||0)-dt);me.dg=o.gas>.2?.3:Math.max(0,(me.dg||0)-dt);
  const run=me.df>0;if(!run){me.dt=0;if(sp<6||me.v<2||o.hb||o.off&&sp<8)return me.df=0;/* it begins where the slide already is */if(!(e>.13&&me.dg>0&&(me.dh>0||!F&&o.use>.95&&o.gas>.6&&e>.2&&raw*-b>0)))return me.df=0;me.dd=b<0?1:-1;me.df=.01}
  if(e>.06)me.dd=b<0?1:-1;me.dt+=dt;const hold=me.dg>0&&sp>4.5&&me.v>1&&(e>.07||Math.abs(raw)>.3)&&!o.lock&&!(F&&me.dt>1.5);me.df=cl(me.df+(o.hb?0:hold?6:-5)*dt,0,1);return me.df}
/* one small step for the whole car. me.v = forward, me.vy = sideways to the right, me.w = how fast it turns (rad/s) */
function turn(me,o){let v=me.v,vy=me.vy||0,w=me.w||0,r=me.r,x=0,z=0;const C=o.ch||{fw:.55,h:.55,soft:1,fr:9.6,dm:.45,ky:1.04,abs:1,fk:.97,rk:1.03},a=o.wb*(1-C.fw),b=o.wb*C.fw,K=a*b*C.ky,n=Math.max(1,Math.ceil(o.dt/.004)),h=o.dt/n,st=o.st,A=o.A;
  const D=drift(me,o,o.dt),into=(o.raw||0)*(me.dd||1);const use=cl(o.use,0,1.6),dF=o.dk==='F',dR=o.dk==='R'||!o.dk,go=o.gas>.05,hl=C.h/o.wb;let lt=me.lt||0,lv=me.lv||0,ro=me.rl||0,rv=me.rv||0,sf=me.saf||0,sr=me.sar||0,af=0,ar=0,lat=0;
  /* brakes: they take most from the front. Locked wheels only slide, and cannot steer */const lk=!!o.lock,bk=1-.42*o.brk*o.brk;
  let fk=C.fk*bk,rk=C.rk*(1-.3*o.brk*o.brk);if(go&&!o.hb){if(dF)fk*=use>1.02?.55:Math.sqrt(1-.5*Math.min(1,use*use));else if(dR)rk*=Math.abs(me.ar||0)>.2&&use>.5?Math.min(1,.7+.8*Math.max(0,Math.abs(me.beta||0)-.4)):use>1.02?Math.max(.42,.62-.18*(use-1)):Math.sqrt(1-.6*use*use);else{const q=Math.sqrt(1-.22*Math.min(1,use*use));fk*=q;rk*=q}}
  const lost=1-.07*Math.min(1.2,Math.abs(ro))*C.soft-(o.jolt||0);
  for(let i=0;i<n;i++){const sp=Math.hypot(v,vy),vx=Math.max(Math.abs(v),2),k=cl((sp-2)/2.6,0,1),vf=vy+w*a,vr=vy-w*b;
    /* gas puts weight on the back, braking puts it on the front, and it takes the springs a moment */[lt,lv]=spring(lt,lv,cl(o.ac/G,-1.1,1.1),C.fr,C.dm+.12,h);const ff=cl(C.fw-hl*lt,.3,.8),fr=1-ff;
    af=Math.atan((v*Math.tan(st)-vf)/vx);ar=Math.atan(-vr/vx);/* a tire has to roll a bit before it pulls sideways */const rx=1-Math.exp(-Math.max(sp,2)*h/.42);sf+=(af-sf)*rx;sr+=(ar-sr)*rx;
    let Ff,Fr,Fx=0;if(lk&&sp>.2){const q=Math.max(.4,Math.hypot(v,vf));Ff=-A*ff*.72*vf/q}else{Ff=A*ff*fk*lost*curve(sf);Fx=-Math.abs(Ff*Math.sin(st))*Math.sign(v)}
    /* locked back wheels only drag: the force points against the way they move, so nearly nothing is left to hold the back in line */
    if((o.hb||lk)&&sp>.2){const q=Math.max(.4,Math.hypot(v,vr)),m=A*fr*(lk&&!o.hb?.74:.8);Fr=-m*vr/q;if(!lk)Fx-=m*v/q}else Fr=A*fr*rk*lost*curve(sr);
    lat=(Ff*Math.cos(st)+Fr);[ro,rv]=spring(ro,rv,cl(lat/G,-1.3,1.3)*k,C.fr*.86,C.dm,h);
    const v1=v+(vy*w+Fx)*h;v=(v>0)!==(v1>0)&&Math.abs(v)<.6?0:v1;vy+=(lat-v*w)*h*k;w+=(Ff*Math.cos(st)*a-Fr*b)/K*h*k;
    /* a car does not like to spin faster and faster: the tires scrub it off */const e=Math.abs(Math.atan2(vy,Math.abs(v)+.01));const free=!o.hb&&!lk&&v>1;/* on the grip side of a slide the body settles quickly, so the car goes where you point it */w*=Math.exp(-h*(.45+(free&&!D?cl(sp/9,0,2.6)*cl(1-e/.22,0,1):0)+(e>.62?(e-.62)*6:0)));w=cl(w,-2.9,2.9);/* the drift: turn as fast as the way bends, and a bit more or less until the angle is the one you ask for */if(D&&!o.hb){const d=me.dd,g=o.dk==='F'?.7:1,bt=(into>0?.42+.32*into:.42*(1+into*1.9))*g,er=bt+Math.atan2(vy,Math.max(1,v))*d,wt=cl(lat/Math.max(4,sp)+d*cl(er*3.4,-1.5,1.5),-2.4,2.4);w+=(wt-w)*(1-Math.exp(-h/.11))*D;/* the back wheels keep pushing it around, so it does not lose all its speed */v+=Math.abs(Fr*Math.sin(Math.atan2(vy,Math.max(1,v))))*.62*cl(o.gas*1.2,0,1)*(o.dk==='F'?.3:1)*D*h}
    /* town speed: a street corner answers your hands at once */if(free&&!D&&sp<13&&e<.3){const as=cl(1.3-sp/10,0,1)*cl(1-e/.3,0,1),mxw=A*.93*C.fk/Math.max(1,sp),w0=cl(v*Math.tan(st)/o.wb,-mxw,mxw);w+=(w0-w)*(1-Math.exp(-h/.13))*as}
    /* walking pace: the wheels simply roll where they point */if(k<1){const w0=v*Math.tan(st)/o.wb,q=(1-Math.exp(-h/.035))*(1-k);w+=(w0-w)*q;vy+=(w0*b-vy)*q}
    const rm=r+w*h/2;x+=(Math.sin(rm)*v+Math.cos(rm)*vy)*h;z+=(-Math.cos(rm)*v+Math.sin(rm)*vy)*h;r+=w*h}
  me.v=v;me.vy=vy;me.w=w;me.lt=lt;me.lv=lv;me.rl=ro;me.rv=rv;me.saf=sf;me.sar=sr;me.lat=lat;/* what you see: nose and lean, in radians */me.pi=lt*.043*C.soft;me.ro=ro*.058*C.soft;
  const sp=Math.hypot(v,vy);me.beta=sp>2.5?Math.atan2(vy,Math.abs(v)):0;/* where the front wheels would point if you let go of the steering wheel in a slide */me.free=sp>3&&v>0?Math.atan2(vy+w*a,v):0;me.ar=sp>2.5?ar:0;me.af=sp>2.5?af:0;
  me.lock=(o.hb||lk)&&sp>.8?1:0;const s=sp>2.5?cl((Math.abs(ar)-.15)/.22,0,1):0,f=sp>5?cl((Math.abs(af)-.2)/.25,0,1):0;me.sld=Math.max(s,me.lock?cl(sp/5,.0,1)*.75:0,go&&!dF&&use>1.25&&o.wet>.85?cl((use-1.15)*.8,0,.8):0);me.sldF=Math.max(f,lk?cl(sp/6,0,1):0);
  return{x,z,r:r-me.r}}
/* how far the wheels turn for your hands. Small moves are fine at speed, and full lock asks for a bit more than the tires hold */
function aim(raw,me,o){const sp=Math.hypot(me.v,me.vy||0),kin=Math.atan(o.wb*o.A/(sp*sp+.01)),fr=me.free||0,same=raw*fr>0;let m=Math.min(.6,kin*.97+.03+.075*cl(sp/12,0,1));const c=Math.min(.6,kin*.9+.014),sl=cl((Math.abs(me.ar||0)-.09)/.14,0,1)*(me.v>3?1:0);
  /* in a drift the front wheels look where the car goes, and your hands add to that */if(me.df>0){const D=me.df,s0=fr+raw*.24;if(!o.wheel)return{st:cl(s0*D+(raw*c+fr*.3)*(1-D),-.66,.66),mx:Math.max(.02,m)}}
  /* a real steering wheel: the same hand always gives the same turn, and in a slide you get all the lock you need to catch it yourself. The car only helps a little */
  if(o.wheel){if(same)m+=Math.max(0,Math.min(.6,Math.abs(fr)*1.25+.08)-m)*sl;const k=sl*(.18+.2*o.skill);return{st:cl(raw*m*(1-k*.5)+fr*k,-.66,.66),mx:Math.max(.02,m)}}
  const q=raw*c+raw*Math.abs(raw)*Math.max(0,m-c);
  /* the wheel turns itself into a slide, like in a real car. A good driver catches it better */const k=sl*(.62+.26*o.skill)*(1-.45*Math.max(0,-Math.sign(fr)*raw));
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
