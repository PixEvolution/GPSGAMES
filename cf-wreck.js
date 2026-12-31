/* CARPG — Redline Digital. An accident while you drive yourself: the other car stays where it is, its driver gets out, and you walk over and talk.
   What it costs, who pays and the claim after it are in cf-crash.js, the same as for a planned drive. The game runs without this file. */
(function(){
const V=()=>window.CF3D,P=()=>window.CFPLAY,Y=()=>window.CFPPL,CR=()=>window.CFCRASH,VO=()=>window.CFVOICE,Q=Math.PI/180;
/* W: the accident you are standing at. o: the other car, k: the case, at: where its driver stands */
let W=null;const caseOf=()=>{const l=CR()&&typeof life==='function'?life().cr:null;return l?l.find(k=>k.st==='scene'&&k.here):null};
const dist=k=>S.loc&&k.at?hav(S.loc,k.at):1e9,lookId=o=>(o.id||0)*3+11;
function nameFor(id){for(let i=0;i<30;i++){const n=personName();if(!Y()||Y().match(id,n)===id)return n}return personName()}
/* c: your car, e: the crash, v0: what the car was worth before, o: what you hit. True if this became a scene of its own */
const HUE=[['black',20,20,22],['white',240,240,240],['silver',185,190,195],['gray',110,115,120],['red',170,30,30],['blue',35,70,150],['green',40,95,60],['brown',95,65,45],['tan',200,180,140],['yellow',225,190,40],['orange',215,110,35]];
function looks(o){const m=/^#?([0-9a-f]{6})$/i.exec(o&&o.c||''),k={suv:'SUV',truck:'pickup',pickup:'pickup',van:'van',semi:'truck',box:'box truck',bus:'bus',bike:'motorcycle',taxi:'taxi',sedan:'sedan',coupe:'coupe',hatch:'hatchback',wagon:'wagon',sport:'sports car',cop:'police car'}[o&&o.k]||'car';if(!m)return'a '+k;const n=parseInt(m[1],16),q=[n>>16,n>>8&255,n&255];let b=HUE[0],d=1e9;for(const h of HUE){const e=(h[1]-q[0])**2+(h[2]-q[1])**2+(h[3]-q[2])**2;if(e<d){d=e;b=h}}return(b[0]==='orange'?'an ':'a ')+b[0]+' '+k}
function begin(c,e,v0,o){if(!CR()||!CR().start)return 0;const old=caseOf();if(old){if(dist(old)<60)return 0;CR().cmd('leave',old.id)}
  const id=o&&o.pts?lookId(o):0;e.here=1;CR().start(c,e,v0,{nm:o&&o.v!=null?nameFor(id):'',car:o?looks(o):'',at:{lat:S.loc.lat,lng:S.loc.lng}});const k=caseOf();if(!k)return 0;const L=V().port.O(),p=P().pos();if(p){const q=V().port.LL(p.x,p.z);k.at={lat:q[0],lng:q[1]}}
  W={id:k.id,o:o&&o.pts?o:null,t:performance.now(),n:id};if(W.o){o.scn=k.id;o.out=0}return 1}
/* the driver stands by their door, or on the far side when your car is in the way */
function spot(o){const s=V().port.side(),me=P().pos(),f=l=>[o.x+Math.cos(o.r)*l+Math.sin(o.r)*.7,o.z+Math.sin(o.r)*l-Math.cos(o.r)*.7];let a=f(-1.55*s),b=f(1.55*s);const mine=S.ctl&&S.ctl.k==='drive'&&me?[[me.x,me.z]]:V().port.parked().filter(c=>c.mineId).map(c=>[c.x,c.z]),d=p=>mine.reduce((m,q)=>Math.min(m,Math.hypot(q[0]-p[0],q[1]-p[1])),99);return d(a)<2.6&&d(b)>d(a)?b:a}
let rot=null;
function folk(t){const k=W&&CR()?life().cr.find(x=>x.id===W.id):null;if(!W||!k||!Y())return[];const o=W.o,out=[],me=P().pos()||V().world().me;if(!o||k.st!=='scene'||!P().cars().includes(o))return[];if(performance.now()-W.t<2600||performance.now()-W.t<5000&&Math.hypot(o.kx||0,o.kz||0)>.3)return[];
  if(!W.at||Math.hypot(W.ox-o.x,W.oz-o.z)>.4){W.at=spot(o);W.ox=o.x;W.oz=o.z}o.out=1;const[x,z]=W.at,D=me&&me.x!=null?Math.hypot(me.x-x,me.z-z):99,want=D<16?Math.atan2(me.x-x,-(me.z-z)):o.r+Math.PI/2;rot=rot==null?want:rot+(((want-rot+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI)*.09;out.push({x,z,r:rot,id:W.n,D,pose:Y().stand(t,W.n,1)});
  if(D<6&&!W.hey&&S.ctl&&S.ctl.k==='walk'){W.hey=1;if(VO()&&VO().other)VO().other(o,'crash',{now:1,far:12})}
  if(W.cop&&k.did.cops){const c=[x+Math.sin(rot+.9)*1.7,z-Math.cos(rot+.9)*1.7];out.push({x:c[0],z:c[1],r:Math.atan2(x-c[0],-(z-c[1])),look:window.CFCOP?CFCOP.uniform(1):null,id:4,D:Math.hypot(me.x-c[0],me.z-c[1]),pose:Y().stand(t,3)})}return out}
/* the buttons, on foot and in the car */
const b=(t,c,g)=>'<button class="b'+(g?' g':'')+'" onclick="G.wr(\''+c+'\')">'+t+'</button>';
function offer(me,D){const k=caseOf();let h='';if(k&&dist(k)<90){const near=!D&&W&&W.at&&W.o&&W.o.out&&Math.hypot(W.at[0]-me.x,W.at[1]-me.z)<3.6;h+=near?b('💬 Talk to '+esc(k.oth&&k.oth.nm||'the other driver'),'show'):b(k.key==='park'?'📝 You hit a parked car':'🚨 The accident','show',D)}
  if(!D){const c=dead(me);if(c)h+=b('🚛 Get the '+esc(carName(c.spec))+' towed','tow',h?1:0)}return h}
const dead=me=>{const p=S.loc;if(!p||S.trip)return null;return S.cars.find(c=>c.dead&&c.at==='road'&&c.loc&&!c.imp&&!S.tows.some(t=>t.carId===c.id)&&hav(c.loc,p)<14)||null};
function cmd(a){const k=caseOf();if(a==='show'&&k)CR().show(k.id);else if(a==='tow'){const c=dead();if(c)quoteTow(c.id)}}
/* you said call: they need a moment */
function call(k){if(k.did.call)return;k.did.call=1;if(W&&W.id===k.id)W.call=performance.now();else setTimeout(()=>{if(k.st==='scene')CR().police(k)},8000);P().say('The police are on the way.',5000)}
/* a police car comes up the street the accident is on, the way traffic goes there. Better from where you cannot see it start */
function patrol(){const m=P().pos(),o=W.o;if(!m||!o||!P().adopt||!P().roads)return;const here=P().roadAt(o.x,o.z),nm=here&&here.n,sees=V().port.sees||(()=>0);let b=null;for(const l of P().roads(o.x,o.z)){if(!l.P||l.p&&(l.p.tn||l.p.c==='service'))continue;for(let i=1;i<l.P.length;i++){const A=l.P[i-1],B=l.P[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<1)continue;for(let f=0;f<L;f+=12){const x=A[0]+(B[0]-A[0])*f/L,z=A[1]+(B[1]-A[1])*f/L,dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d<55||d>130)continue;const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,c=(ux*dx+uz*dz)/d;if(Math.abs(c)<.9||l.one&&c<0)continue;const w=(sees(x,z)?1:0)+(nm&&l.p&&l.p.n===nm?0:3)+(1-Math.abs(c))*8;if(!b||w<b.w)b={w,x,z,r:Math.atan2(ux*Math.sign(c),-uz*Math.sign(c))}}}}
  if(!b||b.w>3.5)return;const n=P().cars().length;if(P().adopt({x:b.x,z:b.z,r:b.r,v:9,look:window.CFCOP?CFCOP.uniform(1):null},1)){const c=P().cars()[n];if(c){c.scop=1;c.tx=o.x;c.tz=o.z;W.pc=c}}}
setInterval(()=>{try{if(typeof S==='undefined'||!S||!S.garage||!CR())return;const k=caseOf(),T=performance.now();
  if(W&&W.call&&!W.cop&&k){if(!W.pc&&!W.tried){W.tried=1;patrol()}const c=W.pc,near=c&&Math.hypot(c.x-W.o.x,c.z-W.o.z)<16;if(near&&c.v<9){c.scn=k.id}if(c?near&&c.v<.4||T-W.call>25000:T-W.call>12000){W.cop=T;if(c&&near)c.out=1;CR().police(k);P().say('The police are here. They took a report.',6000);save()}}
  /* it is over: the others go on their way */
  if(W&&(!k||k.id!==W.id)){for(const c of P().cars())if(c.scn===W.id){c.scn=0;c.out=0;c.stun=T+1800;c.lit=0;const q=life().cr.find(x=>x.id===W.id);if(c===W.o&&q&&q.sev===2){c.stun=1e15;c.gone=1}}W=null;rot=null}
  if(!k||!S.ctl)return;const d=dist(k),need=!k.did.info&&!k.did.cops&&k.oth;
  if(need&&d>45&&!k.warn&&d<1e8){k.warn=1;P().say(k.key==='park'?'You hit a parked car. Go back and leave a note, or it is a hit and run.':'You are leaving the scene of an accident. Go back and trade information, or it is a hit and run.',9000)}if(d<30)k.warn=0;
  if(d>220){if(need){k.did.ran=1;CR().ran(k)}CR().cmd('leave',k.id);save()}}catch(e){window.CFWRERR=e}},400);
window.CFWRECK={begin,folk,offer,cmd,call,scene:caseOf,peek:()=>W}})();
