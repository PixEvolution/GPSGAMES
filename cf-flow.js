/* CARPG — Redline Digital. You in traffic.
   cf-traffic.js works out what every driver around you does. This file puts your trip into it: the real road, its lanes, lights,
   stop signs and corners go in, and your progress comes out. Your speed is whatever the cars ahead of you allow.
   About a minute and a half is known ahead of time. Past that the arrival time is an estimate, the way it is in real life.
   S.dsty = how you drive: 0 calm, 1 normal, 2 pushing it, 3 cutting up. Nothing else here is saved. */
(function(){
const STYLE=[['😌 Calm','Long gaps, no passing. The safest and cheapest way to drive.'],['🙂 Normal','Keeps up with traffic. Passes only with plenty of room.'],['😤 Push it','Short gaps, more lane changes, and about 4 over. More risk, more gas and brakes.'],['🔥 Cut up','About 9 over, weaving through traffic and passing in tight gaps. You crash far more often, and police notice.']];
const RISK=[.8,1,1.7,3.4],WEAR=[.95,1,1.15,1.4],GAS=[1.05,1,.92,.83],COP=[.7,1,1.6,3],FAST=[0,0,4,9];
let X=null,dead=0,V={},marks={},lastZ=0;
const on=()=>!dead&&TRAF&&TRAF.flow,sty=()=>S&&S.dsty!=null?S.dsty:1,mine=tr=>tr&&tr.mode==='drive'?sty():1;
const clampN=(x,a,b)=>Math.max(a,Math.min(b,x));
/* lanes your way and lanes the other way. From the map when it says, otherwise from the kind of road */
function lanes(L,q){for(const x of L.ln||[])if(q>=x[0]&&q<=x[1])return[x[2],x[3]];const r=roadOn(L,q),l=limitAt(L,q),w=townAt(L,q);if(r&&r[2]===2)return[1,0];if(r&&r[2]===1)return[l>=55?w>=.75?3:2:1,0];if((L.one||[]).some(o=>q>=o[0]&&q<=o[1]))return[l>=40?2:1,0];if(l>=65)return[2,0];const n=l>=40&&w>=.6?2:1;return[n,n]}
/* a long trip does not know every lane at the start. Read the next few miles from the map as you go, so nobody guesses two lanes on a one-way street */
const LNB=new WeakMap();function fill(L,m){const SN=window.CFSCENE;if(!SN||!SN.lanesOn||!SN.ok()||L.pts.length<2)return;const b=LNB.get(L)||{t:0};LNB.set(L,b);if(b.on||Date.now()<b.t)return;const has=x=>(L.ln||[]).some(e=>x/L.dist>=e[0]-1e-6&&x/L.dist<=e[1]+1e-6),end=Math.min(L.dist,m+2500);let s=Math.max(0,m-150);if(has(s)&&has(end)&&has((s+end)/2))return;
  while(s<end&&has(s))s+=100;s=Math.max(0,Math.min(s,L.dist-50));const z=Math.min(L.dist,Math.max(end,s+3500)),c=cumOf(L.pts),k=c[c.length-1]/L.dist,at=x=>{const p=roadAt(L.pts,clampN(x/L.dist,0,1));return[p.lng,p.lat]},co=[at(s)];for(let i=0;i<c.length;i++)if(c[i]>s*k+1&&c[i]<z*k-1)co.push([L.pts[i][1],L.pts[i][0]]);co.push(at(z));b.on=1;
  Promise.race([SN.lanesOn(co,z-s),new Promise(r=>setTimeout(()=>r([]),20000))]).then(l=>{b.on=0;b.t=Date.now()+(l.length?1500:30000);if(!l.length)return;const f=v=>+((s+v*(z-s))/L.dist).toFixed(6),a=f(0),e=f(1),o=[];for(const q of L.ln||[]){if(q[0]<a)o.push([q[0],Math.min(q[1],a),q[2],q[3]]);if(q[1]>e)o.push([Math.max(q[0],e),q[1],q[2],q[3]])}for(const q of l)o.push([f(q[0]),f(q[1]),q[2],q[3]]);L.ln=o.sort((x,y)=>x[0]-y[0])},()=>{b.on=0;b.t=Date.now()+30000})}
const deg=(L,m)=>{const p=roadAt(L.pts,clampN(m/L.dist,0,1));return p.deg==null?0:p.deg};
function env(tr,L,st,now){const c=tripCar(tr),tot=L.dist,over=tr.mode==='drive'?(tr.over||0)+FAST[sty()]:0,wx=WX[weather()].sp,vm=c&&typeof vcap==='function'?vcap(c):999,pull=c&&HILLS&&L.hill?pullOf(c):null,q=m=>clampN(m/tot,0,1),grip=c?gripR(c):.34,yr=new Date(now).getFullYear();
  if(!L._j){const tn=(L.turns||[]).map(t=>[t[0]*tot,t[1]]);if(!L.turns)for(const m of cornersOf(L.pts))tn.push([m/cumOf(L.pts)[L.pts.length-1]*tot,10]);
    Object.defineProperty(L,'_j',{configurable:true,value:{t:tn.map(t=>{const d=((deg(L,t[0]+16)-deg(L,t[0]-16))%360+540)%360-180;return[t[0],t[1],Math.abs(d)>35?Math.sign(d):0]}),j:(L.jx||[]).map(x=>[x[0]*tot,x[1],deg(L,x[0]*tot-9),x[2]||[]]),g:(L.sigs||[]).map(g=>[g[0]*tot,g[1],g,limitAt(L,g[0])>38])}})}
  const J=L._j;
  return{tot,m0:st.f*tot,t:now,len:240,old:yr<1996,sty:mine(tr),a:c?accelR(c):TAXI_ACCEL,left:LANE&&LANE.left(L.pts[0][0],L.pts[0][1])?1:0,
    lim:m=>{const r=runAt(L,q(m));return Math.max(3,Math.min(r[1]*wx,surfCap(r))*MPH)},
    ego:m=>{const f=q(m),r=runAt(L,f),g=pull?HILLS.gradeAt(L.hill,f):0;return Math.max(3,Math.min((r[1]+over)*wx,surfCap(r),vm,g>1?HILLS.climbMph(pull,g,HILLS.elevAt(L.el,f)):999)*MPH)},
    busy:m=>{const f=q(m),r=roadOn(L,f);return r&&r[2]===2?0:TRAF.busy(townAt(L,f),now,runAt(L,f)[2])},lanes:m=>lanes(L,q(m))[0],opp:m=>lanes(L,q(m))[1],
    turns:J.t.map(t=>[t[0],turnSpeed(t[1],.31),turnSpeed(t[1],grip),t[2]]),sigs:J.g,junc:J.j,slow:(L.stops||[]).filter(s=>s.plan&&s.f>st.f).map(s=>[s.f*tot,3.5])}}
/* keep only the points a straight line cannot replace */
function thin2(p,tol,D){if(p.length<3)return p.slice();const o=[p[0]];let a=0;for(let i=2;i<p.length;i++){const A=p[a],B=p[i];let ok=B[1]-A[1]<40000;for(let k=a+1;ok&&k<i;k++){const w=B[1]-A[1],x=w?A[0]+(B[0]-A[0])*(p[k][1]-A[1])/w:A[0];if(Math.abs(x-p[k][0])*D>tol)ok=false}if(!ok){o.push(p[i-1]);a=i-1}}o.push(p[p.length-1]);return o}
function commit(){const{tr,L,sim}=X,D=L.dist;let last=X.path[X.path.length-1];for(let i=X.seen;i<sim.i0+sim.P.length;i++){const f=Math.max(last[0],Math.min(1,+(sim.P[i-sim.i0][0]/D).toFixed(8)));last=[f,X.t0+i*500];X.path.push(last)}X.seen=sim.i0+sim.P.length;
  X.path=thin2(X.path,.3,D);let s=X.head.concat(X.path);const e=X.path[X.path.length-1];
  if(sim.end)s[s.length-1]=[1,e[1]];else{const c=tripCar(tr),P=sim.P[sim.P.length-1];_vmax=c?vcap(c):999;try{const tail=buildSched({...L,turns:L._j.t.map(t=>[t[0]/D,t[1]])},tr.mode==='drive'?(tr.over||0)+FAST[sty()]:0,c?accelR(c):TAXI_ACCEL,e[0],e[1],P[2],c?gripR(c):.34,c?pullOf(c):TAXI_PULL);s=s.concat(tail.slice(1))}finally{_vmax=999}}
  L.sched=s;X.sched=s;L.dur=s[s.length-1][1];times(tr,L)}
/* when everything after this happens */
function times(tr,L){if(tr.v2)refreshTimes(tr);else{const was=L.t1;L.t1=L.t0+L.dur+(L.stops||[]).reduce((a,x)=>a+x.ms,0);const i=tr.legs.indexOf(L);for(let k=i+1;k<tr.legs.length;k++){tr.legs[k].t0+=L.t1-was;tr.legs[k].t1+=L.t1-was}}}
function start(tr,L,st,now,from,o){const e=Object.assign(env(tr,L,st,now),o);const sim=TRAF.flow(e,from);sim.more(280);const old=L.sched.filter(x=>x[1]<st.t&&x[0]<=st.f),far=old.filter(x=>x[1]<st.t-120000);
  X={tr,L,t0:Math.round(st.t),sim,head:(far.length>30?thin2(far,9,L.dist):far).concat(old.slice(far.length)),path:[[st.f,Math.round(st.t)]],seen:1,left:e.left};commit();return X}
/* in the 3D view the car drives itself down the real street (cf-play.js). This writes down how far it got and works out the rest of the trip from there.
   end -1: only the speeds of this road, 1: it is there */
let H=null;function steer(tr,L,now,f,v,end,close){if(end===-1){if(!H||H.L!==L||now-H.et>4000||H.sty!==S.dsty||H.over!==tr.over){const st=legState(L,now,1);H=Object.assign(H&&H.L===L?H:{L,path:null,ct:0},{e:env(tr,L,st,now),et:now,sty:S.dsty,over:tr.over})}return H.e}
  const st=legState(L,now,tr.v2?tr.endF:1);L._w=L._w||Object.defineProperty(L,'_w',{configurable:true,writable:true,value:{}})._w;L._w.f=f;L._w.at=now;L._w.v=v;if(st.stop){L._w.at=0;return}if(X)X=null;fill(L,f*L.dist);
  const D=L.dist,t=Math.round(st.t),far=(1-f)*D,gap=end?1e9:close?400:far>40000?9000:2500;if(end&&H.done===L){return}if(now-H.ct<gap&&H.sched===L.sched&&H.path&&!end)return;H.ct=now;
  if(!H.path||H.sched!==L.sched){const old=L.sched.filter(x=>x[1]<t&&x[0]<=f),o2=old.filter(x=>x[1]<t-120000);H.head=(o2.length>30?thin2(o2,9,D):o2).concat(old.slice(o2.length));H.path=[]}
  const l=H.path[H.path.length-1];if(!l||t>l[1])H.path.push([Math.max(l?l[0]:0,+f.toFixed(8)),t]);if(H.path.length>80)H.path=thin2(H.path,1.5,D);
  let tail;if(end){tail=[[1,t+700]];H.done=L}else{const c=tripCar(tr);_vmax=c?vcap(c):999;try{tail=buildSched({...L,turns:L._j.t.map(t=>[t[0]/D,t[1]])},tr.mode==='drive'?(tr.over||0)+FAST[sty()]:0,c?accelR(c):TAXI_ACCEL,f,t,v,c?gripR(c):.34,c?pullOf(c):TAXI_PULL).slice(1)}finally{_vmax=999}if(!tail.length||tail[tail.length-1][1]<t+900)tail=[[1,t+900]]}
  if(end&&tr.v2&&tr.endF<1)tail=[[Math.min(1,tr.endF),t+700],[1,t+900]];
  L.sched=H.sched=H.head.concat(H.path,tail);L.dur=L.sched[L.sched.length-1][1];times(tr,L)}
const at=t=>{const s=X.sim;return clampN(Math.floor((t-X.t0)/500)-s.i0,0,s.F.length-1)};
/* called every second, and on every picture while the map is open */
function tick(now,pic){if(!on())return;try{tick0(now,pic)}catch(e){X=null;if(++fails>4)dead=1;window.CFFLOWERR=e}}
let fails=0;
function tick0(now,pic){const tr=S.trip;if(!tr||tr.mode==='walk'||pil()){X=null;return}const L=tr.legs.find(l=>now<l.t1);if(!L||!L.sched||L.pts.length<2||now<L.t0){if(!L||!L.sched)X=null;return}
  const st=legState(L,now,tr.v2?tr.endF:1);if(pic)fill(L,st.f*L.dist);if(st.f>=(tr.v2?tr.endF:1)-1e-7)return;
  if(st.stop){const stall=/stalled/i.test(st.stop.label||'');if(!X||X.L!==L||!X.live||X.stop!==st.stop||Math.abs(now-X.last)>6000){const from=X&&X.L===L&&X.sim&&!X.live?X.sim.F[at(st.t)]:null;X={tr,L,live:TRAF.live(env(tr,L,st,now),from,stall),stop:st.stop,last:now,left:0,stall};X.left=LANE&&LANE.left(L.pts[0][0],L.pts[0][1])?1:0;X.cars=X.live.step(.1)}
    else if(now>X.last){X.cars=X.live.step((now-X.last)/1000);X.last=now}return}
  if(X&&X.live){const ok=X.L===L&&now-X.last<6000;start(tr,L,st,now,ok?X.cars:null,{v0:0,pull:1,at:'go'});return}
  if(X&&X.L===L&&X.sched!==L.sched&&X.sim){const k=at(st.t),P=X.sim.P[k],ok=Math.abs(P[0]-st.f*L.dist)<60;start(tr,L,st,now,ok?X.sim.F[k]:null,ok?{v0:P[2],y0:P[1],ln0:P[5]}:{v0:0,pull:1});return}
  const ahead=X&&X.L===L?X.t0+X.sim.n*250-st.t:-1;
  if(ahead<0&&!(X&&X.L===L&&X.sim.end)){const w=Math.min(700,st.t),v=w<60?0:(st.f-schedFrac(L,st.t-w))*L.dist/w*1000;start(tr,L,st,now,null,{v0:v,pull:v<.5?1:0});return}
  if(!X.sim.end){if(ahead<95000)X.sim.more(pic?3:Math.max(0,Math.ceil((80000-ahead)/250)));if(X.sim.end||(X.sim.i0+X.sim.P.length-X.seen)>=40)commit()}
  const k=Math.floor((st.t-X.t0)/500)-20;if(k-X.sim.i0>60&&X.seen>k)X.sim.trim(k)}
const live=L=>X&&X.L===L?X:null,pil=()=>window.CFPLAY&&CFPLAY.piloting?CFPLAY.piloting():null;
/* what is going on right now, in words */
function why(L,now){{const p=pil();if(p&&p.L===L){if(p.halt)return null;const v=p.v,o=p.on2,q=p.stop[0],g=q&&!q.go?q.s-p.len/2-p.s:999,m=o?Math.round(o.v/MPH):0,r={w:0,v,t:''},near=o&&p.gap<Math.max(14,v*2.6);
    if(p.bk>0){r.w=5;r.t='↩️ Backing up to get around'}else if(p.av){r.w=5;r.t=p.av.w?'👀 Waiting until it is clear to go around':'🐢 Going around slowly'}
    else if(near&&o.v<v+4&&(v<p.v0*.93||v<1)){r.w=1;const w=o.stop&&o.stop[0];if(m<2){if(w&&w.red){r.w=6;r.t='🔴 In line at a red light'}else if(w&&w.k==='s'&&!w.go){r.w=9;r.t='🛑 In line at a stop sign'}else r.t=v<1?'🚗 Stopped behind another car':'🚗 Slowing for a stopped car'}else r.t=(o.p===0?'🐢 Behind a slow driver doing ':o.p===4?'🤳 Behind someone who is not paying attention, doing ':'🚗 Behind a car doing ')+m}
    else if(p.rr&&p.hold&&!(q&&q.red&&g<9)){r.w=10;r.t=v<1?'🚂 Waiting for a train':'🚂 Slowing for a railroad crossing'}
    else if(q&&g<70&&q.k==='l'&&q.red){r.w=2;r.t=v<1?'🔴 Waiting at a red light':'🔴 Slowing for a red light'}
    else if(q&&g<45&&q.k==='s'){r.w=3;r.t=v<1?(now%8000>3500?'👀 Waiting for a gap to pull out':'🛑 Stopped at a stop sign'):'🛑 Slowing for a stop sign'}
    else if(q&&g<8&&p.hold&&v<1){r.w=5;r.t='👀 Waiting until it is clear'}else if(p.ln&&p.y>0&&performance.now()-p.ln<3500){r.w=7;r.t='↖️ Changing lanes'}return r}}const x=live(L);if(!x)return null;if(x.live)return null;const st=legState(L,now,1);if(st.stop)return null;const P=x.sim.P[at(st.t)],v=P[2],w=P[3],o=P[4],mph=Math.round(P[7]/MPH),r={w,v};
  if(w===1)r.t=P[7]<1?(v<1?'🚗 Stopped behind another car':'🚗 Slowing for a stopped car'):(o&&o.p===0?'🐢 Behind a slow driver doing ':o&&o.p===4?'🤳 Behind someone who is not paying attention, doing ':'🚗 Behind a car doing ')+mph;
  else if(w===2){const g=(L.sigs||[]).find(g=>g[1]==='l'&&(g[0]-st.f)*L.dist>-2),k=g&&TRAF.light(g,now,limitAt(L,g[0])>38).k;r.t=k==='g'&&v<1?(((g[0]-st.f)*L.dist)<14&&P[7]<2&&o?'🟢 No room past the light, so you keep the crossing open':'🟢 The light just turned green'):v<1?'🔴 Waiting at a red light':'🔴 Slowing for a red light'}
  else if(w===10){const g=L._j&&L._j.g.find(g=>g[1]==='r'&&g[0]-st.f*L.dist>-2),T=window.CFTRAIN,q=g&&T&&T.shut(g[2].key,now);r.t=!q&&v<1?'🚂 No room past the tracks, so you wait before them':v<1?'🚂 Waiting for a train':'🚂 Slowing for a railroad crossing'}else if(w===11)r.t='🚂 In line at the railroad crossing';else if(w===3)r.t=v<1?'🛑 Stopped at a stop sign':'🛑 Slowing for a stop sign';else if(w===5)r.t='👀 Waiting for a gap to pull out';else if(w===6)r.t='🔴 In line at a red light';else if(w===9)r.t='🛑 In line at a stop sign';
  else if(w===7)r.t='↖️ Passing '+(o&&o.p===0?'a slow driver':'another car');else if(w===8)r.t='↙️ Your lane ends. Merging';else r.t='';return r}
/* ---------- the picture ---------- */
function geo(L,m,z,mpp){const l=lanes(L,clampN(m/L.dist,0,1)),n=Math.max(1,l[0]),o=l[1],k=Math.max(.14,.17/mpp),x=([1.6,1.25][z-16]||1)/mpp;return{n,o,k,lp:(n===1&&o===1?4.2:3.4)*x}}
function clear(){for(const i in marks)marks[i].remove();marks={};V={}}
const lerpA=(a,b,k)=>a+(((b-a)%360+540)%360-180)*k;
/* turning off your road and pulling out onto it: one round corner. u is how far a car is from the corner, minus before it and plus after it.
   The bend goes from heading h0 to h1 and starts and ends r meters away. [east, north, heading, how far along, how much it counts] */
const CR=16,JM=new Map();
function corner(c,j,dir){if(c.side){c.cr={J:c.J,b:c.b,out:c.side===1,u:c.side===1?c.s:-c.s};if(c.side===2)JM.set(c.id,c.cr);return}
  if(j&&!j.straight){const x=(j.m-c.m)*dir;if(x>=0&&x<CR){c.cr={J:j.m,b:j.b,out:true,u:-x};return}}
  const q=JM.get(c.id);if(q){const x=(c.m-q.J)*dir;if(x>=0&&x<CR)c.cr={J:q.J,b:q.b,out:false,u:x};else if(x>=CR)JM.delete(c.id)}if(JM.size>300)JM.clear()}
function arc(L,c,offR,offS){const q=c.cr;if(!q)return null;const tot=L.dist,D=Math.PI/180,at0=roadAt(L.pts,clampN((q.J+(q.out?-1:1)*c.dir*9)/tot,0,1)).deg;if(at0==null)return null;const hr=at0+(c.dir<0?180:0),h0=q.out?hr:q.b+180,h1=q.out?q.b:hr,tn=((h1-h0)%360+540)%360-180;
  /* a tight turn on the inside of the bend needs a longer run up */const r=Math.min(CR,8+Math.max(0,offR*Math.sign(tn)));if(Math.abs(q.u)>=r||Math.abs(tn)>150)return null;const t=(q.u+r)/(2*r),a=1-t,s=Math.sin,k=Math.cos,k0=(q.out?offR:offS),k1=(q.out?offS:offR);
  return{J:roadAt(L.pts,clampN(q.J/tot,0,1)),e:-a*a*r*s(h0*D)+t*t*r*s(h1*D),n:-a*a*r*k(h0*D)+t*t*r*k(h1*D),h:Math.atan2(a*s(h0*D)+t*s(h1*D),a*k(h0*D)+t*k(h1*D))/D,off:k0+(k1-k0)*t,w:1-Math.pow(q.u/r,2)}}
/* how far to the right of the line of the trip, in pixels. The same real lanes as the 3D view, looked up every 8 meters. Far out the streets are painted wider, so the lane moves with them */
const LM=new WeakMap();function laneX(L,m,y,dir,ps,g,z,mpp,sd){const old=((g.n+g.o)/2-.5-y)*g.lp*sd,SN=window.CFSCENE;if(!SN||!SN.laneM)return old;let c=LM.get(L);if(!c||c.v!==SN.mineN()||c.k.size>4000)LM.set(L,c={v:SN.mineN(),k:new Map()});const N=Math.max(1,dir<0?g.o:g.n),lo=Math.floor(y),hi=Math.ceil(y),x=[1.6,1.25][z-16]||1;
  const at=(i,l)=>{const k=i+'|'+l+'|'+dir+(ps?'p':'');let q=c.k.get(k);if(q===undefined){const p=roadAt(L.pts,clampN(i*8/L.dist,0,1));q=p.deg==null?null:SN.laneM(p.lat,p.lng,p.deg,l,dir,ps,N,sd);if(q)c.k.set(k,q)}return q?(q[0]+q[1]*x)/mpp:null},ln=i=>{if(ps)return at(i,y>.5?1:0);const a=at(i,lo),b=hi>lo?at(i,hi):a;return a==null||b==null?a==null?b:a:a+(b-a)*(y-lo)};
  const u=clampN(m,0,L.dist)/8,i=Math.floor(u),a=ln(i),b=ln(i+1);return a==null&&b==null?old:a==null?b:b==null?a:a+(b-a)*(u-i)}
/* where everyone is this instant. Cars are drawn bigger than life, so lines of them are spread toward the back:
   the first one stays behind the stop line, and nobody sits on top of anybody */
function frame(L,f,now,dt){tick(now,1);const x=live(L);if(!x||!map||!ART)return null;const z=Math.round(map.getZoom()),tot=L.dist,la=L.pts[0][0],mpp=156543*Math.max(.05,Math.cos(la*Math.PI/180))/Math.pow(2,map.getZoom()),me=f*tot,sd=x.left?-1:1;let A,B,k=0,P=null,Q=null;
  if(x.live)A=B=x.cars;else{const st=legState(L,now,1),i=at(st.t);A=x.sim.F[i];B=x.sim.F[Math.min(i+1,x.sim.F.length-1)];k=clampN((st.t-x.t0)/500-x.sim.i0-i,0,1);P=x.sim.P[i];Q=x.sim.P[Math.min(i+1,x.sim.P.length-1)]}
  if(!x.born)x.born=now;if(x.A!==A){x.A=A;x.pair=new Map();for(const b of B)x.pair.set(b[0].id,b)}
  if(Math.abs(z-lastZ)>.1){lastZ=z;V={}}
  const y=P?P[1]+(Q[1]-P[1])*k:x.stall?0:-.85,mv_=P?P[2]:0,gm=geo(L,me,z,mpp),l=[{id:0,o:{len:4.7},m:me,y,v:mv_,dir:1,me:1,ps:P?P[8]:0}];
  for(const a of A){const b=x.pair.get(a[0].id)||a,c={id:a[0].id,o:a[0],dir:a[6],v:a[3]+(b[3]-a[3])*k,y:a[2]+(b[2]-a[2])*k,br:a[8],bl:a[9],ps:a[12],m:a[1]+(b[1]-a[1])*k,s:0,b:0,J:0};
    const sa=a[4],sb=b[4];if(sa||sb){const J=sa?a[10]:b[10],br=sa?a[11]:b[11],pos=q=>q[4]===2?-q[5]:q[4]===1?q[5]:(q[1]-J)*q[6],p=pos(a)+(pos(b)-pos(a))*k,out=sb===1||sa===1;c.J=J;c.b=br;if(out?p>0:p<0){c.s=Math.abs(p);c.side=out?1:2}else c.m=J+p*a[6]}corner(c,a[14],a[6]);l.push(c)}
  /* the patrol car this trip is about to meet is one of the cars in traffic. When it stops you, it is the one behind you */
  if(window.CFCOP&&L===(S.trip&&S.trip.legs[0])&&S.trip.v2){const t=S.trip,c=t.cops.find(c=>!c.done&&c.f>f&&(c.f-f)*tot<620);if(c&&c._id==null&&!l.some(q=>q.o.kind==='cop')){const e=c.f*tot,q=l.filter(q=>!q.me&&!q.side&&q.m-me>90).sort((a,b)=>Math.abs(a.m-(a.dir<0?2*e-me:e))-Math.abs(b.m-(b.dir<0?2*e-me:e)))[0];if(q&&Math.abs(q.m-(q.dir<0?2*e-me:e))<260){q.o.kind='cop';q.o.color='#f3f5f7';q.o.len=5.3;Object.defineProperty(c,'_id',{value:q.id,configurable:true,enumerable:false});if(marks[q.id])marks[q.id]._h=''}}
    if(x.live&&x.stop&&/^Pulled over/.test(x.stop.label||''))l.push({id:-9,o:{kind:'cop',color:'#f3f5f7',len:5.3},m:me-9,y,v:0,dir:1,s:0,b:0,J:0,br:1,bl:(now/350|0)%2?3:4,ps:0})}
  const kk=1-Math.exp(-dt/.45),lines=L._j?L._j.g:[];
  for(const d of[1,-1]){const row=l.filter(c=>c.dir===d&&!c.side).sort((a,b)=>(b.m-a.m)*d),prev={};for(const c of row){const g=geo(L,c.m,z,mpp),vl=28*g.k*mpp+1.3,ex=Math.max(0,(vl-6)/2),ln=Math.round(c.y),pos=c.m*d;let want=0;
      if(ex>0){for(const G of lines){const lx=d>0?G[0]:G[0]+(G[4]||(G[1]==='l'?31:24)),q=(lx-c.m)*d;if(q>-2&&q<30)want=Math.max(want,ex*clampN((5-c.v)/4,0,1)*(1-q/30))}if(prev[ln]!=null)want=Math.max(want,Math.min(70,pos-(prev[ln]-vl)))}
      const s=V[c.id]||(V[c.id]={sh:want,off:null,deg:null});/* a line that stretches or closes up does it at a walking pace, not in a jump */const mxs=(want>s.sh?Math.max(2,c.v):2.2+c.v*.3)*dt;s.sh+=clampN((want-s.sh)*kk,-mxs,mxs);s.seen=now;c.at=c.m-s.sh*d;prev[ln]=pos-s.sh}}
  for(const i in V)if(V[i].seen!==now&&!l.some(c=>c.id===+i))delete V[i];
  x.l=l;const g=gm,s=V[0],off=laneX(L,me-s.sh,y,1,l[0].ps,g,z,mpp,sd);s.off=s.off==null?off:s.off+(off-s.off)*(1-Math.exp(-dt/.3));s.k=s.k==null?g.k:s.k+(g.k-s.k)*kk;return{shift:s.sh/tot,off:s.off,k:s.k,z,mpp,bl:P?P[6]:0}}
function draw(L,fr,now,dt,q){const x=live(L);if(!x||!x.l||fr.z<16){clear();return}const tot=L.dist,sd=x.left?-1:1,dark=darkAt(now,S.loc,new Date(now).getHours()),sz=map.getSize(),far=(Math.hypot(sz.x,sz.y)/2+90)*fr.mpp,mx=111320*Math.cos(L.pts[0][0]*Math.PI/180),me=x.l[0].m,seen={},kd=1-Math.exp(-dt/.16),ko=1-Math.exp(-dt/.3);
  for(const c of x.l){if(c.me)continue;let p,h,op=1;const m=c.side?c.J:c.at,g=geo(L,m,fr.z,fr.mpp);p=roadAt(L.pts,clampN(m/tot,0,1));h=(p.deg||0)+(c.dir<0?180:0);let lat=p.lat,lng=p.lng,offS=g.lp*.5*sd;if(c.side||c.cr){/* the real lane of the side street */const s=V[c.id],b=c.side?c.b:c.cr.b,k=Math.max(14,c.side?c.s:0);if(s&&window.CFSCENE&&CFSCENE.laneM){if(!(now-s.sa<300&&s.sb===b)){s.sa=now;s.sb=b;const r=b*Math.PI/180,q=CFSCENE.laneM(p.lat+Math.cos(r)*k/111320,p.lng+Math.sin(r)*k/mx,(c.side?c.side===1:c.cr.out)?b:b+180,0,1,0,1,sd);s.so=q?(q[0]+q[1]*([1.6,1.25][fr.z-16]||1))/fr.mpp:null}if(s.so!=null)offS=s.so}}let off=laneX(L,m,c.y,c.dir,c.ps,g,fr.z,fr.mpp,sd);
    if(c.side){const r=c.b*Math.PI/180;lat+=Math.cos(r)*c.s/111320;lng+=Math.sin(r)*c.s/mx;h=c.side===1?c.b:c.b+180;off=offS;op=clampN((TRAF.EXT-c.s)/30,0,1)}
    else if(m>tot||m<0){const e=m>tot?m-tot:-m,r=((p.deg||0)+(m<0?180:0))*Math.PI/180;lat+=Math.cos(r)*e/111320;lng+=Math.sin(r)*e/mx;op=clampN((TRAF.EXT-e)/45,0,1)}
    const cv=arc(L,c,(c.side?laneX(L,c.J,0,c.dir,0,g,fr.z,fr.mpp,sd):off)*fr.mpp,offS*fr.mpp);if(cv){lat+=(cv.J.lat+cv.n/111320-lat)*cv.w;lng+=(cv.J.lng+cv.e/mx-lng)*cv.w;h=lerpA(h,cv.h,cv.w);off+=(cv.off/fr.mpp-off)*cv.w}if(!c.side&&c.dir<0&&!g.o)op=0;op*=clampN((TRAF.AH-(c.m-me))/60,0,1)*clampN((TRAF.BE+(c.m-me))/50,0,1);
    if(Math.abs(lat-q.lat)*111320>far||Math.abs(lng-q.lng)*mx>far)continue;const s=V[c.id]||(V[c.id]={sh:0});s.seen=now;if(s.deg==null){s.deg=h;s.of=off}s.deg=lerpA(s.deg,h,kd);s.of+=(off-s.of)*ko;s.op=s.op==null?(now-x.born<900?op:0):s.op+(op-s.op)*Math.min(1,dt*3);
    let M=marks[c.id];if(!M)M=marks[c.id]=window.L.marker([lat,lng],{zIndexOffset:500,interactive:false,keyboard:false,icon:icon('<div class="vrot" style="position:absolute;width:0;height:0"></div>')}).addTo(map);put(M,lat,lng);seen[c.id]=1;const el=M._icon&&M._icon.querySelector('.vrot');if(!el)continue;
    const key=(dark?1:0)+'|'+(c.br?1:0)+'|'+(c.bl||0);if(M._h!==key){M._h=key;el.innerHTML=(c.o.kind.includes('+')?'<div style="position:absolute;width:0;height:0;top:'+(-((c.o.len-CFRIG.K[c.o.kind.split('+')[0].slice(4)].L)/2*5.88)).toFixed(1)+'px">'+ART.top(c.o.kind,c.o.color,0,c.br,dark,c.bl||0)+'</div>':ART.top(c.o.kind,c.o.color,0,c.br,dark,c.bl||0))}if(now-(s.ua||0)>90&&window.CFSCENE&&CFSCENE.floor){s.ua=now;CFSCENE.floor(M,lat,lng,s.deg,s,s.of*fr.mpp,14*g.k*fr.mpp)}const r=s.deg*Math.PI/180;el.style.opacity=s.op.toFixed(2);el.style.transform='translate('+(Math.cos(r)*s.of).toFixed(2)+'px,'+(Math.sin(r)*s.of).toFixed(2)+'px) rotate('+s.deg.toFixed(1)+'deg) scale('+g.k.toFixed(3)+')';/* a trailer points at where the truck was a moment ago */if(c.o.len>12&&!c.side){const t=el.querySelector('.trl');if(t){const q=roadAt(L.pts,clampN((m-9*c.dir)/tot,0,1)),h2=(q.deg||0)+(c.dir<0?180:0);let d=((h2-s.deg+540)%360)-180;s.td=(s.td||0)+(Math.max(-60,Math.min(60,d))-(s.td||0))*kd;t.style.transform='rotate('+s.td.toFixed(1)+'deg)'}}}
  for(const i in marks)if(!seen[i]){marks[i].remove();delete marks[i]}}
/* ---------- how you drive ---------- */
function set(n){n=clampN(+n||0,0,3);S.dsty=n;const tr=S.trip;if(tr&&tr.mode==='drive'&&tr.v2){const c=carById(tr.carId);if(tr.plan&&c)tr.plan.rk=riskNow(c);replan(tr);tick(NOW())}toast(STYLE[n][1]);save();render()}
const chips=()=>on()?'<div style="display:flex;gap:5px;margin-top:7px" role="group" aria-label="How you drive">'+STYLE.map((s,i)=>'<button class="chip'+(sty()===i?' on':'')+'" style="margin:0;flex:1;padding:6px 2px;font-size:12px;white-space:nowrap" onclick="G.drv('+i+')">'+s[0]+'</button>').join('')+'</div>':'';
/* police see how you drive, not only how fast. Returns 1 when that is what you get stopped for */
const wild=()=>sty()===3&&Math.random()<.16;
const blink=now=>{{const p=pil();if(p){const q=p.stop[0];return p.sig?p.sig:q&&q.turn!=='s'&&q.s-p.s<48?(q.turn==='l'?-1:1)*(CF3D.port.side()):0}}if(!X||!X.sim)return 0;const st=legState(X.L,now,1);return X.sim.P[at(st.t)][6]||0};
window.CFFLOW={arc,steer,redo:()=>{if(X&&X.sim)X.sched=null},world:()=>X&&X.l||null,blink,tick,why,frame,draw,clear,set,chips,wild,extra:()=>on()?FAST[sty()]:0,lanes,on:L=>!!live(L),risk:()=>RISK[sty()],wear:()=>WEAR[sty()],mpg:()=>GAS[sty()],cop:()=>COP[sty()],STYLE,state:()=>X};
})();
