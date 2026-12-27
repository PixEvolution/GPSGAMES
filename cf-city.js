/* CARPG — Redline Digital. What it costs to drive in town: toll roads, paid parking, tickets.
   Which roads are toll roads, and which lots, garages and curbs cost money comes from OpenStreetMap.
   The prices are estimates of normal US prices, unless the map gives one.
   c.pz = where a car is parked in town {z zone, k 'meter'|'gar'|'free'|'risk'|'ask', t since, till paid until, lt last look, nt next ticket, stay hours}
   S.mail = tickets and toll bills {id, k 'park'|'toll', car, amt, t, due, late, con:{t,p}}
   S.pkp = parking habit, S.tag = toll tag, S.noTl = avoid tolls, S.mman = 1 when you pay the mail yourself */
(function(){
const H=36e5,M=6e4,D=864e5,cap=(x,a,b)=>Math.max(a,Math.min(b,x)),cash2=x=>x%1?'$'+x.toFixed(2):fmt(x),r5=x=>Math.max(.05,Math.round(x*INF()*20)/20);
const modern=()=>YEAR()>=2016,tagEra=()=>YEAR()>=1995,appEra=()=>YEAR()>=2012,me=()=>LIFE&&LIFE.me(),mail=()=>S.mail||(S.mail=[]);
/* ---------- tolls ---------- */
/* the route lists every crossing it goes through. Between two crossings that both sit on a toll road of the map, you are on it.
   Returns the toll stretches of a route: [start, end, name] */
function tollRuns(steps,ways){if(!ways||!ways.length)return[];let P=null;const near=loc=>{const kx=111320*Math.cos(loc[1]*Math.PI/180),ky=111320;
    if(!P)P=ways.map(w=>{const g=(w.geometry||[]).filter(p=>p),la=g.map(p=>p.lat),lo=g.map(p=>p.lon);return{t:w.tags||{},g,a:Math.min(...la)-2e-4,b:Math.max(...la)+2e-4,c:Math.min(...lo)-2e-4,d:Math.max(...lo)+2e-4}});
    for(const w of P){if(loc[1]<w.a||loc[1]>w.b||loc[0]<w.c||loc[0]>w.d)continue;for(let i=1;i<w.g.length;i++){const ax=(w.g[i-1].lon-loc[0])*kx,ay=(w.g[i-1].lat-loc[1])*ky,dx=(w.g[i].lon-loc[0])*kx-ax,dy=(w.g[i].lat-loc[1])*ky-ay,l2=dx*dx+dy*dy,t=l2?cap(-(ax*dx+ay*dy)/l2,0,1):0;if(Math.hypot(ax+dx*t,ay+dy*t)<=8)return w.t}}return null};
  const all=[];for(const s of steps||[])for(const x of s.intersections||[])if(x.location)all.push(x);const hit=new Map(all.map(x=>[x,near(x.location)])),on=new Map();for(let i=0;i<all.length;i++)on.set(all[i],hit.get(all[i])&&(i+1<all.length?hit.get(all[i+1]):null));return runsOf(steps,on)}
/* long trips ask the map on their own. Short ones get the toll roads along with the road surface */
async function tollLook(steps){const l=[];for(const s of steps||[])for(const x of s.intersections||[])if(x.location)l.push(x.location);if(l.length<2)return[];const n=Math.min(l.length,450),pts=[];for(let i=0;i<n;i++){const c=l[Math.round(i*(l.length-1)/(n-1))];pts.push(c[1].toFixed(5)+','+c[0].toFixed(5))}
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000);try{const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent('[out:json][timeout:11];way(around:5,'+pts.join(',')+')[highway][toll=yes];out tags geom 900;'),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal}),j=await r.json();return tollRuns(steps,(j.elements||[]).filter(e=>e.geometry))}finally{clearTimeout(tm)}}
/* avoid tolls: of the ways the road service offers, take the one with the least toll road.
   If they all have tolls, try going around by a point off to each side, up to twice the time. Returns 2 when a toll was avoided */
async function dodge(j,a,c,via){let b=null,first=0;const t0=Date['now'](),slow=()=>Date['now']()-t0>22e3;const at=async r=>(await tollLook(r.legs[0].steps)).reduce((q,x)=>q+(x[1]-x[0])*r.distance,0),lim=j.routes[0].duration*2;for(let i=0;i<j.routes.length;i++){const r=j.routes[i],t=await at(r);if(!i)first=t;if(!b||t<b[1]-200)b=[r,t];if(!t||slow())break}
  if(b[1]&&via)for(const k of[.15,-.15,.35,-.35]){if(slow())break;const m=Math.cos(a.lat*Math.PI/180),dx=(c.lng-a.lng)*m,dy=c.lat-a.lat;let r=null;try{r=(await via({lat:(a.lat+c.lat)/2+dx*k,lng:(a.lng+c.lng)/2-dy*k/m})).routes[0]}catch(e){continue}if(r.legs.length>1||r.duration>lim)continue;const t=await at(r);if(t<b[1]-200)b=[r,t];if(!t)break}
  j.routes=[b[0]];return first&&!b[1]?2:0}
function runsOf(steps,on){let d=0,tot=0;const o=[];for(const s of steps||[])tot+=s.distance||0;if(!(tot>0))return o;
  for(const s of steps){const x=s.intersections||[],n=x.length,len=s.distance||0;if(!len)continue;const w=[];let sum=0;for(let i=0;i<n;i++){const a=x[i].location,b=i+1<n?x[i+1].location:null,q=a&&b?hav({lat:a[1],lng:a[0]},{lat:b[1],lng:b[0]}):0;w.push(q);sum+=q}
    if(n){const left=Math.max(0,len-sum),all=sum+left||1;w[n-1]+=left;let p=0;for(let i=0;i<n;i++){const a=(d+p/all*len)/tot;p+=w[i];const b=(d+p/all*len)/tot;if(b<=a||!on.get(x[i]))continue;const y=on.get(x[i]),nm=String(y.ref||y.name||s.ref||s.name||'').split(';')[0].replace(/[<>]/g,'').replace(/(\d)[NSEW]?\s*EXPR.*$/,'$1').trim().slice(0,40),l=o[o.length-1];if(l&&(a-l[1])*tot<1500){l[1]=b;l[3][nm]=(l[3][nm]||0)+b-a}else o.push([a,b,'',{[nm]:b-a}])}}
    d+=len}
  for(const t of o)t[2]=Object.keys(t[3]).filter(k=>k).sort((x,y)=>t[3][y]-t[3][x])[0]||'';
  return o.map(t=>[+t[0].toFixed(5),+Math.min(1,t[1]).toFixed(5),t[2]]).filter(t=>(t[1]-t[0])*tot>60)}
/* about 13 cents a mile. Short ones are mostly a bridge, a tunnel or one gate, with a set price */
const rate=mi=>mi<3?1.5+mi*.5:Math.max(2,.13*mi),big=c=>c&&c.hitch?1.8:1;
const fee=(mi,c)=>{const p=rate(mi)*big(c);return r5(modern()&&!S.tag?p*1.6:p)};
const tollList=(r,c)=>(r.toll||[]).map(t=>({n:t[2]||'Toll road',mi:(t[1]-t[0])*miles(r.dist),f:t[1],p:fee((t[1]-t[0])*miles(r.dist),c)}));
const byGate=()=>!modern()&&!S.tag;
const tollEvs=(r,c)=>tollList(r,c).map(x=>({type:'toll',toll:1,f:Math.min(.999,x.f),mi:+x.mi.toFixed(2),nm:x.n,ms:byGate()?Math.round(25e3+Math.random()*65e3):0,label:'At the toll booth, '+x.n+'.'}));
function toll(c,e){const p=fee(e.mi,c);if(S.tag||!modern()){if(S.cash>=p){money(-p,'Toll, '+e.nm);return}}else if(c){bill(c,p,e.nm);return}bill(c,p+dol(5),e.nm)}
/* no tag: a camera reads the plate and one bill a month comes by mail */
function bill(c,p,nm){const now=NOW();let b=mail().find(x=>x.k==='toll'&&!x.late&&!x.con&&x.car===c.id&&now-x.t<14*D);if(b)b.amt=+(b.amt+p).toFixed(2);else{b={id:S.nextId++,k:'toll',car:c.id,n:carName(c.spec),amt:p,t:now,due:now+44*D,at:nm};mail().push(b);log('A camera read your plate on '+nm+'. The toll bill comes by mail.')}}
function tollRow(r,c){const l=tollList(r,c);if(!l.length)return S.noTl&&r.tl===2?'<div class="row"><span>Tolls</span><span>avoided</span></div>':'';const s=l.reduce((a,x)=>a+x.p,0);
  return'<div class="row"><span>Tolls</span><span style="text-align:right">'+(modern()&&!S.tag?'bill by mail, ':'')+cash2(s)+'<br><span class="dim">'+esc([...new Set(l.map(x=>x.n))].join(', '))+'</span></span></div>'+(S.noTl?'<div class="dim">The map found no good way there without tolls.</div>':'<button class="chip" onclick="G.ct(\'avoidgo\')">Find a way with no tolls</button>')}
/* ---------- what parking is like around a spot ---------- */
const Q=p=>{const a='(around:600,'+p.lat.toFixed(5)+','+p.lng.toFixed(5)+')';return'[out:json][timeout:15];(nwr'+a+'[amenity=parking];node'+a+'[amenity=parking_meter];way'+a+'[highway][~"^parking:(both|left|right):fee$"~"."];);out tags center 400;'};
const SHUT=/^(private|no|permit|employees|residents)$/;
function read(p,els){const z={real:1,paid:0,cust:0,lots:0,gar:null,lot:null,rate:0};for(const e of els||[]){const t=e.tags||{},c=e.center||e;if(c.lat==null)continue;const d=Math.round(hav(p,{lat:c.lat,lng:c.lon}));if(d>650)continue;
    if(t.amenity!=='parking'){const fees=Object.keys(t).filter(k=>/^parking:(both|left|right):fee$/.test(k)).map(k=>t[k]);if(d<350&&(t.amenity==='parking_meter'||fees.some(x=>x!=='no')))z.paid++;continue}
    if(SHUT.test(t.access||''))continue;z.lots++;const deck=/multi|underground|rooftop/.test(t.parking||''),pay=!!t.fee&&t.fee!=='no',nm=String(t.name||'').replace(/[<>]/g,'').slice(0,40),m=/([\d.]+)\s*(?:USD|\$)?\s*(?:\/|per)\s*h/i.exec((t.charge||'').replace('$',''));
    if(pay&&d<450){z.paid++;if(m&&+m[1]>0&&+m[1]<30)z.rate=+m[1]}
    if(t.access==='customers'||!t.access&&!t.fee&&!deck&&/^(surface|)$/.test(t.parking||'')){if(d<110)z.cust=1;continue}
    if((pay||deck)&&!/lane|street_side/.test(t.parking||'')&&(!z.gar||d<z.gar.d))z.gar={d,n:nm||(deck?'the parking garage':'the paid lot')};
    if(t.fee==='no'&&(!z.lot||d<z.lot.d))z.lot={d,n:nm||'the free lot'}}
  return z}
const key=p=>p.lat.toFixed(3)+','+p.lng.toFixed(3);let asking=0,failT=0;
async function look(p){if(!p||p.lat==null)return null;const m=S.pkc||(S.pkc={}),k=key(p);if(m[k])return m[k];if(asking||Date['now']()-failT<3*M)return null;asking=1;try{const j=await overpass(Q(p),17000);if(!j||!Array.isArray(j.elements)||j.remark)throw 0;m[k]=read(p,j.elements);const ks=Object.keys(m);if(ks.length>16)delete m[ks[0]];return m[k]}catch(e){failT=Date['now']();return null}finally{asking=0}}
/* size of the place: 3 big city, 2 city, 1 town. d: how far you are from its middle */
function core(p){let s=1,d=1e9;for(const l of[CITIES,S.farTowns,S.towns]){if(!l)continue;for(const t of l){if(Math.abs(t.lat-p.lat)>.2)continue;const x=hav(p,t),k=l===CITIES||t.big?3:t.w>=8?2:1;if(x<(k===3?9000:k===2?3500:1200)&&(k>s||k===s&&x<d||d===1e9)){s=k;d=x}}}return{s,d}}
/* everything you need to know about parking at a spot, or null when it is free right there */
function zone(p,poi){if(!p||p.lat==null||YEAR()<1950)return null;const k=poi&&poi.k||p.k||'',c=core(p),m=(S.pkc||{})[key(p)];if(/^(fuel|parts|repair|dealer|motel|hotel)$/.test(k))return null;
  if(m){const j=me()&&me().job;if(m.cust&&(k||c.s<3&&j&&hav(p,j)<80)||!m.paid&&!(m.gar&&c.s===3&&c.d<1500))return null}else if(!(c.s===3&&c.d<1500||c.s===2&&c.d<500))return null;
  const s=c.s,i=s-1,q=seeded('pk'+key(p))(),far=!(s===3&&c.d<1200),lot=m&&m.lot;
  return{real:m?1:0,s,r:m&&m.rate?r5(m.rate):r5([1,2,4][i]),max:2,h0:8,h1:18,gar:m&&!m.gar&&s<3?null:{n:m&&m.gar?m.gar.n:'a parking garage',d:m&&m.gar?m.gar.d:Math.round(80+q*250),h:r5([2,4,9][i]),day:r5([8,14,28][i])},free:lot?{n:lot.n,d:lot.d}:far?{n:'a side street with no meters',d:Math.round(450+q*450)}:null,fine:dol([20,35,65][i])}}
const walk=f=>Math.round(f.d*1.3/1.34)*1000,garCost=(z,h)=>Math.min(z.gar.day*Math.ceil(Math.max(h,.01)/24),z.gar.h*Math.ceil(Math.max(.01,h)));
/* meters run Monday to Saturday, 8 to 6 */
const on=(z,t)=>{const d=new Date(t),h=d.getHours()+d.getMinutes()/60;return d.getDay()>0&&h>=z.h0&&h<z.h1};
function hoursOn(z,a,b){let n=0;b=Math.min(b,a+14*D);const st=Math.max(5*M,(b-a)/400);for(let t=a;t<b;t+=st)if(on(z,t))n+=Math.min(st,b-t);return n/H}
/* ---------- parking a car ---------- */
const HAB={legal:'Cheapest legal spot',close:'Closest paid spot',risk:'Risk it, pay nothing'};
function arrive(c,tr,to){delete c.pz;if(!c||c.trailer||tr.job||tr.destKind!=='point')return;const poi=S.loc&&S.loc.poi,z=zone(to,poi);if(!z)return;const now=NOW(),g=tr.life&&me()&&me().go,ev=g&&g.ev,stay=ev?Math.max(.25,((ev.k==='work'?ev.t1:now+ev.t1-ev.t0)-now)/H):0;
  c.pz={z,k:'ask',t:now,lt:now,stay,lat:to.lat,lng:to.lng};if(tr.life)choose(c,stay);else log('Paid parking here. Pick a spot for the '+carName(c.spec)+' in the Garage tab, or your character picks one in 5 minutes.')}
const meterCost=(z,h)=>z.r*Math.max(.25,Math.ceil(h*4)/4);
/* your character picks a spot the way you told it to */
function choose(c,stay){const p=c.pz,z=p.z,now=NOW(),h=stay||1.5,need=hoursOn(z,now,now+h*H),hab=S.pkp||'legal';p.stay=h;
  if(!need){set(c,'meter',0);return}if(hab==='risk'){set(c,'risk');return}const b=best(z,need,h,hab);set(c,b?b[0]:'risk',need)}
function best(z,need,h,hab){const o=[];
  if(need<=z.max)o.push(['meter',meterCost(z,need),0]);if(z.gar)o.push(['gar',garCost(z,h),z.gar.d]);if(z.free)o.push(['free',0,z.free.d]);
  const v=hab==='close'?x=>(x[0]==='free'?1e6:0)+x[2]:x=>x[1]+x[2]*dol(100)/100*.012;o.sort((a,b)=>v(a)-v(b));return o.find(x=>x[1]<=S.cash)}
function set(c,k,need){const p=c.pz,z=p&&p.z,now=NOW();if(!z)return 0;
  if(k==='meter'){const h=need!=null?need:Math.min(z.max,hoursOn(z,now,now+z.max*H)),pr=h?+meterCost(z,h).toFixed(2):0;if(pr){if(S.cash<pr){toast('Not enough money. You need '+cash2(pr)+'.');return 0}money(-pr,'Parking meter')}
    p.over=p.k==='meter'&&p.till>p.t&&pr&&now-p.t>30*M?1:0;p.till=paidTo(z,now,h);p.warn=0}
  else if(k==='gar'){if(!z.gar)return 0;p.t=now}else if(k==='free'){if(!z.free)return 0}p.k=k;p.lt=now;return 1}
/* paid until: the clock stops while the meters are off, so with nothing to pay you are fine until they start */
function paidTo(z,t,h){let left=h*H;for(let g=0;g<2000;g++){if(on(z,t)){if(left<=0)return t;const s=Math.min(left,5*M);t+=s;left-=s}else t+=5*M}return t}
function leave(c){const p=c.pz;if(!p)return;delete c.pz;if(p.k==='gar'){const h=(NOW()-p.t)/H,x=garCost(p.z,h);if(S.cash>=x)money(-x,'Parking garage, '+durTxt(NOW()-p.t));else owe(c,x,'Parking garage')}return p.k==='free'?p.z.free:null}
const owe=(c,amt,at)=>mail().push({id:S.nextId++,k:'park',car:c.id,n:carName(c.spec),amt,t:NOW(),due:NOW()+30*D,at});
function ticket(c,why){const p=c.pz;owe(c,p.z.fine,why);const m=mail()[mail().length-1];m.bad=Math.random()<.15?1:0;log('Parking ticket on the '+carName(c.spec)+', '+fmt(p.z.fine)+': '+why.toLowerCase()+'.'+(m.bad?' The meter was broken, and you have a photo of it.':''))}
const BOOT=()=>dol(150),late=()=>mail().filter(x=>x.k==='park'&&x.late),hold=()=>mail().some(x=>x.late);
/* ---------- time passes ---------- */
function tick(now){for(const c of S.cars){const p=c.pz;if(!p)continue;if(c.at==='garage'||c.at==='shop'||c.imp||hav(c.loc,p)>120){leave(c);continue}
    if(p.k==='ask'&&now-p.t>5*M)choose(c,p.stay);const a=p.lt;p.lt=now;if(!(now>a)||p.k==='gar'||p.k==='free')continue;
    if(late().length>=3&&!p.boot&&on(p.z,now)&&Math.random()<1-Math.exp(-(now-a)/H*.25)){p.boot=1;log('Your '+carName(c.spec)+' has a boot on the wheel. You have '+late().length+' overdue parking tickets. Pay them and the '+fmt(BOOT())+' boot fee.')}
    const t0=Math.max(a,p.k==='meter'?p.till+5*M:p.t+10*M,p.nt||0);
    if(p.k==='meter'&&!p.warn&&now>p.till-10*M&&now<p.till&&p.till-p.t>20*M){p.warn=1;log('The meter for the '+carName(c.spec)+' runs out at '+clock(p.till)+'.')}
    const h=now>t0?hoursOn(p.z,t0,now):0,o=p.over&&now<p.till?hoursOn(p.z,a,now)*.08:0;if(h+o>0&&Math.random()<1-Math.exp(-h*.35-o)){p.nt=now+4*H;ticket(c,p.over&&!h?'Over the 2 hour limit':p.k==='meter'?'Expired meter':'No payment at a meter')}}
  const l=mail();for(const x of l.slice()){if(x.con){if(now<x.con.t)continue;const w=x.con.p;x.con=null;if(Math.random()<w){l.splice(l.indexOf(x),1);log('You won. The '+fmt(x.amt)+' parking ticket is dismissed.');continue}x.lost=1;x.due=now+21*D;log('The parking ticket stands. '+fmt(x.amt)+' is due '+fmtD(x.due)+'.')}
    if(!S.mman&&now>x.due-2*D&&S.cash>=x.amt&&!x.late){settle(x);continue}
    if(now>x.due&&!x.late){x.late=1;x.lt=now;const f=x.k==='park'?x.amt:dol(25);x.amt=+(x.amt+f).toFixed(2);log((x.k==='park'?'A parking ticket':'A toll bill')+' is overdue. A late fee of '+cash2(f)+' was added, and you cannot renew plates until it is paid.')}
    else if(x.late&&now>x.due+60*D){l.splice(l.indexOf(x),1);const L=life();L.debt+=Math.round(x.amt);if(!L.debtT)L.debtT=now;bumpCredit(-35);log('An unpaid '+(x.k==='park'?'parking ticket':'toll bill')+' went to a collector. '+fmt(x.amt)+' was added to your overdue bills, and your credit took a hit.')}}
  if(!S.mman&&S.cars.some(c=>c.pz&&c.pz.boot)&&S.cash>=late().reduce((a,x)=>a+x.amt,BOOT()))unboot();
  const j=me()&&me().job;if(j&&!(LIFE.catching&&LIFE.catching())&&S.cars.length&&!(S.pkc||{})[key(j)])look(j)}
function settle(x){if(S.cash<x.amt){toast('Not enough money. You need '+cash2(x.amt)+'.');return 0}money(-x.amt,x.k==='park'?x.at==='Parking garage'?'Parking garage bill':'Parking ticket':'Toll bill, '+x.at);S.mail=mail().filter(y=>y!==x);return 1}
function unboot(){const sum=late().reduce((a,x)=>a+x.amt,BOOT());if(!pay(sum,'Overdue parking tickets and boot fee'))return;S.mail=mail().filter(x=>!(x.k==='park'&&x.late));for(const c of S.cars)if(c.pz)delete c.pz.boot;log('Everything is paid and the boot is off.')}
/* extra minutes to leave early, when the free spot is a walk from the door */
function lead(p){const j=me()&&me().job;if(!j||!p||hav(p,j)>80||(S.pkp||'legal')!=='legal')return 0;const z=zone(p),h=(j.h1-j.h0+24)%24||8,b=z&&z.free&&best(z,h,h,'legal');return b&&b[0]==='free'?walk(z.free):0}
/* ---------- on screen ---------- */
const B=(a,c,t,g)=>'<button class="b'+(g?' g':'')+'" onclick="G.ct(\''+a+'\','+c+')">'+t+'</button>',src=z=>z.real?'From the real map. Prices are typical.':'The map has not answered, so this is a guess from the size of the city.';
const price=z=>cash2(z.r)+' an hour, '+z.max+' hours at most, Monday to Saturday 8 to 6';
function carHtml(c){const p=c.pz;if(!p||c.trailer)return'';const z=p.z,now=NOW(),nr=nearMe(c),o=on(z,now),far=!nr&&!appEra();
  if(p.boot)return'<div class="say"><b class="bad">There is a boot on the wheel.</b> It comes off when you pay your overdue tickets and the boot fee.<br>'+B('unboot',c.id,'Pay '+cash2(late().reduce((a,x)=>a+x.amt,BOOT())))+'</div>';
  let h='<div class="say"><div class="t">🅿️ '+({ask:'Where do you park?',meter:o||p.till>now?p.till>now?'At a meter until '+clock(p.till):'The meter ran out':'At a meter, free right now',gar:'In '+esc(z.gar?z.gar.n:'')+', '+(z.gar?cash2(garCost(z,(now-p.t)/H)):'')+' so far',free:'On '+esc(z.free?z.free.n:'').replace(/^the free lot/,'the free lot')+', '+Math.round(walk(z.free||{d:0})/M)+' min walk',risk:'At a meter you did not pay'})[p.k]+'</div>';
  if(p.k==='meter'&&o&&p.till<=now||p.k==='risk'&&o)h+='<div class="bad">You can get a '+fmt(z.fine)+' ticket any time.</div>';
  if(p.k==='ask'||p.k==='risk'||p.k==='meter'&&p.till-now<30*M){const left=Math.min(z.max,hoursOn(z,now,now+z.max*H));if(!left)h+='<div class="dim">Meters are off until '+(new Date(now).getHours()<8&&new Date(now).getDay()?'8 AM':'the next weekday or Saturday, 8 AM')+'.</div>'+(p.k==='ask'?B('meter',c.id,'Park at the curb, free now'):'');
    else if(!far)h+=B('meter',c.id,(p.k==='meter'&&p.till>p.t?'Feed the meter again, ':'Meter for ')+durTxt(left*H)+', '+cash2(meterCost(z,left)))+(p.k==='meter'&&p.till>p.t?'<div class="dim">Staying past '+z.max+' hours is not allowed, so there is a small risk.</div>':'');else h+='<div class="dim">You have to walk back to feed it.</div>'}
  if(nr&&!S.trip&&(p.k==='ask'||p.k==='risk'||p.k==='meter'))h+=(z.gar?B('gar',c.id,'Garage, '+cash2(z.gar.h)+' an hour, '+cash2(z.gar.day)+' a day at most',1):'')+(z.free?B('free',c.id,'Free, '+Math.round(walk(z.free)/M)+' min walk',1):'')+(p.k==='ask'&&o?B('risk',c.id,'Do not pay',1):'');
  return h+'<div class="dim">Meters: '+price(z)+'. '+src(z)+'</div></div>'}
function box(){let h='<h3>Tolls and parking</h3><div class="card"><div class="row"><span>How your character parks</span></div>'+Object.keys(HAB).map(k=>'<button class="chip'+((S.pkp||'legal')===k?' on':'')+'" onclick="G.ct(\'hab\',0,\''+k+'\')">'+((S.pkp||'legal')===k?'✓ ':'')+HAB[k]+'</button>').join('');
  h+='<div class="say"><div class="t">Tolls</div><div class="dim">'+(modern()?'Most toll roads have no booths now. With no tag, a camera reads your plate and the bill by mail costs about 60% more.':'You stop and pay cash at the booth.')+'</div>'+(tagEra()?S.tag?'<div class="good">✅ Toll tag on the windshield</div>':B('tag',0,'Get a toll tag, '+fmt(dol(15))):'')+'<button class="chip" onclick="G.ct(\'avoid\')">'+(S.noTl?'✓ Avoiding toll roads':'Avoid toll roads')+'</button></div>';return h+'</div>'+mailHtml()}
function mailHtml(){const l=mail();if(!l.length)return'';return'<h3>Tickets and toll bills</h3><div class="card"><button class="chip" onclick="G.ct(\'auto\')">'+(S.mman?'You pay these yourself':'✓ Your character pays before they are due')+'</button>'+l.map(x=>'<div class="say"><div class="row"><span>'+(x.k==='park'?'🎫 '+esc(x.at):'🛣️ Tolls, '+esc(x.at))+'</span><span class="'+(x.late?'bad':'')+'">'+cash2(x.amt)+'</span></div><div class="dim">'+esc(x.n)+' · '+(x.con?'contested, answer around '+fmtD(x.con.t):x.late?'overdue since '+fmtD(x.due):'due '+fmtD(x.due))+(x.bad?' · you have a photo of the broken meter':'')+'</div>'+(x.con?'':B('pay',x.id,'Pay it')+(x.k==='park'&&!x.late&&!x.lost&&x.at!=='Parking garage'?B('fight',x.id,'Contest it',1):''))+'</div>').join('')+'<div class="dim">Late tickets double and block your plates. Three late ones can get your car booted.</div></div>'}
function needs(){const a=[];for(const c of S.cars)if(c.pz){if(c.pz.boot)a.push({t:'Your '+carName(c.spec)+' has a boot on it.',go:"G.tab('garage')",hot:1});else if(c.pz.k==='ask')a.push({t:'Pick where to park the '+carName(c.spec)+'.',go:"G.tab('garage')",hot:1})}const n=mail().filter(x=>x.late).length;if(n)a.push({t:n+' ticket'+(n>1?'s or toll bills are':' or toll bill is')+' overdue.',go:"G.tab('garage')",hot:1});return a}
function jobHtml(j){if(!S.cars.some(c=>!c.trailer))return'';const z=zone(j);if(!z)return'';const h=(j.h1-j.h0+24)%24;return'<div class="dim">🅿️ Paid parking around here. '+(z.gar?'A garage is about '+cash2(garCost(z,h))+' a shift. ':'')+(z.free?'Free parking is a '+Math.round(walk(z.free)/M)+' min walk away.':'There is no free parking close by.')+'</div>'}
let qd=null;
function cmd(a,id,x){const c=carById(+id),m=mail().find(y=>y.id===+id);
  if(a==='hab'){if(HAB[x])S.pkp=x}else if(a==='auto')S.mman=S.mman?0:1;
  else if(a==='tag'){if(S.tag||!tagEra()||!pay(dol(15),'Toll tag'))return;S.tag=1;toast('The toll tag is on your windshield. It works in all your cars.')}
  else if(a==='avoid'||a==='avoidgo'){S.noTl=a==='avoidgo'||!S.noTl?1:0;if(me())me().rt={};if(a==='avoidgo'&&qd){save();quoteDrive(...qd);return}}
  else if(a==='pay'){if(!m||m.con||!settle(m))return}else if(a==='fight'){if(!m||m.con||m.late||m.lost||m.k!=='park')return;m.con={t:NOW()+(14+Math.random()*14)*D,p:m.bad?.8:.3};toast('You sent it in. The answer takes 2 to 4 weeks.')}
  else if(a==='unboot')unboot();
  else if(c&&c.pz&&!c.pz.boot&&['meter','gar','free','risk'].includes(a)){if(a==='meter'?!nearMe(c)&&!appEra():!nearMe(c)||S.trip)return;if(a!=='meter'&&LIFE&&LIFE.busy()){toast(LIFE.msg());return}if(!set(c,a))return;if(a==='free'&&me()&&!me().act){const w=walk(c.pz.z.free);me().act={k:'park',t0:NOW(),t1:NOW()+w,label:'Walking from the parking spot'}}}else return;
  save();render()}
window.CFCITY={tollRuns,tollLook,dodge,tollEvs,toll,tollRow,tollList,read,look,zone,core,arrive,choose,set,leave,tick,lead,walk,carHtml,box,mailHtml,needs,jobHtml,cmd,hold,ticket,settle,on,hoursOn,paidTo,garCost,Q,query:x=>{qd=x}};
})();
