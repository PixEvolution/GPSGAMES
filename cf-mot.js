/* CARPG — Redline Digital. The road test other countries ask for: the MOT in Britain, the TÜV in Germany, the APK in the Netherlands, shaken in Japan.
   You drive the car to a garage and wait while they test it. What it fails on are the real faults of the car. The small things they find
   along the way (a headlight aimed too high, a dead plate light, low tires) come up as often as they did in the 7,946,622 car tests
   in the Netherlands in 2025, counted from the open data of the RDW (public domain).
   Rows marked est could not be confirmed and say so in the game. In the US this file does nothing: states have their own rules.
   c.mot: {t: valid until, adv: advice, f: {ids, w: what failed, by: cheap retest until, bad: not safe to drive}} */
(function(){
const M=6e4,D=864e5,Y=365.25*D;
/* name, years until the first test, [[up to this age, years between tests], years after that], price, days for the retest, price of it, est (1: the years, 2: only the price) */
const R={GB:['MOT',3,[],1,54.85,10,0],DE:['TÜV (HU)',3,[],2,155,30,25],FR:['contrôle technique',4,[],2,78,60,25],ES:['ITV',4,[[10,2]],1,44,60,0],IT:['revisione',4,[],2,79,30,79],NL:['APK',4,[[8,2]],1,40,60,0,2],
 BE:['autokeuring',4,[],2,41,15,16.5,2],PL:['przegląd',3,[[5,2]],1,149,14,20],SE:['besiktning',3,[[5,2]],14/12,550,30,320],NO:['EU-kontroll',4,[],2,800,28,300,2],AT:['Pickerl (§57a)',3,[[5,2]],1,70,60,20,2],CH:['MFK',5,[[8,3]],2,80,30,40,1],
 PT:['IPO',4,[[8,2]],1,37.47,30,9.4,1],IE:['NCT',4,[[10,2]],1,60,30,0],CZ:['STK',4,[],2,1500,30,300,1],DK:['syn',4,[],2,500,33,0,2],FI:['katsastus',4,[[10,2]],1,55,30,25,1],GR:['KTEO',4,[],2,50,30,10,1],TR:['araç muayenesi',3,[],2,3748,30,0,1],
 LT:['techninė apžiūra',3,[],2,45,30,15,2],RO:['ITP',3,[[12,2]],1,200,30,50,1],JP:['shaken',3,[],2,130000,15,3000],KR:['jeonggi geomsa',4,[],2,40000,10,0],IN:['fitness test',15,[],5,1000,30,200,1],CN:['annual inspection',6,[[10,4]],1,300,30,50,1],
 AE:['vehicle test',3,[],1,160,30,40,1],TH:['Tor Ror Or',7,[],1,200,30,100,2],PH:['roadworthiness test',3,[],1,600,30,0,1],NZ:['WoF',4,[[14,2]],1,75,28,0,2],AU:['pink slip',5,[],1,45,14,0,2],MX:['verificación',2,[],.5,765,30,0]};
const EU='SK HU SI HR BG EE LV LU CY MT'.split(' ');
/* the country you live in, or nothing where cars are not tested on a schedule */
let k0='',r0=null;function rule(){const L=window.CFLAND,g=S&&S.garage;if(!L||!g||!L.abroad())return null;const c=L.home(),k=c+g.lat+','+g.lng;if(k===k0)return r0;k0=k;let r=R[c]||(EU.includes(c)?['vehicle inspection',4,[],2,45,30,15,1]:null);
  if(c==='AU'&&!(g.lng>141&&g.lat>-34.1-(g.lng-141)*.32&&g.lat<-28.2))r=null;/* only New South Wales tests every year */
  if(c==='MX'&&Math.hypot(g.lat-19.43,g.lng+99.13)>.6)r=null;/* Mexico City and around it */
  if(c==='GB'&&g.lng<-5.4&&g.lat>54&&g.lat<55.4)r=['MOT',4,[],1,30.5,21,0,2];/* Northern Ireland */
  if(c==='BE'&&g.lat<50.77)r=['contrôle technique',4,[],1,59.6,15,16.5,2];
  return r0=r}
const name=()=>rule()[0],money1=v=>Math.round(v/window.CFLAND.of(window.CFLAND.home())[2]*INF()*100)/100,price=()=>money1(rule()[4]),again=()=>money1(rule()[6]);
const every=age=>{const r=rule();for(const[a,n]of r[2])if(age<a)return n;return r[3]},yrs=n=>n===1?'every year':n===.5?'every six months':n>1&&n<1.3?'every 14 months':'every '+n+' years';
const applies=c=>!!rule()&&!!c&&!c.trailer&&!!c.spec&&!c.spec.trl&&!c.spec.bike&&!(window.CFLAND.home()==='GB'&&NOWY()-c.spec.y>=40);
const day=t=>new Date(t).toLocaleDateString([],{month:'long',day:'numeric',year:'numeric'});
/* a used car comes with whatever is left of its last test. A dead or rough one often has none */
function of(c){if(!applies(c))return null;if(c.mot)return c.mot;const r=srand('mot'+c.id+c.spec.y+c.spec.model+Math.round(c.miles||0)),s=c.spec,b=new Date(s.y,Math.floor(r()*12),1+Math.floor(r()*27)),f=new Date(b);f.setFullYear(s.y+rule()[1]);const now=NOW(),n=every(NOWY()-s.y)*Y;let t;
  if(c.impd)t=(c.t||now)+n;else if(+f>now)t=+f;else{t=now+r()*n;if(c.dead?r()<.7:r()<((c.hp||60)<40?.4:.1))t=now-r()*300*D}return c.mot={t:Math.round(t),adv:[]}}
/* what they test, by the faults the game knows. bad: too dangerous to drive */
const FAIL={pads:'brake pads worn out',rpads:'rear brakes worn out',rotor:'brake discs below the limit',calip:'brakes pull to one side',bline:'brake line badly rusted',mcyl:'brake fluid leaking',absen:'ABS warning light on',bjoint:'too much play in a ball joint',tierod:'too much play in the steering',strut:'shock absorber leaking',bush:'suspension rubber torn',bearing:'play in a wheel bearing',rack:'steering rack leaking',cv:'driveshaft boot torn',tires:'tires below the legal tread',glass:'crack in the driver’s view',lamp:'lights not working',wiper:'wipers do not clear the glass',exh:'exhaust leaking',rust:'rust in a load-bearing part',smash:'crash damage',frame:'bent frame',cat:'exhaust gas over the limit',o2:'exhaust gas over the limit',rings:'too much smoke',vseal:'too much smoke',dinj:'too much diesel smoke',hgask:'exhaust gas over the limit',win:0},BAD=['bline','mcyl','bjoint','tierod','tires','frame','smash','pads','calip'],
 ADV={oilpan:'light oil leak under the engine',rmain:'oil leak at the back of the engine',vcover:'light oil leak on top of the engine',link:'some play in the sway bar links',mount:'engine mount split',align:'tires wearing unevenly',dents:'body damage',hose:'coolant leak',rad:'coolant leak',wpump:'coolant leak',ujoint:'some play in the driveshaft'};
/* small things: how many cars out of 7,946,622 had it, what it costs to put right on the spot */
const SMALL=[['the tire pressure',567655,0],['the aim of a headlight',429295+83584,12],['a dead plate light',420928,5],['worn wiper blades',294008,18],['a dead parking light',278647,5],['a turn signal that had lost its color',129611,6],['a dead brake light',130468,5],['a windshield washer that did not spray',50476+44467,10],['a dead fog light',38085,7]];
function look(c,rnd){const f=window.CFF,age=NOWY()-c.spec.y,o={w:[],ids:[],bad:0,adv:[],small:[]};if(f){f.sync(c);for(const x of c.fl){const id=x[0],t=FAIL[id];if(t&&!((id==='cat'||id==='o2')&&c.spec.y<1993)){if(!o.w.includes(t))o.w.push(t);o.ids.push(id);if(BAD.includes(id))o.bad=1}else if(ADV[id]&&!o.adv.includes(ADV[id]))o.adv.push(ADV[id])}}
  const V=window.CFSV;if(V&&c.sv){const d=V.tread(c);if(d<=2&&!o.ids.includes('tires')){o.w.push(FAIL.tires);o.ids.push('tires');o.bad=1}else if(d>2&&d<=3.5)o.adv.push('tires close to the limit')}
  const k=Math.max(.2,Math.min(2,(age-2)/11));for(const[n,q,p]of SMALL)if(rnd()<q/7946622*k&&!(/light/.test(n)&&o.ids.includes('lamp'))&&!(/wiper/.test(n)&&o.ids.includes('wiper')))o.small.push([n,p]);return o}
const cheap=c=>{const m=of(c);return!!(m&&m.f&&m.f.by>NOW())},cost=c=>cheap(c)?again():price();
/* the tester is done */
function done(id,t){const c=id?carById(id):S.cars.filter(c=>applies(c)&&nearMe(c)&&due(c,60)).sort((a,b)=>of(a).t-of(b).t)[0];if(!c||!applies(c)){log('No car of yours was tested.');return}const m=of(c),re=cheap(c),p=cost(c),nm=carName(c.spec),n=name();
  if(c.dead){log('A car that does not run cannot take the '+n+'.');return}if(S.cash<p){log('There was no money for the '+n+'.');return}if(p)money(-p,(re?'Retest, ':'')+n+', '+nm);
  const o=look(c,re?()=>1:Math.random),fix=o.small.reduce((a,x)=>a+x[1],0),fx=Math.round(fix*INF()*100)/100,did=o.small.length&&S.cash>=fx;if(did&&fx)money(-fx,'Small fixes at the '+n);const list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];m.adv=o.adv.slice(0,5);
  if(!did&&o.small.length)for(const x of o.small)o.w.push(x[0]);
  if(!o.w.length){const nw=every(NOWY()-c.spec.y)*Y,left=m.t-t;m.t=Math.round((left>0&&left<31*D&&!m.f?m.t:t)+nw);m.f=null;log('✅ The '+nm+' passed the '+n+'. Good until '+day(m.t)+'.'+(o.small.length?' They put right '+list(o.small.map(x=>x[0]))+' while it was there.':'')+(m.adv.length?' Keep an eye on: '+list(m.adv)+'.':''));addXp(3)}
  else{const r=rule();m.f={w:o.w.slice(0,8),ids:o.ids,by:t+r[5]*D,bad:o.bad};log('❌ The '+nm+' failed the '+n+': '+list(m.f.w)+'.'+(o.bad?' It is not safe to drive. Only take it straight to be fixed.':'')+' Fix it and come back by '+day(m.f.by)+(r[6]?' and the retest is '+fmt(again()):' and the retest is free')+'.')}
  save();render()}
/* ---------- when it matters ---------- */
const due=(c,d)=>{const m=of(c);return!!m&&m.t-NOW()<(d||0)*D},garage=()=>nearPois(S.loc||S.garage,['repair'],0,40000).sort((a,b)=>a.d-b.d)[0]||null;
/* the police and the cameras look it up. Driving it to a garage for the test is allowed */
function late(c){if(!applies(c)||licOK())return false;const m=of(c);if(!(m.t<NOW()||m.f&&m.f.bad))return false;const l=S.trip&&S.trip.legs&&S.trip.legs[S.trip.legs.length-1],p=l&&l.pts&&l.pts[l.pts.length-1];if(p){const q={lat:p.lat!=null?p.lat:p[0],lng:p.lng!=null?p.lng:p[1]};if(nearPois(q,['repair'],0,300).length)return false}return true}
function ticket(c){if(!late(c))return;const f=dol(c.mot.t<NOW()?90:180,5);money(-f,'Ticket: no valid '+name());log('The '+carName(c.spec)+(c.mot.t<NOW()?' has no valid '+name():' failed the '+name()+' and should not be on the road')+'. The officer wrote you up. '+fmt(f)+'.')}
/* ---------- what you see ---------- */
const btn=(t,a,b,g)=>'<button class="b'+(g?' g':'')+'" onclick="G.mot(\''+a+'\','+(b||0)+')">'+t+'</button>';
function line(c){const m=of(c);if(!m)return'';const d=Math.ceil((m.t-NOW())/D);return name()+': '+(m.f?'<span class="bad">failed</span>':d<0?'<span class="bad">run out '+day(m.t)+'</span>':'good until '+day(m.t)+(d<31?' <span class="bad">('+d+' day'+(d===1?'':'s')+' left)</span>':''))}
function carHtml(c){if(!applies(c)||c.imp||licOK())return'';const m=of(c);let h='<div class="dim" style="margin-top:4px">'+line(c)+'</div>';if(m.f)h+='<ul class="obs">'+m.f.w.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="dim">'+(m.f.bad?'<span class="bad">Not safe to drive, except straight to be fixed.</span> ':'')+(m.f.by>NOW()?'Retest '+(again()?fmt(again()):'free')+' until '+day(m.f.by)+'.':'The time for a cheap retest is over.')+'</div>';else if(m.adv.length)h+='<div class="dim">Advice from the last test: '+esc(m.adv.join(', '))+'.</div>';
  if(due(c,31)||m.f){const g=garage();h+=c.dead?'<div class="dim">It has to run before it can be tested.</div>':here(c)?btn((m.f?'Take the retest':'Take the test')+', '+(cost(c)?fmt(cost(c)):'free'),'go',c.id):g?'<div class="dim">You take it to a garage: '+esc(g.p.n)+', '+miTxt(g.d)+' away. '+(cost(c)?fmt(cost(c)):'Free')+'.</div>'+btn('Show the garage','map',c.id,1):'<div class="dim">There is no garage on the map near you. '+(cost(c)?fmt(cost(c)):'Free')+' to have a mobile tester come by.</div>'+btn('Call the tester','call',c.id,1)}return h}
const here=c=>!S.trip&&!!S.loc&&nearPois(S.loc,['repair'],0,250).length>0&&nearMe(c);
/* on the map card, at a garage with a car that is due */
function card(){if(!rule()||licOK())return'';const l=S.cars.filter(c=>applies(c)&&!c.dead&&here(c)&&(due(c,31)||of(c).f));return l.length?'<div class="t">🔎 '+esc(name())+'</div>'+l.map(c=>btn(esc(carName(c.spec))+', '+(cost(c)?fmt(cost(c)):'free'),'go',c.id)).join(''):''}
const needs=()=>!rule()||licOK()?[]:S.cars.filter(c=>applies(c)&&!c.imp&&!c.job).map(c=>[c,of(c)]).filter(x=>x[1].f||due(x[0],31)).map(([c,m])=>({t:'Your '+carName(c.spec)+(m.f?' failed the '+name()+'. Fix it and take it back.':m.t<NOW()?' has no valid '+name()+'.':' needs its '+name()+' by '+day(m.t)+'.'),go:"G.tab('garage')"}));
const todo=()=>!rule()||licOK()?[]:S.cars.filter(c=>applies(c)&&!c.imp&&!c.dead&&c.at==='garage'&&due(c,24)&&!(of(c).f&&of(c).f.ids.some(id=>(c.fl||[]).some(x=>x[0]===id))));
function about(){const r=rule();if(!r)return'';let a=[],p=r[1];for(const[x,n]of r[2]){a.push(yrs(n)+' until the car is '+x);p=x}a.push(yrs(r[3])+(r[2].length?' after that':''));return'The '+name()+': first when a car is '+r[1]+' years old, then '+a.join(', ')+'. About '+fmt(price())+'.'+(r[7]===1?' We could not confirm these rules, so treat them as typical.':r[7]===2?' The price is typical.':'')}
function cmd(a,id){const c=carById(id);if(!c)return;if(a==='map'){const g=garage();if(g){ui.pt={lat:g.p.lat,lng:g.p.lng,label:g.p.n};G.tab('map')}}else if(a==='go'){if(!here(c))return;if(S.cash<cost(c)){toast('You need '+fmt(cost(c))+'.');return}window.CFOWN.cmd('go','mot',c.id)}else if(a==='call'){if(S.cash<cost(c)){toast('You need '+fmt(cost(c))+'.');return}done(c.id,NOW())}}
window.CFMOT={rule,name,of,applies,due,done,late,ticket,line,carHtml,card,needs,todo,about,cmd,look,price,R};
if(window.CFLIFE&&window.CFOWN)CFOWN.EVS.mot=CFLIFE.EV.mot=['Vehicle inspection','🔎',45,'Where the law asks for one, such as the MOT or the TÜV. Drives the car to a garage and waits.'];
})();
