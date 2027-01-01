/* CARPG — Redline Digital. Cars are not the only thing that breaks. Boards, bikes, scooters, toys, boats, big trucks and buses have parts that wear out,
   and so do you: ankles, wrists, ribs and legs. What breaks shows itself first, then you find the cause, then you fix it, have it fixed, or replace it.
   r.pt = {part: how worn, 1 = done}, r.bk = {part: when it broke}, r.wk = {k, t, by} work going on, r.pb = {part: 1} the part lies here, r.od = {part: when it comes}
   S.body = {hurt:[{k, t, d healing days, c treated, s side}], ft miles on foot today, day, kn miles your knees did}
   Lives are in miles of riding and are game estimates (short, because small rides go short ways). Prices are typical US ones (est.); under 1 = share of the new price. */
(function(){
const D=864e5,H=36e5,M=6e4,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),RO=()=>window.CFROLL,BI=()=>window.CFBIG,P=()=>window.CFPLAY,c$=n=>dol(n),say=(t,ms)=>P()&&P().on()?P().say(t,ms||6500):toast(t),snd=k=>{if(window.CFS&&CFS.play)try{CFS.play(k)}catch(e){}},pk=a=>a[Math.floor(Math.random()*a.length)];
/* name, miles it lasts, the part, a shop's labor, minutes with your own hands, what it does to the ride, what you notice, how it is done */
const tire=(l,p,s)=>['Tire',l,p,s,25,{top:.32,pull:.12},'It rides on the rim and pulls to one side.','Lever the tire off, find the nail, put a new tube or tire on.'],
 pads=(l,p,s)=>['Brakes',l,p,s,30,{brk:.22},'You squeeze the brake and hardly anything happens.','Two bolts, new pads, then set the cable.'],
 plug=['Spark plug',420,7,35,15,{acc:.5,top:.7},'It coughs and has no power.','Pull the cap, unscrew the old one, set the gap on the new one.'],
 carb=['Carburetor',1300,48,90,70,{acc:.45,top:.6},'It only runs with the choke on.','Take it off, clean every tiny hole, new gaskets.'],
 start=['Battery',1500,58,30,15,{dead:1},'You turn the key and it just clicks.','Two cables. The black one comes off first.'],
 belt=(n,p)=>[n,900,p,70,45,{dead:1},'The engine revs and nothing moves.','Side cover off, old one out, new one over both pulleys.'],
 frame=['Frame',0,.62,.12,240,{top:.4,pull:.3},'It does not go straight any more, whatever you do.','A bent frame is not repaired. Everything moves over to a new one.'],
 bear=['Bearings',260,14,12,20,{top:.5,acc:.6},'It squeals and slows down by itself.','Press the old ones out of the wheels and the new ones in.'],
 cell=(p,l)=>['Battery pack',l,p,45,40,{rng:.3,top:.65},'It says full, and a mile later it is empty.','Unplug it, slide it out, slide the new one in.'],
 motor=(p,l)=>['Motor',l,p,80,90,{dead:1},'It hums and smells hot, and does not move.','The whole motor gets replaced. Nobody rewinds these.'],
 shock=['Shocks',1100,140,90,80,{pull:.1,top:.75},'It bounces like a bed and wanders.','One bolt on top, one below, each.'],
 prop=['Propeller',500,95,60,30,{acc:.35,top:.4},'The engine screams and the boat only shakes.','Cotter pin, nut, off with it. New one on, new pin.'],
 imp=['Water pump',650,42,180,90,{dead:1},'Steam comes out and the alarm beeps. It shuts itself off.','Lower unit off, new rubber impeller in, grease the seals.'],
 fuelL=['Fuel line',800,28,60,30,{acc:.5,top:.55},'It runs, then starves, then runs again.','Cut the cracked hose off, new hose, two clamps.'],
 hullL=(p,n)=>['Hull',0,p,n,180,{top:.45,acc:.6},'There is water around your feet, and it is rising.','Grind the crack open, layers of glass and resin, sand it flat.'];
const T={
 skate:{bear,wheel:['Wheels',420,24,8,15,{top:.72,pull:.08},'They are worn to cones and it drifts to one side.','Four nuts. Swap the bearings over.'],deck:['Deck',0,42,15,20,{dead:1},'The board snapped in the middle.','Trucks off, eight bolts, new deck, new grip tape.']},
 kick:{bear,wheel:['Wheels',380,18,8,15,{top:.7},'Every crack in the sidewalk goes through your teeth.','One bolt each.'],pads:pads(500,11,12),frame},
 bike:{tire:tire(700,12,18),chain:['Chain',1100,19,15,20,{dead:1},'The pedals spin and nothing happens.','Break the old one, count the links, close the new one.'],pads:pads(600,13,20),wheel:['Wheel',0,58,25,30,{top:.55,pull:.18,brk:.7},'It wobbles and rubs with every turn.','The rim is bent. New wheel in, tire over, set the gears.'],gear:['Gears',2200,36,40,50,{acc:.6},'It jumps between gears by itself.','New cassette and cable, then turn the little screw until it is quiet.'],frame},
 ebike:{tire:tire(800,28,25),chain:['Chain',900,24,20,20,{acc:.4,top:.5},'You pedal air. Only the motor pulls.','Break the old one, count the links, close the new one.'],pads:pads(420,18,25),cell:cell(.3,2400),motor:motor(.18,4200),wheel:['Wheel',0,120,40,40,{top:.55,pull:.18},'It wobbles and rubs with every turn.','The rim is bent. New wheel in, tire over.'],frame},
 esc:{tire:tire(420,17,25),pads:pads(400,14,18),cell:cell(.34,1500),motor:motor(.24,2600),frame},
 mower:{plug,belt:belt('Drive belt',34),blade:['Blades',160,38,30,30,{acc:.8},'The lawn looks torn, not cut.','Prop it up, one bolt per blade, mind your fingers.'],start,carb,tire:tire(700,32,20)},
 cart:{cell:cell(.24,1900),motor:motor(.16,5200),pads:pads(900,45,60),tire:tire(1300,38,20)},
 kart:{plug,belt:belt('Chain',22),pads:pads(300,24,30),tire:tire(320,34,20),frame},
 dirt:{plug,belt:belt('Chain',55),tire:tire(520,74,30),pads:pads(420,29,35),shock,clutch:['Clutch',1100,96,110,80,{acc:.35},'It revs up and hardly pulls.','Oil out, side cover off, a stack of new plates in.'],carb,frame},
 quad:{plug,start,belt:belt('Drive belt',78),tire:tire(800,92,30),pads:pads(700,38,50),shock,carb,frame},
 sxs:{plug,start,belt:belt('Drive belt',120),tire:tire(900,155,35),pads:pads(800,54,70),shock,axle:['Axle',1300,165,120,80,{acc:.5,pull:.15},'A loud click in every turn, and one wheel does not pull.','Wheel off, hub off, the axle pops out with a bar.'],frame},
 snow:{plug,belt:belt('Drive belt',95),track:['Track',1400,480,260,240,{dead:1},'The track came off its wheels.','Rear suspension out, new track in, hours of swearing.'],ski:['Ski runners',500,56,40,40,{pull:.22},'It does not turn on ice any more.','Three nuts under each ski.'],start,frame},
 kayak:{paddle:['Paddle',220,62,0,1,{acc:.25,top:.35},'The blade broke off. You push water with a stick.','You buy a new one. That is the whole repair.'],hull:hullL(60,140)},
 jon:{prop,plug,fuel:fuelL,imp,hull:hullL(110,260)},ski:{plug,imp,prop:['Impeller',420,190,220,120,{acc:.35,top:.4},'It roars and barely moves. You sucked up a stone.','Pump off the back, new impeller, new wear ring.'],start,hull:hullL(180,420)},
 pont:{prop,plug,fuel:fuelL,imp,start,hull:['Tube',0,320,480,240,{top:.5,acc:.6},'One side sits lower than the other.','Out of the water, weld the dent shut, pressure test.']},
 bass:{prop,plug,fuel:fuelL,imp,start,hull:hullL(240,680)},speed:{prop,plug,fuel:fuelL,imp,start,hull:hullL(260,740)}};
const BT=['Truck tire',9000,440,190,120,{top:.4,pull:.16},'A bang, then rubber slaps against the fender.','Nobody does these at home. The new one weighs 110 pounds.'],BIGT={tire:BT,brake:['Brake shoes',14000,310,420,240,{brk:.4},'You push the pedal and it takes twice as long to stop.','Wheel off, drum off, new shoes, set the slack.'],
 air:['Air line',11000,48,160,45,{dead:1,lock:1},'A loud hiss, the pressure drops and the brakes lock by themselves.','Find the hiss with soapy water. Cut, new fitting, push it in.'],bat:['Batteries',9000,540,90,40,{dead:1},'You turn the key and it just clicks.','Four of them, 70 pounds each.'],
 turbo:['Turbocharger',42000,1750,850,420,{acc:.4,top:.75},'It smokes black and climbs hills at a walk.','Eight hot bolts, oil lines, new gaskets.'],clutch:['Clutch',30000,1150,1400,900,{acc:.3},'The engine revs and the truck thinks about it.','The transmission comes out. All of it.'],
 rad:['Radiator',26000,980,720,300,{dead:1},'White steam everywhere. The gauge is on H.','Drain it, hoses off, the old one out through the front.'],start:['Starter',16000,330,190,90,{dead:1},'One clunk, and then silence.','Two bolts and a thick cable, lying on your back.']};
const big=r=>!!(r&&r.spec&&r.spec.big),parts=r=>big(r)?BIGT:RO()&&RO().K[r.k]?T[RO().K[r.k].pk||RO().K[r.k].b||r.k]:null,price=r=>big(r)?1e5:RO().K[r.k].$,nameOf=r=>big(r)?carName(r.spec):RO().K[r.k].n,low=r=>big(r)?'the '+carName(r.spec):'the '+(RO().K[r.k].b?RO().K[r.k].n:RO().K[r.k].n.toLowerCase());
const part$=(r,k)=>{const p=parts(r)[k][2];return c$(Math.max(3,Math.round(p<=1?p*price(r):p)))},lab$=(r,k)=>{const p=parts(r)[k][3];return c$(Math.round(p<1&&p>0?p*price(r):p))};
const hs=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
/* a new one starts fresh, a used one brings its past along */
function ensure(r){if(r.pt)return r.pt;const T0=parts(r);r.pt={};let i=0;const w=cl((100-(r.hp==null?90:r.hp))/75,0,1);for(const k in T0)r.pt[k]=T0[k][1]?+(w*(.35+.75*hs(r.id||1,++i))).toFixed(3):0;r.bk=r.bk||{};for(const k in r.pt)if(r.pt[k]>.97)r.pt[k]=.97;return r.pt}
const lim=(r,k)=>.88+.3*hs((r.id||1)+(r.nr||0),k.length*7+k.charCodeAt(0));
/* all broken parts together */
function mul(r){const m={top:1,acc:1,brk:1,rng:1,pull:0,dead:0,lock:0};if(!r||r.rent)return m;if(r.bk)for(const k in r.bk){const e=(parts(r)||{})[k];if(!e)continue;const q=e[5];for(const z of['top','acc','brk','rng'])if(q[z])m[z]*=q[z];if(q.pull)m.pull+=q.pull*(hs(r.id||1,k.length)<.5?-1:1);if(q.dead)m.dead=1;if(q.lock)m.lock=1}if(r.wk)m.dead=2;return m}
function snap(r,k,quiet){const e=(parts(r)||{})[k];if(!e||r.bk&&r.bk[k])return;ensure(r);r.bk=r.bk||{};r.bk[k]=NOW();r.pt[k]=1;r.ck=0;if(!quiet){snd('bump');if(P()&&P().on())say(e[6]+' '+(big(r)?'Something broke on '+low(r)+'.':'Something is broken.')+' Stop and look at it.',8000);log(nameOf(r)+': '+e[6])}if(typeof save==='function')save()}
/* miles, x = how hard it was used */
const FR=()=>window.CFFREE&&CFFREE.on();
function drove(r,mi,x){if(FR())return;const T0=parts(r);if(!T0||r.rent||r.co||!(mi>0))return;ensure(r);for(const k in T0){const l=T0[k][1];if(!l||r.bk[k])continue;r.pt[k]+=mi*(x||1)*(1+.6*hs(r.id||2,l))/l;/* a nail does not care how old the tire is */if(r.pt[k]>=lim(r,k)||k==='tire'&&Math.random()<mi*(big(r)?.00012:.0022))snap(r,k)}}
/* v m/s into something hard */
function crash(r,v){if(FR())return;const T0=parts(r);if(!T0||r.rent||r.co)return;ensure(r);const hit=['deck','wheel','ski','axle','shock','hull','paddle','prop','track','rad','tire'].filter(k=>T0[k]&&!r.bk[k]);if(hit.length&&Math.random()<cl((v-2.5)/11,0,.85))snap(r,pk(hit));if(T0.frame&&!r.bk.frame&&v>8&&Math.random()<(v-7)/22)snap(r,'frame')}
/* ---------- what the player sees and does ---------- */
const B=(t,args,g)=>'<button class="b'+(g?' g':'')+'" onclick="G.brk('+args.map(q=>typeof q==='number'?q:'\''+q+'\'').join(',')+')">'+t+'</button>';
const find=id=>(S.rides||[]).find(r=>r.id===+id)||(S.big||[]).find(r=>r.id===+id)||null;
const with_=r=>using(r)||r.by&&!(RO().K[r.k]||{}).w||!S.loc||(()=>{const l=r.by||r.np?S.garage:r.loc;return!!l&&hav(l,S.loc)<160})();
const store=r=>typeof nearPois==='function'&&S.loc&&nearPois(S.loc,big(r)?['parts','repair','trade','dealer']:['parts','trade','store','repair','dealer'],0,220).length>0;
const word=w=>w<.35?'good':w<.65?'worn a little':w<.85?'worn':'nearly done';
const bad=r=>r.bk?Object.keys(r.bk).filter(k=>parts(r)[k]):[];
function sheet(id){const r=find(id);if(!r)return;const T0=parts(r);if(!T0)return;ensure(r);const bk=bad(r),w=r.wk;let h='<h2>'+esc(nameOf(r))+'</h2>';
  if(w){h+='<div class="card"><div class="row"><span>'+(w.by==='me'?'You are working on it':w.by==='road'?'Road service is on it':'It is in the shop')+'</span><span>'+durTxt(Math.max(0,w.t-NOW()))+' left</span></div><div class="dim">'+T0[w.k][0]+'. It cannot be used until then.</div></div>'}
  else if(!bk.length)h+='<p class="dim">Nothing is broken.'+(r.ck?'':' How long that lasts, you only know when you look closer.')+'</p>';
  else for(const k of bk){const e=T0[k];h+='<div class="say"><div class="row"><span class="t">'+(r.ck?'<span class="bad">'+e[0]+'</span>':'Something is wrong')+'</span></div><div class="dim">'+e[6]+(r.ck?'<br>'+e[7]:'')+'</div>';
    if(r.ck){const p=part$(r,k),here=with_(r),wr=no('hands'),od=r.od&&r.od[k];
      if(r.pb&&r.pb[k])h+=here?wr?'<div class="dim">You have the part, but not with that '+wr+'.</div>':B('Put it in yourself, '+e[4]+' min',['diy',r.id,k]):'<div class="dim">You have the part. Go to where it stands.</div>';
      else if(od)h+='<div class="dim">📦 The part comes in '+durTxt(Math.max(0,od-NOW()))+'.</div>';
      else h+=(store(r)?B('Buy the part here, '+fmt(p),['part',r.id,k]):'')+B('Order the part, '+fmt(p)+', here tomorrow',['order',r.id,k],store(r));
      if(e[3])h+=B((big(r)?'Call the road service, ':'Have a shop do it, ')+fmt(shop$(r,k)),['shop',r.id,k],1)}h+='</div>'}
  if(!w&&!r.ck)h+=B(bk.length?'Find out what it is':'Look it over',['look',r.id]);
  if(r.ck&&!w){h+='<h3>Everything else</h3><div class="card">';for(const k in T0)if(!r.bk[k])h+='<div class="row"><span>'+T0[k][0]+'</span><span class="'+(r.pt[k]>.85?'bad':'dim')+'">'+word(r.pt[k])+'</span></div>';h+='</div>'}
  const K=RO()&&RO().K[r.k];if(!big(r)&&r.bk.frame&&r.ck)h+='<p class="dim">With a bent frame, a different one is often the better deal. Parts from this one are worth a little.</p>'+B('Sell it for parts, '+fmt(scrap(r)),['scrap',r.id],1);
  modal(h+'<button class="b g" onclick="G.close()">Close</button>')}
const shop$=(r,k)=>Math.round((r.pb&&r.pb[k]?0:part$(r,k)*1.35)+lab$(r,k)+(big(r)?c$(150):0)),scrap=r=>Math.max(c$(3),Math.round(c$(price(r))*.08));
function cmd(a,id,k){if(a==='doc'){treat(id);return}if(a==='body'){bodySheet();return}const r=find(id);if(!r)return;if(a==='sheet'){sheet(id);return}const e=k&&parts(r)[k];
  if(a==='tow'){const me=P()&&P().pos(),q=me&&using(r)&&window.CFSEA&&CFSEA.shore(me);if(!q){toast('No shore anywhere near.');return}if(!pay(c$(180),'Towed in by a boat tow service'))return;me.x=q[0];me.z=q[1];me.v=0;RO().cmd('off');r.by=1;r.loc=null;G.close();say('A tow boat pulled you in and brought '+low(r)+' home. '+fmt(c$(180))+'.',7000);save();render();return}
  if(a==='look'){if(!with_(r)){toast('You have to be next to it for that.');return}r.ck=NOW();snd('click');if(S.me&&S.me.en)S.me.en=Math.max(3,S.me.en-1)}
  else if(a==='part'){if(!store(r)||!pay(part$(r,k),e[0]+' for '+low(r)))return;(r.pb=r.pb||{})[k]=1}
  else if(a==='order'){if(!pay(part$(r,k),e[0]+' for '+low(r)))return;(r.od=r.od||{})[k]=NOW()+D;toast('Ordered. It comes tomorrow.')}
  else if(a==='diy'){if(r.wk||!(r.pb&&r.pb[k]))return;if(using(r)){toast('Get off first.');return}delete r.pb[k];r.wk={k,by:'me',t:NOW()+e[4]*M};snd('wrench');if(S.me&&S.me.en)S.me.en=Math.max(4,S.me.en-e[4]/18);if(window.CFWHO&&CFWHO.wrenched)CFWHO.wrenched(e[4]/60)}
  else if(a==='shop'){if(r.wk)return;if(!pay(shop$(r,k),e[0]+', '+low(r)))return;if(r.pb)delete r.pb[k];r.wk={k,by:big(r)?'road':'shop',t:NOW()+(big(r)?1.2*H+e[4]*M:e[3]<20?2*H:5*H)};toast(big(r)?'They are on the way.':'The shop has it. You get it back when it is done.')}
  else if(a==='scrap'){if(using(r)){toast('Get off first.');return}money(scrap(r),'Sold '+nameOf(r).toLowerCase()+' for parts');S.rides=S.rides.filter(q=>q!==r);G.close();save();render();return}
  save();sheet(id);render()}
const using=r=>S.ctl&&(S.ctl.m===r.id||S.ctl.k==='drive'&&S.ctl.c===r.id);
/* parts arrive, work gets done, bones heal */
function tick(){if(typeof S==='undefined'||!S||!S.garage)return;const t=NOW();let ch=0;for(const r of(S.rides||[]).concat(S.big||[])){if(r.od)for(const k in r.od)if(t>=r.od[k]){delete r.od[k];(r.pb=r.pb||{})[k]=1;ch=1;log('📦 The '+parts(r)[k][0].toLowerCase()+' for '+low(r)+' is here.')}if(r.wk&&t>=r.wk.t){const w=r.wk;delete r.wk;done(r,w.k);ch=1;log((w.by==='me'?'You got it done: ':'Done: ')+'new '+parts(r)[w.k][0].toLowerCase()+' on '+low(r)+'.')}}
  const b=S.body;if(b&&b.hurt&&b.hurt.length){const n=b.hurt.length;b.hurt=b.hurt.filter(h=>{const over=t-h.t>=h.d*D*(h.c||!I[h.k].tr?1:1.7);if(over)log('🩹 Your '+I[h.k].n+(h.k==='blister'?' are':' is')+' healed'+(!h.c&&I[h.k].tr?', a little crooked. You should have seen a doctor.':'.'));return!over});if(b.hurt.length!==n)ch=1}
  if(ch){save();render()}}
function done(r,k){ensure(r);if(r.bk)delete r.bk[k];r.pt[k]=0;r.nr=(r.nr||0)+1;r.hp=Math.min(100,(r.hp||50)+(k==='frame'?35:9))}
setInterval(()=>{try{tick()}catch(e){window.CFBKERR=e}},2000);
/* ---------- you ----------
   v how fast you walk, run 0 = no running, leg/hands/ride what does not work, d days, tr treatment: [what, price], c 1 = with crutches */
const I={
 blister:{n:'blisters',v:.82,d:2,why:'Too many miles on foot in one day.'},
 bruise:{n:'bruises',v:.9,d:3},
 ankle:{n:'sprained ankle',v:.55,run:0,d:9,tr:['Urgent care: a brace and a wrap',190],leg:1},
 knee:{n:'twisted knee',v:.5,run:0,d:16,tr:['Doctor: a brace, and shots for the swelling',340],leg:1},
 legb:{n:'broken leg',v:.34,run:0,d:45,tr:['Emergency room: X-ray, a cast and crutches',3900],leg:2,crutch:1},
 wrist:{n:'broken wrist',v:1,d:32,tr:['Emergency room: X-ray and a cast',2100],hands:1},
 collar:{n:'broken collarbone',v:.85,run:0,d:38,tr:['Emergency room: a sling and pain pills',2700],hands:1},
 ribs:{n:'cracked ribs',v:.8,run:0,d:18,tr:['Emergency room: X-ray and pain pills',1300]},
 conc:{n:'concussion',v:.85,run:0,d:14,tr:['Emergency room: a scan of your head, and rest',2400],head:1,why:'Your head hit the ground.'},
 rash:{n:'road rash',v:.94,d:8,tr:['Urgent care: cleaned and wrapped',160],why:'Skin against the ground. A jacket and riding pants take that for you.'},
 worn:{n:'worn out knee',v:.6,run:0,d:1e5,tr:['Surgery: a new knee',11800],leg:1,rep:1}};
const hurts=()=>S&&S.body&&S.body.hurt||[];
function add(k,quiet){if(FR())return;if(!I[k]||hurts().some(h=>h.k===k))return;S.body=S.body||{};(S.body.hurt=S.body.hurt||[]).push({k,t:NOW(),d:I[k].d,s:Math.random()<.5?-1:1});if(S.me&&S.me.mood!=null&&k!=='blister'&&k!=='bruise')S.me.mood=Math.max(5,S.me.mood-12);log('🩹 You have '+art(k)+I[k].n+'.');save();if(!quiet)bodySheet(1)}
const art=k=>/s$/.test(I[k].n)?'':/^[aeiou]/.test(I[k].n)?'an ':'a ';
/* a fall at v m/s. g = what you wear: h helmet 0..1, j jacket, p pants, l gloves, b boots. Each one takes its own part of it */
const TAKE={wrist:['l',.55,'gloves'],collar:['j',.45,'jacket'],ribs:['j',.5,'jacket'],ankle:['b',.65,'boots'],legb:['b',.35,'boots'],knee:['p',.6,'knee armor'],rash:['j',.9,'jacket']};let savedBy='';
function fall(v,g){if(FR())return'';savedBy='';if(typeof g!=='object'||!g)g={h:g?1:0};const sev=Math.min(1,Math.max(0,v-4)/16),out=[],q=Math.random();
  /* the head, by itself */if(Math.random()<sev*.62){if(Math.random()<.88*(g.h||0))savedBy='helmet';else{add('conc',1);out.push('a concussion')}}
  const x=Math.min(.57,sev);if(q<=x*1.5){let k=x>.55?pk(['legb','collar','wrist','ribs','legb']):x>.28?pk(['wrist','ankle','knee','ribs','collar']):pk(['ankle','wrist','bruise','knee']);const t=TAKE[k];if(t&&g[t[0]]&&Math.random()<t[1]){savedBy=savedBy||t[2];k='bruise'}add(k,out.length);if(k!=='bruise'||!out.length)out.push(k==='bruise'?'some bruises':art(k)+I[k].n)}
  /* skin */if(v>6&&!(g.j&&g.p)&&Math.random()<.35+sev*.4){add('rash',1);out.push('road rash')}else if(!out.length&&Math.random()<.5&&v>5){add('bruise',1);out.push('some bruises')}
  return out.length>1?out.slice(0,-1).join(', ')+' and '+out[out.length-1]:out[0]||''}
const saved=()=>{const s=savedBy;savedBy='';return s?' Your '+s+(s==='helmet'?' cracked instead of your head.':/s$/.test(s)?' took the worst of it.':' took the worst of it.'):''};
/* the words an accident report uses */
function report(t){if(!t)return;if(/concussion|head injury/.test(t))add('conc',1);const k=/collarbone/.test(t)?'collar':/wrist/.test(t)?'wrist':/ribs/.test(t)?'ribs':/leg/.test(t)&&/brok/.test(t)?'legb':/bruise|rash|sore/.test(t)?'bruise':'';if(k){add(k,1);const h=hurts().find(h=>h.k===k);if(h)h.c=1}}
const slow=h=>{const i=I[h.k],f=cl((NOW()-h.t)/(h.d*D),0,1);return i.v+(1-i.v)*(f>.6&&!i.rep?(f-.6)/.4*.8:0)+(h.c&&!i.rep?.06:0)};
function legs(){let v=1,run=1,l=0,s=1,cr=0;for(const h of hurts()){const q=slow(h);if(q<v){v=q}if(I[h.k].run===0)run=0;if(I[h.k].leg){l=Math.max(l,1-q);s=h.s}if(I[h.k].crutch&&h.c)cr=1}return{v:Math.min(1,v),run,limp:l,s,cr}}
/* a reason why you cannot, or '' */
function no(w,stick){for(const h of hurts()){const i=I[h.k];if(w==='hands'&&i.hands)return i.n;if(w==='ride'&&(i.hands||i.head||i.leg&&h.k!=='worn'))return i.n;if(w==='drive'&&i.leg===2&&(h.s>0||stick))return i.n}return''}
function walked(mi,g){if(FR())return;if(!S||!S.garage)return;const b=S.body=S.body||{},d=Math.floor(NOW()/D);if(b.day!==d){b.day=d;b.ft=0}b.ft=(b.ft||0)+mi;b.kn=(b.kn||0)+mi*(1+.8*Math.max(0,(S.who&&S.who.w)||0));/* sprinting: one wrong step is enough, more so on snow and when you are tired */if(g&&Math.random()<mi*g*.012*(S.me&&S.me.en<35?2:1)*(typeof WX==='object'&&WX[weather()].g<.8?4:1)){add('ankle',1);say('You stepped wrong and your ankle rolled over. Take it slow.',7000)}if(b.ft>7&&Math.random()<mi*.35)add('blister',1);if(b.kn>1600&&Math.random()<mi*.004)add('worn');for(const h of hurts())if(h.k==='legb'&&!h.c)h.d+=mi*.6}
function treat(i){const h=hurts()[+i];if(!h)return;const q=I[h.k];if(!q.tr||h.c||!pay(c$(q.tr[1]),q.tr[0].split(':')[1].trim()))return;if(q.rep){S.body.hurt=hurts().filter(x=>x!==h);S.body.kn=0;add('knee',1);const n=hurts().find(x=>x.k==='knee');if(n){n.c=1;n.d=30}toast('You have a new knee. Now you have to learn to trust it.')}else{h.c=1;toast('That helps. It still needs time.')}save();bodySheet();render()}
function bodySheet(fresh){const l=hurts();let h='<h2>'+(fresh?'You got hurt':'Your body')+'</h2>';if(!l.length)h+='<p class="dim">Everything works.</p>';l.forEach((x,i)=>{const q=I[x.k],left=Math.max(0,x.d*D*(x.c||!q.tr?1:1.7)-(NOW()-x.t));h+='<div class="say"><div class="row"><span class="t">🩹 '+q.n[0].toUpperCase()+q.n.slice(1)+'</span><span class="dim">'+(q.rep?'':durTxt(left)+' to heal')+'</span></div><div class="dim">'+[q.why,q.v<1?'You walk at '+Math.round(slow(x)*100)+'% speed'+(q.run===0?' and cannot run':'')+'.':'',q.head?'No riding until it is over.':'',q.hands?'No handlebars, and no work with tools.':'',q.leg===2?(x.s>0?'It is the right leg: no driving at all.':'It is the left leg: no stick shift.'):q.leg&&!q.rep?'No bikes and no boards.':'',x.c?'Treated.':''].filter(Boolean).join(' ')+'</div>'+(q.tr&&!x.c?B(q.tr[0]+', '+fmt(c$(q.tr[1])),['doc',i]):'')+'</div>'});modal(h+'<p class="dim">Without a doctor it takes much longer. Walking on a broken leg makes it worse.</p><button class="b g" onclick="G.close()">Close</button>')}
/* the limp: the bad leg stays stiff and short, and the body leans over the good one */
function limp(p){const L=legs();if(L.limp<.08||!p||!p.A)return p;const q=Object.assign({},p,{A:p.A.slice(),B:p.B.slice()}),i=L.s>0?0:1,k=cl(L.limp*1.35,0,.85);q.A[i]*=1-k*.75;q.A[2+i]*=1-k;q.A[1-i]*=1-k*.25;q.T=(p.T||0)+.09*k+Math.max(0,p.A[i])*k*.35;q.y=(p.y||0)-Math.abs(p.A[i])*k*.05;if(L.cr){q.B=[.32,.32,.35,.35];q.o=[.2,.2];q.T=.16}return q}
/* two crutches under the arms */
let cr=null;function draw(){const me=P()&&P().on()&&P().pos(),T3=RO()&&RO().T&&RO().ready&&RO().ready()&&RO().T(),on=T3&&me&&S.ctl&&S.ctl.k==='walk'&&!RO().on()&&!RO().wading()&&legs().cr&&CF3D.port.view()!==0;if(!on){if(cr)cr.visible=false;return}const sc=CF3D.world().scene;if(!cr||cr.parent!==sc){cr=new T3.Group();const m=new T3.MeshLambertMaterial({color:0xb9bfc4}),g=new T3.MeshLambertMaterial({color:0x1c1d1f});for(const s of[1,-1]){const o=new T3.Group(),a=(w,h,d,x,y,z,q)=>{const n=new T3.Mesh(new T3.BoxGeometry(w,h,d),q);n.position.set(x,y,z);o.add(n)};a(.022,.8,.022,0,-.82,.03,m);a(.022,.8,.022,0,-.82,-.03,m);a(.03,.3,.03,0,-1.2,0,m);a(.045,.05,.2,0,-.02,0,g);a(.03,.03,.1,0,-.55,0,g);a(.05,.05,.05,0,-1.35,0,g);o.position.set(s*.27,1.36,-.04);o.userData.s=s;cr.add(o)}cr.rotation.order='YXZ';sc.add(cr)}cr.visible=true;cr.position.set(me.x,me.y!=null?me.y:CF3D.port.H(me.x,me.z),me.z);cr.rotation.y=-me.r;const v=Math.abs(me.v),ph=performance.now()/1000*4.2;for(const o of cr.children)o.rotation.x=v>.15?Math.sin(ph)*.24-.08:-.1}
/* on the work page and in the menu */
function html(){const l=hurts(),R0=(S.rides||[]).concat((S.big||[]).filter(c=>!c.co)).filter(r=>parts(r)&&(bad(r).length||r.wk));if(!l.length&&!R0.length)return'';let h='<div class="card"><div class="t">🔧 Broken</div>';if(l.length)h+='<div class="row" style="margin-top:6px"><span>🩹 You: '+l.map(x=>I[x.k].n).join(', ')+'</span><span><button class="chip" onclick="G.brk(\'body\')">Look</button></span></div>';for(const r of R0)h+='<div class="row" style="margin-top:6px"><span>'+esc(nameOf(r))+' <span class="dim">· '+(r.wk?'being fixed, '+durTxt(Math.max(0,r.wk.t-NOW())):bad(r).length+' thing'+(bad(r).length>1?'s':''))+'</span></span><span>'+chip(r)+'</span></div>';return h+'</div>'}
const chip=r=>parts(r)?'<button class="chip" onclick="G.brk(\'sheet\','+r.id+')">'+(r.wk?'In work':bad(r).length?'⚠ Broken, look':'Check it')+'</button>':'';
/* the buttons next to it, in 3D */
function btns(r){if(!r||r.rent||!parts(r))return'';return bad(r).length||r.wk?B(r.wk?'It is being fixed':'🔧 Look what is wrong',['sheet',r.id],1)+(using(r)&&(RO().K[r.k]||{}).w&&mul(r).dead?B('Call a tow boat, '+fmt(c$(180)),['tow',r.id],1):''):''}
/* you cannot use it at all: why */
const stuck=r=>{const m=mul(r);return m.dead===2?'It is being worked on.':m.dead?'It is broken. '+(parts(r)[bad(r).find(k=>parts(r)[k][5].dead)]||[])[6]:''};
window.CFBRK={saved,T,BIGT,I,mul,drove,crash,snap,ensure,done,sheet,cmd,tick,add,fall,report,legs,no,walked,limp,draw,html,chip,btns,stuck,bad,bodySheet,find,part$,shop$};
})();
