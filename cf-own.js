/* CARPG — Redline Digital. Things to own and things to do. Washing and looking after a car, gear that goes in it, what is in your home,
   and the places a person really goes: car wash, laundromat, gym, barber, library, park, movies, a Saturday car meet.
   Places are the real ones on the map. Prices are typical US prices: express car wash $8 to $28, laundromat $4 to $9 a load (2026).
   Most stolen cars come back: over 85% of those stolen in 2022 (NICB). Numbers marked "est" are my own estimates. */
(function(){
const M=6e4,H=36e5,D=864e5,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),R=(a,b)=>a+Math.random()*(b-a);
const me=()=>S&&S.me&&S.me.on?S.me:null,cost=n=>n<20?Math.max(1,Math.round(n*INF()*2)/2):dol(n),money2=n=>n%1?'$'+n.toFixed(2):fmt(n);
/* ---------- things you can buy. at: where it is on the shelf. Everything else is ordered and comes in the mail ---------- */
const T={
 washkit:['Wash kit','🪣',32,['parts','store'],'Two buckets, a mitt, car soap and drying towels. Good for 12 washes.',12],
 wax:['Car wax','✨',16,['parts','store'],'Keeps sun, salt and dirt off the paint for about 3 months. Good for 4 coats.',4],
 vac:['Car vacuum','🌀',45,['parts','store'],'Clean the inside at home instead of feeding a machine.'],
 mount:['Phone mount','📱',15,['parts','store'],'Your eyes stay on the road. A few less crashes.',0,1],
 cam:['Dash cam','📹',60,['parts'],'After a crash it shows what really happened. Insurance and judges believe a video.',0,20],
 lock:['Steering wheel lock','🔒',35,['parts','store'],'A thief sees it and picks another car.',0,1],
 tag:['Hidden tracker','📍',29,['store'],'It does not stop a thief. It tells you where the car went.',0,5],
 mats:['Rubber floor mats','🟫',40,['parts','store'],'Mud and snow stay on the mat. The inside gets dirty half as fast.',0,3],
 stereo:['Bluetooth stereo','📻',130,['parts'],'Your own music in an old car. Every drive is a little better.',0,90]};
const CARIT=['mount','cam','lock','tag','mats','stereo'],KITS=['washkit','wax','vac'];
/* ---------- things for your home: name, icon, new price, big, comfort, what it does ---------- */
const HM={
 bed:['Bed and mattress','🛏️',430,1,3,'You rest better than on an air mattress.'],
 kitchen:['Pots, pans and dishes','🍳',55,0,2,'You cook real meals. Eating out of a box gets old.'],
 coffee:['Coffee maker','☕',28,0,1,'A little more energy every morning.'],
 couch:['Couch','🛋️',380,1,4,'Somewhere to sit that is not the bed.'],
 tv:['TV','📺',190,0,4,'Evenings at home feel better.'],
 console:['Game console','🎮',320,0,4,'Needs a TV. Evenings at home feel a lot better.'],
 desk:['Desk and chair','🪑',120,1,2,'A place for the bills and the repair manual.'],
 weights:['Weights','🏋️',110,0,1,'You keep in shape at home.'],
 washer:['Washer and dryer','🧺',900,1,2,'No more laundromat.']};
/* ---------- places and what you do there: minutes, price, open from, open until ---------- */
const PL={wash:['Car wash','🫧'],laundry:['Laundromat','🧺'],gym:['Gym','🏋️'],hair:['Barber or salon','💈'],wear:['Clothes store','👕'],library:['Library','📚'],park:['Park','🌳'],cinema:['Movie theater','🎬'],sos:['State office','🏛️']};
const DO={
 w1:{k:'wash',n:'Basic wash',m:10,$:10,o:[8,20],d:'Soap and rinse. The bottom of the car stays salty.'},
 w2:{k:'wash',n:'Wash with underbody rinse',m:10,$:17,o:[8,20],d:'Also washes the salt off the bottom.'},
 w3:{k:'wash',n:'The works, with wax',m:15,$:25,o:[8,20],d:'Everything, and a spray wax that lasts about a month.'},
 self:{k:'wash',n:'Self-serve bay',m:15,$:6,o:[0,24],d:'You hold the wand. As good as you do it.'},
 vacuum:{k:'wash',n:'Vacuum the inside',m:12,$:2,o:[0,24],d:'Coins in the machine.'},
 laundry:{k:'laundry',n:'Do your laundry',m:90,$:14,o:[6,22],d:'Two loads, washed and dried. Clean clothes for two weeks.'},
 gym:{k:'gym',n:'Work out',m:60,$:12,o:[5,23],d:'A day pass. Keep it up and you get tired more slowly.'},
 hair:{k:'hair',n:'Get a haircut',m:35,$:25,o:[9,19],d:'You feel sharp, and it helps when you look for a job.'},
 clothes:{k:'wear',n:'Shop for clothes',m:0,$:0,o:[10,20],d:'Try things on before you pay.'},
 study:{k:'library',n:'Read repair manuals',m:90,$:0,o:[10,19],d:'Free. Teaches you about cars, one chapter a day.'},
 park:{k:'park',n:'Take a walk',m:40,$:0,o:[6,21],d:'Free, and good for your mood.'},
 movie:{k:'cinema',n:'See a movie',m:130,$:13,o:[11,23],d:'Two hours of not thinking about bills.'},
 hand:{home:1,n:'Wash it by hand',m:45,$:0,o:[0,24]},hwax:{home:1,n:'Wax it',m:60,$:0,o:[0,24]},hvac:{home:1,n:'Clean the inside',m:30,$:0,o:[0,24]},fit:{home:1,n:'Put it in',m:20,$:0,o:[0,24]},
 mot:{k:'repair',n:'Vehicle inspection',m:45,$:0,o:[8,18],d:'You wait while they test it.'},
 sos:{k:'sos',n:'Title and plates',m:60,$:0,o:[8,16.5],d:'Take a number and wait.'},
 meet:{n:'Cars and coffee',m:90,$:6,o:[8,10.5],d:'People bring their cars and talk about them.'}};
/* on the calendar */
const EVS={wash:['Go to the car wash','🫧',10,'Drives to the nearest car wash and gets the wash with the underbody rinse.'],meet:['Cars and coffee','☕',60,'Saturday morning, 8 to 10:30. Bring your car.'],laundry:['Laundry','🧺',90,'Washes your clothes at the laundromat.'],gym:['Gym','🏋️',60,'A workout. About $12.'],hair:['Haircut','💈',35,'About $25.'],study:['Read at the library','📚',90,'Free. Teaches you about cars.'],park:['Walk in the park','🌳',40,'Free.'],movie:['See a movie','🎬',130,'About $13.']};
const EVD={wash:'w2',meet:'meet',laundry:'laundry',gym:'gym',hair:'hair',clothes:'clothes',study:'study',park:'park',movie:'movie',sos:'sos',mot:'mot'};
const LF=()=>window.CFLIFE||null;if(LF())for(const k in EVS)LF().EV[k]=EVS[k];
/* ---------- state ---------- */
function O(){if(!S.own){const old=S.cars.length>0||S.me&&NOW()-S.me.since>2*D;S.own={v:1,hm:old?{bed:1,kitchen:1}:{},box:{},ord:[],d:NOW()}}return S.own}
const B=()=>O().box,car=id=>S.cars.find(c=>c.id===+id),ok=c=>c&&!c.trailer,dirt=c=>c.dirt||0,cab=c=>c.spec&&c.spec.bike?0:c.cab||0,acc=(c,k)=>!!(c&&c.acc&&c.acc[k]);
const kindOf=()=>{const h=homeProp();return h?h.rent?h.kind:'house':''},yard=()=>!['apt','studio'].includes(kindOf()),hookup=()=>['house','duplex','mobile'].includes(kindOf()),shared=()=>['apt','studio','room'].includes(kindOf());
const comfort=()=>Object.keys(O().hm).reduce((a,k)=>a+(HM[k]&&!(k==='console'&&!O().hm.tv)?HM[k][4]:0),0);
const word=d=>d<12?'clean':d<35?'a little dusty':d<60?'dirty':d<85?'filthy':'covered in dirt',cword=d=>d<15?'clean':d<45?'some crumbs and dust':d<75?'messy':'a mess';
const WH=()=>window.CFWHO||null,RL=()=>window.CFREAL,open=(o,t,p)=>{if(o===DO.sos&&window.CFSOS)return CFSOS.open(p,t);if(p&&o.o[1]!==24&&RL()&&RL().rule(p))return!!RL().at(p,t||NOW()).o;const d=new Date(t||NOW()),h=d.getHours()+d.getMinutes()/60;if(o===DO.meet&&d.getDay()!==6)return false;if(o===DO.study&&d.getDay()===0)return false;return h>=o.o[0]&&h<o.o[1]};
const hr=h=>new Date(2020,0,1,Math.floor(h),h%1*60).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),hours=(o,p)=>p&&o.o[1]!==24&&RL()&&RL().rule(p)?RL().say(p,NOW()):(o===DO.meet?'Saturday ':'')+hr(o.o[0])+' to '+hr(o.o[1])+(o===DO.study?', closed Sunday':'');
/* ---------- places ---------- */
function near(k,p,max){let l=nearPois(p||S.garage,[k],0,max||24000);if(!l.length&&k==='wash')l=nearPois(p||S.garage,['fuel'],0,max||24000);return l.sort((a,b)=>a.d-b.d)}
/* the meet is at the same place all week */
function meetAt(t){const d=new Date(t||NOW());d.setDate(d.getDate()+(6-d.getDay()));const l=nearPois(S.garage,['food'],0,16000).sort((a,b)=>a.p.lat-b.p.lat||a.p.lng-b.p.lng);return l.length?l[Math.floor(srand('meet'+d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate())()*l.length)].p:null}
const spot=(k,t)=>{const o=DO[k];if(o===DO.meet)return meetAt(t);if(o===DO.sos){const n=window.CFSOS&&CFSOS.nearest(S.garage);return n?n.p:null}const l=near(o.k);return l.length?l[0].p:null};
const pt=p=>p?{lat:p.lat,lng:p.lng,label:p.n}:null;
/* ---------- doing something takes time. With daily life on it is what your character is doing now ---------- */
const cur=()=>{const m=me();if(m)return m.act&&m.act.ow?m.act:null;return O().act||null};
const myCar=()=>S.cars.filter(c=>ok(c)&&nearMe(c)).sort((a,b)=>hav(a.loc,S.loc)-hav(b.loc,S.loc))[0]||null;
function begin(k,cid,x){const o=DO[k],m=me(),now=NOW(),c=cid?car(cid):null;if(!o||S.trip||S.shift||S.race||S.away)return;if(cur()||LIFE&&LIFE.busy()){toast(LIFE&&LIFE.busy()?LIFE.msg():'You are already doing something.');return}
  if(c&&(!nearMe(c)||c.job&&c.job.kind!=='diy'||c.lookT1)){toast('The car has to be here and free.');return}
  const pl=o.k?(nearPois(S.loc,[o.k],0,200).sort((a,b)=>a.d-b.d)[0]||{}).p:null;if(!open(o,0,pl)){toast(RL()&&pl&&RL().rule(pl)?'They are closed right now.':'Closed now. Open '+hours(o)+'.');return}const p=o.$?cost(o.$):0;if(S.cash<p){toast('You need '+money2(p)+'.');return}if(o.need&&!B()[o.need]){toast('You need this first: '+T[o.need][0].toLowerCase()+'. '+T[o.need][4]);return}
  if(k==='hand'){if(!yard()){toast('There is no hose at an apartment. Use a self-serve bay.');return}if(!B().washkit){toast('You need a wash kit.');return}const w=realWx();if(w&&w.temp<35){toast('It is freezing. The water would turn to ice on the car. Go to a car wash.');return}B().washkit--}
  if(k==='hwax'){if(!B().wax)return;if(dirt(c)>15){toast('Wash it first. Wax over dirt scratches the paint.');return}B().wax--}
  const ms=(k==='fit'?T[x][6]:o.m)*M,lv=m&&LIFE.mustLeave?LIFE.mustLeave(now):Infinity;if(now+ms>lv){if(k==='hand')B().washkit++;if(k==='hwax')B().wax++;toast('There is no time. You have to leave for work at '+clock(lv)+'.');return}
  if(p)money(-p,o.n);if(k==='fit')B()[x]--;
  const a={k,ow:1,key:'x'+now,t0:now,t1:now+ms,label:k==='fit'?'Putting in the '+T[x][0].toLowerCase():{hand:'Washing the car',hwax:'Waxing the car',hvac:'Cleaning the inside of the car',self:'Washing the car',laundry:'At the laundromat',gym:'At the gym',study:'Reading at the library',park:'Walking in the park',movie:'At the movies',hair:'Getting a haircut',meet:'At cars and coffee',sos:'Waiting for your number',mot:'Waiting while they test the car'}[k]||o.l||'At the car wash',car:c?c.id:0,x,ex:clock(now)};
  if(m)m.act=a;else O().act=a;save();render()}
/* a day of a real person, once a day */
function daily(t){const o=O(),m=me(),n=lim(Math.round((t-o.d)/D),0,400);if(n<1)return;o.d+=n*D;if(t-o.d>D)o.d=t;const w=realWx(t),wd=w&&w.snowIn>.3;
  for(const c of S.cars){if(!ok(c))continue;const out=!(c.inside&&c.at==='garage'),wx=(c.wax||0)>t;c.dirt=+lim(dirt(c)+n*(out?.9:.12)*(wx?.7:1),0,100).toFixed(2);
    /* salt that stays on eats the metal, about twice as fast over a winter (est). Wax keeps the sun off */
    if(c.pl&&c.salt>.15&&c.pl.rust)c.pl.rust[0]-=Math.round(110*c.salt*n);if(c.pl&&wx&&c.pl.paint&&c.pl.paint[0]<c.miles)c.pl.paint[0]=Math.min(c.miles,c.pl.paint[0]+18*n);if(c.salt&&!wd)c.salt=+Math.max(0,c.salt-.004*n).toFixed(3)}
  if(WH())WH().daily(n);if(!m)return;m.fit=+Math.max(o.hm.weights?18:0,(m.fit||0)-.55*n).toFixed(2);if(o.hm.coffee)m.en=Math.min(100,m.en+3);if(!o.hm.kitchen)m.mood=Math.max(15,m.mood-Math.min(6,1.5*n));
  if(m.cl==null)m.cl=12;m.cl-=n;if(m.cl<=4&&S.garage){if(o.hm.washer&&hookup()){(m.cl=15,WH()&&WH().wash())}else if(shared()){const p=cost(6);if(S.cash>=p){money(-p,'Laundry room in the building');(m.cl=15,WH()&&WH().wash())}}else if(m.cl<=0&&!near('laundry',S.garage,16000).length){m.cl=8;if(WH())WH().wash();m.en=Math.max(20,m.en-8);log('You washed your clothes by hand in the bathtub. A washer would be nice.')}}
  if(m.cl<=0){m.mood=Math.max(10,m.mood-4);if(m.job)m.job.perf=Math.max(0,m.job.perf-.8);if(m.cl===0||m.cl%5===0)log('You are out of clean clothes. The laundromat is on your list.')}m.cl=Math.max(-9,m.cl)}
/* miles make a car dirty. Rain and snow make it worse, and winter roads leave salt (est) */
function drove(c,mi){if(!ok(c)||!(mi>0))return;const w=realWx(),k=w?w.k:weather(),wet=/rain|wet|snow|ice/.test(k),wx=(c.wax||0)>NOW();c.dirt=+lim(dirt(c)+mi*.075*(wet?2.4:1)*(wx?.7:1),0,100).toFixed(2);c.cab=+lim(cab(c)+mi*.03*(wet?1.6:1)*(acc(c,'mats')?.5:1),0,100).toFixed(2);
  if(saltF()>.8&&(k==='snow'||k==='ice'||w&&w.snowIn>.3&&w.temp<38))c.salt=+lim((c.salt||0)+mi/140*saltF(),0,1).toFixed(3);const m=me();if(m&&(acc(c,'stereo')||c.spec.y>=2012))m.mood=Math.min(100,m.mood+Math.min(1.5,mi*.04))}
const washCar=(c,q,salt)=>{c.dirt=+(dirt(c)*(1-q)).toFixed(1);if(salt)c.salt=+((c.salt||0)*(1-salt)).toFixed(3)};
/* ---------- it is done ---------- */
function finish(a,t){const k=a.k,o=DO[EVD[k]&&!a.ow?EVD[k]:k],m=me(),sh=lim((t-a.t0)/Math.max(1,a.t1-a.t0),0,1),sch=!a.ow;if(!o)return;const id=sch?EVD[k]:k;
  if(sch){if(o.$){const p=cost(o.$);if(S.cash<p){log(o.n+': there was no money for it.');return}money(-p,o.n)}}else if(sh<.6&&!(a.q!=null)){log('You stopped before it was done.');if(k==='fit')B()[a.x]=(B()[a.x]||0)+1;return}
  const c=a.car?car(a.car):myCar(),nm=c?carName(c.spec):'';if(m&&id==='meet'){meet(c,m,t);return}
  if(id==='sos'){if(window.CFSOS)CFSOS.done(a.x||0,t);return}if(id==='mot'){if(window.CFMOT)CFMOT.done(a.car||0,t);return}
  if(id==='w1'||id==='w2'||id==='w3'||id==='self'||id==='hand'){if(!c)return;const by=id==='self'||id==='hand',q=by?(a.q!=null?a.q:.85):id==='w1'?.86:.93;washCar(c,q,id==='w1'?.25:id==='self'||id==='hand'?.55:.95);if(id==='w3')c.wax=Math.max(c.wax||0,t+30*D);if(a.grit&&c.pl&&c.pl.paint)c.pl.paint[0]-=400;if(m)m.mood=Math.min(100,m.mood+2);log('Your '+nm+' is '+word(dirt(c))+' again.'+(a.grit?' Grit from the bottom left fine scratches in the paint.':''));return}
  if(id==='hwax'){c.wax=t+90*D;log('Your '+nm+' is waxed. Water beads up and rolls off.');return}
  if(id==='hvac'||id==='vacuum'){c.cab=+(cab(c)*.1).toFixed(1);log('The inside of your '+nm+' is clean.');return}
  if(id==='fit'){(c.acc=c.acc||{})[a.x]=1;log(T[a.x][0]+' is in your '+nm+'.');return}
  if(!m)return;const up=n=>{m.mood=Math.min(100,m.mood+n)};if(o.f){if(o.need&&!B()[o.need]){log(o.n+': you had no '+T[o.need][0].toLowerCase()+'.');return}log(o.f(m,up));return}
  if(id==='laundry'){(m.cl=15,WH()&&WH().wash());log('Clean clothes for two weeks.')}else if(id==='gym'){m.fit=Math.min(100,(m.fit||0)+6);if(WH())WH().did('gym');up(3);m.en=Math.max(5,m.en-4);log('Good workout. '+(m.fit<20?'You will feel that tomorrow.':'It gets easier every week.'))}else if(id==='hair'){m.hair=t;if(WH())WH().cut();up(6);log('Fresh haircut. You look sharp.')}else if(id==='park'){if(WH())WH().did('park');up(6);log('You took a walk in the park.')}else if(id==='movie'){up(13);log('You saw a movie. Good way to forget about work.')}else if(id==='study')read(t)}
function read(t){const o=O(),d=new Date(t).toDateString();if(o.rd===d){log('You already read a chapter today. It takes a night to stick.');return}o.rd=d;addXp(6);if(window.CFEYE)window.CFEYE.gain(2);const F=window.CFF&&window.CFF.F,l=F?Object.keys(F).filter(k=>F[k].why):[];if(!l.length)return;o.ch=((o.ch==null?Math.floor(Math.random()*l.length):o.ch)+7)%l.length;const f=F[l[o.ch]];log('📖 From the repair manual: '+f.n+'. '+f.why)}
/* what people say depends on the car you brought */
function meet(c,m,t){if(!c){m.mood=Math.min(100,m.mood+5);log('You went to cars and coffee without a car. Nice cars, good coffee.');return}const s=c.spec,age=NOWY()-s.y,sp=ART?ART.bodyOf(s):'',x=EYE?EYE.ex(c):null,v=x?x.v:60;let n=dirt(c)<15?2:dirt(c)<40?0:-2,l=[];
  if(age>=25){n+=3;l.push('An older man had the same '+s.model+' in high school and told you all about it.')}if(sp==='muscle'||sp==='sports'){n+=3;l.push('People took pictures of it.')}if(c.m&&(c.m.sw||c.m.fi||c.m.p)){n+=2;l.push('You opened the hood and three people leaned in.')}
  if(v>80)n+=1;else if(v<40){n-=1;l.push('Someone pointed at the rust and told you how they fixed theirs.')}if(dirt(c)>=60)l.push('Somebody wrote "wash me" on the back window.');if(!l.length)l.push('Nobody asked about it, but you saw some nice cars.');
  m.mood=Math.min(100,m.mood+8+Math.max(0,n));if(window.CFEYE)window.CFEYE.gain(2);addXp(4);log('Cars and coffee with the '+carName(s)+'. '+l.slice(0,2).join(' ')+' You learned a thing or two from the owners.')}
/* ---------- buying ---------- */
const at=ks=>S.loc&&!S.trip?nearPois(S.loc,ks,0,350)[0]:null;
function buy(k){const t=T[k];if(!t)return;const p=cost(t[2]),s=at(t[3]);if(S.cash<p){toast('You need '+money2(p)+'.');return}money(-p,t[0]);if(s){got(k);toast('You bought it at '+s.p.n+'.')}else{O().ord.push({k,t:NOW()+R(1.2,3.2)*D});toast('Ordered. It comes in 1 to 3 days.')}save();render()}
const got=k=>{B()[k]=(B()[k]||0)+(T[k][5]||1)};
/* used furniture: one piece of each kind a week, at a real address or a spot nearby */
function used(k){const g=S.garage,r=srand('used'+k+Math.floor(NOW()/(7*D))+g.lat.toFixed(3));if(r()<.25)return null;const f=.25+r()*.3,ad=(S.pois&&S.pois.addr)||[],a=r(),b=r(),c=r();let p;if(ad.length)p=ad[Math.floor(a*ad.length)];else{const q=offset(g,900+a*7000,b*360);p={a:'a house in the area',lat:+q.lat.toFixed(5),lng:+q.lng.toFixed(5)}}return{$:Math.max(5,Math.round(cost(HM[k][2])*f/5)*5),lat:p.lat,lng:p.lng,a:p.a,b:c<.3?'some wear':'good shape'}}
const HAUL=['pickup','truck','van','pvan','minivan','suv'],fits=(c,k)=>!HM[k][3]||HAUL.includes(ART?ART.bodyOf(c.spec):'')||!!c.hitch;
const has=k=>O().hm[k]||O().ord.some(x=>x.h===k)||S.cars.some(c=>(c.cargo||[]).includes(k));
function furn(k,how){const h=HM[k];if(!h||has(k))return;if(k==='washer'&&!hookup()){toast('There is no hookup for a washer where you live.');return}
  if(how==='new'){const p=cost(h[2])+(h[3]?cost(75):0);if(S.cash<p){toast('You need '+fmt(p)+'.');return}money(-p,h[0]+(h[3]?', delivered':''));O().ord.push({h:k,t:NOW()+R(2,5)*D});toast('Ordered. It comes in 2 to 5 days.')}
  else{const u=used(k);if(!u)return;if(how==='map'){ui.pt={lat:u.lat,lng:u.lng,label:u.a};G.tab('map');return}
    if(how==='bring'){const p=u.$+cost(50);if(S.cash<p){toast('You need '+fmt(p)+'.');return}money(-p,'Used '+h[0].toLowerCase()+', brought to you');O().ord.push({h:k,t:NOW()+R(4,28)*H})}
    else{if(S.trip||hav(S.loc,u)>250)return;const c=S.cars.find(x=>ok(x)&&nearMe(x)&&fits(x,k));if(!c){toast(h[3]?'You need a pickup, a van, an SUV or a trailer for that.':'You need a car to carry it.');return}if(S.cash<u.$){toast('You need '+fmt(u.$)+'.');return}money(-u.$,'Used '+h[0].toLowerCase());(c.cargo=c.cargo||[]).push(k);toast('It is in the '+carName(c.spec)+'. Drive it home.')}}
  save();render()}
const put=k=>{O().hm[k]=1;log(HM[k][0]+(HM[k][0].endsWith('s')||k==='washer'?' are':' is')+' set up at your place.');const m=me();if(m)m.mood=Math.min(100,m.mood+4)};
let tk=0;function tick(now){if(!S.garage)return;const o=O();if(!me()&&o.act&&now>=o.act.t1){const a=o.act;o.act=null;finish(a,a.t1);save();render()}if(now-o.d>=D)daily(now);
  if(Math.abs(now-tk)<4000)return;tk=now;const d=o.ord.filter(x=>x.t<=now);if(d.length){o.ord=o.ord.filter(x=>x.t>now);for(const x of d)if(x.h)put(x.h);else{got(x.k);log('📦 The '+T[x.k][0].toLowerCase()+' you ordered came.')}save()}
  if(!S.trip&&atHome())for(const c of S.cars)if(c.cargo&&c.cargo.length&&nearMe(c)){c.cargo.forEach(put);c.cargo=null;save()}}
/* ---------- wash it yourself: rinse, then the mitt, from the top down ---------- */
let g=null;const PTS=[];for(let y=9;y<=39;y+=5)for(let x=8;x<=112;x+=6)if(y>21||x>36&&x<82)PTS.push([x,y]);
function game(){const a=cur();if(!a||a.q!=null||a.k!=='hand'&&a.k!=='self')return;const c=car(a.car);if(!c||!ART)return;g={a,c,s:0,hit:{},bad:0,d:''};shell()}
function shell(){const c=g.c,o=ownLook(c),d=(o.ex&&o.ex.dirt)||0,mk=k=>ART.side(c,120,Object.assign({},o,{ex:Object.assign({},o.ex,{dirt:k})})),r=g.s===0;g.d='';g.hit={};
  modal('<h2>'+(r?'Rinse it first':'Now the mitt')+'</h2><p class="dim">'+(r?'Swipe the water over the whole car. Loose grit has to go before anything touches the paint.':'Wipe the whole car, from the roof down. The bottom is the dirtiest, so it goes last. Rinse the mitt often, in the second bucket.')+'</p><svg id="wsh" viewBox="0 0 120 48" style="width:100%;touch-action:none;display:block;border-radius:10px;background:linear-gradient(#8fb2c4,#6d7a80 78%,#4d5357 79%)"><mask id="wmk"><rect width="120" height="48" fill="#fff"/><path id="wpt" d="" fill="none" stroke="#000" stroke-width="'+(r?15:10)+'" stroke-linecap="round" stroke-linejoin="round"/></mask>'+mk(r?d*.55:0)+'<g mask="url(#wmk)">'+mk(r?Math.max(.35,d):Math.max(.25,d*.55))+(r?'':'<g fill="#fff" opacity=".75">'+PTS.map((p,i)=>{const q=srand('suds'+i);return p[1]>36?'':'<circle cx="'+(p[0]-3+q()*6).toFixed(1)+'" cy="'+(p[1]-2.5+q()*5).toFixed(1)+'" r="'+(.6+q()*1.7).toFixed(1)+'"/><circle cx="'+(p[0]-3+q()*6).toFixed(1)+'" cy="'+(p[1]-2.5+q()*5).toFixed(1)+'" r="'+(.4+q()*.9).toFixed(1)+'"/>'}).join('')+'</g>')+'</g><circle id="wtl" r="4" cx="-9" cy="-9" fill="'+(r?'#bfe6ff':'#f2c230')+'" opacity=".8"/></svg><div class="bar" style="margin-top:8px"><i id="wbr" style="width:0%"></i></div><div class="dim" id="wms" style="min-height:22px">&nbsp;</div><button class="b" onclick="G.ow(\'wnext\')">'+(r?'Next: the mitt':'Rinse and dry')+'</button><button class="b g" onclick="G.close()">Leave it to your character</button>');
  const v=$('wsh');let dn=0,sn=0;const mv=e=>{if(!g)return;const q=v.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*120,y=(e.clientY-q.top)/q.height*48;$('wtl').setAttribute('cx',x);$('wtl').setAttribute('cy',y);g.d+=(dn===1?'M':'L')+x.toFixed(1)+' '+y.toFixed(1)+(dn===1?'l.1 0':'');dn=2;$('wpt').setAttribute('d',g.d);const w=g.s===0?8:5.5;PTS.forEach((p,i)=>{if(!g.hit[i]&&Math.hypot(p[0]-x,p[1]-y)<w){g.hit[i]=1;if(g.s&&p[1]>29&&share(1)<.55&&!g.bad){g.bad=1;$('wms').innerHTML='<span class="bad">You started at the bottom. Now that grit is on the mitt.</span>'}}});$('wbr').style.width=Math.round(share(0)*100)+'%';if(Date['now']()-sn>420){sn=Date['now']();if(window.CFS)window.CFS.play('pour')}};
  v.onpointerdown=e=>{e.preventDefault();dn=1;try{v.setPointerCapture(e.pointerId)}catch(_){}mv(e)};v.onpointermove=e=>{if(dn)mv(e)};v.onpointerup=v.onpointercancel=()=>{dn=0}}
const share=up=>{let n=0,h=0;PTS.forEach((p,i)=>{if(up&&p[1]>21)return;n++;if(g.hit[i])h++});return n?h/n:0};
function wnext(){if(!g||cur()!==g.a){g=null;G.close();return}const q=share(0);if(q<.5){$('wms').textContent='Big parts are still dry. Keep going.';return}if(g.s===0){g.rq=q;g.s=1;shell();return}
  const a=g.a,f=lim(q*.85+g.rq*.15,0,1)*.98,now=NOW(),was=a.t1-now;a.q=+f.toFixed(2);a.grit=g.bad;a.t1=now+Math.max(1000,was*.25);g=null;save();render();modal('<h2>'+(f>.9?'Spotless':f>.7?'Looks good':'You missed some spots')+'</h2><p>Drying is left, '+durTxt(a.t1-now)+'. Doing it yourself saved '+durTxt(was*.75)+'.</p>'+(a.grit?'<p class="bad">You started at the bottom and rubbed grit over the paint. That leaves fine scratches. Next time go from the roof down.</p>':'<p class="dim">Dry it with a clean towel, or the water leaves spots.</p>')+'<button class="b" onclick="G.close()">OK</button>')}
/* ---------- your place, drawn with what is in it ---------- */
function room(){const h=O().hm,p=homeProp(),now=NOW(),dk=p&&darkAt(now,p,new Date(now).getHours()),r=(x,y,w,q,f,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+q+'" fill="'+f+'" '+(o||'')+'/>',m=me(),sl=m&&m.act&&m.act.k==='sleep';let s=r(0,0,340,150,'#5b6570')+r(0,104,340,46,'#7a5a3c');for(let i=0;i<9;i++)s+='<path d="M'+(i*46-20)+' 150L'+(i*40+10)+' 104" stroke="#5f442c" stroke-width="1"/>';s+=r(0,101,340,4,'#dcd6ca');
  s+=r(132,18,58,46,'#e9e4d8','rx="2"')+r(136,22,50,38,dk?'#0d1530':'#9fd0ee')+(dk?'<circle cx="174" cy="32" r="5" fill="#f3efd8"/>':'<path d="M136 52q12-10 25-3t25-2v13h-50z" fill="#6f9a56"/>')+r(160,22,2,38,'#e9e4d8')+r(136,40,50,2,'#e9e4d8');
  /* bed */
  s+=h.bed?r(10,74,6,46,'#6b4527','rx="2"')+r(14,100,86,16,'#8a5b35','rx="2"')+r(14,88,86,15,'#f1eee6','rx="5"')+r(38,86,62,17,'#3e6a9a','rx="5"')+r(17,83,22,9,'#fff','rx="4"')+r(18,116,5,9,'#5a3a20')+r(92,116,5,9,'#5a3a20'):r(12,110,88,13,'#3f6f8f','rx="6"')+'<path d="M16 116h80" stroke="#2c5068" stroke-width="2"/>'+r(16,104,22,8,'#fff','rx="4"')+r(42,104,56,8,'#6d8a55','rx="4"');
  if(sl)s+='<circle cx="30" cy="'+(h.bed?83:103)+'" r="6" fill="#d9a066"/><text x="44" y="'+(h.bed?74:94)+'" font-size="12" fill="#fff">z z</text>';
  /* counter */
  s+=r(268,70,66,42,'#b9b2a4')+r(266,66,70,6,'#3c4146','rx="1"')+r(272,76,26,32,'#cfc8ba')+r(302,76,28,32,'#cfc8ba')+r(300,20,32,44,'#e5e8ea','rx="2"')+r(300,38,32,1,'#9aa1a6')+r(303,26,2,8,'#9aa1a6')+r(303,42,2,12,'#9aa1a6');
  if(h.kitchen)s+=r(270,58,18,8,'#2a2d31','rx="2"')+r(286,60,9,2,'#2a2d31')+r(270,56,18,2,'#c9ced2');else s+=r(272,56,14,10,'#c0392b')+'<text x="279" y="64" font-size="5" fill="#fff" text-anchor="middle">SOUP</text>';if(h.coffee)s+=r(289,50,9,16,'#17191c','rx="1"')+r(290,58,7,6,'#7a4b22');
  if(h.washer)s+=r(236,74,28,38,'#f2f4f5','rx="2"')+'<circle cx="250" cy="95" r="9" fill="#38505e" stroke="#b6bec4" stroke-width="2"/>'+r(239,77,22,3,'#c3cacf');
  if(h.desk)s+=r(198,84,34,4,'#8a5b35')+r(200,88,3,24,'#6b4527')+r(227,88,3,24,'#6b4527')+r(204,76,14,8,'#c0392b')+r(206,74,10,2,'#e8d9b0');
  if(h.tv)s+=r(20,24,62,36,'#0a0b0d','rx="2"')+r(22,26,58,32,m&&!sl&&atHome()?'#2f6fae':'#15181c')+(m&&!sl&&atHome()?'<path d="M22 50q20-16 58-6v14h-58z" fill="#7d8a90"/><path d="M36 48l10-6h12l8 6z" fill="#d8402f"/>':'');
  if(h.couch)s+=r(116,92,76,22,'#6b4a5e','rx="6"')+r(120,106,68,14,'#7d5970','rx="4"')+r(112,100,10,22,'#5b3d4f','rx="4"')+r(186,100,10,22,'#5b3d4f','rx="4"');else s+=r(142,110,24,3,'#4f7f5a')+'<path d="M144 113l18 16M164 113l-18 16M143 94v18" stroke="#b9c0c5" stroke-width="2"/>'+r(142,92,4,18,'#4f7f5a');
  if(h.console)s+=r(44,64,16,4,'#e9edf0','rx="1"');if(h.weights)s+='<path d="M206 134h28" stroke="#c9ced2" stroke-width="3"/>'+r(202,126,5,16,'#22262a','rx="1"')+r(233,126,5,16,'#22262a','rx="1"');
  const n=O().ord.length;if(n)s+=r(246,122,20,16,'#b98a55')+'<path d="M256 122v16" stroke="#8d6538" stroke-width="2"/>';if(dk)s+=r(0,0,340,150,'#ffb347','opacity=".08"');
  return'<svg viewBox="0 0 340 150" style="width:100%;display:block;border-radius:10px" role="img" aria-label="Your place">'+s+'</svg>'}
/* ---------- screens ---------- */
const btn=(t,c,gg)=>'<button class="b'+(gg?' g':'')+'" onclick="G.ow('+c.map(x=>typeof x==='number'?x:"'"+x+"'").join(',')+')">'+t+'</button>',chip=(t,c)=>'<button class="chip" onclick="G.ow('+c.map(x=>typeof x==='number'?x:"'"+x+"'").join(',')+')">'+t+'</button>';
const buyChip=k=>{const n=O().ord.filter(x=>x.k===k).length,s=at(T[k][3]);return n?'<span class="dim">📦 on its way</span>':chip((s?'Buy ':'Order ')+money2(cost(T[k][2])),['buy',k])};
const handBtn=a=>a&&a.q==null&&(a.k==='hand'||a.k==='self')&&ART?btn('🧽 Do it yourself, it goes faster',['game']):'';
const actHtml=a=>handBtn(a);
function carHtml(c){if(!ok(c))return'';const here=nearMe(c)&&!S.trip&&!c.lookT1&&!(c.job&&c.job.kind!=='diy'),b=B(),hm=here&&atHome(),d=dirt(c),i=cab(c),w=(c.wax||0)-NOW(),l=near('wash')[0];let h='<div class="sub"><div class="row"><span class="t">Clean and gear</span><span class="dim">'+word(d)+'</span></div><div class="dim">'+(c.spec.bike?'It is '+word(d)+'.':'Outside: '+word(d)+'. Inside: '+cword(i)+'.')+(c.salt>.15?' <span class="bad">There is road salt on the bottom. It eats the metal until you wash it off.</span>':'')+(w>0?' The wax lasts '+Math.ceil(w/D)+' more days.':'')+'</div>';
  if(c.sale)h+='<div class="dim">'+(d<20&&i<30?'It looks good in the pictures, so more people write.':d>60?'<span class="bad">It looks bad in the pictures. Fewer people write.</span>':'A wash would bring more people.')+'</div>';
  if(hm&&!cur()){if(d>8&&yard())h+=b.washkit?btn('🪣 Wash it by hand, 45 min',['go','hand',c.id],1):'';if(b.wax&&w<20*D)h+=btn('✨ Wax it, 1 hour',['go','hwax',c.id],1);if(b.vac&&i>12&&!c.spec.bike)h+=btn('🌀 Clean the inside, 30 min',['go','hvac',c.id],1)}
  if(d>8&&l&&!S.trip&&hav(S.loc,l.p)>350)h+=btn('🫧 Car wash: '+esc(l.p.n)+', '+miTxt(hav(S.loc,l.p)),['pin','w2'],1);
  const row=k=>{const t=T[k],inn=acc(c,k),n=b[k]||0,bt=k==='stereo'&&c.spec.y>=2012;return bt?'':'<div class="row" style="margin-top:6px;align-items:center"><span>'+t[1]+' '+t[0]+'<br><span class="dim">'+t[4]+'</span></span><span style="white-space:nowrap">'+(inn?'✅':n?here&&!cur()?chip('Put it in'+(t[6]>=20?', '+(t[6]>=60?t[6]/60+' h':t[6]+' min'):''),['go','fit',c.id,k]):'<span class="dim">at home</span>':buyChip(k))+'</span></div>'};
  const LI=c.spec.bike?['mount','lock','tag']:CARIT,KT=c.spec.bike?['washkit','wax']:KITS,n=LI.filter(k=>acc(c,k)).length,op=ui.owc===c.id;h+='<button class="b g" onclick="G.ow(\'gear\','+c.id+')">'+(op?'Hide gear':'Gear for this car'+(n?' ('+n+' in)':''))+'</button>'+(op?LI.map(row).join('')+'<div class="t" style="margin-top:10px">For cleaning</div>'+KT.map(k=>'<div class="row" style="margin-top:6px;align-items:center"><span>'+T[k][1]+' '+T[k][0]+'<br><span class="dim">'+T[k][4]+'</span></span><span style="white-space:nowrap">'+(b[k]?'✅'+(T[k][5]?' '+b[k]+' left':''):buyChip(k))+'</span></div>').join(''):'');return h+'</div>'}
/* standing at a place where there is something to do */
function here(){if(S.trip||S.shift||S.race||!S.loc||!S.garage)return'';const a=cur();if(a&&!me())return'<div class="card"><div class="t">'+esc(a.label)+' until '+clock(a.t1)+'</div>'+handBtn(a)+btn('Stop',['stop'],1)+'</div>';if(a||LIFE&&LIFE.busy())return'';
  let h='';const c=myCar(),mt=meetAt();if(mt&&hav(S.loc,mt)<200&&open(DO.meet)&&me())h+='<div class="t">☕ Cars and coffee</div><div class="dim">'+DO.meet.d+'</div>'+btn('Join them, until about '+clock(NOW()+90*M),['go','meet',c?c.id:0]);
  let l=nearPois(S.loc,Object.keys(PL),0,200).sort((x,y)=>x.d-y.d);if(!l.some(x=>x.p.k==='wash')&&!near('wash').some(x=>x.p.k==='wash'))l=l.concat(nearPois(S.loc,['fuel'],0,200).slice(0,1));const seen={};
  for(const x of l){const k=x.p.k==='fuel'?'wash':x.p.k;if(seen[k])continue;seen[k]=1;if(k==='sos'){if(window.CFSOS)h+=CFSOS.card(x.p);continue}if(k==='wash'?!c:!me())continue;h+='<div class="t">'+PL[k][1]+' '+esc(x.p.n)+'</div>'+(k==='wash'?'<div class="dim">Your '+esc(carName(c.spec))+' is '+word(dirt(c))+'.</div>':'')+Object.keys(DO).filter(q=>DO[q].k===k).map(q=>{const o=DO[q];return open(o,0,x.p)?(WH()&&(q==='hair'||q==='clothes')?'<button class="b g" onclick="G.who(\''+(q==='hair'?'barber':'shop')+'\')">'+(q==='hair'?'Pick a haircut, from '+money2(cost(o.$)):'Look at the clothes')+'<br><span class="dim" style="font-weight:400">'+o.d+'</span></button>':btn(o.n+(o.$?', '+money2(cost(o.$)):', free')+'<br><span class="dim" style="font-weight:400">'+o.d+'</span>',['go',q,k==='wash'?c.id:0],1)):'<div class="dim">'+o.n+': '+(RL()&&RL().rule(x.p)?hours(o,x.p):'closed, open '+hours(o)+'.')+'</div>'}).join('')}
  if(window.CFMOT)h+=CFMOT.card();
  for(const k in HM){if(has(k))continue;const u=used(k);if(u&&hav(S.loc,u)<250)h+='<div class="t">'+HM[k][1]+' Used '+HM[k][0].toLowerCase()+'</div><div class="dim">'+esc(u.a)+'. In '+u.b+'.</div>'+btn('Pay '+fmt(u.$)+' and load it up',['furn',k,'load'])}
  return h?'<div class="card" style="max-height:46vh;overflow:auto">'+h+'</div>':''}
function vHome(){const wc=WH()?WH().card():'';return wc+vHome0()}
function vHome0(){const o=O(),m=me(),bar=(n,v,t)=>'<div class="row" style="margin-top:6px"><span>'+n+'</span><span class="dim">'+t+'</span></div><div class="bar"><i style="width:'+lim(v,0,100)+'%'+(v<20?';background:#ff6b5e':'')+'"></i></div>',cf=comfort();
  let h='<div class="card" style="padding:8px">'+room()+'<div style="padding:4px 4px 0">'+bar('Comfort',cf/23*100,cf<4?'bare':cf<10?'basic':cf<17?'nice':'great')+(m?bar('Clean clothes',(m.cl==null?12:m.cl)/15*100,(m.cl==null?12:Math.max(0,m.cl))+' days')+bar('In shape',m.fit||0,(m.fit||0)<20?'not really':(m.fit||0)<60?'okay':'fit'):'')+'<div class="dim" style="margin-top:6px">A comfortable home lifts your mood on evenings in.</div></div></div>';
  h+='<h3>For your home</h3><div class="card">'+Object.keys(HM).map(k=>{const t=HM[k],od=o.ord.find(x=>x.h===k),c=S.cars.find(x=>(x.cargo||[]).includes(k)),u=used(k),no=k==='washer'&&!hookup(),oo=ui.owh===k;return'<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row" style="align-items:center"><span>'+t[1]+' <b>'+t[0]+'</b><br><span class="dim">'+t[5]+'</span></span><span style="white-space:nowrap">'+(o.hm[k]?'✅':od?'📦 '+fmtD(od.t):c?'in the car':no?'<span class="dim">no hookup here</span>':chip(oo?'Close':u?'from '+fmt(u.$):fmt(cost(t[2])),['open',k]))+'</span></div>'+(oo&&!has(k)&&!no?btn('New, '+fmt(cost(t[2])+(t[3]?cost(75):0))+(t[3]?' with delivery':''),['furn',k,'new'],1)+(u?'<div class="dim" style="margin-top:6px">Used on '+MN()+', '+u.b+': '+fmt(u.$)+' at '+esc(u.a)+', '+miTxt(hav(S.loc,u))+' from you.'+(t[3]?' It fits in a pickup, van, SUV or on a trailer.':'')+'</div>'+btn('Go get it',['furn',k,'map'],1)+btn('Pay '+fmt(cost(50))+' to have it brought',['furn',k,'bring'],1):''):'')+'</div>'}).join('')+'</div>';
  if(window.CFDO)h+=CFDO.card();
  h+='<h3>Things to do</h3><div class="card">';const mt=meetAt(),line=(ic,n,p,d,k)=>'<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center"><span>'+ic+' <b>'+n+'</b><br><span class="dim">'+(p?esc(p.n)+', '+miTxt(hav(S.loc,p))+' · ':'')+d+'</span></span>'+(p?chip('Go',['pin',k]):'')+'</div>';
  if(mt)h+=line('☕','Cars and coffee',mt,hours(DO.meet),'meet');let miss=[];if(window.CFSOS&&CFSOS.todo().length&&spot('sos'))h+=line('🏛️','Title and plates',spot('sos'),esc(CFSOS.hours(spot('sos'))),'sos');for(const k of['w2','laundry','gym','hair',...(WH()?['clothes']:[]),'study','park','movie',...Object.keys(DO).filter(q=>DO[q].x)]){const o2=DO[k],p=spot(k);if(!p){miss.push(PL[o2.k][0].toLowerCase());continue}h+=line(PL[o2.k][1],PL[o2.k][0],p,k==='w2'?'$'+Math.round(cost(6))+' to $'+Math.round(cost(25)):(o2.$?money2(cost(o2.$)):'free')+', '+hours(o2,p),k)}
  return h+(miss.length?'<div class="dim" style="margin-top:8px">Not on the map near you: '+miss.join(', ')+'.</div>':'')+'<div class="dim" style="margin-top:8px">You can also put these on your calendar under Life.</div></div>'}
/* every button of this file */
function cmd(c,a,b,x){if(c==='go')begin(a,b,x);else if(c==='game')game();else if(c==='wnext')wnext();else if(c==='buy')buy(a);else if(c==='furn')furn(a,b);else if(c==='gear'){ui.owc=ui.owc===a?0:a;render()}else if(c==='open'){ui.owh=ui.owh===a?'':a;render()}
  else if(c==='pin'){const p=spot(a);if(!p)return;ui.pt={lat:p.lat,lng:p.lng,label:p.n};G.tab('map')}else if(c==='stop'){const q=O().act;if(q){O().act=null;finish(q,NOW());save();render()}}}
/* ---------- what the rest of the game asks ---------- */
const saleX=c=>!ok(c)?1:(dirt(c)<20?1.2:dirt(c)>60?.7:1)*(cab(c)>60?.85:1),amtX=c=>!ok(c)?1:dirt(c)<20&&cab(c)<30?1.02:dirt(c)>60||cab(c)>70?.96:1;
const theftX=c=>acc(c,'lock')?.5:1,riskX=c=>acc(c,'mount')?.96:1;
/* stolen cars mostly come back, a bit worse for it */
function found(c){if(Math.random()>=(acc(c,'tag')?.94:.85))return false;const q=offset(S.garage,R(2500,16000),R(0,360));if(c.cargo)c.cargo=null;if(!c.dead)c.at='seller';else c.at='road';c.inside=0;c.loc={lat:+q.lat.toFixed(5),lng:+q.lng.toFixed(5)};c.fuel=Math.min(c.fuel||0,R(.8,3));c.cab=100;c.dirt=Math.min(100,dirt(c)+25);const F=window.CFF;if(F){F.add(c,'win',4);if(Math.random()<.3)F.add(c,'dents',5);if(window.CFPART&&c.pl)window.CFPART.match(c)}if(c.sale)c.sale=null;if(S.loc&&S.loc.place==='car'&&S.loc.id===c.id)S.loc={lat:S.loc.lat,lng:S.loc.lng,place:'road'};
  log('Your '+carName(c.spec)+' was stolen'+(acc(c,'tag')?', and your hidden tracker showed the police where it was.':'. The police found it a day later.')+' It has a broken window and no gas to speak of. Go get it.');return true}
const rest=()=>O().hm.bed?1:.88,tire=()=>1-.0015*((S.me&&S.me.fit)||0),cozy=()=>lim(comfort(),0,20),hire=()=>{const m=me();return m?(m.hair&&NOW()-m.hair<40*D?.06:0)-(m.cl!=null&&m.cl<=0?.1:0)+(WH()?WH().hire():0):0};
/* does the character have to go to the laundromat? */
const wantWash=()=>{const m=me();return!!m&&!shared()&&!(O().hm.washer&&hookup())&&near('laundry',S.garage,16000).length>0},enough=()=>{const m=me();return!m||m.cl==null||m.cl>7};
const place=(k,key,t)=>pt(spot(EVD[k],t)),isOpen=(k,t)=>open(DO[EVD[k]],t,k==='meet'?null:spot(EVD[k],t)),auto=(w,put1,run)=>{if(window.CFSOS&&CFSOS.todo().length&&spot('sos')&&!S.me.cal.some(e=>e.k==='sos'&&e.t>NOW()))put1('sos',3,10);if(window.CFMOT&&CFMOT.todo().length&&spot('mot')&&!S.me.cal.some(e=>e.k==='mot'&&e.t>NOW()))put1('mot',5,10);if(run&&w%2===0)put1('meet',6,8.75);if(run&&w%2===1)put1('wash',0,14);if(S.me&&(S.me.fit||0)>5&&!O().hm.weights)put1('gym',2,18.5);if(w%5===3)put1('hair',6,11);if(w%2===1)put1('study',6,13);if(run&&window.CFDO)CFDO.plan(w,put1)};
window.CFOWN={take:(k,p,n)=>{money(-p,T[k][0]);got(k);toast(T[k][0]+' from '+n+'.')},EVD,T,HM,DO,PL,EVS,O,cur,tick,daily,drove,finish,cmd,carHtml,here,vHome,actHtml,saleX,amtX,theftX,riskX,found,rest,tire,cozy,hire,wantWash,enough,place,isOpen,auto,needsCar:k=>k==='wash'||k==='meet'||k==='mot',is:k=>!!EVS[k],acc,room,game,washCar,meetAt};
})();
