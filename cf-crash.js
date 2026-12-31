/* CARPG — Redline Digital. Car accidents: how it happened, whose fault it was, what to do at the scene, and the insurance after.
   Rough real numbers: 15% of drivers have no insurance. An at-fault claim adds about 45% to the price for 3 years. A car is
   totaled when the repair costs more than about 75% of what the car is worth. Injury payouts average about $28,000. */
(function(){
const D=864e5,H=36e5,YR=365*D,UP=.45,TOTAL=.75,NOINS=.154;
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],L=()=>life();
/* key: [how common, your fault, no other car, what happened, what to learn] */
const HOW={
 rear:[22,1,0,'Traffic stopped and you ran into the car in front of you.','Stay 3 seconds behind the car ahead, and twice that in rain or snow. When you hit someone from behind, it is almost always your fault.'],
 left:[10,1,0,'You turned left and a car coming the other way hit you.','A left turn has to wait for everyone coming straight. If you are not sure you have time, you do not.'],
 pull:[8,1,0,'You pulled out from a stop sign in front of a car you did not see.','Look left, right, then left again. The roof post next to the windshield can hide a whole car, so move your head.'],
 lane:[8,1,0,'You changed lanes into a car in your blind spot.','Mirrors do not show everything. Look over your shoulder every time.'],
 wall:[0,1,1,'You hit something solid at the side of the road.','Look where you want to go, not at what you are afraid of hitting. Your hands follow your eyes. If you cannot stop in time, brake hard and straight first, then steer.'],
 /* only while you drive with your own hands: what really happened there */
 ranred:[0,1,0,'You went through a red light and hit a car that had green.','Look at the light early and take your foot off the gas. If you can stop without braking hard on yellow, stop.'],
 ranstop:[0,1,0,'You did not stop at the stop sign and hit a car that was crossing.','Stop all the way behind the line, count to two, and look left, right and left again before you go.'],
 into:[0,1,0,'You ran into the side of a car that was crossing in front of you.','Cover the brake when you come to a crossing. A car already in it has to be let through, whatever the light says.'],
 head:[0,1,0,'You were on the wrong side of the road and hit a car coming at you.','The speed of both cars adds up in a crash like this. Only cross the middle when you can see it is clear all the way.'],
 park:[0,1,0,'You ran into a parked car.','Leave a door of space next to parked cars. If the owner is not there you have to leave a note with your name and number.'],
 cop:[0,1,1,'You ran into a police car.','There is no way through a road block. Stop, or turn off before you get to it. Hitting a police car is a crime of its own, on top of what they wanted you for.'],
 back:[0,1,0,'You backed into another car.','Walk around behind the car before you get in, and look over both shoulders the whole time you back up.'],
 train:[0,1,1,'You were on the railroad tracks and a train hit you.','A train needs a mile to stop. Never go onto the tracks until there is room for your whole car on the other side.'],
 slide:[6,1,1,'You came into a curve too fast, slid off the road and hit a pole.','Slow down before the curve, not in it. If the car slides, look and steer where you want to go and stay off the brake.'],
 drift:[4,1,1,'You drifted off the road and hit a guardrail.','Being tired is like being drunk. If you cannot remember the last few miles, stop and sleep.'],
 hit:[22,0,0,'You were stopped in traffic and someone ran into you from behind.','Leave room in front of you when you stop. You should see the tires of the car ahead. Then a hit does not push you into it.',.2],
 red:[8,0,0,'Someone ran a red light and hit you.','Wait a second after your light turns green and look both ways. In a red light crash both drivers often say they had green, so find a witness.',-.1],
 side:[10,0,0,'Someone pulled out of a driveway into the side of your car.','Watch the front wheels of cars waiting to pull out. They move before the car does.',.05],
 merge:[6,0,0,'Someone changed lanes into you.','Do not sit next to another car. If you cannot see the driver in their mirror, they cannot see you.',-.05]};
const HURT=[[.12,'a sore neck and back',3,900],[.4,'cracked ribs',14,3200],[.75,'a broken wrist',28,9500]];
const list=()=>L().cr||(L().cr=[]),find=id=>list().find(x=>x.id===+id),carOf=k=>S.cars.find(c=>c.id===k.car);
/* the policy: what you pay first, how much it covers for other people, and the extras */
const pol=()=>L().pol||(L().pol={ded:500,lim:0,um:0,gig:0});
const LIM=[[25000,25000],[100000,100000]];
const ded=()=>dol(pol().ded,5);
const claims=()=>(L().cl||[]).filter(x=>NOW()-x.t<3*YR);
/* what your record does to the price. A ticket from a crash you also claimed counts once */
const record=()=>{const c=claims(),now=NOW();return 1+.15*L().pts.filter(x=>now-x.t<2*YR&&!(x.w&&c.some(y=>y.id===x.w))).reduce((a,x)=>a+x.p,0)+UP*c.length};
const liabF=()=>(pol().lim?1.2:1)*(pol().um?1.07:1)*(pol().gig?1.15:1),fullF=()=>({250:1.15,500:1,1000:.85})[pol().ded]||1;
/* new drivers crash far more often for every mile. IIHS: 16 to 19 is almost 4 times drivers over 20, and 16 is the worst of it */
const ageRisk=()=>{const a=myAge();return!a||a>=25?1:a>=20?1.6:3};
const upCost=()=>{const s=S.cars.reduce((a,c)=>a+insCost(c,c.ins),0),full=S.cars.reduce((a,c)=>a+(c.ins==='full'?trueValue(c)*.024/12*fullF():0),0);return Math.round((s-full)/record()*UP*36)};
const say=t=>log(t),quiet=()=>LIFE&&LIFE.catching();
/* a crash or a deer just happened. v0: what the car was worth right before */
function start(car,e,v0,x3){const how=e.key;const deer=e.type==='deer',sev=e.wreck?2:e.strand?1:0,bad=WX[weather()].cr>1,me=LIFE&&LIFE.me(),tired=me&&LIFE.crash(NOW())>1.5;let key='deer';
  if(!deer){const BK=window.CFBIKE,bk=car.spec.bike&&BK,w=Object.keys(HOW).filter(k=>bk?/^(b_|rear|hit|red|merge|lane)/.test(k):!/^b_/.test(k)).map(k=>[k,HOW[k][0]*(k==='slide'&&bad?5:k==='drift'&&tired?6:k==='rear'&&bad?1.5:1)]);let x=Math.random()*w.reduce((a,y)=>a+y[1],0);key=w[0][0];for(const y of w){x-=y[1];if(x<=0){key=y[0];break}}if(how&&HOW[how])key=how}
  {const l=[.45,.8,1][sev],z=/^(rear|slide|wall|drift|deer|left|red|ranred|ranstop|into|head|park|cop)$/.test(key)?'f':/^(hit|back)$/.test(key)?'r':'s',b=car.bmp&&(car.fl||[]).some(x=>/^(dents|smash|frame)$/.test(x[0]))?car.bmp:car.bmp={};b[z]=Math.max(b[z]||0,l);if(z!=='s')b.s=Math.max(b.s||0,l*.4)}
  const h=HOW[key],size=clamp(newPrice0(car.spec)/INF()/35000,.6,2.5),sh=S.shift,work=sh&&sh.carId===car.id?(sh.type==='ride'||sh.type==='taxi'?'ride':/haul|long/.test(sh.type)?'':'food'):'';
  const k={id:S.nextId++,t:NOW(),car:car.id,name:carName(car.spec),key,sev,fault:deer?0:h[1],one:deer||h[2]?1:0,acv:Math.round(v0),dmg:0,ins:car.ins||'none',work,did:{},st:'scene',pol:Object.assign({},pol())};
  if(car.acc&&car.acc.cam)k.did.cam=1;if(key==='cop')k.did.cops=1;/* they are already there, and their ticket is part of the arrest */
  if(x3){k.here=1;k.at=x3.at}k.dmg=Math.round(dol(e.loss*(sev?270:260)*size*R(.85,1.2)||1500)/10)*10;if(e.wreck)k.dmg=Math.max(k.dmg,Math.round(k.acv*R(1.05,1.6)),dol(9000*size));
  if(!k.one){const o=[[1500,4500],[4000,11000],[9000,22000]][sev];k.oth={nm:x3&&x3.nm||'',car:x3&&x3.car||carName(randomSpec()),ins:Math.random()>=NOINS?1:0,dmg:Math.round(dol(R(o[0],o[1]))/10)*10,bi:0};if(k.fault&&key!=='park'&&Math.random()<[.1,.3,.55][sev])k.oth.bi=Math.round(dol(28000*R(.3,1.7)*(sev?1:.3))/100)*100;k.wit=Math.random()<.5?1:0}
  const HX=car.spec.bike&&window.CFBIKE?window.CFBIKE.hurt(sev):sev===2&&Math.random()<.45?[.75,'a broken leg',45,14500]:HURT[sev];if((!deer||car.spec.bike)&&Math.random()<HX[0]){const x=HX;k.hurt=x[1];if(window.CFBRK)CFBRK.report(x[1]);k.med=dol(x[3]*R(.7,1.4),10);k.medT=k.t+12*D;if(sev)k.did.med=1;
    if(me){const d=new Date(k.t);d.setHours(0,0,0,0);me.cal.push({id:S.nextId++,k:'off',t:d.getTime(),n:x[2]+1});me.mood=Math.max(5,me.mood-[8,20,30][sev])}}
  if(deer){k.st='open'}else{list();if(sev&&!x3)cops(k)}
  list().unshift(k);if(list().length>12)L().cr=list().filter((x,i)=>i<12||x.st!=='done');
  say(deer?'You hit a deer. If you have full coverage it can pay for this, and a deer does not raise your price.':'Accident: '+h[3]+(k.hurt?' You have '+k.hurt+'.':' You are okay.'));
  if(!x3&&!quiet()&&$('modal').style.display!=='flex')show(k.id)}
/* police come: a report, a ticket if it was you, and a look at your papers */
function cops(k){if(k.did.cops)return;k.did.cops=1;const c=carOf(k);if(k.fault&&Math.random()<.6){const f=dol(150,5);money(-f,'Ticket for causing an accident');addPts(2,'causing an accident');const p=L().pts[L().pts.length-1];if(p)p.w=k.id;k.tick=f;say('The officer gave you a ticket for the accident. '+fmt(f)+' and 2 points.')}if(c)stopCheck(c)}
/* you drove away without a word. Somebody saw the plate, more often than not */
function ran(k){if(Math.random()<(k.wit?.85:.55)){const f=dol(k.key==='park'?300:600,5);money(-f,'Ticket for leaving the scene');addPts(6,'leaving the scene of an accident');say('Somebody wrote down your plate. Leaving the scene of an accident: '+fmt(f)+' and 6 points. Their insurance will find you too.')}else say('You left the scene of an accident. Nobody has called about it.')}
/* how likely their insurance or a judge is to believe you */
const odds=k=>clamp(.45+(HOW[k.key]&&HOW[k.key][5]||0)+(k.did.cops?.2:0)+(k.did.photo?.15:0)+(k.did.cam?.3:0)+(k.did.wit?.12:0)-(k.did.sorry?.3:0),.1,.97);
/* a person on their own trades papers and takes a few pictures */
function leave(k){if(k.st!=='scene')return;k.did.info=1;if(k.did.photo==null&&k.auto)k.did.photo=Math.random()<.6?1:0;k.st='open'}
const total=k=>k.dmg>k.acv*TOTAL;
/* what your own policy pays for your car, before what you pay first */
const ownDed=k=>k.work==='ride'&&!k.pol.gig?dol(2500,5):dol(k.pol.ded,5);
const ownPays=k=>k.ins==='full'&&!(k.work==='food'&&!k.pol.gig);
const worthIt=k=>Math.max(0,(total(k)?k.acv:k.dmg)-ownDed(k));
function settle(k,amt,why,after){k.pay=Math.max(0,Math.round(amt));k.why=why;if(total(k)&&carOf(k)&&k.pay>0){k.st='total';say('The insurance says your '+k.name+' is totaled. Fixing it would cost '+fmt(k.dmg)+' and it was worth '+fmt(k.acv)+'. You have to decide what to do with it.')}else{if(k.pay>0){money(k.pay,why+', '+k.name);say(why+': '+fmt(k.pay)+' for the damage to your '+k.name+'.')}done(k,k.pay>0?'Paid '+fmt(k.pay)+'.':after||'Nothing was paid.')}}
function done(k,t){k.st='done';k.end=t;k.tEnd=NOW()}
function medPay(k){if(!k.med||k.medIn)return;const x=Math.round(k.med*(k.did.med?2.2:.5)/10)*10;k.medIn=x;money(x,'Injury payment from the accident');say('You got '+fmt(x)+' for your injury.'+(k.did.med?'':' It would have been more if a doctor had seen you right away.'))}
/* someone else's car and injuries are on you. Your policy pays up to its limits */
function theirs(k){const o=k.oth;if(!o||!k.fault||k.paidO)return;k.paidO=1;const cov=k.ins!=='none',lim=LIM[k.pol.lim?1:0].map(x=>k.work?Math.max(x,1e6):x).map(x=>dol(x)),pd=cov?Math.max(0,o.dmg-lim[1]):o.dmg,bi=cov?Math.max(0,o.bi-lim[0]):o.bi,own=Math.round(pd+bi);
  if(cov)say('Your insurance paid the other driver '+fmt(o.dmg-pd+o.bi-bi)+(o.bi?', with '+fmt(o.bi-bi)+' of it for their injuries':'')+'.');
  if(own>0){k.owe=own;due(own,cov?'Accident costs over your insurance limits':'Accident you caused with no insurance',NOW());say(cov?'The other driver\'s costs went over your limits. The last '+fmt(own)+' is on you.':'You had no insurance, so you owe the other driver '+fmt(own)+'.')}}
const claim=k=>{(L().cl=claims()).push({t:NOW(),id:k.id})};
function choose(k,x){if(k.st!=='open'&&k.st!=='denied')return;const now=NOW();
  if(x==='mine'){k.how=x;k.st='wait';k.due=now+R(5,12)*D;if(k.key!=='deer'&&k.fault&&k.ins!=='none')claim(k)}
  else if(x==='them'){k.how=x;k.st='wait';k.due=now+R(10,28)*D}
  else if(x==='um'){k.how=x;k.st='wait';k.due=now+R(8,20)*D}
  else if(x==='court'){if(!pay(dol(75,5),'Small claims court fee'))return;k.how=x;k.st='wait';k.due=now+R(30,60)*D}
  else if(x==='half'){settle(k,k.dmg<k.acv?k.dmg/2:k.acv/2,'Settlement from the other driver\'s insurance');if(k.med&&!k.medIn){k.medIn=Math.round(k.med/2);money(k.medIn,'Injury payment from the accident')}}
  else if(x==='cash'){if(!pay(k.oth.dmg,'Paid the other driver for the accident'))return;k.paidO=1;done(k,'You paid the other driver '+fmt(k.oth.dmg)+' and kept it off your insurance.')}
  else if(x==='owe'){theirs(k);done(k,'You owed the other driver '+fmt(k.owe||0)+'.')}
  else if(x==='drop')done(k,'You let it go.')}
function resolve(k){const o=k.oth||{};
  if(k.how==='mine'){theirs(k);if(ownPays(k)){const ok=!k.fault&&!k.one&&o.ins&&Math.random()<odds(k)&&k.key!=='deer';settle(k,worthIt(k),'Insurance claim','The damage was less than the '+fmt(ownDed(k))+' you pay first.');if(ok){money(ownDed(k),'Deductible back from the other driver\'s insurance');say('Your insurance got your '+fmt(ownDed(k))+' back from the other driver\'s company.')}if(!k.fault&&!k.one&&(ok||!o.ins&&k.pol.um))medPay(k)}
    else done(k,k.fault&&!k.one?'Your insurance paid the other driver. '+(k.ins==='full'?'It did not cover your car, because you were working in it.':'Liability does not cover your own car.'):'Your insurance does not cover this.')}
  else if(k.how==='them'){if(Math.random()<odds(k)){medPay(k);settle(k,total(k)?k.acv:k.dmg,'Payment from the other driver\'s insurance')}else{k.st='denied';k.no=1;k.dT=NOW();say('The other driver\'s insurance says the accident was partly your fault. They offer half.')}}
  else if(k.how==='um'){medPay(k);settle(k,Math.max(0,(total(k)?k.acv:k.dmg)-dol(250,5)),'Uninsured driver coverage')}
  else if(k.how==='court'){const win=Math.random()<clamp(odds(k)+.1,.1,.95),amt=Math.min(dol(10000),Math.min(k.dmg,k.acv)+(k.med||0));
    if(!win){say('You lost in small claims court. The judge did not have enough to go on.');done(k,'You lost in court.')}else{const got=o.ins||Math.random()<.45?amt:Math.round(amt*R(.1,.4));money(got,'Small claims court, '+k.name);say('You won in small claims court.'+(got<amt?' They do not have the money. You got '+fmt(got)+' of '+fmt(amt)+'.':' You got '+fmt(got)+'.'));done(k,'You won in court and got '+fmt(got)+'.')}}}
function tick(now){const l=L().cr;if(!l||!l.length)return;for(const k of l.slice()){
    if(k.t>now)k.t=now;if(k.st==='scene'&&now-k.t>2*H){k.auto=1;leave(k)}
    if(k.medT&&now>=k.medT){k.medT=0;due(k.med,'Hospital bill',now);say('The hospital bill came: '+fmt(k.med)+'.')}
    if(k.st==='open'&&now-k.t>30*D)choose(k,!k.oth?'drop':k.fault?(k.ins!=='none'?'mine':'owe'):k.oth.ins?'them':k.pol.um?'um':ownPays(k)?'mine':'drop');
    if(k.st==='denied'&&now-(k.dT||k.t)>30*D)choose(k,'half');
    if(k.st==='wait'&&now>=k.due)resolve(k)}}
/* ---------- on screen ---------- */
const row=(a,b)=>'<div class="row"><span>'+a+'</span><span>'+b+'</span></div>',btn=(k,x,t,g)=>'<button class="b'+(g?' g':'')+'" onclick="G.cr(\''+x+'\','+k.id+')">'+t+'</button>',p=t=>'<p>'+t+'</p>',dim=t=>'<p class="dim">'+t+'</p>';
function show(id){const k=find(id);if(!k)return;const h=HOW[k.key]||HOW.hit,o=k.oth,T=total(k);let b='<h2>'+(k.key==='deer'?'You hit a deer':k.st==='scene'?'You were in an accident':'The accident')+'</h2>'+p(k.key==='deer'?'It ran out in front of your '+esc(k.name)+'.':h[3]);
  if(k.st==='scene'){b+='<div class="card">'+row('You',k.hurt?'<span class="bad">'+k.hurt+'</span>':'okay')+row('Your '+esc(k.name),k.sev===2?'<span class="bad">wrecked</span>':k.sev?'<span class="bad">cannot be driven</span>':'damaged, still drives')+(o?row(o.nm?esc(o.nm)+' drives':'Other car',esc(o.car)):'')+(k.did.cops?row('Police','here, writing a report'):'')+'</div>'+p('<b>What do you do?</b> You have about 2 hours before everyone is gone.');
    const step=(x,t,d)=>k.did[x]?'<div class="dim">✓ '+d+'</div>':btn(k,x,t,1);if(k.did.cam)b+='<div class="dim">✓ Your dash cam recorded it.</div>';b+=k.did.call&&!k.did.cops?'<div class="dim">The police are on the way.</div>':step('cops','📞 Call the police','The police wrote a report.')+step('photo','📷 Take pictures of both cars, the plates and the road','You took pictures.')+(o&&k.key==='park'?step('info','📝 Leave a note with your name and number','You left a note under the wiper.'):o?step('info','🪪 Trade names, plates and insurance cards',k.did.info?'You have their information. '+(o.ins?'They have insurance.':'<span class="bad">Their insurance card is expired.</span>'):''):'')+(o&&k.did.look?'<div class="dim">✓ '+(k.did.wit?'A witness gave you their number.':'Nobody saw it.')+'</div>':o?btn(k,'look','👀 Look for a witness',1):'')+step('med','🩺 Get checked by a doctor','A doctor looked at you.');
    if(o&&!(k.here&&k.key==='park'))b+=k.did.said?'<div class="dim">✓ '+(k.did.sorry?'You said it was your fault.':'You told them what happened and nothing more.')+'</div>':p((k.oth.nm?esc(k.oth.nm):'The other driver')+' asks what happened.')+btn(k,'facts','Say only what happened',1)+btn(k,'sorry','Say sorry, it was my fault',1);
    b+=btn(k,'leave',k.here?'Finish up here and call the insurance':'Finish up here')+(k.here?'<button class="b g" onclick="G.close()">Back to the street</button>':'')+dim(h[4])}
  else{b+='<div class="card">'+row('Fixing your car',fmt(k.dmg))+row('What it was worth',fmt(k.acv))+(o&&k.fault?row('Fixing their car',fmt(o.dmg))+(o.bi?row('Their injuries','<span class="bad">they are hurt</span>'):''):'')+(k.med?row('Your hospital bill',fmt(k.med)):'')+row('Your insurance then',k.ins==='full'?'full coverage':k.ins==='liab'?'liability only':'<span class="bad">none</span>')+'</div>';
    if(T&&k.st!=='done')b+=p('Fixing it costs more than 75% of what the car is worth, so it is <b>totaled</b>. '+(ownPays(k)||!k.fault&&o&&(o.ins||k.pol.um)?'Insurance pays what the car was worth, not what a new one costs.':'Think hard before you put that money into it.'));
    const cost=upCost();
    if(k.st==='open'){if(o&&k.fault){b+=p('This one is on you, so you pay for their car and yours.');
        if(k.ins!=='none')b+=btn(k,'mine','Use my insurance')+dim('It pays the other driver, up to your limits. '+(ownPays(k)?'It pays about '+fmt(worthIt(k))+' for your car after the first '+fmt(ownDed(k))+'.':k.ins==='full'?'It will not pay for your car, because your policy does not cover delivery work.':'It does not pay for your car, because you only have liability.')+' Your insurance goes up about 45% for 3 years. On your cars that is about '+fmt(cost)+' in all.');
        else b+=btn(k,'owe','Face the bill: '+(o.bi?'their car and their injuries':fmt(o.dmg)))+dim('You had no insurance. What you cannot pay becomes debt.');
        if(!o.bi&&k.ins!=='none')b+=btn(k,'cash','Pay them '+fmt(o.dmg)+' myself',1)+dim((()=>{const own=ownPays(k)?worthIt(k):0,me=o.dmg+own;return'Your insurance does not go up. Paying yourself costs '+fmt(o.dmg)+(own?' and you give up '+fmt(own)+' for your car':'')+'. A claim costs about '+fmt(cost)+' in higher prices. '+(me<cost?'Paying yourself looks cheaper by about '+fmt(cost-me)+'.':'The claim looks cheaper by about '+fmt(me-cost)+'.')+' If you pay, get it in writing that this settles it.'})())}
      else if(o){b+=p('This one is on them. Your chance of being believed looks '+(odds(k)>=.8?'good':odds(k)>=.6?'fair':'poor')+' with what you collected.');
        if(o.ins)b+=btn(k,'them','Claim with their insurance')+dim('It pays everything and you pay nothing first. It takes 2 to 4 weeks, and they may argue.');else b+=p('<span class="bad">They have no insurance.</span> About 1 in 7 drivers does not.');
        if(!o.ins&&k.pol.um)b+=btn(k,'um','Use my uninsured driver coverage')+dim('This is what you bought it for.');
        if(ownPays(k))b+=btn(k,'mine','Use my own insurance',o.ins)+dim('Faster. You pay the first '+fmt(ownDed(k))+(o.ins?', and usually get it back later':'')+'. Your price does not go up.');
        if(!o.ins)b+=btn(k,'court','Take them to small claims court: '+fmt(dol(75,5)),1)+dim('1 to 2 months. You can win and still not get paid.');b+=btn(k,'drop','Let it go',1)}
      else{if(ownPays(k)&&worthIt(k)>0)b+=btn(k,'mine','Use my insurance')+dim('It pays about '+fmt(worthIt(k))+' after the first '+fmt(ownDed(k))+'. '+(k.key==='deer'?'A deer does not raise your price.':'You hit something with no other car, so it counts as your fault. Your insurance goes up about 45% for 3 years, about '+fmt(cost)+' in all.'));else b+=p(k.ins==='full'?k.work==='food'?'Your policy does not cover delivery work.':'The damage is less than the '+fmt(ownDed(k))+' you pay first, so a claim pays nothing.':'Only full coverage pays for this. Fixing it is on you.');b+=btn(k,'drop','No claim',1)}
      if(k.key!=='deer')b+=dim(h[4])}
    else if(k.st==='wait')b+=p((k.how==='court'?'Your court date is around ':'Your claim is being worked on. Expect an answer around ')+new Date(k.due).toLocaleDateString()+'.');
    else if(k.st==='denied')b+=p('Their insurance says you were partly at fault and offers half.')+btn(k,'half','Take half')+(ownPays(k)?btn(k,'mine','Use my own insurance',1):'')+btn(k,'court','Small claims court: '+fmt(dol(75,5)),1)+dim('A police report, pictures, a dash cam and a witness are what a judge looks at.');
    else if(k.st==='total'){const sal=Math.round(k.acv*.2);b+=btn(k,'give','Take '+fmt(k.pay)+' and hand over the car')+(k.pay>sal?btn(k,'keep','Keep the car and take '+fmt(k.pay-sal),1):'')+dim('If you keep it, the title says it was totaled, which is called salvage and then rebuilt. You can fix it and drive it, but it will always sell for less.'+(carOf(k)&&loanOn(carOf(k))?' The bank gets its money first. If you owe more than this pays, you still owe the rest.':''))}
    else b+=p('<b>'+esc(k.end||'')+'</b>')}
  modal(b+(k.st==='scene'?'':'<button class="b g" onclick="G.close()">Close</button>'))}
function cmd(c,id,x){if(c==='pol'){const q=pol();if(id==='ded')q.ded=+x;else q[id]=q[id]?0:1;save();render();return}const k=find(id);if(!k)return;
  if(c==='show'){show(k.id);return}
  if(k.st==='scene'){if(c==='cops'){if(k.here&&window.CFWRECK){CFWRECK.call(k);G.close();save();return}cops(k)}else if(c==='photo'||c==='info')k.did[c]=1;else if(c==='look'){k.did.look=1;k.did.wit=k.wit}else if(c==='med'){k.did.med=1;if(!k.med)money(-dol(180,5),'Doctor visit after the accident')}else if(c==='facts')k.did.said=1;else if(c==='sorry'){k.did.said=1;k.did.sorry=1;if(window.CFVOICE&&CFVOICE.me)CFVOICE.me('sorry',0,{now:1})}else if(c==='leave')leave(k)}
  else if(k.st==='total'){const a=carOf(k);if(!a){money(k.pay,k.why);done(k,'Paid '+fmt(k.pay)+'.')}
    else if(c==='give'){if(S.trip&&S.trip.carId===a.id||S.race&&S.race.carId===a.id){toast('Stop driving it first.');return}money(k.pay,k.why+', '+k.name);settleLien(a);loseCar(a,'Your car was totaled.');say('The insurance took your '+k.name+' and paid '+fmt(k.pay)+'.');done(k,'Totaled. You got '+fmt(k.pay)+'.')}
    else if(c==='keep'){if(loanOn(a)){toast('The bank holds the title. Pay off the loan first.');return}const s=Math.round(k.acv*.2);money(k.pay-s,k.why+', '+k.name);if(a.title!=='none')a.title='rebuilt';say('You kept the '+k.name+' with a rebuilt title and got '+fmt(k.pay-s)+'.');done(k,'Totaled. You kept the car and got '+fmt(k.pay-s)+'.')}}
  else choose(k,c);
  save();render();show(k.id)}
const waiting=()=>(L().cr||[]).filter(k=>/scene|open|denied|total/.test(k.st));
function bank(){const q=pol(),c=claims(),chip=(on,f,v,t)=>'<button class="chip'+(on?' on':'')+'" onclick="G.cr(\'pol\',\''+f+'\','+v+')">'+t+'</button>',l=L().cr||[];
  return'<h3>Insurance and accidents</h3><div class="card"><div class="t">Your policy</div><div class="dim">Covers every car you insure. The price is on each car in your Garage.</div><div style="margin-top:6px">You pay first (deductible)</div>'+[250,500,1000].map(d=>chip(q.ded===d,'ded',d,fmt(dol(d,5)))).join('')+'<div class="dim">Only for full coverage. A higher one makes full coverage cheaper, but you need that money on the day you crash.</div>'
   +'<div style="margin-top:6px">'+chip(q.lim,'lim',0,(q.lim?'✓ ':'')+'Higher limits, +20%')+chip(q.um,'um',0,(q.um?'✓ ':'')+'Uninsured drivers, +7%')+chip(q.gig,'gig',0,(q.gig?'✓ ':'')+'Gig work, +15%')+'</div><div class="dim">'+(q.lim?'Pays up to '+fmt(dol(100000))+' for people you hurt.':'Pays up to '+fmt(dol(25000))+' for people you hurt, close to the least many states allow. One hospital stay can cost more, and the rest is on you.')+' About 1 in 7 drivers has no insurance. A normal policy does not cover your car while you deliver, and ride apps make you pay the first '+fmt(dol(2500,5))+'.</div>'
   +(c.length?'<div class="bad" style="margin-top:6px">'+c.length+' at-fault claim'+(c.length>1?'s':'')+' on your record. Your price is up until '+new Date(c[c.length-1].t+3*YR).toLocaleDateString()+'.</div>':'')+'</div>'
   +l.map(k=>'<div class="card" onclick="G.cr(\'show\','+k.id+')"><div class="row"><span class="t">'+(k.key==='deer'?'Hit a deer':k.fault?'Accident, your fault':'Accident, not your fault')+'</span><span class="'+(/scene|open|denied|total/.test(k.st)?'bad':'dim')+'">'+({scene:'at the scene',open:'your choice',wait:'waiting',denied:'your choice',total:'your choice',done:'closed'})[k.st]+'</span></div><div class="dim">'+esc(k.name)+' · '+new Date(k.t).toLocaleDateString()+(k.end?' · '+esc(k.end):'')+' ›</div></div>').join('')}
window.CFCRASH={police:cops,ran,start,tick,cmd,show,bank,waiting,record,liabF,fullF,ded,ageRisk,odds,HOW,pol};
})();
