/* CARPG — Redline Digital. Other cars on the road.
   This is a simulation, not a live feed. How busy a road is comes from the hour, the day of the week, how big the
   place around it is and what kind of road it is. The same number slows your trip and decides how many cars you see. */
(function(){
/* share of the busiest hour, for each hour of the day */
const WEEK=[.1,.07,.06,.07,.12,.3,.62,.95,.92,.68,.6,.62,.66,.65,.7,.82,.96,1,.8,.58,.45,.38,.28,.18],
  END=[.18,.12,.08,.06,.06,.09,.16,.25,.38,.52,.64,.7,.74,.74,.72,.7,.68,.64,.57,.48,.4,.34,.28,.22];
/* 0 is an empty road, 1 is a city at rush hour. place: 1 big city, .15 open country */
function busy(place,t,rough){const d=new Date(t),w=d.getDay(),a=w===0||w===6?END:WEEK,h=d.getHours(),m=d.getMinutes()/60;return Math.min(1,(a[h]+(a[(h+1)%24]-a[h])*m)*(place==null?.4:place)*(rough?.3:1))}
/* how much of the normal speed is left. Town streets feel it early, freeways only once they fill up */
function factor(limit,q){return limit<=45?1-.3*Math.pow(q,1.4):limit<=55?1-.25*q*q:1-.32*q*q*q}
const word=q=>q>=.78?'Heavy traffic':q>=.42?'Busy road':q>=.15?'Light traffic':'Almost no traffic';
const PAINT=['#eef0f2','#eef0f2','#eef0f2','#24272b','#24272b','#6d747c','#6d747c','#b4bac1','#b4bac1','#2f4f86','#96241f','#3c5a45','#c9b48a'];
const pick=a=>a[Math.floor(Math.random()*a.length)];let id=0;
/* ---------- the road around you, one car at a time ----------
   Every car has a driver. Each quarter second each driver looks at the car ahead, the light, the stop sign, the next lane
   and the cars coming the other way, and decides what to do. You are one of those cars, so what slows you is what you see.
   Following is the Intelligent Driver Model, lane changes are weighed the way MOBIL does it: what you gain against what
   you do to the person behind. The next few minutes are worked out ahead of time, and then played back.
   Everything is in meters and seconds. m is how far along your route, dir 1 goes your way, -1 comes toward you.
   ln is the lane, 0 on the outside. On a two lane road, lane 1 is the oncoming lane, used only to pass. */
const KIND=['slow','normal','fast','reckless','dumb'];
/*           speed, spread, gap s, pull, brake, wants to change, patience s, changes in s */
const DRV=[[.80,.12,2.1,1.2,1.7,.9,99,4],[.97,.12,1.45,1.8,2.1,.35,7,3.2],[1.12,.1,1.05,2.5,2.6,.15,3,2.4],[1.28,.2,.55,3.4,3.6,.02,.8,1.4],[.84,.26,1.2,1.6,2.4,.5,99,3.6]];
/* how you drive: gap, share of the car's pull used, brake, gain wanted before changing lanes, how much you care about others, patience, room wanted from oncoming cars when passing, slowest road to pass on (mph), changes in s */
const STY=[[2.1,.7,1.8,.8,1,99,999,99,4],[1.5,1,2.1,.35,.5,5,45,45,3.2],[1,1,2.8,.15,.15,3,50,35,2.3],[.55,1,3.6,.03,0,.8,22,25,1.4]];
const hash=x=>{let h=2166136261;x=String(x);for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296};
/* a traffic light runs on its own clock, the same for everyone. t is the time in ms */
function light(g,t,big){const h=hash(g[3]+'|'+g[4]),C=66+Math.round(h*40),G=Math.round(C*(big?.56:.47)),x=((t/1000+h*9973)%C+C)%C;return x<G?{k:'g',left:G-x}:x<G+3.6?{k:'y',left:G+3.6-x,red:C-G-3.6}:{k:'r',left:C-x,on:x-G-3.6}}
const pickKind=(q,hr)=>{const r=Math.random(),n=hr>=22||hr<5;return r<(n?.08:.16)?0:r<.70?1:r<.87?2:r<(n?.96:.92)?3:4};
/* what shape the car is in, 0 to 100. The average car on the road is over 12 years old, and one in seven is a beater (est) */
const HPS=()=>{const r=Math.random();return Math.round(r<.3?85+Math.random()*15:r<.86?42+Math.random()*43:6+Math.random()*32)};
function driver(old,hr,q,truck){const r=Math.random(),k=old?(r<.72?'sedan':r<.9?'pickup':r<.97?'van':'suv'):window.CFLAND&&CFLAND.style(S.garage?S.garage.lat:0,S.garage?S.garage.lng:0).home?(r<.4?'hatch':r<.64?'sedan':r<.9?'suv':r<.92?'pickup':'van'):(r<.42?'sedan':r<.75?'suv':r<.93?'pickup':'van'),p=pickKind(q,hr),d=DRV[p];
  /* the big ones and motorcycles. A semi and its trailer are one long vehicle here */if(!old&&window.CFRIG&&truck){const g=CFRIG.pick(truck>24?'motorway':truck>18?'primary':truck>14?'secondary':'residential',truck>18?6:4,truck/.447,1);if(g&&!g.tow){const K=CFRIG.K,T2=g.tk&&g.tk.slice(4);return{id:++id,kind:g.k+(T2?'+'+T2:''),color:g.c,p:1,u:g.u,T:g.T,a:g.a,b:g.b,ph:Math.random()*99,hp:90,len:g.len+(T2?K[T2.split(':')[0]].pin+K[T2.split(':')[0]].L/2+K[g.k.slice(4)].hitch-g.len/2:0)}}if(!g&&Math.random()<.022)return{id:++id,kind:'bike',color:pick(PAINT),p,u:d[0]+Math.random()*d[1],T:d[2],a:d[3]*1.2,b:d[4],ph:Math.random()*99,hp:HPS(),len:2.2}}
  return{id:++id,kind:k,color:pick(PAINT),p,u:d[0]+Math.random()*d[1],T:d[2]*(.85+Math.random()*.3),a:d[3],b:d[4],ph:Math.random()*99,hp:HPS(),len:k==='van'?5.6:k==='pickup'?5.5:4.7}}
/* cars bunch up: many short gaps and a few long ones */
const room=q=>1000/(2+16*Math.pow(q,1.15))*(.12-.88*Math.log(1-Math.random()*.97));
const idm=(v,v0,gap,dv,T,a,b,s0)=>{let x=v>v0?-Math.min(b,.4+(v-v0)*.9):a*(1-Math.pow(v/Math.max(.5,v0),4));if(gap<1e8){const s=s0+Math.max(0,v*T+v*dv/(2*Math.sqrt(a*b)));x-=a*Math.pow(s/Math.max(.3,gap),2)}return Math.max(-8.5,Math.min(a,x))};
const AH=700,BE=420,D=5,EXT=95;
/* e: tot, m0, v0, t (clock ms), len (seconds to work out), lim(m) m/s, ego(m) m/s, busy(m), lanes(m), opp(m) lanes the other way,
   turns [[m, speed for others, speed for you, side]], sigs [[m,'l'|'s',g]], junc [[m,[bearings],heading]], slow [[m, speed]], sty, a (your pull), b0 = start state */
function roadOf(e){const a=Math.max(0,Math.floor((e.m0-BE-60)/D)),b=Math.ceil(Math.min(e.tot,e.m0+e.len*42+AH+100)/D)+1,n=b-a+1,F=()=>new Float32Array(n),R={a,n,lim:F(),me:F(),tf:F(),tb:F(),te:F(),q:F(),N:new Uint8Array(n),O:new Uint8Array(n),np:new Uint8Array(n)};
  for(let i=0;i<n;i++){const m=Math.min(e.tot,(a+i)*D);R.lim[i]=e.lim(m);R.me[i]=e.ego(m);R.q[i]=e.busy(m)*(R.lim[i]<14?.6:R.lim[i]<18.5?.8:R.lim[i]<23?.9:1);R.N[i]=e.lanes(m);R.O[i]=e.opp(m);R.tf[i]=R.tb[i]=R.te[i]=99}
  const at=m=>Math.max(0,Math.min(n-1,Math.round(m/D)-a)),bar=(m,w)=>{for(let i=at(m-w);i<=at(m+w);i++)R.np[i]=1};
  for(const t of e.turns){if(t[0]<a*D||t[0]>(a+n)*D)continue;const i=at(t[0]);R.tf[i]=Math.min(R.tf[i],t[1]);R.tb[i]=Math.min(R.tb[i],t[1]);R.te[i]=Math.min(R.te[i],t[2]);if(t[1]<30)bar(t[0],140)}
  for(const s of e.slow)if(s[0]>e.m0&&s[0]<(a+n)*D)R.te[at(s[0])]=Math.min(R.te[at(s[0])],s[1]);for(const g of e.sigs)bar(g[0],130);
  const bk=STY[e.sty][2]*.8;for(let i=n-2;i>=0;i--){R.tf[i]=Math.min(R.tf[i],Math.sqrt(R.tf[i+1]*R.tf[i+1]+2*1.7*D));R.te[i]=Math.min(R.te[i],Math.sqrt(R.te[i+1]*R.te[i+1]+2*bk*D))}for(let i=1;i<n;i++)R.tb[i]=Math.min(R.tb[i],Math.sqrt(R.tb[i-1]*R.tb[i-1]+2*1.7*D));R.at=at;return R}
const nextOf=(list,m,dir)=>{if(dir>0){for(const g of list)if(g[0]>m)return g}else for(let i=list.length-1;i>=0;i--)if(list[i][0]<m)return list[i];return null};
/* the first look at a road: cars are already there */
function seed(W,e,R){const hr=new Date(e.t).getHours();W.cars=[];W.nx={};for(const dir of[1,-1])for(let ln=0;ln<3;ln++){let m=e.m0-BE+Math.random()*room(.5);while(m<e.m0+AH){const i=R.at(m),n=dir>0?R.N[i]:R.O[i];if(m>4&&m<e.tot-4&&ln<n&&!(dir>0&&Math.abs(m-e.m0)<18)&&(dir<0||m>e.m0-BE)){const c=car0(driver(e.old,hr,R.q[i],R.lim[i]),dir,ln,m);c.v=R.lim[i]*.8;put(W,c,R)}m+=Math.max(14,room(R.q[i]))}}}
const car0=(o,dir,ln,m)=>({o,dir,ln,y:ln,m,v:0,st:0,s:0,cd:Math.random()*4,w:0,held:null,stuck:0,j:null,seen:null,bl:0,ac:0});
function put(W,c,R){const i=R.at(c.m);c.v=Math.min(c.v,c.dir>0?R.tf[i]:R.tb[i]);W.cars.push(c)}
/* the car straight ahead of c in lane ln, looking the way c is going */
function ahead(L,c,ln,y){const d=c.dir;let b=null,bm=1e9;for(const o of L){if(o===c)continue;const x=(o.m-c.m)*d;if(x<0||x>=bm||(x===0&&o.o.id>c.o.id))continue;if(c.pk||o.pk?c.pk&&o.pk&&c.pk===o.pk:o.ln===ln||Math.abs(o.y-y)<.7){b=o;bm=x}}return b}
function behind(L,c,ln){const d=c.dir;let b=null,bm=1e9;for(const o of L){if(o===c)continue;const x=(c.m-o.m)*d;if(x<0||x>=bm)continue;if(o.pk?0:o.ln===ln||Math.abs(o.y-ln)<.6){b=o;bm=x}}return b}
const gapTo=(c,o)=>Math.abs(o.m-c.m)-(c.o.len+o.o.len)/2;
function want(W,e,R,c){const i=R.at(c.m);if(c.me)return Math.max(1.5,Math.min(R.me[i]+(c.ps?5:0),R.te[i]));let v=R.lim[i]*c.o.u;if(c.o.p===4)v*=1+.13*Math.sin((W.t+c.o.ph*7)/6);if(c.ps)v=Math.max(v,c.ps.v+6);if(!(c.j&&c.j.straight))v=Math.min(v,(c.dir>0?R.tf[i]:R.tb[i])*(c.o.p===3?1.2:c.o.p===0?.85:1));return Math.max(1.5,v)}
function follow1(W,e,R,c,o,v0){const T=c.o.T,s0=2.2;return o?idm(c.v,v0,gapTo(c,o),c.v-o.v,T,c.o.a,c.o.b,s0):idm(c.v,v0,1e9,0,T,c.o.a,c.o.b,s0)}
/* what makes this driver stop: a light, a stop sign, a turn across traffic. Gives the distance left, or a big number */
function lines(W,e,R,c,L,dt,lead){let d=1e9,why=0;
  for(const g of e.sigs){const lt=g[1]==='l',ln=c.dir>0?g[0]:g[0]+(g[4]||(lt?31:24)),x=(ln-c.m)*c.dir;if(x<(lt&&c.v<2.5?-3:-1.6)||x>220||c.held===g)continue;
    /* a railroad: stop while a train is coming, and never on the tracks when the road ahead is full */
    if(g[1]==='r'){const T=window.CFTRAIN,q=T&&T.shut(g[2].key,e.t+W.t*1000),stop=c.v*c.v/(2*Math.max(1.5,c.o.b*1.2));let no=q&&x>-1&&(x>stop*.8||q[2]-e.t-W.t*1000<9000);if(!no&&x>-1&&lead&&lead.v<2.2&&(lead.m-ln)*c.dir>0&&(lead.m-ln)*c.dir-lead.o.len/2<(g[4]||14)+c.o.len+2)no=1;if(no&&x<d){d=Math.max(.05,x);why=10}continue}
    if(lt){const s=light(g[2],e.t+W.t*1000,g[3]),stop=c.v*c.v/(2*Math.max(1.5,c.o.b*(c.o.p===3||c.sty===3?1.7:1.15)));let red=s.k==='r'||(s.k==='y'&&x>stop);/* already rolling through when it changed: keep going. Stopped with the nose a bit over the line: it is still your red light */if(red&&s.k==='r'&&x<0&&c.v>2.5)red=false;if(s.k==='r'&&s.on<1.1&&c.v>6&&x<stop*.7)red=false;
      if(s.k==='g'&&c.gr!==g&&c.v<.5&&x<12){c.gr=g;c.lag=c.o.p===4?1.5+c.o.ph/33:c.o.p===3?.1:.5+c.o.ph/99}if(c.lag>0&&s.k==='g'&&x<12){c.lag-=dt;red=true}/* only this light: a red one further on must not start the wait over and over */if(s.k!=='g'&&c.gr===g)c.gr=null;
      /* never wait in the middle of the crossing: if there is no room on the other side, stay behind the line */
      if(!red&&x>-1&&c.o.p!==4&&lead&&lead.v<2.2&&!(lead.ac>.4)&&(lead.m-ln)*c.dir>0&&(lead.m-ln)*c.dir<36&&(lead.m-ln)*c.dir-lead.o.len<31)red=true;
      if(red&&x>=-3&&x<d){d=Math.max(.05,x);why=2}}
    else{if(c.dir<0&&hash(g[2][3]+'a'+g[2][4])<.4)continue;if(x<d){d=Math.max(.05,x);why=3}
      if(x<4.5&&c.v<(c.o.p===3||c.sty===3?3.2:.5)){c.w+=dt;const need=c.me?W.sw||(W.sw=1.3+Math.random()*1.4+(Math.random()<R.q[R.at(c.m)]?Math.random()*5:0)):c.o.p===3?0:.9+c.o.ph/60;if(c.w>=need&&!(lead&&lead.v<1.5&&(lead.m-ln)*c.dir>0&&(lead.m-ln)*c.dir<30&&c.w<need+12)){c.held=g;c.w=0;if(c.me)W.sw=0;d=1e9;why=0}}}}
  return[d,why]}
/* seconds to gain d meters on somebody when you are dv faster now, pull da, and top out vm faster */
const gainT=(d,dv,da,vm)=>{if(d<=0)return 0;dv=Math.max(0,dv);if(dv>=vm)return d/Math.max(1,dv);const ta=(vm-dv)/da,da2=dv*ta+.5*da*ta*ta;return d<da2?(-dv+Math.sqrt(dv*dv+2*da*d))/da:ta+(d-da2)/vm};
const vs0=(FW,BW,c)=>c.dir>0?BW:FW;
function plan(W,e,R,c,dt,FW,BW){const L=c.dir>0?FW:BW,i=R.at(c.m),/* 0 the other way = a divided road: they have their own half there, and keep the lane they are in */LN=k=>c.dir>0?R.N[k]:R.O[k]||c.ln+1,n=Math.max(1,LN(i)),v0=want(W,e,R,c);let o=ahead(L,c,c.ln,c.y),why=0,hold=null;
  if(c.ps&&o===c.ps&&c.ln>0)o=null;let a=follow1(W,e,R,c,o,v0);const free=follow1(W,e,R,c,null,v0);
  /* leaving the road at the next corner */
  if(!c.me&&!c.ps){const J=e.junc;if(!c.j||(c.j.m-c.m)*c.dir<0){c.j=null;const k=nextOf(J,c.m,c.dir);if(k&&c.seen!==k){const x=(k[0]-c.m)*c.dir;if(x<190&&x>45){c.seen=k;const h=k[2]+(c.dir<0?180:0),op=k[1].filter(b=>!(k[3]||[]).includes(b)).map(b=>({b,r:((b-h)%360+540)%360-180})).filter(z=>Math.abs(z.r)<150),turn=e.turns.some(t=>Math.abs(t[0]-k[0])<25&&t[1]<9),st=op.find(z=>Math.abs(z.r)<38),lit=e.sigs.some(g=>Math.abs(g[0]-k[0])<40);
      if(op.length&&Math.random()<(turn?(st?.72:.5):st?.3:lit?.34:.085)){const z=turn&&st?st:op[Math.floor(Math.random()*op.length)],fr=e.left?z.r>0:z.r<0;/* with one lane and no turn pocket, most people who want to cross pick another corner */if(st&&z===st||!fr||Math.random()>R.q[i]*(lit?.5:1.1)&&(n>1||!lit||Math.random()<.35))c.j={m:k[0],b:z.b,r:z.r,far:fr,lit,wide:lit||R.lim[i]>17,straight:Math.abs(z.r)<38}}}}}
    if(c.j&&!c.j.straight){const x=(c.j.m-c.m)*c.dir,cap=Math.sqrt(38+2*1.9*Math.max(0,x-3));a=Math.min(a,idm(c.v,Math.min(v0,cap),1e9,0,1,c.o.a,c.o.b,2));if(x<60)c.bl=c.j.r<0===!e.left?1:0,c.bl=c.j.r<0?-1:1;
      if(c.j.far&&(c.dir>0?R.O[i]:R.N[i])){/* across the oncoming cars: wait in the inside lane, behind the line, for a gap. No turn pocket is painted, so nobody sits on the center line */
        const hold=x-(c.j.lit?15:5);if(x<60&&hold>-2){const t0=x/Math.max(5,c.v+1.5),z0=c.o.p===4||c.o.p===3||c.lw>9?1.4:3.2;if(vs0(FW,BW,c).some(q=>{if(q.j&&q.j.far&&q.j.m===c.j.m)return false;const z=(q.m-c.j.m)*c.dir;if(q.v<.6&&z>6)return false;return z>-4&&z<Math.max(9,q.v*(t0+z0))})){if(c.v<1)c.lw=(c.lw||0)+dt;if((c.lw||0)<(c.j.lit?7:14))a=Math.min(a,idm(c.v,v0,Math.max(.05,hold+.6),c.v,.8,c.o.a,c.o.b,.7))}}}}}
  /* somebody ahead is still turning off your lane: his tail is in the way until he is around the corner */
  for(const q of W.cars)if(q.st===1&&q!==c&&q.dir===c.dir&&q.s<(q.ej.straight?14:10)&&Math.abs(q.ln-c.y)<.7){const x=(q.ej.m-c.m)*c.dir;if(x>0&&x<70){const z=idm(c.v,v0,Math.max(.2,x-1-(c.o.len+q.o.len)/2),c.v-q.v*.6,c.o.T,c.o.a,c.o.b,1.5);if(z<a){a=z;why=1;hold=q}}}
  /* he has waited long enough to cross, so somebody lets him go */
  for(const q of vs0(FW,BW,c))if(q.j&&q.j.far&&(q.lw||0)>=(q.j.lit?7:14)&&Math.abs(q.m-q.j.m)<22){const x=(q.j.m-c.m)*c.dir;if(x>9&&x<80&&x>c.v*c.v/7+7){const z=idm(c.v,v0,x-8,c.v,1,c.o.a,c.o.b,1);if(z<a){a=z;why=1;hold=q}}}
  const[d,w]=lines(W,e,R,c,L,dt,o);if(d<1e8){const x=idm(c.v,v0,d+.6,c.v,.6,c.o.a,c.o.b,.7);if(x<a){a=x;why=w}}
  /* a car pulling out of a side street */
  for(const q of W.cars)if(q.st===2&&q.go&&q.dir===c.dir){const x=(q.nj-c.m)*c.dir;if(x>6.5&&x<140&&c.ln===0){const z=idm(c.v,v0,x-8,c.v-q.v,c.o.T,c.o.a,c.o.b,2);if(z<a){a=z;why=1;hold=q}}}
  if(c.o.p===4&&!c.me){if(c.pb>0){c.pb-=dt;a=Math.min(a,-2.2)}else if(Math.random()<dt/70)c.pb=.8+Math.random()}
  /* somebody is passing and coming right at you */
  const vs=c.dir>0?BW:FW;for(const q of vs)if(q.ps&&(q.m-c.m)*c.dir>0){const x=(q.m-c.m)*c.dir,t=x/Math.max(1,c.v+q.v);if(t<4)a=Math.min(a,-3.2)}
  /* more than one lane */
  c.cd-=dt;const sty=c.me?STY[e.sty]:null,gain=sty?sty[3]:DRV[c.o.p][5],care=sty?sty[4]:c.o.p===3?0:c.o.p===2?.2:.5;
  const k2=R.at(c.m+c.dir*Math.max(60,c.v*7)),n2=Math.max(1,LN(k2)),must=!c.ps&&!c.pk&&c.ln>=Math.min(n,n2)&&c.ln>0;
  if(must){let z=c.m,g=0;while(g<260){g+=5;const h=R.at(z+c.dir*g);if(c.ln>=LN(h))break}const x=idm(c.v,v0,Math.max(1,g-4),c.v*.8,.8,c.o.a,c.o.b,1);if(x<a){a=x;why=8}}
  let need=0;if(c.me){for(const t of e.turns){const x=t[0]-c.m;if(x>0&&x<260&&t[1]<9&&t[3]){need=(e.left?-t[3]:t[3])>0?-1:1;break}}}else if(c.j&&(c.j.m-c.m)*c.dir<200&&!c.j.straight)need=(e.left?-c.j.r:c.j.r)>0?-1:1;
  if(!c.ps&&!c.pk&&(n>1||must)&&Math.abs(c.y-c.ln)<.12&&(c.cd<=0||must)){let best=null,bs=0;for(const s of[-1,1]){const t=c.ln+s;if(t<0||t>=Math.max(1,Math.min(n,must?n:n2)))continue;const f=ahead(L,c,t,t),r=behind(L,c,t);if(f&&gapTo(c,f)<1.5+c.v*(c.o.p===3||c.sty===3?.18:.4))continue;if(r){const q=follow1(W,e,R,r,{m:c.m,v:c.v,o:c.o},want(W,e,R,r));if(gapTo(c,r)<1.5+Math.max(0,r.v-c.v)*1.2||q<-(must?4.5:c.o.p===3||c.sty===3?4:2))continue}
      const an=Math.min(follow1(W,e,R,c,f,v0),free);let g=an-Math.min(a,follow1(W,e,R,c,o,v0));if(r)g-=care*Math.max(0,r.ac-follow1(W,e,R,r,{m:c.m,v:c.v,o:c.o},want(W,e,R,r)));
      g+=s<0?(c.o.p===4?-.4:care>0?.28:0):-.12;if(must&&s<0)g+=5;if(need)g+=s===need?4:-3;if(g>gain&&g>bs){bs=g;best=s}}
    if(best){c.ln+=best;c.cd=sty?sty[8]+1.5:DRV[c.o.p][7]+Math.random()*3}}
  /* a two lane road: wait behind, then pass when there is room */
  if(n===1&&!c.ps&&c.ln===0){const lim=R.lim[i]/.44704;if(o&&!o.ps&&gapTo(c,o)<14+c.v*2.2&&o.v<v0-1.8&&o.v>2)c.stuck+=dt;else c.stuck=Math.max(0,c.stuck-dt*2);
    const pat=sty?sty[5]:DRV[c.o.p][6],slowest=sty?sty[7]:c.o.p===3?28:c.o.p===2?40:45,marg=sty?sty[6]:c.o.p===3?25:c.o.p===2?60:110;
    if(c.stuck>pat&&o&&lim>=slowest&&(c.dir>0?R.O[i]:R.N[i])===1&&!(c.j)&&c.v>6){const vt=Math.max(o.v+4,Math.min(v0+4,o.v+9)),da=Math.max(1,c.o.a*.75),t=gainT(gapTo(c,o)+c.o.len+o.o.len+9,c.v-o.v,da,vt-o.v)+1,run=t*vt;let ok=true;for(let m=0;m<run+30;m+=D)if(R.np[R.at(c.m+c.dir*m)]){ok=false;break}
      if(ok){let x=c.dir>0?W.m+AH-c.m:c.m-(W.m-BE);for(const q of vs){const z=(q.m-c.m)*c.dir;if(z>0&&z<x)x=z-0}if(x<t*(vt+R.lim[i]*1.1)+marg)ok=false}
      const f=ok&&ahead(L,o,0,0);if(f&&gapTo(o,f)<16+o.v*.5)ok=false;if(ok&&!L.some(q=>q.ps)){c.ps=o;c.pt=0;c.ln=1;c.stuck=0}}}
  if(c.ps){const t=c.ps;c.pt+=dt;const gone=t.st||W.cars.indexOf(t)<0&&!t.me,x=(c.m-t.m)*c.dir;let bad=false;for(const q of vs){const z=(q.m-c.m)*c.dir;if(z>0&&z/Math.max(1,q.v+c.v)<gainT(14-x,c.v-t.v,Math.max(1,c.o.a*.75),Math.max(3,Math.min(9,v0-t.v)))+.5)bad=true}
    if(gone||x>(c.o.len+t.o.len)/2+6+(c.me&&e.sty===3?0:4)){c.ln=0;if(c.y<.25)c.ps=null}else if(bad&&x<-2){a=Math.min(a,-4.5);if(x<-(c.o.len+t.o.len)/2-2)c.ln=0,c.y<.25&&(c.ps=null)}else if(bad)a=c.o.a;why=7;hold=t;if(c.pt>25){c.ln=0;c.ps=null}}
  if(c.me){if(!why&&o&&a<free-.25&&gapTo(c,o)<70+c.v*2){why=1;hold=o}if(why===2&&o&&gapTo(c,o)<14&&o.v<1.5)why=6,hold=o;if(why===1&&o&&o.v<1){const g=nextOf(e.sigs,c.m,1);if(g&&g[0]-c.m<130){why=g[1]==='l'?6:g[1]==='r'?11:9;hold=o}}if(!why&&R.te[i]<R.me[i]-2)why=4;c.why=why;c.who=hold}
  c.na=a}
function stepW(W,e,R,dt){const FW=[],BW=[];for(const c of W.cars)if(!c.st)(c.dir>0?FW:BW).push(c);const me=W.me;if(me&&me.on)FW.push(me);W.m=me?me.m:W.m;
  for(const c of FW)plan(W,e,R,c,dt,FW,BW);for(const c of BW)plan(W,e,R,c,dt,FW,BW);
  if(me&&me.on&&me.pull>0){me.pull-=dt;const r=behind(FW,me,0);if(r&&gapTo(me,r)<Math.max(9,r.v*(e.sty===3?1.6:e.sty===2?2.4:3.6))&&r.v>1.5){me.na=0;me.v=0;me.why=5}else me.pull=0}
  const move=c=>{c.ac=c.na;c.v=Math.max(0,c.v+c.na*dt);if(c.v<.08&&c.na<=0)c.v=0;c.m+=c.v*dt*c.dir;const s=dt/(c.me?STY[e.sty][8]:DRV[c.o.p][7])*Math.min(1.6,.25+c.v/7);if(c.y!==c.ln){const d=c.ln-c.y;c.y+=Math.sign(d)*Math.min(Math.abs(d),s);c.bl=c.o.p===3||(c.me&&e.sty===3)?0:(d>0?-1:1)*(e.left?-1:1)}else if(!c.j)c.bl=c.o.p===4&&c.o.ph>70?1:0};
  for(const c of FW)move(c);for(const c of BW)move(c);
  /* turning off, pulling out, and the ends of what you can see */
  for(const c of W.cars){if(!c.st&&c.j&&(c.m-c.j.m)*c.dir>=0){c.st=1;c.pk=0;c.s=Math.abs(c.m-c.j.m);c.ej=c.j}
    else if(c.st===1){c.v=Math.min(c.j.straight?R.lim[R.at(c.j.m)]:11,c.v+1.5*dt);/* keep behind whoever took the same street first */for(const q of W.cars)if(q!==c&&q.st===1&&q.ej.m===c.ej.m&&q.ej.b===c.ej.b&&(q.s>c.s||q.s===c.s&&q.o.id<c.o.id)){const g=q.s-c.s-(q.o.len+c.o.len)/2;if(g<20)c.v=Math.max(0,Math.min(c.v,q.v+(g-3)*.6))}c.s+=c.v*dt}
    else if(c.st===2){const L=(c.dir>0?FW:BW),rp=c.ramp,near=c.s<(rp?90:16);if(!c.go&&near&&!W.cars.some(q=>q!==c&&q.st===2&&q.go&&q.nj===c.nj&&q.dir===c.dir)){const tj=rp?c.s/Math.max(5,c.v):2.4,ok=!L.some(q=>{if(q.ln>c.ln+.5&&q.y>c.ln+.6)return false;const z=(c.nj-q.m)*c.dir,at=z-q.v*tj;return Math.abs(at)<(rp?9:7)||(at>0&&at<(rp?1.1:c.o.p===4||c.o.p===3?1.7:3.4)*q.v)||(z<0&&z>-9)});if(ok)c.go=1}
      const lim=R.lim[R.at(c.nj)];c.v=c.go?Math.min(rp?lim*.92:6.5,c.v+2*dt):Math.max(0,Math.min(c.v,Math.sqrt(2*2.2*Math.max(0,c.s-(rp?14:9)))));/* nobody pulls out into a car that is nearly there */if(c.go&&!rp&&c.s>3&&c.s<14&&L.some(q=>{const z=(q.m-c.nj)*c.dir;return Math.abs(q.y-c.ln)<.8&&z<7.5&&z>-(c.s>5?4+q.v*1.5:2.5)}))c.v=0;c.s-=c.v*dt;if(c.s<=0){c.st=0;c.m=c.nj-c.s*c.dir;c.seen=e.junc.find(k=>k[0]===c.nj);c.s=0}}}
  const M=W.m;W.cars=W.cars.filter(c=>c.st===1?c.s<EXT+20:Math.abs(c.m-M)<9999&&(c.m-M)<AH+90&&(c.m-M)>-BE-90&&c.m<e.tot+EXT&&c.m>-EXT);
  const hr=new Date(e.t+W.t*1000).getHours();
  /* new cars come over the edge of what you can see, and out of side streets. Never out of nowhere in front of you */
  W.sp=(W.sp||0)-dt;if(W.sp<=0&&W.cars.length<96){W.sp=.5;for(const dir of[1,-1])for(const s of[1,-1]){if(dir<0&&s<0)continue;let at=M+(s>0?AH:-BE);const end=at>e.tot;if(end){if(dir>0)continue;at=e.tot+EXT-5}if(at<3)continue;const i=R.at(at),n=dir>0?R.N[i]:R.O[i];for(let ln=0;ln<n;ln++){const key=dir+'|'+s+'|'+ln;if(W.nx[key]==null)W.nx[key]=room(R.q[i])*Math.random();let g=1e9;for(const c of W.cars)if(!c.st&&c.dir===dir&&c.ln===ln)g=Math.min(g,Math.abs(c.m-at));if(g>Math.max(16,W.nx[key])){const c=car0(driver(e.old,hr,R.q[i],R.lim[i]),dir,ln,at);c.v=R.lim[i]*Math.min(1,c.o.u);if(s<0&&dir>0&&me&&c.o.u*R.lim[i]<=me.v)continue;put(W,c,R);W.nx[key]=room(R.q[i])}}}
    for(const k of e.junc){const x=k[0]-M;if(x<110||x>AH)continue;const i=R.at(k[0]),lit=e.sigs.some(g=>Math.abs(g[0]-k[0])<40),turn=e.turns.some(t=>Math.abs(t[0]-k[0])<25&&t[1]<9);for(const b of k[1]){const r=((b-k[2])%360+540)%360-180,rp=Math.abs(r)>142;if(Math.random()>=.5*R.q[i]*(rp?.16:lit||turn?.08:.02))continue;if(W.cars.some(c=>c.st===2&&c.nj===k[0]&&c.nb===b&&c.s>(rp?80:30)))continue;const dir=rp?1:!R.O[i]?1:Math.random()<.5?1:-1;const c=car0(driver(e.old,hr,R.q[i],R.lim[i]),dir,rp&&R.N[i]>1?Math.random()<.6?1:0:0,k[0]);c.st=2;c.nj=k[0];c.nb=b;c.ramp=rp;c.s=EXT;c.v=rp?R.lim[i]*.85:8;W.cars.push(c)}}}
  W.t+=dt}
const snap=c=>[c.o,c.m,c.y,c.v,c.st,c.s,c.dir,c.ln,(c.ac<-.7||(c.v<.3&&!c.st)?1:0),c.bl,c.st===1?c.ej.m:c.st===2?c.nj:0,c.st===1?c.ej.b:c.st===2?c.nb:0,c.ps?1:0,c.ramp?1:0,c.j,c.pk||0,c.lw||0];
const unsnap=s=>{const c=car0(s[0],s[6],s[7],s[1]);c.y=s[2];c.v=s[3];c.st=s[4];c.s=s[5];c.bl=s[9];c.cd=2;c.ramp=s[13];c.pk=s[15]||0;c.lw=s[16]||0;if(c.st===1)c.ej=c.j=s[14]||{m:s[10],b:s[11],r:90};else if(c.st===2){c.nj=s[10];c.nb=s[11];c.go=c.s<12&&c.v>1?1:0}else{c.j=s[14]||null;if(s[12])c.ln=0}return c};
/* the next stretch, worked out a little at a time. F: a frame every half second, P: you in each frame, i0: the number of the first frame kept */
function flow(e,from){let R=roadOf(e);const W={t:0,m:e.m0,cars:[],nx:{}};if(from)W.cars=from.map(unsnap);else seed(W,e,R);const st=STY[e.sty],me=W.me=car0({id:0,p:1,u:1,T:st[0],a:Math.max(.6,e.a*st[1]),b:st[2],ph:20,len:e.len0||4.7},1,Math.min(e.ln0||0,Math.max(0,R.N[R.at(e.m0)]-1)),e.m0);
  me.me=1;me.on=1;me.v=e.v0||0;me.sty=e.sty;me.y=e.y0==null?me.ln:e.y0;me.pull=e.pull?26:0;
  if(!from||e.pull)W.cars=W.cars.filter(c=>c.st||c.dir<0||Math.abs(c.m-e.m0)>9||c.ln!==me.ln);
  const o={F:[],P:[],i0:0,end:false,n:0,more(k){for(;k>0&&!o.end;k--){if(me.m+AH+300>(R.a+R.n)*D&&(R.a+R.n)*D<e.tot-D)R=roadOf({...e,m0:me.m});stepW(W,e,R,.25);o.n++;if(me.m>=e.tot-.3||(e.tot-me.m<2.5&&me.v<.6)){me.m=e.tot;o.end=true;if(o.n%2)o.n++}if(!(o.n%2))rec()}},
    trim(i){const n=i-o.i0;if(n>0){o.F.splice(0,n);o.P.splice(0,n);o.i0=i}}};
  const rec=()=>{o.F.push(W.cars.map(snap));o.P.push([me.m,me.y,me.v,me.why||0,me.who?me.who.o:null,me.ln,me.bl,me.who?me.who.v:0,me.ps?1:0])};rec();return o}
/* while you are parked on the shoulder, or stalled in the lane, everyone else keeps going */
function live(e,from,inLane){const R=roadOf(e),W={t:0,m:e.m0,cars:from?from.map(unsnap):[],nx:{}};if(!from)seed(W,e,R);const me=car0({id:0,p:1,u:1,T:1.5,a:1,b:2,ph:0,len:4.7},1,0,e.m0);me.me=1;me.sty=1;let acc=0;
  return{t:e.t,step(dt){acc+=Math.min(1,dt);while(acc>=.1){acc-=.1;W.me=null;W.m=e.m0;if(inLane){/* a stopped car in the lane */const q=car0(me.o,1,0,e.m0);q.dead=1;W.me=q;q.on=0;const F0=W.cars;for(const c of F0)if(!c.st&&c.dir>0&&c.ln===0&&c.m<e.m0){const g=e.m0-c.m-5.2;c.v=Math.min(c.v,Math.sqrt(Math.max(0,2*3*(g-2.5))))}W.me=null}stepW(W,e,R,.1)}return W.cars.map(snap)}}}
window.CFT={busy,factor,word,light,flow,live,KIND,hash,EXT,AH,BE};
})();
