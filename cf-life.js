/* CARPG — Redline Digital. Your character's own life: sleep, a job, groceries, friends, and a calendar you can fill months ahead.
   The character follows the schedule on its own, also while the game is closed. Whatever is left over is free time.
   It uses the game's normal trips, so a commute burns gas, wears the car and can break down like any other drive.
   Wages are typical US hourly pay. Groceries are the USDA thrifty plan for one adult man, $73.50 a week (June 2026).
   Crash odds after short sleep come from the AAA Foundation study of 2016. */
(function(){
const M=6e4,H=36e5,D=864e5;
/* careers: k = businesses that hire for it, lv = [title, hourly pay], sk = cars skill needed for that step, xp = cars skill gained an hour */
const TR={
 wrench:{n:'Auto repair',ic:'🔧',k:['repair','dealer'],day:1,lv:[['Lube technician',16],['Apprentice mechanic',19.5],['Technician',25],['Master technician',35],['Shop foreman',42]],sk:[0,1,3,5,7],xp:.3},
 parts:{n:'Auto parts',ic:'🔩',k:['parts'],lv:[['Parts counter',15.5],['Senior parts counter',18.5],['Assistant manager',21.5],['Store manager',29]],xp:.15},
 sales:{n:'Car sales',ic:'🚘',k:['dealer'],day:1,lv:[['Lot attendant',15.5],['Salesperson',21],['Finance manager',38],['General sales manager',55]],xp:.1},
 food:{n:'Food service',ic:'🍔',k:['food'],lv:[['Crew member',14.5],['Shift lead',17],['Assistant manager',20.5],['General manager',28]]},
 store:{n:'Grocery and retail',ic:'🛒',k:['store'],lv:[['Stocker',16.5],['Department lead',20],['Store manager',32]]},
 post:{n:'Postal service',ic:'📮',k:['post'],day:1,lv:[['Mail carrier',22.5],['Senior carrier',28],['Postal supervisor',37]]},
 /* only for a job you set up yourself at a place on the map */
 plant:{n:'Warehouse or factory',ic:'🏭',lv:[['Associate',18.5],['Machine or forklift operator',21.5],['Team lead',26],['Supervisor',33]]},
 build:{n:'Construction',ic:'👷',lv:[['Laborer',19],['Skilled trade',26],['Foreman',35]]},
 care:{n:'Healthcare',ic:'🏥',lv:[['Aide',18],['Technician',22],['Senior technician',29]]},
 office:{n:'Office',ic:'🖥️',lv:[['Clerk',19],['Coordinator',24.5],['Manager',38]]},
 other:{n:'Something else',ic:'💼',lv:[['New hire',17],['Experienced',20.5],['Lead',25],['Manager',33]]}};
const STEP=[0,60,180,420,800];                                   // days worked before each promotion
const SHIFTS=[[[1,2,3,4,5],8,17,1],[[2,3,4,5,6],9,18,1],[[1,2,3,4,5],7,15.5,1],[[1,2,3,4,5],14,22,0],[[0,3,4,5,6],15,23,0],[[1,2,4,5],17,21.5,0]];
/* things you can put on the calendar: [name, icon, default minutes, what it does] */
const EV={friends:['Hang out with friends','🍻',150,'A few hours at a place nearby. Costs about $25 and lifts your mood.'],cruise:['Go for a cruise','🛣️',15,'A drive for fun, out and back. Needs a car that runs.'],wrench:['Work on the car at home','🔧',180,'Stay home and wrench. Repairs you started move along.'],shop:['Groceries','🛒',40,'An extra trip to the store.'],service:['Oil change at a shop','🛢️',10,'The shop takes your car for a few hours.'],go:['Go to the place you pinned','📍',60,'Drive there, stay, and come back.'],off:['Day off work','🏖️',1440,'No work that day. Paid after 90 days on the job, up to 10 a year.']};
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const me=()=>S&&S.me&&S.me.on?S.me:null;
const day=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()},add=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return d.getTime()},at=(d,h)=>{const x=new Date(d);x.setHours(Math.floor(h),Math.round(h%1*60),0,0);return x.getTime()};
const fresh=()=>({on:1,since:NOW(),t:NOW(),en:90,mood:70,fed:100,slept:8,up:NOW(),food:3,day:day(NOW()),bed:23,wake:7,shop:{on:1,day:6,h:10},job:null,cv:{},apps:[],offers:[],cal:[],done:{},skip:{},act:null,go:null,out:0,hold:0,free:0,late:0,rt:{},car:0,sum:{work:0,shop:0,pay:0}});
const home=()=>({lat:S.garage.lat,lng:S.garage.lng,home:1,label:'home'}),isHome=()=>hav(S.loc,S.garage)<120&&atHome();
const tm=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const near=(a,b)=>hav(a,b)<60;
/* ---------- roads the character uses a lot are remembered, so it can travel while the game is closed ---------- */
const rk=(a,b)=>a.lat.toFixed(3)+','+a.lng.toFixed(3)+'>'+b.lat.toFixed(3)+','+b.lng.toFixed(3);
function keep(k,r){const m=me();if(!m)return;m.rt[k]=r;const ks=Object.keys(m.rt),s=store(),keepers=[m.job,s].filter(x=>x).map(x=>x.lat.toFixed(3)+','+x.lng.toFixed(3));if(ks.length>8)delete m.rt[ks.find(x=>x!==k&&!keepers.some(y=>x.includes(y)))||ks[0]]}
const guess=(a,b)=>{const d=Math.max(50,hav(a,b)*1.35);return{pts:[[a.lat,a.lng],[b.lat,b.lng]],dist:d,dur:d/13*1000,real:false,runs:[[1,35]],turns:[],sigs:[]}};
let fetching=0,lastTry=0;
const real=()=>Date['now']()+(S.skew||0),live=T=>real()-T<9e4;
function learnRoads(){const m=me();if(!m||fetching||!live(NOW())||Date['now']()-lastTry<15000)return;const h=home(),pl=[];if(m.job)pl.push(m.job);const s=store();if(s)pl.push(s);
  for(const p of pl)for(const[a,b]of[[h,p],[p,h]]){const k=rk(a,b);if(m.rt[k]||near(a,b))continue;fetching=1;lastTry=Date['now']();route(a,b).then(r=>{if(r.real!==false)keep(k,r);else lastTry+=10*M}).catch(()=>{}).then(()=>{fetching=0});return}}
const walks=(a,b)=>hav(a,b)*1.35<3600;
/* the car it takes: the one you picked, or any legal car that is here */
function wheels(){const l=S.cars.filter(c=>canDrive(c)&&regOK(c)&&(insOK(c)||!insLaw())&&!(c.hitch&&(carById(c.hitch)||{}).dead)&&(fuelOf(c)>.3||S.cash>=5));if(suspended())return null;return l.find(c=>c.id===me().car)||l[0]||null}
/* how to get there. A car that is out with you always comes back with you. For work you can choose, and a job just down the road is a walk */
function mode(a,b){const m=me(),j=m.job,c=wheels(),w=j&&(near(a,j)||near(b,j))?j.how||'auto':'',atH=near(a,S.garage);
  if(c&&!atH)return'car';if(w==='walk')return'walk';if(w==='ride')return'ride';if(w==='auto'&&atH&&hav(a,b)*1.35<800)return'walk';return c?'car':walks(a,b)?'walk':'ride'}
function travelMs(a,b){if(near(a,b))return 0;const m=me(),r=m.rt[rk(a,b)]||guess(a,b),k=mode(a,b);return k==='car'?r.dur*1.12+2*M:k==='walk'?r.dist/1.34*1000:r.dur+9*M}
/* ---------- the plan for a day ---------- */
/* the sleep that starts on this day. After a late or night shift it moves to when you get home */
function sleepOf(m,d){const w=offOn(m,d)?null:workOn(m,d),n=add(d,1),nw=offOn(m,n)?null:workOn(m,n),h=home();let bed=m.bed<12?at(n,m.bed):at(d,m.bed),wake=at(n,m.wake);const up=nw?nw.t0-travelMs(h,nw.place)-60*M:Infinity;wake=Math.min(wake,up);
  if(w)bed=Math.max(bed,w.t1+travelMs(w.place,h)+45*M);if(w&&wake-bed<5*H)wake=Math.min(bed+8*H,up);return wake-bed>2*H?{k:'sleep',key:'z'+d,t0:bed,t1:wake,label:'Sleep',place:h}:null}
function store(){const h=S.garage,l=nearPois(h,['store'],0,16000).sort((a,b)=>a.d-b.d)[0];return l?{lat:l.p.lat,lng:l.p.lng,label:l.p.n}:null}
function hang(d){const l=nearPois(S.garage,['food'],200,14000);if(!l.length)return null;const x=l[Math.floor(srand('hang'+d)()*l.length)].p;return{lat:x.lat,lng:x.lng,label:x.n}}
const hits=(e,d)=>{const d0=day(e.t);if(d<d0)return false;if(e.k==='off')return d<add(d0,e.n||1);if(!e.rep)return d===d0;if(e.rep==='m')return new Date(d).getDate()===new Date(d0).getDate();return Math.round((d-d0)/D)%e.rep===0};
const workOn=(m,d)=>{const j=m.job;return j&&d>=j.from&&j.days.includes(new Date(d).getDay())?{k:'work',key:'w'+d,t0:at(d,j.h0),t1:at(d,j.h1),place:{lat:j.lat,lng:j.lng,label:j.co},label:'Work, '+j.co}:null};
const offOn=(m,d)=>m.cal.find(e=>e.k==='off'&&hits(e,d));
function planDay(d){const m=me()||S.me;if(!m)return[];const out=[],w0=workOn(m,d),off=offOn(m,d),w=w0&&!off?w0:null;if(w)out.push(w);if(off)out.push({k:'off',key:'o'+off.id+'|'+d,t0:d,t1:d,label:'Day off',id:off.id,info:1});
  for(const e of m.cal)if(e.k!=='off'&&hits(e,d)){const x=new Date(e.t),t0=at(d,x.getHours()+x.getMinutes()/60);out.push({k:e.k,key:'c'+e.id+'|'+d,t0,t1:t0+e.dur*M,id:e.id,label:e.label||EV[e.k][0],place:e.k==='go'?e.arg:null,rep:e.rep})}
  if(m.shop.on&&new Date(d).getDay()===m.shop.day){let t0=at(d,m.shop.h);const y=sleepOf(m,add(d,-1));if(y)t0=Math.max(t0,y.t1+30*M);if(w&&t0<w.t1+20*M&&t0+60*M>w.t0-30*M)t0=w.t1+20*M;out.push({k:'shop',key:'s'+d,t0,t1:t0+40*M,label:'Groceries',auto:1})}
  const z=sleepOf(m,d);if(z)out.push(z);
  return out.sort((a,b)=>a.t0-b.t0)}
const PR={work:0,off:9,service:1,go:2,cruise:2,friends:2,wrench:3,shop:4,sleep:5};
function open(T){const m=me(),d=day(T),l=[];for(let i=-1;i<2;i++)l.push(...planDay(add(d,i)));return l.filter(b=>!b.info&&!m.done[b.key]&&!m.skip[b.key]&&b.t1>T&&!(b.k==='sleep'&&(T<m.since+6*H&&b.t0<m.since+6*H||T<(m.late||0))))}
const place=b=>b.k==='shop'?store():b.k==='friends'?hang(b.key):b.k==='wrench'?home():b.k==='cruise'||b.k==='service'?null:b.place||null;
const leave=b=>{const p=place(b);return b.t0-(p?travelMs(S.loc,p):0)-(b.k==='work'?8*M:0)};
/* ---------- time passes ---------- */
const KN={work:'At work',sleep:'Asleep',shop:'Buying groceries',friends:'Out with friends',wrench:'Working on the car',go:'Out',cruise:'Taking a break on a cruise',tow:'Waiting for the tow truck',gas:'Getting a can of gas'};
const busy=()=>{const m=me();return!!(m&&m.act&&m.act.k!=='wrench'&&m.act.k!=='go')};
function drift(a,b){const m=me(),h=(b-a)/H;if(h<=0)return;const k=m.act&&m.act.k;
  if(k==='sleep'){m.en=Math.min(100,m.en+13*h);m.sl=(m.sl||0)+h;return}
  m.en=Math.max(0,m.en-5.5*h);const wr=S.cars.some(c=>c.job&&c.job.kind==='diy'&&nearMe(c));
  /* work wears you down, an evening at home brings you back to okay, and things you like lift you above that */
  const q=k==='work'?-1:k==='friends'?9:k==='wrench'||wr?3:S.trip&&!S.trip.life?3:isHome()?(m.mood<60?1.1:0):0;m.mood=clamp(m.mood+h*q-(m.fed<40?2*h:0),0,100)}
function eat(){const m=me();if(m.food>=1){m.food--;m.fed=100;return}const c=dol(34*colF());if(S.cash>=c){money(-c,'Takeout, no groceries at home');m.fed=90;return}m.fed=Math.max(0,m.fed-35);log('There is no food at home and no money for takeout. You went to bed hungry.')}
/* hours of sleep that count for driving, and how much likelier a crash is */
const rested=T=>{const m=me(),up=(T-m.up)/H;return up>24?3:up>19?Math.min(m.slept,4.5):m.slept};
function crash(T){const m=me();if(!m)return 1;const s=rested(T);return s>=7?1:s>=6?1.3:s>=5?1.9:s>=4?4.3:11.5}
let catching=0,changed=0;
const say=x=>{log(x);changed=1};
/* start moving toward a place. Returns 1 when under way, 0 when waiting on the map, -1 when there is no way to get there */
function travel(to,T,ev){const m=me(),a=S.loc,k=rk(a,to);let r=m.rt[k];const how=ev&&ev.k==='cruise'?'car':mode(a,to),c=how==='car'?wheels():null,kind=to.home?'garage':'point',id=to.home?undefined:{lat:to.lat,lng:to.lng,label:to.label};
  if(how==='ride'&&S.cash<dol(12)&&hav(a,to)>9000)return-1;
  if(!r&&live(T)){if(!fetching){fetching=1;route(a,to).then(x=>{keep(k,x)}).catch(()=>{keep(k,guess(a,to))}).then(()=>{fetching=0})}return 0}
  if(r&&r.real===false)delete m.rt[k];r=r||guess(a,to);m.go={k:ev?ev.k:'home',ev,to,car:c?c.id:0};changed=1;ui.pt=null;
  if(c){const o=S.over;S.over=0;try{beginDrive(c,r,kind,id).life=1}finally{S.over=o}return 1}
  const mi=miles(r.dist),leg={pts:r.pts,mi,t0:T,t1:T+r.dist/1.34*1000};if(r.roads)leg.roads=r.roads;const fare=dol(Math.max(9,3+1.15*mi+.22*r.dur/M));
  if(how==='walk'||S.cash<fare){m.go.t1=leg.t1;S.trip={mode:'walk',destKind:kind,destId:id,legs:[leg],life:1};return 1}
  money(-fare,RN()+' ride to '+to.label);leg.t0=T+7*M;leg.t1=leg.t0+r.dur;m.go.t1=leg.t1;S.trip={mode:'ride',destKind:kind,destId:id,fare,legs:[leg],life:1};return 1}
function begin(ev,T){const m=me();if(ev.k==='work'&&!m.job)return;m.done[ev.key]=ev.t1;changed=1;m.hold=0;
  if(ev.k==='service'){const c=carById(m.car)||S.cars.find(x=>!x.trailer);if(!c||!c.sv||c.at!=='garage'||c.job||c.lookT1||c.sale&&c.sale.buyer){say('The oil change did not happen. The car has to be at home and free.');return}const p=svPlan(c,['oil'],'shop');if(S.cash<p.cost){say('The oil change did not happen. There was not enough money.');return}startWork(c,'shop',p,['Engine oil and filter'],{sv:['oil']});return}
  let t1=ev.t1;if(ev.k!=='work'&&ev.k!=='sleep')t1=Math.max(T+10*M,T+(ev.t1-ev.t0));
  if(ev.k!=='work'&&m.job){const w=open(T).filter(b=>b.k==='work').sort((a,b)=>a.t0-b.t0)[0];if(w)t1=Math.min(t1,Math.max(T+5*M,leave(w)))}
  if(ev.k==='work'){const lt=T-ev.t0;if(lt>7*M){const j=m.job;j.late=(j.late||0)+1;j.perf=Math.max(0,j.perf-4);j.lt=recent(j.lt,T,30);j.lt.push(T);say('You were '+Math.round(lt/M)+' minutes late for work at '+j.co+'.');if(j.lt.length>2&&Math.random()<(j.lt.length-2)*(T-j.t<90*D?.25:.08)){quit('being late too often');return}}}
  if(ev.k==='sleep')m.sl=0;m.act={k:ev.k,key:ev.key,t0:T,t1,label:(KN[ev.k]||ev.label)+(ev.k==='work'?', '+m.job.co:ev.k==='go'&&ev.place&&ev.place.label?', '+ev.place.label:'')};if(ev.k!=='sleep'&&!isHome())m.out=1}
const pays=j=>TR[j.tr].lv[j.lv][1];
function finish(T){const m=me(),a=m.act;m.act=null;changed=1;m.hold=live(T)&&!isHome()?T+3*M:0;
  if(a.k==='sleep'){m.slept=+(m.sl||0).toFixed(1);m.up=T;if(m.slept<5)say('You only slept '+m.slept+' hours. Driving tired is dangerous.')}
  else if(a.k==='work'){const j=m.job;if(!j)return;const h=(T-a.t0)/H,ph=Math.max(0,h-(h>6?.5:0)),X=TR[j.tr];j.earn=(j.earn||0)+ph*j.wage;j.hrs=(j.hrs||0)+ph;j.n=(j.n||0)+(h>2?1:0);if(X.xp)addXp(X.xp*ph);
    j.perf=clamp(j.perf+(m.en>30?.5:-.8)+(m.mood>30?.3:-.6)+(rested(T)>=6?.2:-.4)+(m.fed>50?0:-.6),0,100);m.sum.work++;
    const nx=j.lv+1;if(X.lv[nx]&&j.perf>=70&&j.n>=STEP[nx]&&(!X.sk||S.skill>=X.sk[nx])){j.lv=nx;j.wage=Math.round(X.lv[nx][1]*j.f*4)/4;m.cv[j.tr]=nx;say('You were promoted at '+j.co+': '+X.lv[nx][0]+', '+fmt2(j.wage)+' an hour.')}}
  else if(a.k==='shop')groceries(1);
  else if(a.k==='friends'){const c=dol(25*colF());if(S.cash>=c)money(-c,'Out with friends')}
  else if(a.k==='cruise')m.mood=Math.min(100,m.mood+12);
  else if(a.k==='tow'||a.k==='gas'){const c=carById(a.car);if(c&&a.k==='tow'){parkAt(c,homeProp());S.loc=homeLoc();m.out=0;say('The tow truck dropped you and the '+carName(c.spec)+' at home.')}else if(c)c.fuel=2}}
function groceries(trip){const m=me(),want=Math.max(0,14-m.food),days=Math.min(want,m.food<4?10:7);if(days<1)return;const per=dol(735*colF())/70,n=Math.min(days,Math.floor(S.cash/per));if(n<1){say('You could not pay for groceries.');return}money(-Math.round(n*per),'Groceries for '+Math.round(n)+' days');m.food+=n;m.sum.shop++}
/* the trip is over: did it get there? */
function arrived(T){const m=me(),g=m.go;m.go=null;if(!g)return;changed=1;if(g.t1&&T>=g.t1-1000&&!g.to.home)S.loc=Object.assign(S.loc,{lat:g.to.lat,lng:g.to.lng});const c=g.car&&carById(g.car);if(near(S.loc,g.to)){if(g.to.home){m.out=0;m.hold=0;if(!g.ev)return}else m.out=1;if(g.ev&&g.ev.t1>T+3*M)begin(g.ev,T);else if(g.ev&&g.ev.k!=='work')m.done[g.ev.key]=T;return}
  if(c&&!c.imp&&(c.at==='road'||c.dead)){const cost=dol(95+4*miles(hav(c.loc,S.garage)*1.3));if(S.cash>=cost){money(-cost,'Tow home, '+carName(c.spec));m.act={k:'tow',t0:T,t1:T+1.6*H,label:KN.tow,car:c.id};return}say('The '+carName(c.spec)+' broke down and there is no money for a tow. This one is up to you.');m.free=T+H;return}
  if(c&&!c.imp&&fuelOf(c)<.1&&S.cash>=dol(20)){money(-dol(20),'Can of gas brought to you');m.act={k:'gas',t0:T,t1:T+45*M,label:KN.gas,car:c.id};return}
  m.free=T+30*M}
/* A boss gives a new hire far less slack than someone who has shown up for years. n = missed shifts in 60 days, this one too */
const RISK=[[30,[.5,.9,1]],[90,[.3,.7,1]],[365,[.1,.35,.7,1]],[1e9,[.04,.2,.5,.8,1]]];
const fireOdds=(j,n,T)=>{const l=RISK.find(x=>(T-j.t)/D<x[0])[1];return l[Math.min(n,l.length)-1]};
const recent=(l,T,d)=>(l||[]).filter(t=>T-t<d*D);
function noShow(T,why){const m=me(),j=m.job;j.perf=Math.max(0,j.perf-12);j.miss=recent(j.miss,T,60);j.miss.push(T);say(why);const p=fireOdds(j,j.miss.length,T);if(j.perf<=0||Math.random()<p){quit('missing work');return}
  say('Your boss at '+j.co+' let it go this time. Miss another shift soon and there is about a '+Math.round(fireOdds(j,j.miss.length+1,T)*100)+'% chance you are fired.')}
function missed(T){const m=me(),j=m.job;if(!j)return;for(let i=-1;i<1;i++){const d=add(day(T),i),w=offOn(m,d)?null:workOn(m,d);if(!w||w.t1>T||w.t0<j.t||m.done[w.key]||m.skip[w.key]||w.t1<m.since)continue;m.done[w.key]=w.t1;noShow(T,'You did not show up for work at '+j.co+'.');if(!m.job)return}}
function pay(T){const m=me(),j=m.job,g=Math.round(j.earn||0);j.payT+=14*D;if(!g)return;const L=life();taxRoll(T);const fica=Math.round(g*.0765),wh=Math.round(Math.max(0,g-dol(14000)/26)*.22);j.earn=0;j.hrs=0;L.tax.inc+=g;L.tax.wh=(L.tax.wh||0)+wh;money(g-fica-wh,'Paycheck, '+j.co+' ('+fmt(g)+' before taxes)');m.sum.pay+=g-fica-wh;m.paid=1;j.last=[g,fica,wh]}
function quit(fired){const m=me(),j=m.job;if(!j)return;if(j.earn>1){j.payT=0;pay(NOW())}if(m.act&&m.act.k==='work')m.act=null;m.job=null;say(fired?'You were fired from '+j.co+' for '+fired+'.':'You quit your job at '+j.co+'. Your last pay came in.')}
function news(T){const m=me();for(const a of m.apps.slice())if(T>=a.at){m.apps.splice(m.apps.indexOf(a),1);const p=.55+.05*Math.min(4,S.skill)*(a.o.tr==='wrench'?1.5:.5)+(m.cv[a.o.tr]?.2:0)+(a.o.lv?-.1:.1);if(a.r<p){m.offers.push({o:a.o,exp:T+4*D});say(a.o.co+' wants to hire you. Answer them under Career, Job.')}else say(a.o.co+' went with someone else.')}m.offers=m.offers.filter(x=>x.exp>T)}
function step(T){const m=me();
  if(T>=add(m.day,1)){{const j=m.job,d=m.day,w=j&&offOn(m,d)&&workOn(m,d),y=new Date(d).getFullYear();if(w){if(j.py!==y){j.py=y;j.pto=0}if(T-j.t>90*D&&j.pto<10){j.pto++;const h=j.h1-j.h0;j.earn+=(h-(h>6?.5:0))*j.wage}else j.perf=Math.max(0,j.perf-2)}}m.day=day(T);eat();for(const o of[m.done,m.skip])for(const k in o)if(o[k]<T-15*D)delete o[k];m.cal=m.cal.filter(e=>e.rep||e.k==='off'||e.t>T-40*D)}
  news(T);const j=m.job;if(j&&T>=j.payT)pay(T);if(j&&T-(j.rise||j.t)>365*D){j.rise=(j.rise||j.t)+365*D;j.f*=1.03;j.wage=Math.round(pays(j)*j.f*4)/4;say('Yearly raise at '+j.co+': '+fmt2(j.wage)+' an hour.')}
  missed(T);if(S.trip){if(!S.trip.life){m.go=null;m.out=0}return}
  if(m.go)arrived(T);
  if(m.act){if(T<m.act.t1)return;finish(T)}
  if(S.trip||S.shift||S.race||S.away||T<m.free)return;
  const l=open(T).map(b=>[b,leave(b)]).filter(x=>x[1]<=T).sort((a,b)=>PR[a[0].k]-PR[b[0].k]),ev=l.length&&l[0][0];
  if(ev){if(ev.k==='shop'&&ev.auto&&m.food>=9){m.done[ev.key]=ev.t1;return}
    let p=place(ev);if(ev.k==='cruise'){if(!wheels()){m.done[ev.key]=ev.t1;if(!catching)say('No cruise today. There is no car to take.');return}const q=offset(S.garage,(5+srand(ev.key)()*9)*1609,srand(ev.key+'a')()*360);p={lat:+q.lat.toFixed(5),lng:+q.lng.toFixed(5),label:'nowhere in particular'}}
    if(!p||near(S.loc,p)&&(!p.home||isHome())){if(ev.k==='shop'&&!p){m.done[ev.key]=ev.t1;money(-dol(8),'Grocery delivery fee');groceries();return}if(T>=ev.t0-10*M||ev.k==='sleep')begin(ev,T);return}
    const g=travel(p,T,ev);if(g<0){m.done[ev.key]=ev.t1;if(ev.k==='work')noShow(T,'You had no way to get to work today.')}return}
  if(m.out&&!isHome()&&T>=m.hold)travel(home(),T,null)}
function next(t){const m=me(),l=[t+6*H,add(m.day,1)];if(S.trip){const L=S.trip.legs;l.push(L[L.length-1].t1+5)}if(m.act)l.push(m.act.t1);if(m.hold>t)l.push(m.hold);if(m.free>t)l.push(m.free);if(m.late>t)l.push(m.late);if(m.job)l.push(m.job.payT);for(const a of m.apps)l.push(a.at);
  if(!S.trip&&!m.act)for(const b of open(t)){l.push(leave(b),b.t0);if(b.k==='work')l.push(b.t1+1000)}
  let n=Infinity;for(const x of l)if(x>t&&x<n)n=x;return Math.max(t+1000,n)}
/* live through everything between the last time we looked and now */
function run(){const m=me();if(!m||!S.garage||_clk)return;const now=NOW();if(!m.t||now<m.t-H)m.t=now;
  const blk=S.shift?S.shift.endT:S.away?S.away.t1:S.race?S.race.t0+S.race.dur:0;if(blk){if(S.away)m.act=null;const T=Math.min(now,Math.max(m.t,blk));drift(m.t,T);m.t=T;return}
  if(now-m.t<900)return;const gap=now-m.t;catching=gap>5*M?1:0;changed=0;m.sum={work:0,shop:0,pay:0};
  try{let t=m.t;for(let g=0;g<30000&&t<now;g++){const T=Math.min(now,next(t));_clk=T;drift(t,T);if(catching){tickLife(T);tickParts(T);tickCars(T)}if(S.trip){const n=S.log.length&&S.log[0];tickTrip(T);if(catching&&S.log[0]!==n&&/^You (arrived|made it home)/.test(S.log[0].m))S.log.shift()}step(T);t=T;m.t=T;if(S.shift||S.away||S.race)break}}finally{_clk=0}
  const big=catching&&gap>3*H,s=m.sum;catching=0;if(big&&(s.work||s.pay||s.shop))log('Since you last looked: '+[s.work?s.work+' shift'+(s.work>1?'s':'')+' worked':'',s.pay?fmt(s.pay)+' in paychecks':'',s.shop?s.shop+' grocery trip'+(s.shop>1?'s':''):''].filter(x=>x).join(', ')+'.');
  if(changed){save();if(!document.querySelector('#panel input:focus,#panel select:focus'))render()}learnRoads()}
/* ---------- finding work ---------- */
function jobs(){const m=S.me||{cv:{}},h=S.garage,r=srand('jobs'+Math.floor(NOW()/(7*D))+h.lat.toFixed(2)+h.lng.toFixed(2)),out=[];let i=0;
  for(const tr of['wrench','food','store','parts','wrench','sales','post','food','store']){const X=TR[tr],l=nearPois(h,X.k,0,16000).sort((a,b)=>a.d-b.d).slice(0,14).filter(x=>!out.some(o=>o.co===x.p.n));let p=l.length?l[Math.floor(r()*l.length)].p:null;const a=r(),b=r();if(!p){if((S.pois&&S.pois.list.length)||out.some(o=>o.tr===tr))continue;const q=offset(h,900+a*5000,b*360);p={n:X.n+' in town',lat:+q.lat.toFixed(5),lng:+q.lng.toFixed(5)}}
    const sh=(X.day?SHIFTS.slice(0,3):SHIFTS)[Math.floor(r()*(X.day?3:6))],lv=Math.min(m.cv[tr]||0,X.lv.length-1),f=INF()*Math.pow(colF(),.6)*(.94+r()*.14);out.push({id:'j'+(i++),tr,co:p.n,lat:p.lat,lng:p.lng,lv,f,wage:Math.round(X.lv[lv][1]*f*4)/4,days:sh[0],h0:sh[1],h1:sh[2]})}
  return out}
const hr=h=>tm(at(day(NOW()),h)),hrs=o=>o.days.map(d=>DN[d]).join(' ')+', '+hr(o.h0)+' to '+hr(o.h1),weekH=o=>o.days.length*(o.h1-o.h0-(o.h1-o.h0>6?.5:0));
function apply(id){const m=me(),o=jobs().find(x=>x.id===id);if(!m||!o||m.apps.length>=5||m.apps.some(a=>a.o.co===o.co)||m.offers.some(a=>a.o.co===o.co))return;const d=new Date(NOW()+R(5,50)*H);if(d.getHours()<9||d.getHours()>=17){d.setHours(9+Math.floor(Math.random()*7),Math.floor(Math.random()*60));if(d.getTime()<NOW())d.setDate(d.getDate()+1)}m.apps.push({o,at:d.getTime(),r:Math.random()});toast('You applied at '+o.co+'. They answer in a day or two.')}
function accept(i){const m=me(),x=m&&m.offers[i];if(!x)return;if(m.job)quit();const o=x.o,T=NOW();let d=add(day(T),1);while(!o.days.includes(new Date(d).getDay()))d=add(d,1);const p=add(d,11);let f=p;while(new Date(f).getDay()!==5)f=add(f,1);m.job=Object.assign({},o,{t:T,from:d,perf:60,n:0,earn:0,late:0,miss:[],payT:at(f,17)});m.offers=[];m.cv[o.tr]=Math.max(m.cv[o.tr]||0,o.lv);log('You start at '+o.co+' on '+fmtD(m.job.from+12*H)+': '+TR[o.tr].lv[o.lv][0]+', '+fmt2(o.wage)+' an hour.');if(m.auto&&m.auto>T)auto(0)}
/* the place you really work at: you give the name, the kind of work and the hours */
function workHere(){const m=me(),j=m.job,ed=ui.lf&&ui.lf.wk==='ed',p=ed?j:ui.lf.wk;if(!p)return;const kind=ed?j.tr:p.k==='dealer'?'sales':p.k==='parts'?'parts':'other',hs=(id,v)=>'<input id="'+id+'" type="time" value="'+v+'">',hv=h=>String(Math.floor(h%24)).padStart(2,'0')+':'+String(Math.round(h%1*60)).padStart(2,'0'),dd=ed?j.days:[1,2,3,4,5];
  modal('<h2>'+(ed?'Change your hours':'Work here')+'</h2><p class="dim">'+(ed?'':'Set it up like your real job, or make one up. ')+'It is '+miTxt(hav(S.garage,p)*1.3)+' from home'+(hav(S.garage,p)*1.35<800?', so you walk there':'')+'.</p><div>Name of the place</div><input id="wkn" maxlength="30" style="width:100%" value="'+esc(ed?j.co:p.label||'')+'">'+(ed?'':'<div style="margin-top:8px">Kind of work</div><select id="wkt" style="width:100%">'+Object.keys(TR).map(k=>'<option value="'+k+'"'+(k===kind?' selected':'')+'>'+TR[k].ic+' '+TR[k].n+'</option>').join('')+'</select>')+'<div style="margin-top:8px">Days</div><div>'+DN.map((x,i)=>'<label style="display:inline-block;padding:6px 8px 6px 0"><input type="checkbox" id="wkd'+i+'"'+(dd.includes(i)?' checked':'')+'> '+x+'</label>').join('')+'</div><div style="margin-top:8px">Hours</div>'+hs('wka',hv(ed?j.h0:8))+' to '+hs('wkb',hv(ed?j.h1:16.5))+(ed?'':'<div style="margin-top:8px">Pay an hour</div><input id="wkp" type="number" inputmode="decimal" step="0.25" placeholder="typical pay" style="width:9em"><div class="dim">Leave it empty for typical pay. You start at the bottom step of that career.</div>')+'<div>'+btn(ed?'Save':'Start working here',['wkgo'])+'<button class="b g" onclick="G.close()">Cancel</button></div>')}
function workGo(){const m=me(),ed=ui.lf.wk==='ed',p=ed?m.job:ui.lf.wk;if(!p)return;const co=String($('wkn').value).trim().slice(0,30),days=DN.map((x,i)=>i).filter(i=>$('wkd'+i).checked),hm=id=>{const x=String($(id).value||'').split(':');return +x[0]+(+x[1]||0)/60};let h0=hm('wka'),h1=hm('wkb');
  if(co.length<2){toast('Type the name of the place.');return}if(!days.length){toast('Pick the days you work.');return}if(!(h0>=0&&h1>=0)){toast('Set the hours.');return}if(h1<=h0)h1+=24;if(h1-h0<2||h1-h0>14){toast('A shift is between 2 and 14 hours.');return}
  if(ed){if(m.act&&m.act.k==='work'){toast('Change your hours after this shift.');return}Object.assign(m.job,{co,days,h0,h1});m.job.from=Math.max(m.job.from,add(day(NOW()),1));if(m.auto>NOW())auto(0);G.close();return}
  const tr=TR[$('wkt').value]?$('wkt').value:'other',X=TR[tr],lv=Math.min(m.cv[tr]||0,X.lv.length-1),typ=X.lv[lv][1]*INF()*Math.pow(colF(),.6),ask=parseFloat($('wkp').value),f=INF()*Math.pow(colF(),.6)*(ask>0?clamp(ask/typ,.6,1.6):1);if(ask>0&&(ask/typ>1.6||ask/typ<.6))toast('Pay was set to the closest that fits a first job like this.');
  G.close();m.offers=[{o:{tr,co,lat:p.lat,lng:p.lng,lv,f,wage:Math.round(X.lv[lv][1]*f*4)/4,days,h0,h1,real:1},exp:NOW()+D}];accept(0);ui.pt=null;ui.career='job';ui.tab='biz'}
/* ---------- plan it for me: fills free time around work, sleep and what is already on the calendar ---------- */
function slot(d,min,want){const T=NOW(),l=planDay(add(d,-1)).concat(planDay(d)).filter(b=>!b.info),pad=b=>b.k==='work'?45*M:30*M;for(let i=0;i<20;i++){const t=at(d,want)+(i%2?-1:1)*Math.ceil(i/2)*30*M,e=t+min*M;if(t<T+30*M||t<at(d,8)||t>at(d,22))continue;if(l.every(b=>e+pad(b)<=b.t0||t-pad(b)>=b.t1))return t}return 0}
function auto(days){tickCars(NOW());const m=me(),T=NOW(),to=days?add(day(T),days):m.auto,n={};m.cal=m.cal.filter(e=>!e.auto||e.t<T);m.auto=to;const j=m.job;
  if(j&&j.h0<12&&j.h0>4){const up=Math.round((j.h0-1-travelMs(home(),j)/H)*2)/2,b=clamp(up+16,20,24);m.bed=b%24;m.wake=clamp(b-16,4,11.5)}
  const cars=S.cars.filter(c=>!c.trailer&&!c.imp),run=cars.find(c=>c.id===m.car&&!c.dead)||cars.find(c=>!c.dead),put=(k,d,want)=>{const dur=EV[k][2],t=slot(d,dur,want);if(!t||t>=to)return 0;m.cal.push({id:S.nextId++,k,t,dur,rep:0,auto:1});n[k]=(n[k]||0)+1;return 1};
  let oil=run&&SERV&&run.sv&&run.sv.oil?add(day(T),Math.max(1,Math.round((1-Math.min(1,SERV.used(run,'oil')))*170))):0;const broke=S.cash<dol(300);
  for(let d=day(T),w=0;d<to;d=add(d,7),w++){const wk=[0,1,2,3,4,5,6].map(i=>add(d,i)).filter(x=>x<to),free=wk.filter(x=>!workOn(m,x)||offOn(m,x)),busyD=wk.filter(x=>!free.includes(x)),first=(l,k,h)=>l.some(x=>put(k,x,h)),hasCar=x=>!m.cal.some(e=>e.k==='service'&&e.t>=x&&e.t<add(x,1));
    const late=x=>[5,6,4,3,2,1,0].indexOf(new Date(x).getDay());if(oil&&wk[wk.length-1]>=oil){const l=(free.length?free:wk).filter(x=>x>=oil&&new Date(x).getDay()!==m.shop.day);if(first(l.length?l:wk.filter(x=>x>=oil),'service',9))oil=add(wk[0],175)}
    if(!broke||w%2===0)first(wk.slice().sort((a,b)=>late(a)-late(b)),'friends',18.5);
    if(cars.length){first(free.concat(busyD).filter(hasCar),'wrench',13);if(busyD.length)first(busyD.slice(1).filter(hasCar),'wrench',18)}
    if(run)first(free.slice().reverse().concat(busyD).filter(hasCar),'cruise',16)}
  const x=Object.keys(n).map(k=>n[k]+'x '+EV[k][0].toLowerCase());toast(x.length?'Planned through '+fmtD(add(to,-1)+12*H)+': '+x.join(', ')+'.':'There was no free time to fill.')}
function autoHtml(){const m=me(),T=NOW(),mine=m.cal.filter(e=>e.t>T||e.rep||e.k==='off').length;return'<h3>Plan it for me</h3><div class="card"><div class="dim">Fills your free time around work and sleep: friends, time on your car, cruises and oil changes. It also sets a bedtime that fits your job. Your own plans stay. You can change or remove anything after.</div><div style="margin-top:6px">'+[[7,'1 week'],[14,'2 weeks'],[30,'1 month'],[91,'3 months'],[182,'6 months']].map(x=>'<button class="chip" onclick="G.lf(\'auto\','+x[0]+')">'+x[1]+'</button>').join('')+'</div>'+(m.auto>T?'<div class="good" style="margin-top:6px">Planned through '+fmtD(add(m.auto,-1)+12*H)+'.</div>':'')+(cars0()?'':'<div class="dim" style="margin-top:6px">You have no car yet, so it leaves out cruises and wrenching. Run it again once you do.</div>')+(m.cal.some(e=>e.auto&&e.t>T)?btn('Clear the auto plan',['noauto'],1):'')+(mine?btn('Clear the whole calendar',['clear'],1):'')+'</div>'}
const cars0=()=>S.cars.some(c=>!c.trailer);
/* ---------- screens ---------- */
const bar=(n,v,t)=>'<div class="row" style="margin-top:6px"><span>'+n+'</span><span class="dim">'+t+'</span></div><div class="bar"><i style="width:'+clamp(v,0,100)+'%'+(v<30?';background:#ff6b5e':'')+'"></i></div>';
const needsHtml=()=>{const m=me(),s=rested(NOW());return bar('Energy',m.en,m.en<30?'tired':'fine')+bar('Mood',m.mood,m.mood<30?'low':m.mood<60?'okay':'good')+bar('Food at home',m.food/14*100,Math.floor(m.food)+' days')+(s<7?'<div class="bad" style="margin-top:6px">You slept '+m.slept+' hours. A crash is about '+crash(NOW())+' times as likely.</div>':'')};
const soon=()=>{const T=NOW();return open(T).filter(b=>b.t0>T-H).sort((a,b)=>a.t0-b.t0)};
function doing(){const m=me();if(!m)return'';if(S.trip&&S.trip.life&&m.go)return m.go.to.home?'Heading home':'On the way: '+(m.go.k==='cruise'?'cruising':m.go.to.label);if(m.act)return m.act.label+' until '+tm(m.act.t1);return''}
const btn=(t,c,g)=>'<button class="b'+(g?' g':'')+'" onclick="G.lf(\''+c.join("','")+'\')">'+t+'</button>';
function actBtns(){const m=me(),a=m.act;if(!a){if(m.out&&m.hold>NOW()&&!S.trip)return btn('Head home now',['home'])+btn('Stay out',['stay'],1);return''}return a.k==='work'?btn('Leave work early',['stop'],1):a.k==='sleep'?btn('Stay up 2 more hours',['up'],1):a.k==='tow'||a.k==='gas'?'':btn('Stop',['stop'],1)}
function card(){const m=me();if(!m)return'';const d=doing(),n=soon()[0],T0=NOW();return'<div class="card"><div class="t">'+(d?esc(d):'Free time')+'</div>'+(m.act&&busy()?'<div class="dim">You can still message sellers and browse.</div>':'')+(!d&&n?'<div class="dim">Next: '+esc(n.label)+', '+when(n.t0)+(leave(n)<n.t0-3*M?'. Leaves around '+tm(leave(n)):'')+'</div>':'')+(m.out&&!m.act&&!S.trip&&m.hold>NOW()?'<div class="dim">Heading home at '+tm(m.hold)+'.</div>':'')+actBtns()+(m.act&&canFF()?btn('⏩ Skip to the end of this',['ff'],1):'')+(!m.act&&n&&n.k==='sleep'&&n.t0-T0<H?btn('Stay up 2 more hours',['up'],1):'')+'</div>'}
const when=t=>{const n=Math.round((day(t)-day(NOW()))/D);return(n===0?'today':n===1?'tomorrow':n<7?DN[new Date(t).getDay()]:fmtD(t))+' '+tm(t)};
const ic=b=>b.k==='work'?'💼':b.k==='sleep'?'😴':EV[b.k][1];
function dayHtml(d){const m=me(),l=planDay(d);return l.length?l.map(b=>{const sk=m.skip[b.key];return'<div class="row" style="align-items:center;margin:6px 0;flex-wrap:wrap"><span>'+ic(b)+' '+(b.info?'':tm(b.t0)+' to '+tm(b.t1)+' · ')+(sk?'<s>':'')+esc(b.label)+(sk?'</s>':'')+'</span><span style="white-space:nowrap;margin-left:auto">'+(b.id&&!b.info&&b.t0>NOW()?'<button class="chip" onclick="G.lf(\'edit\','+b.id+')">Change</button> ':'')+(b.id&&!b.rep||b.info?'<button class="chip" onclick="G.lf(\'del\','+b.id+')">Remove</button>':b.t0>NOW()?'<button class="chip" onclick="G.lf(\'skip\',\''+b.key+'\','+b.t1+')">'+(sk?'Undo':b.k==='work'?'Call in sick':'Skip')+'</button>':'')+(b.id&&b.rep?' <button class="chip" onclick="G.lf(\'del\','+b.id+')">Remove all</button>':'')+'</span></div>'}).join(''):'<div class="dim">Nothing planned.</div>'}
function vCal(){const m=me(),c=ui.lf||(ui.lf={}),T=NOW(),sel=c.d||day(T),b=new Date(c.m||sel);b.setDate(1);b.setHours(0,0,0,0);const m0=b.getTime(),s=add(m0,-b.getDay());let g='';for(let i=0;i<42;i++){const d=add(s,i),x=new Date(d);if(i>34&&x.getMonth()!==b.getMonth())break;const w=workOn(m,d)&&!offOn(m,d)&&!m.skip['w'+d],e=m.cal.filter(y=>hits(y,d)).slice(0,2);g+='<div role="button" onclick="G.lf(\'day\','+d+')" style="cursor:pointer;text-align:center;border-radius:8px;padding:4px 0;min-height:40px;border:1px solid '+(d===sel?'#ff5c49':d===day(T)?'#666':'transparent')+';opacity:'+(x.getMonth()===b.getMonth()?1:.35)+'"><div>'+x.getDate()+'</div><div style="font-size:11px;line-height:13px">'+(w?'💼':'')+e.map(y=>EV[y.k][1]).join('')+'</div></div>'}
  return'<h3>Calendar</h3><div class="card"><div class="row" style="align-items:center"><button class="chip" aria-label="Earlier month" onclick="G.lf(\'mon\',-1)">‹</button><span class="t">'+b.toLocaleDateString([],{month:'long',year:'numeric'})+'</span><button class="chip" aria-label="Later month" onclick="G.lf(\'mon\',1)">›</button></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:6px">'+DN.map(x=>'<div class="dim" style="text-align:center">'+x+'</div>').join('')+g+'</div></div><div class="card"><div class="t">'+new Date(sel).toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})+'</div>'+dayHtml(sel)+'</div>'+addHtml(sel)}
function addHtml(sel){const c=ui.lf,k=c.k||'friends',pin=c.pin,o=(v,t,s)=>'<option value="'+v+'"'+(String(s)===String(v)?' selected':'')+'>'+t+'</option>';if(sel<day(NOW()))return'';
  return'<div class="card" id="lfadd"><div class="t">'+(c.ed?'Change this plan':'Add to this day')+'</div>'+(c.ed?'<div class="dim">Pick another day on the calendar to move it.</div>':'')+'<select id="lfk" onchange="G.lf(\'kind\',this.value)" style="width:100%;margin-top:6px">'+Object.keys(EV).filter(x=>x!=='go'||pin).map(x=>o(x,EV[x][0]+(x==='go'?': '+esc(pin.label||'pinned spot'):''),k)).join('')+'</select><div class="dim" style="margin:4px 0">'+EV[k][3]+(pin?'':' To plan a drive somewhere, tap a place on the map first.')+'</div>'+(k==='off'?'<select id="lfn">'+[1,2,3,5,7,14].map(n=>o(n,n+' day'+(n>1?'s':''),1)).join('')+'</select>':'<input id="lft" type="time" aria-label="Start time" value="'+(c.t||'18:00')+'" onchange="ui.lf.t=this.value"> '+(k==='service'?'':'<select id="lfd" aria-label="How long">'+[15,40,60,90,120,150,180,240,360,480].map(n=>o(n,n<60?n+' min':n/60+' hr',c.dur||EV[k][2])).join('')+'</select> ')+'<select id="lfr" aria-label="Repeat" style="margin-top:6px">'+[[0,'Once'],[1,'Every day'],[7,'Every week'],[14,'Every 2 weeks'],['m','Every month'],[91,'Every 3 months'],[182,'Every 6 months']].map(x=>o(x[0],x[1],c.r||0)).join('')+'</select>')+'<div>'+btn(c.ed?'Save the change':'Add it',['add'])+(c.ed?btn('Cancel',['noedit'],1):'')+'</div></div>'}
function vLife(){const m=me();if(!m)return'<div class="card"><div class="t">Daily life is off</div><p class="dim">Turn it on and your character sleeps, eats, shops and goes to work on a schedule you set. Free time is yours.</p>'+btn('Turn on daily life',['on'])+'</div>';
  const sel=(id,v,a)=>'<select onchange="G.lf(\''+id+'\',this.value)">'+a.map(x=>'<option value="'+x[0]+'"'+(x[0]===v?' selected':'')+'>'+x[1]+'</option>').join('')+'</select>',hh=(a,b)=>{const o=[];for(let h=a;h<b;h+=.5)o.push([h%24,hr(h%24)]);return o},cars=S.cars.filter(c=>!c.trailer);
  return card()+'<div class="card">'+needsHtml()+'</div><h3>Coming up</h3><div class="card">'+(soon().slice(0,5).map(b=>'<div class="row"><span>'+ic(b)+' '+esc(b.label)+'</span><span class="dim">'+when(b.t0)+'</span></div>').join('')||'<div class="dim">Nothing.</div>')+'</div>'+autoHtml()+vCal()+'<h3>Your routine</h3><div class="card"><div class="row"><span>Bedtime</span>'+sel('bed',m.bed,hh(20,27))+'</div><div class="row"><span>Get up</span>'+sel('wake',m.wake,hh(4,12))+'</div><div class="row"><span>Groceries on</span>'+sel('sd',m.shop.day,DN.map((x,i)=>[i,x]))+'</div><div class="row"><span>at</span>'+sel('sh',m.shop.h,hh(7,21))+'</div>'+(cars.length?'<div class="row"><span>Everyday car</span>'+sel('car',m.car||0,[[0,'Any']].concat(cars.map(c=>[c.id,esc(carName(c.spec))])))+'</div>':'')+'<div class="dim">You get up earlier when work needs it. After work the character drives home unless you stop it.</div>'+btn('Turn daily life off',['off'],1)+'</div>'}
function vJob(){const m=me();if(!m)return vLife();let h='';const j=m.job;
  if(j){const X=TR[j.tr],nx=X.lv[j.lv+1];h+='<div class="card"><div class="row"><span class="t">'+X.ic+' '+esc(X.lv[j.lv][0])+'</span><span class="price">'+fmt2(j.wage)+'/hr</span></div><div>'+esc(j.co)+'</div><div class="dim">'+hrs(j)+' · '+miTxt(hav(S.garage,j)*1.3)+' from home · '+(j.from>NOW()?'you start '+fmtD(j.from+12*H):num(j.n)+' days worked')+'</div>'+bar('How the boss sees you',j.perf,j.perf>=70?'good':j.perf>=40?'okay':'in trouble')+'<div class="row" style="margin-top:6px"><span>Earned since the last check</span><span>'+fmt(j.earn||0)+'</span></div><div class="row"><span>Next payday</span><span>'+fmtD(j.payT)+'</span></div>'+(j.last?'<div class="dim">Last check: '+fmt(j.last[0])+' before taxes, '+fmt(j.last[1])+' Social Security and Medicare, '+fmt(j.last[2])+' income tax held back.</div>':'')+'<div class="dim">'+(nx?'Next step: '+nx[0]+'. Takes '+STEP[j.lv+1]+' days worked, a good name with the boss'+(X.sk&&X.sk[j.lv+1]?' and cars skill '+X.sk[j.lv+1]:'')+'.':'This is the top of this career.')+'</div>'+'<div class="row" style="margin-top:8px"><span>How you get there</span><select onchange="G.lf(\'how\',this.value)">'+[['auto','Whatever fits'],['walk','Walk'],['car','Drive'],['ride',RN()]].map(x=>'<option value="'+x[0]+'"'+(x[0]===(j.how||'auto')?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></div><div class="dim" style="margin-top:6px">Missed shifts in the last 60 days: '+recent(j.miss,NOW(),60).length+'. If you do not show up for the next one, there is about a '+Math.round(fireOdds(j,recent(j.miss,NOW(),60).length+1,NOW())*100)+'% chance you are fired. New people get less slack.</div>'+(j.real?btn('Change my hours',['wked'],1):'')+btn('Quit this job',['quit'],1)+'</div>'}
  else h+='<div class="card dim">You have no job. Apply to a few places. You can walk to one that is close, so you do not need a car yet.</div>';
  m.offers.forEach((x,i)=>{const o=x.o;h+='<div class="card"><div class="t">'+esc(o.co)+' wants to hire you</div><div class="dim">'+TR[o.tr].lv[o.lv][0]+' · '+fmt2(o.wage)+' an hour · '+hrs(o)+'. They wait until '+fmtD(x.exp)+'.</div>'+btn(j?'Take it and quit your job':'Take the job',['take',i])+'</div>'});
  h+='<h3>Your real job</h3><div class="card dim">Tap the place you work at on the map, then tap "Work here". You set the name, the days and the hours. If it is just down the road, you walk.</div><h3>Hiring near you</h3>';const l=jobs();if(!S.pois||!S.pois.list.length)h+='<div class="dim" style="margin:0 2px 6px">The map has not answered yet, so real business names are missing.</div>';
  for(const o of l){const X=TR[o.tr],w=m.apps.some(a=>a.o.co===o.co),of=m.offers.some(a=>a.o.co===o.co);if(j&&j.co===o.co)continue;h+='<div class="card"><div class="row"><span class="t">'+X.ic+' '+esc(o.co)+'</span><span class="price">'+fmt2(o.wage)+'/hr</span></div><div>'+X.lv[o.lv][0]+'</div><div class="dim">'+hrs(o)+' · about '+fmt(weekH(o)*o.wage)+' a week before taxes · '+miTxt(hav(S.garage,o)*1.3)+' from home'+(walks(S.garage,o)?', close enough to walk':'')+(X.xp?' · teaches you about cars':'')+'</div>'+(w?'<div class="good">Applied. Waiting for an answer.</div>':of?'':btn('Apply',['apply',o.id]))+'</div>'}
  return h+'<div class="dim" style="margin:0 2px 8px">Pay is typical US pay, adjusted for the cost of living there. Which places are hiring is made up and changes every week.</div>'}
/* every button of this file */
function cmd(c,a,b){const m=me(),T=NOW();if(c==='on'){const o=S.me;S.me=Object.assign(fresh(),o||{},{on:1,t:T,since:T,up:T,day:day(T),act:null,go:null})}else if(!m)return;
  else if(c==='off'){m.on=0;m.act=null;m.go=null}else if(c==='day'){ui.lf.d=+a;ui.lf.m=+a}else if(c==='mon'){const d=new Date(ui.lf.m||ui.lf.d||T);d.setDate(1);d.setMonth(d.getMonth()+ +a);ui.lf.m=d.getTime()}
  else if(c==='kind'){ui.lf.k=a;ui.lf.dur=0}
  else if(c==='auto')auto(+a);else if(c==='noauto'){m.cal=m.cal.filter(e=>!e.auto||e.t<T);m.auto=0;toast('The auto plan is cleared. Your own plans are still there.')}
  else if(c==='clear'){modal('<h2>Clear the whole calendar?</h2><p>This removes everything planned from now on, also your days off and plans you added yourself. Work, sleep and groceries stay.</p>'+btn('Clear it all',['clear2'])+'<button class="b g" onclick="G.close()">Cancel</button>');return}
  else if(c==='clear2'){m.cal=m.cal.filter(e=>!e.rep&&e.k!=='off'&&e.t<T);m.auto=0;G.close()}
  else if(c==='edit'){const e=m.cal.find(x=>x.id===+a);if(!e)return;const x=new Date(e.t);Object.assign(ui.lf,{ed:e.id,k:e.k,t:String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0'),dur:e.dur,r:e.rep});if(e.arg)ui.lf.pin=e.arg;render();const q=$('lfadd');if(q)q.scrollIntoView({block:'center'});return}
  else if(c==='noedit')Object.assign(ui.lf,{ed:0,dur:0,r:0});
  else if(c==='how'){if(m.job)m.job.how=a}
  else if(c==='wk'){const p=ui.pt;if(!p)return;ui.lf=Object.assign(ui.lf||{},{wk:{lat:p.lat,lng:p.lng,label:p.label||'',k:p.k||''}});workHere();return}else if(c==='wked'){ui.lf=Object.assign(ui.lf||{},{wk:'ed'});workHere();return}else if(c==='wkgo')workGo();else if(c==='bed'||c==='wake')m[c]=+a;else if(c==='sd')m.shop.day=+a;else if(c==='sh')m.shop.h=+a;else if(c==='car')m.car=+a;
  else if(c==='skip'){if(m.skip[a]){delete m.skip[a];if(a[0]==='w'&&m.sk&&m.sk[0]===a){m.job.perf+=m.sk[1];m.sick=m.sk[2];m.sk=null}}else{m.skip[a]=+b;if(a[0]==='w'){const x=m.sick&&T-m.sick<45*D?10:2;m.sk=[a,x,m.sick||0];m.job.perf-=x;m.sick=T}}}
  else if(c==='del')m.cal=m.cal.filter(e=>e.id!==+a);
  else if(c==='add'){const k=ui.lf.k||'friends',d=ui.lf.d||day(T),g=id=>($(id)||{}).value,tm=String(g('lft')||'09:00').split(':'),t=k==='off'?d:at(d,+tm[0]+tm[1]/60);if(k!=='off'&&t<T){toast('That time is already over.');return}const r=g('lfr'),e={id:S.nextId++,k,t,dur:+g('lfd')||EV[k][2],rep:r==='m'?'m':+r||0};if(k==='off'){e.n=+g('lfn')||1;const w=m.job&&workOn(m,d);if(w&&w.t0<T&&m.done[w.key]){toast('You are already at work that day.');return}}if(k==='go'){e.arg=ui.lf.pin;e.label=ui.lf.pin.label||'Drive to the pinned spot'}
    if(k!=='off'){const clash=planDay(d).find(x=>x.k==='work'&&x.t0<t+e.dur*M&&x.t1>t);if(clash&&!e.rep){toast('You are at work then. Pick another time or take the day off.');return}}if(ui.lf.ed){m.cal=m.cal.filter(x=>x.id!==ui.lf.ed);Object.assign(ui.lf,{ed:0,dur:0,r:0})}m.cal.push(e);toast('On the calendar: '+(e.label||EV[k][0])+', '+when(t)+'.')}
  else if(c==='pin'){const p=ui.pt;if(!p)return;ui.lf=Object.assign(ui.lf||{},{pin:{lat:p.lat,lng:p.lng,label:p.label||''},k:'go'});ui.pt=null;ui.tab='log';ui.ph='life'}
  else if(c==='apply')apply(a);else if(c==='take')accept(+a);else if(c==='quit'){modal('<h2>Quit your job?</h2><p>You get the pay you earned so far.</p>'+btn('Quit',['quit2'])+'<button class="b g" onclick="G.close()">Cancel</button>');return}else if(c==='quit2'){quit();G.close()}
  else if(c==='stop'&&m.act){const k=m.act.k;if(k==='work'){m.job.perf-=6;log('You left work early.')}finish(T);m.hold=T+10*M}
  else if(c==='up'){if(m.act&&m.act.k==='sleep'){const z=m.act.key,s=m.sl||0;if(s>1)finish(T);else m.act=null;delete m.done[z]}m.late=Math.max(T,m.late||0)+2*H}
  else if(c==='ff'){if(m.act)skipAhead(m.act.t1-T+1000);return}
  else if(c==='stay'){m.out=0;m.hold=0}else if(c==='home')m.hold=T;save();render()}
window.CFLIFE={me,fresh,run,busy,crash,card,doing,vLife,vJob,cmd,planDay,TR,EV,jobs,travelMs,catching:()=>catching,msg:()=>{const a=me().act;return a.label+' until '+tm(a.t1)+'. You can still message and browse.'}};
})();
