/* CARPG — Redline Digital. What the four tires do: they hold until they cannot, and then the car slides.
   Front and back tires are worked out on their own. Turn too hard and the front pushes wide. Pull the handbrake, or give a strong
   rear-wheel-drive car too much gas, and the back comes around. Steer into the slide and use the gas to hold it.
   The marks on the road, the tire smoke and the sound come from the same numbers. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),G=9.81;
/* side force of a tire at a slip angle, as a part of the most it can do. It peaks around 9 degrees and fades slowly after that */
const curve=a=>Math.sin(1.5*Math.atan(9.5*a));
/* one small step for the whole car. me.v = forward, me.vy = sideways to the right, me.w = how fast it turns (rad/s) */
function turn(me,o){let v=me.v,vy=me.vy||0,w=me.w||0,r=me.r,x=0,z=0;const a=o.wb*.5,K=a*a*1.1,n=Math.max(1,Math.ceil(o.dt/.005)),h=o.dt/n,st=o.st,A=o.A;
  /* braking puts weight on the front, gas puts it on the back */const ff=cl(.5-.2*cl(o.ac/G,-1,1),.34,.68),use=cl(o.use,0,1.6),dF=o.dk==='F',dR=o.dk==='R'||!o.dk,go=o.gas>.05,bk=1-.35*o.brk*o.brk;
  let fk=.97*bk,rk=1.02*bk;if(go&&!o.hb){if(dF)fk*=use>1.02?.55:Math.sqrt(1-.5*Math.min(1,use*use));else if(dR)rk*=Math.abs(me.ar||0)>.2&&use>.5?Math.min(1,.66+.7*Math.max(0,Math.abs(me.beta||0)-.55)):use>1.02?Math.max(.4,.6-.18*(use-1)):Math.sqrt(1-.6*use*use);else{const q=Math.sqrt(1-.22*Math.min(1,use*use));fk*=q;rk*=q}}
  let af=0,ar=0;for(let i=0;i<n;i++){const sp=Math.hypot(v,vy),vx=Math.max(Math.abs(v),2),k=cl((sp-2)/2.6,0,1),vf=vy+w*a,vr=vy-w*a;
    af=Math.atan((v*Math.tan(st)-vf)/vx);ar=Math.atan(-vr/vx);const Ff=A*ff*fk*curve(af),Rm=A*(1-ff)*rk;let Fr,Fx=-Math.abs(Ff*Math.sin(st))*Math.sign(v);
    /* locked back wheels only drag: the force points against the way they move, so nearly nothing is left to hold the back in line */
    if(o.hb&&sp>.2){const q=Math.max(.4,Math.hypot(v,vr)),m=A*(1-ff)*.8;Fr=-m*vr/q;Fx-=m*v/q}else Fr=Rm*curve(ar);
    const v1=v+(vy*w+Fx)*h;v=(v>0)!==(v1>0)&&Math.abs(v)<.6?0:v1;vy+=(Ff*Math.cos(st)+Fr-v*w)*h*k;w+=(Ff*Math.cos(st)-Fr)*a/K*h*k;
    /* a car does not like to spin faster and faster: the tires scrub it off */const b=Math.abs(Math.atan2(vy,Math.abs(v)+.01));w*=Math.exp(-h*(.5+(b>.7?(b-.7)*5:0)));w=cl(w,-2.9,2.9);
    /* walking pace: the wheels simply roll where they point */if(k<1){const w0=v*Math.tan(st)/o.wb,q=(1-Math.exp(-h/.035))*(1-k);w+=(w0-w)*q;vy+=(w0*a-vy)*q}
    const rm=r+w*h/2;x+=(Math.sin(rm)*v+Math.cos(rm)*vy)*h;z+=(-Math.cos(rm)*v+Math.sin(rm)*vy)*h;r+=w*h}
  me.v=v;me.vy=vy;me.w=w;const sp=Math.hypot(v,vy);me.beta=sp>2.5?Math.atan2(vy,Math.abs(v)):0;/* where the front wheels would point if you let go of the steering wheel in a slide */me.free=sp>3&&v>0?Math.atan2(vy+w*a,v):0;me.ar=sp>2.5?ar:0;me.af=sp>2.5?af:0;
  me.lock=o.hb&&sp>.8?1:0;const s=sp>2.5?cl((Math.abs(ar)-.15)/.22,0,1):0,f=sp>5?cl((Math.abs(af)-.2)/.25,0,1):0;me.sld=Math.max(s,me.lock?cl(sp/5,.0,1)*.75:0,go&&!dF&&use>1.25&&o.wet>.85?cl((use-1.15)*.8,0,.8):0);me.sldF=f;
  return{x,z,r:r-me.r}}
/* how far the wheels turn for your hands. Small moves are fine at speed, and full lock asks for a bit more than the tires hold */
function aim(raw,me,o){const sp=Math.hypot(me.v,me.vy||0),kin=Math.atan(o.wb*o.A/(sp*sp+.01)),m=Math.min(.6,kin*.97+.018+.075*cl(sp/12,0,1)),c=Math.min(.6,kin*.9+.014),q=raw*c+raw*Math.abs(raw)*Math.max(0,m-c);
  /* the wheel turns itself into a slide, like in a real car. A good driver catches it better */const k=cl((Math.abs(me.ar||0)-.09)/.14,0,1)*(me.v>3?1:0)*(.62+.26*o.skill)*(1-.45*Math.max(0,-Math.sign(me.free||0)*raw));
  return{st:cl(q*(1+k*1.1)+(me.free||0)*k,-.66,.66),mx:Math.max(.02,m)}}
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
let snd=null;function sound(me,o){const F=window.CFS,ac=F&&F.on()&&F.ctx&&F.ctx();if(!ac||ac.state!=='running'){return}const s=me?Math.max(me.sld||0,(me.sldF||0)*.7):0;if(!snd&&s<.1)return;if(!snd||snd.ac!==ac){const n=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const b=ac.createBufferSource();b.buffer=n;b.loop=true;const f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),g1=ac.createGain(),g2=ac.createGain(),o1=ac.createOscillator(),g3=ac.createGain();f1.type='bandpass';f1.Q.value=9;f2.type='lowpass';f2.frequency.value=700;o1.type='triangle';g1.gain.value=g2.gain.value=g3.gain.value=0;b.connect(f1);f1.connect(g1);g1.connect(ac.destination);b.connect(f2);f2.connect(g2);g2.connect(ac.destination);o1.connect(g3);g3.connect(ac.destination);b.start();o1.start();snd={ac,f1,g1,g2,g3,o1}}
  const t=ac.currentTime,v=me?Math.hypot(me.v,me.vy||0):0,dry=o&&!o.off&&o.wet>.85,p=620+Math.min(v,30)*13+s*160+Math.random()*50;snd.f1.frequency.setTargetAtTime(p,t,.05);snd.o1.frequency.setTargetAtTime(p*1.01,t,.05);snd.g1.gain.setTargetAtTime(dry&&s>.1?s*.42:0,t,.05);snd.g3.gain.setTargetAtTime(dry&&s>.2?s*.022:0,t,.05);snd.g2.gain.setTargetAtTime(!dry&&s>.1?s*.16:0,t,.07)}
function calm(){last=[null,null];if(snd){const t=snd.ac.currentTime;for(const g of[snd.g1,snd.g2,snd.g3])g.gain.setTargetAtTime(0,t,.05)}}
window.CFTIRE={turn,aim,draw,sound,calm,curve,n:()=>[at,parts.length]};
})();
