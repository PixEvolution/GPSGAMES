/* CARPG — Redline Digital. Coming off a bike: you fly over the bars, slide next to it or go over the back, roll until you stop,
   lie there for a moment, get up, run to the bike and pick it up. The bike slides its own way.
   One fall = make({...}): x,y,z where, r which way the bike points, vx,vz how fast and where to, vy up, how: 'over' | 'low' | 'back'. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,
 X=()=>window.CF3D&&CF3D.port,P=()=>window.CFPLAY,Y=()=>window.CFPPL,near=(a,t)=>t+Math.round((a-t)/TAU)*TAU;
/* hips, knees / shoulders, elbows / trunk / arms out to the side */
const TUCK={A:[1.25,.8,-1.5,-1.1],B:[1.3,.9,1.1,1.3],T:-.45,o:[.25,.3],y:0,I:[0,0,0,-.3]},FLY={A:[.45,-.25,-.6,-.9],B:[2.3,1.9,.35,.5],T:-.15,o:[.7,.6],y:0,I:[0,.1,0,.2]},
 LIE={A:[.1,.42,-.15,-.85],B:[.35,1.9,.3,.7],T:-.03,o:[.75,.5],y:0,I:[.5,0,0,0]},SLIDE={A:[.25,.7,-.3,-1],B:[.7,1.2,.5,.9],T:-.12,o:[.6,.8],y:0,I:[-.3,0,0,-.2]},KNEEL={A:[1.55,.35,-2,-1.75],B:[.5,.75,.35,.3],T:-.62,o:[.12,.12],y:0,I:[0,0,0,.1]};
function make(o){const v=Math.hypot(o.vx,o.vz),d=v>.3?Math.atan2(o.vx,-o.vz):o.r,g0=CFROLL.ground(o.x,o.z),up=o.y-g0>1.3,y0=o.y;
  const f={t:0,ph:'fall',pt:0,how:o.how,v0:v,d,s:o.s||1,gr:(x,z)=>up?y0:CFROLL.ground(x,z),big:o.big?1:0,done:0,
    /* you */x:o.x,z:o.z,y:o.y+(o.how==='low'?.5:1),vx:o.vx*(o.how==='back'?.7:.88),vz:o.vz*(o.how==='back'?.7:.88),vy:(o.vy||0)*.5+(o.how==='low'?.4:o.how==='back'?1.1:1.5+Math.min(3.2,v*.14)),h:o.how==='low'?o.r:d,th:o.how==='back'?.5:-.3,fi:0,w:o.how==='low'?0:(o.how==='back'?1:-1)*cl(2.5+v*.32,3,9),sd:Math.sign(o.ln||0)||(Math.random()<.5?1:-1),sp:(Math.random()-.5)*(o.how==="low"?1.6:3),
    /* the bike */b:{x:o.x,z:o.z,y:o.y,r:o.r,ln:o.ln||0,ps:o.ps||0,a:0,v:0},bx:o.vx*(o.how==='over'?o.stop?-.12:.55:.93),bz:o.vz*(o.how==='over'?o.stop?-.12:.55:.93),bw:(Math.random()-.5)*Math.min(5,v*.3),L:o.L||2,hit:0};
  f.q=Object.assign(CFROLL.fresh(),{af:1,v:0,ln:f.b.ln,ps:f.b.ps});return f}
const solid=(x,z,r)=>{try{return P().blocked(x,z,r)}catch(e){return 0}};
function slide(p,dt,mu,r,bounce){/* over the ground until it is still. A wall sends it back a little */
  const v=Math.hypot(p.vx,p.vz);if(v<.02){p.vx=p.vz=0;return 0}const k=Math.max(0,v-mu*9.81*dt)/v;p.vx*=k;p.vz*=k;const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;if(solid(nx,nz,r)&&!solid(p.x,p.z,r)){if(!solid(nx,p.z,r)){p.vz*=-bounce;p.x=nx}else if(!solid(p.x,nz,r)){p.vx*=-bounce;p.z=nz}else{p.vx*=-bounce;p.vz*=-bounce}return 1}p.x=nx;p.z=nz;return 0}
function step(f,dt,skip){if(f.done)return;f.t+=dt;f.pt+=dt;const n=Math.max(1,Math.ceil(dt/.02)),e=dt/n;
  for(let i=0;i<n;i++){/* the bike falls on its side and slides */const b=f.b,B={x:b.x,z:b.z,vx:f.bx,vz:f.bz},g=f.gr(b.x,b.z);
    if(f.ph!=='up2'){b.ln+=(f.sd*1.38-b.ln)*(1-Math.exp(-e/.16));slide(B,e,b.y>g+.06?0:.5,.35,.3);b.x=B.x;b.z=B.z;f.bx=B.vx;f.bz=B.vz;b.r+=f.bw*e;f.bw*=Math.exp(-e/.7);const g2=f.gr(b.x,b.z);if(b.y>g2+.02){f.bv=(f.bv||0)-9.81*e;b.y=Math.max(g2,b.y+f.bv*e)}else{b.y=g2;f.bv=0}b.ps*=Math.exp(-e/.2)}
    if(f.ph==='fall'){const g3=f.gr(f.x,f.z),lo=f.how==='low'?.2:.24;f.vy-=9.81*e;f.y+=f.vy*e;const on=f.y<=g3+lo;if(on){if(f.vy<-2.2){f.hit=Math.max(f.hit,-f.vy);if(f.how!=='low')f.w*=.75;f.vy*=-.24}else f.vy=0;f.y=g3+lo;f.air=0}else f.air=1;
      const v0=Math.hypot(f.vx,f.vz);if(slide(f,e,on?.72:0,.3,.25)&&v0>3)f.w*=-.4;const v=Math.hypot(f.vx,f.vz);f.h+=f.sp*e*Math.min(1,v/6);
      if(f.how==='low'){f.fi+=(-f.sd*1.42-f.fi)*(1-Math.exp(-e/.14));f.th+=(0-f.th)*(1-Math.exp(-e/.3))}
      else if(on&&v<2.6){/* out of speed: the last half turn ends on your back or your belly */const t=Math.round((f.th-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2;f.th+=(t-f.th)*(1-Math.exp(-e/.13));f.w=0}
      else{f.th+=f.w*e;if(on)f.w+=(Math.sign(f.w||-1)*Math.min(8.5,v/.62)-f.w)*(1-Math.exp(-e/.4))}
      if(on&&v<.35&&f.pt>.7||f.pt>6){f.ph='lie';f.pt=0;f.th0=f.th;f.fi0=f.fi}}}
  if(f.ph==='lie'&&!f.hold&&(f.pt>(f.rest||.45)+Math.min(.6,f.v0*.02)||skip&&f.pt>.15)){f.ph='up';f.pt=0}
  if(f.ph==='up'&&f.pt>.85&&f.ped)f.done=1;else if(f.ph==='up'&&f.pt>.85){f.ph='run';f.pt=0;f.sx=f.x;f.sz=f.z;const b=f.b,s=-f.sd,D=Math.hypot(b.x-f.x,b.z-f.z)||1;/* next to the bike, on the side you are on */f.tx=b.x+(f.x-b.x)/D*.75;f.tz=b.z+(f.z-b.z)/D*.75;f.D=Math.max(0,D-.75);f.rv=Math.max(4.6,f.D/2.6);void s}
  if(f.ph==='run'){const u=f.D?f.pt*f.rv/f.D:1;f.step=(f.step||0)+dt*Math.min(3.1,Y().cad(f.rv))*TAU;f.x=mix(f.sx,f.tx,cl(u,0,1));f.z=mix(f.sz,f.tz,cl(u,0,1));const t=Math.atan2(f.b.x-f.sx,-(f.b.z-f.sz));if(f.D>.3){const k=((t-f.h+Math.PI)%TAU+TAU)%TAU-Math.PI;f.h+=k*(1-Math.exp(-dt/.09))}if(u>=1){if(f.noride)f.done=1;else{f.ph='up2';f.pt=0;f.b0=f.b.ln}}}
  if(f.ph==='up2'){/* the bike comes up, and you with it */const u=sm(f.pt/.5);f.b.ln=f.b0*(1-u)-.1*u;if(f.pt>.55)f.done=1}
  f.b.v=Math.hypot(f.bx,f.bz);Object.assign(f.q,{ln:f.b.ln,ps:f.b.ps,af:1,v:0,a:f.q.a+f.b.v*dt*.4})}
/* how you look right now: for the people drawer in cf-3d.js */
function body(f,look,t,flags){const T=CFROLL.T(),YY=Y(),s=look&&look.s||1;if(!T||!YY)return null;const st=YY.stand(t,1,1);let pose,hy,th=f.th,fi=f.fi,g=f.gr(f.x,f.z);const k=f.t*7.5,wob=(p,a)=>({A:p.A.map((v,i)=>v+a*Math.sin(k+i*1.7)*.5),B:p.B.map((v,i)=>v+a*Math.sin(k*.9+i*2.1+1)*(i<2?.9:.3)),T:p.T+a*.1*Math.sin(k*.7),o:p.o.map((v,i)=>v+a*.25*Math.abs(Math.sin(k*.8+i))),y:0,I:p.I});
  if(f.ph==='fall'){const v=Math.hypot(f.vx,f.vz),c=Math.abs(Math.cos(th));f.am=f.am==null?0:f.am;const base=f.how==='low'?SLIDE:YY.mixP(TUCK,FLY,f.air?cl(f.pt*3,0,1):cl(.25-v*.02,0,1));pose=YY.mixP(wob(base,cl(v*.05,.05,.55)),LIE,f.how==='low'?0:sm((2.4-v)/2.2)*(f.air?0:1));hy=f.y+(f.how==='low'?0:f.air?0:c*.24)}
  else if(f.ph==='lie'){pose=f.how==='low'?YY.mixP(SLIDE,LIE,sm(f.pt/.3)):LIE;hy=g+(f.how==='low'?.2:.17)}
  else if(f.ph==='up'){const u=f.pt/.85,a=sm(u/.55),b=sm((u-.45)/.55),t0=near(f.th0,0);/* on the knees first, then on your feet */th=mix(f.th0,t0-.25,a)+.25*b;fi=f.fi0*(1-a);pose=YY.mixP(YY.mixP(f.how==='low'?SLIDE:LIE,KNEEL,a),st,b);hy=g+mix(mix(.2,.5,a),.92,b)*s}
  else{th=fi=0;const r=f.ph==='run';pose=r?YY.walk(f.step||0,1,1,null,0):YY.mixP(st,KNEEL,Math.sin(cl(f.pt/.5,0,1)*Math.PI)*.45);hy=g+.92*s-(r?0:Math.sin(cl(f.pt/.5,0,1)*Math.PI)*.16)}
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(th,-f.h,fi,'YXZ'));m.setPosition(f.x,hy,f.z);m.multiply(new T.Matrix4().makeTranslation(0,-.92*s,0));return{m,look,pose,f:(flags||0)&~YY.F.grip,near:1}}
/* the camera stays with you, not with the bike */
function cam(c,f,dt){const k=f.ck||(f.ck={h:f.d,x:f.x,y:f.y,z:f.z,d:3.4}),e=1-Math.exp(-dt/.12);k.x+=(f.x-k.x)*e;k.y+=(Math.max(f.gr(f.x,f.z)+.6,f.y)-k.y)*e;k.z+=(f.z-k.z)*e;k.d+=(4.6-k.d)*(1-Math.exp(-dt/.5));let D=k.d;for(let q=.6;q<k.d;q+=.4)if(solid(k.x-Math.sin(k.h)*q,k.z+Math.cos(k.h)*q,.15)){D=Math.max(.9,q-.3);break}const x=k.x-Math.sin(k.h)*D,z=k.z+Math.cos(k.h)*D,y=Math.max(k.y+1.15,f.gr(x,z)+.5);c.position.set(x,y,z);c.lookAt(k.x,k.y+.15,k.z);c.updateMatrixWorld()}
/* ---------- your own ---------- */
let F=null;const CF={make,step,body,cam,
  start:(o,end)=>{F=make(o);F.end=end;return F},on:()=>F,
  /* one picture: returns 1 as long as you are down. me = where you are, for everything else in the game */
  run:(me,dt,skip)=>{if(!F)return 0;step(F,dt,skip);me.v=0;me.vy=0;if(F.done){const f=F;F=null;me.x=f.b.x;me.z=f.b.z;me.r=((f.b.r%TAU)+TAU)%TAU;me.cy=null;if(f.end)try{f.end(f)}catch(e){window.CFFALLERR=e}return 0}me.x=F.x;me.z=F.z;return 1},
  stop:()=>{F=null},mine:(look,t,fl)=>F?body(F,look,t,fl):null,view:(c,two,dt)=>{if(F&&!two)cam(c,F,dt)}};
window.CFFALL=CF})();
