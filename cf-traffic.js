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
/* e says what is around you: tot (road length), m (where you are), v (your speed), gap (closest two cars may be), range
   (how far to keep cars), speed(m), busy(m), way(m) 0 two-way, 1 one lane one way, 2 several lanes one way, 3 no cars,
   corners [m], oldCars. Everything is in meters and seconds. Returns the cars. */
function make(e,m,lane,dir){const r=Math.random(),k=e.oldCars?(r<.72?'sedan':r<.9?'pickup':r<.97?'van':'suv'):(r<.42?'sedan':r<.75?'suv':r<.93?'pickup':'van');
  const c={id:++id,m,lane,dir,u:lane&&dir>0?1.02+Math.random()*.12:.9+Math.random()*.16,kind:k,color:pick(PAINT),o:0,out:0,v:0};c.v=e.speed(m)*c.u;return c}
const space=(e,m)=>Math.max(e.gap*1.15,1000/(1.5+28*Math.pow(e.busy(m),1.3)))*(.6+Math.random()*.9);
const laneDir=(e,m,lane)=>{const w=e.way(m);return w===3?0:!lane?1:w===0?-1:w===2?1:0};
function fill(s,e){s.cars=[];s.next=[[0,0],[0,0]];for(const lane of[0,1]){for(let m=e.m-e.range+Math.random()*space(e,e.m);m<e.m+e.range;m+=space(e,Math.max(0,m))){if(m<30||m>e.tot-30||(!lane&&Math.abs(m-e.m)<e.gap*1.3))continue;const d=laneDir(e,m,lane);if(d){const c=make(e,m,lane,d);c.o=1;s.cars.push(c)}}}}
function step(s,e,dt){dt=Math.max(0,Math.min(.25,dt));if(!s.cars||s.gap!==e.gap||Math.abs(e.m-s.m)>e.range*.6)fill(s,e);s.gap=e.gap;s.m=e.m;
  for(const c of s.cars){const want=e.speed(c.m)*c.u;c.v+=Math.max(-6*dt,Math.min(2.6*dt,want-c.v))}
  /* your lane: cars behind keep their distance and stop when you stop. A car just ahead moves along so you never run into it */
  const mine=s.cars.filter(c=>!c.lane&&!c.out).sort((a,b)=>a.m-b.m);let p={m:e.m,v:e.v};
  for(const c of mine.filter(c=>c.m>=e.m)){c.v=Math.max(c.v,p.v-(c.m-p.m-e.gap)/1.2);c.m=Math.max(c.m+c.v*dt,p.m+e.gap*.85);p=c}
  p={m:e.m,v:e.v};for(const c of mine.filter(c=>c.m<e.m).reverse()){c.v=Math.max(0,Math.min(c.v,p.v+(p.m-c.m-e.gap)/1.2));c.m=Math.min(c.m+c.v*dt,p.m-e.gap*.85);p=c}
  for(const d of[1,-1]){const l=s.cars.filter(c=>c.lane&&!c.out&&c.dir===d).sort((a,b)=>(b.m-a.m)*d);p=null;for(const c of l){if(e.red&&d<0&&c.m>=e.red){const q=c.m-e.red;c.v=Math.min(c.v,Math.sqrt(6*Math.max(0,q-.5)));if(q<.8)c.v=0}if(p)c.v=Math.max(0,Math.min(c.v,p.v+((p.m-c.m)*d-e.gap)/1.2));c.m+=c.v*dt*d;p=c}}
  for(const c of s.cars){if(c.out)c.m+=c.v*dt*c.dir;const was=c.was==null?c.m:c.was;c.was=c.m;
    /* at a corner about half of them go another way. You only see the road you are on, so they fade out */
    if(!c.out&&(c.m<25||c.m>e.tot-25||laneDir(e,c.m,c.lane)!==c.dir||(e.corners.some(k=>(was-k)*(c.m-k)<0)&&Math.random()<.55)))c.out=1;
    c.o=Math.max(0,Math.min(1,c.o+(c.out?-2.2:2.2)*dt))}
  s.cars=s.cars.filter(c=>!(c.out&&c.o<=0)&&Math.abs(c.m-e.m)<e.range*1.2);
  for(const lane of[0,1])for(const side of[0,1]){const at=e.m+(side?1:-1)*e.range;if(at<30||at>e.tot-30)continue;const d=laneDir(e,at,lane);if(!d||(d<0&&!side))continue;
    const l=s.cars.filter(c=>c.lane===lane),edge=l.length?Math.min(...l.map(c=>Math.abs(at-c.m))):1e9;if(!s.next[lane][side])s.next[lane][side]=space(e,at);if(edge>=s.next[lane][side]&&s.cars.length<26){s.cars.push(make(e,at,lane,d));s.next[lane][side]=0}}
  return s.cars}
window.CFT={busy,factor,word,step};
})();
