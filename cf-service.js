/* CARPG — Redline Digital. Maintenance: what is due, what it looks like when it is not done, and what that breaks.
   Intervals are middle-of-the-road values. The owner's manual for the exact car always wins.
   A car keeps o.sv = {item: [odometer when done, time when done, 1 if you have proof]}. Tire pressure adds [psi, temperature]. */
(function(){
const DAY=864e5,MO=30.4*DAY,gas=s=>s.fuel!=='D',auto=s=>s.trans!=='M',V=/HONDA|ACURA/i;
let now=()=>Date.now(),temp=()=>null;
/* engines that are known to use a timing belt. Every other engine is treated as having a chain */
function belt(s){const m=s.make,y=s.y,c=s.cyl,d=s.model||'';if(!gas(s))return/Volkswagen/i.test(m)&&y>=1996&&y<=2015;
  if(V.test(m))return c===6?y>=1996&&y<=2022:c===4&&(/Civic/i.test(d)?y<=2005&&s.L<1.9:/CR-V|Integra/i.test(d)?y<=2001:/Accord|Prelude|Odyssey/i.test(d)&&y<=2002);
  if(/Toyota|Lexus/i.test(m))return c===8?s.L>4.6&&s.L<4.8&&y<=2009:c===6?(s.L===3||s.L===3.3||s.L===3.4)&&y>=1994&&y<=2006:/Camry|Celica|RAV4/i.test(d)&&s.L>1.9&&s.L<2.3&&y<=2000;
  if(/Subaru/i.test(m))return c===4&&y>=1990&&y<=2010;
  if(/Volkswagen|Audi/i.test(m))return c===4&&y>=1990&&y<=2005;
  if(/Mazda/i.test(m))return/Miata|MX-5/i.test(d)&&y<=2005;
  if(/Mitsubishi/i.test(m))return/Eclipse/i.test(d)&&y<=2005;
  if(/Hyundai/i.test(m))return c===4&&/Elantra|Tiburon/i.test(d)&&y>=1996&&y<=2010;
  if(/Volvo/i.test(m))return c===5&&y>=1993&&y<=2013;
  if(/Dodge|Plymouth|Chrysler/i.test(m))return/Neon|PT Cruiser/i.test(d);
  if(/Ford/i.test(m))return/Escort/i.test(d)&&c===4;return false}
/* n name, mi and mo interval, $ parts, h book hours, k skill, cure the fault this service also fixes, b faults that skipping it causes, wx extra wear when late */
const I={
 oil:{n:'Engine oil and filter',mi:s=>s.y>=2011?7500:5000,mo:s=>s.y>=2011?12:6,$:42,h:.5,k:0,wx:.8,b:{rings:6,seized:8,turbo:6,vcover:2,vseal:3},
  sign:u=>u<.4?'The oil on the dipstick is clean and golden.':u<1?'The oil is dark but at the right level. Dark oil alone is normal.':u<1.7?'The oil is black and a little low.':'The oil is thick, black and far below the mark.',
  why:'Oil carries heat and dirt away from metal that spins thousands of times a minute. Old oil turns to sludge and the engine wears from the inside. It is the cheapest way to make an engine last.',
  how:['Warm the engine for a few minutes, then shut it off. Set the car on jack stands on level ground.','Drain the oil into a pan. Put the plug back with a new washer.','Swap the filter. Wet the new rubber seal with oil, and make sure the old seal came off with the old filter.','Fill with the grade and amount in the manual. Run it, check for leaks, then check the dipstick.','Reset the reminder. Take the old oil to a parts store. Most take it for free.']},
 air:{n:'Tire pressure',mi:()=>1e9,mo:()=>4,$:0,h:.15,k:0,wx:0,b:{tires:2},road:1,
  why:'A tire loses about 1 psi for every 10°F the air gets colder, and some more each month. Low tires run hot, wear at the edges and use more fuel, about 0.2% for each psi.',
  how:['Check when the tires are cold, before you drive.','Use the number on the sticker inside the driver door. The number on the tire is a maximum, not a target.','Fill to that number, check all four, and do not forget the spare.']},
 rot:{n:'Tire rotation',mi:()=>6000,mo:()=>12,$:0,h:.6,k:1,wx:0,b:{align:1},
  why:'Front and rear tires wear in different ways. Moving them around evens that out, so all four last longer.',
  how:['Loosen the lug nuts before you lift the car. Use jack stands.','Move the tires in the pattern from the manual. Tires with an arrow must stay on their side.','Tighten the nuts in a star pattern with a torque wrench. Check them again after 50 miles.','Look at the brakes while the wheels are off.']},
 tires:{n:'Tires',mi:()=>50000,mo:()=>96,cure:'tires',wx:0,b:{tires:30},
  why:'Tread moves water out of the way. New tires have about 10/32 of an inch. Wet grip fades below about 4/32, and 2/32 is the legal limit in most states. Rubber also ages, so many makers say to replace tires at 6 to 10 years.',
  how:['Read the date code: the last four digits are the week and year it was made.','Buy the size and load rating on the door sticker, all four if it is all-wheel drive.','Have them mounted and balanced, then get the alignment checked.']},
 airf:{n:'Engine air filter',mi:()=>30000,mo:()=>36,$:20,h:.2,k:0,wx:.08,b:{maf:4},road:1,
  sign:u=>u<1?'The air filter is a little gray.':'The air filter is packed with dirt and leaves.',
  why:'It keeps sand out of the engine. A clogged one costs power. On fuel-injected cars it barely changes the mileage, which surprises a lot of people.',
  how:['Open the clips on the air box.','Note which way the filter faces and wipe out the box.','Put in the new one and close every clip. A gap lets dirt past the filter.']},
 cool:{n:'Coolant',mi:s=>s.y>=2000?100000:30000,mo:s=>s.y>=2000?84:36,$:45,h:1,k:1,wx:.12,b:{rad:4,wpump:4,hose:3,hgask:3,stuck:3},
  sign:u=>u<1?'The coolant is bright and clean.':'The coolant is brown and has bits of rust in it.',
  why:'Coolant also protects against rust. When that part wears out, it eats the radiator, the water pump and the head gasket from the inside.',
  how:['Let the engine cool all the way. Never open a hot radiator.','Drain it into a pan. It is sweet and deadly to pets, so clean up every drop.','Refill with the exact type in the manual, mixed half and half with distilled water. Color does not tell you the type.','Bleed the air out and check the level again after a drive.']},
 brk:{n:'Brake fluid',mi:()=>45000,mo:()=>36,$:15,h:1,k:2,wx:0,b:{calip:4,bline:3},
  sign:u=>u<1?'The brake fluid is clear, like weak tea at most.':'The brake fluid is dark brown.',
  why:'Brake fluid pulls water out of the air. Water boils in hard braking and the pedal goes soft, and it rusts the lines and calipers from the inside.',
  how:['Use only a freshly opened bottle of the type on the cap.','Start at the wheel farthest from the pedal. Open the bleeder, let fluid out, close it before the pedal comes up.','Keep the reservoir full so no air gets in. Repeat until it runs clear.','The pedal must be firm before the car moves.']},
 atf:{n:s=>auto(s)?'Transmission fluid':'Gear oil',mi:()=>60000,mo:()=>1200,cure:'atf',wx:.1,b:{atf:6,trans:5,solen:4,deadtr:4},
  sign:(u,s)=>!auto(s)?'':u<1?'The transmission fluid is red and clean.':'The transmission fluid is brown.',
  why:'Heat ruins transmission fluid. Some makers call it lifetime fluid, but many mechanics change it around 60,000 miles anyway. A rebuild costs thousands.',
  how:['Find the exact fluid in the manual. The wrong one can ruin it.','Drain it, change the filter if it has one you can reach, and clean the magnet in the pan.','Put in the same amount that came out, then check the level at the temperature in the manual.']},
 plugs:{n:'Spark plugs',when:gas,mi:s=>s.y>=2000?100000:30000,mo:()=>1200,cure:'plugs',wx:.05,b:{plugs:12,coil:4,cat:2},
  why:'Worn plugs need more voltage, which burns out coils. A misfire sends raw fuel into the catalytic converter and destroys it. Copper plugs last about 30,000 miles, iridium ones up to about 100,000.',
  how:['Work on a cold engine. Blow the dirt out of the holes first.','Take out one plug at a time and read it. Light tan is healthy, black is rich or oily, white is too hot.','Check the gap, start the new one by hand, then use a torque wrench.']},
 batt:{n:'Battery',mi:()=>1e9,mo:()=>60,cure:'batt',wx:0,b:{batt:8,deadbatt:8},
  why:'Most last 3 to 5 years. Heat kills them and the first cold morning shows it. Test it every fall once it is 3 years old.',
  how:['Remove the negative cable first. When you put it back, negative goes on last.','Clean the clamps to bare metal.','Match the size and cold cranking amps. Some newer cars must be told they have a new battery.']},
 belt:{n:'Drive belt',mi:()=>90000,mo:()=>84,cure:'belt',wx:0,b:{belt:12,alt:1},
  sign:u=>u<1?'The drive belt has no cracks.':'The drive belt is shiny and cracked.',
  why:'One belt often turns the alternator, the water pump and the steering pump. When it breaks you lose all of them at once.',
  how:['Take a photo of the path, or find the sticker under the hood.','Turn the tensioner with a long wrench and slip the belt off.','Spin each pulley by hand. A rough one is about to fail.','Put on the new belt and check that it sits in every groove.']},
 tbelt:{n:'Timing belt',when:belt,mi:()=>90000,mo:()=>96,$:210,h:4.5,k:4,wx:0,b:{tbelt:25},
  why:'It keeps the pistons and valves in step. On many engines they hit each other when it breaks, and the engine is ruined in one second. You cannot see it, so no record means you should assume it was never done.',
  how:['Set the engine to top dead center and check every timing mark before you take anything off.','Change the tensioner, the pulleys and the water pump at the same time. The labor is the same.','Turn the engine two full turns by hand and check the marks again. Never start it before that.']}};
for(const k in I)I[k].id=k;
const F=()=>window.CFF.F,has=(o,id)=>!!id&&(o.fl||[]).some(x=>x[0]===id);
const items=s=>s.trl?[]:Object.values(I).filter(i=>!i.when||i.when(s)),name=(o,i)=>typeof i.n==='function'?i.n(o.spec):i.n;
const curer=(o,i)=>i.cure&&!(i.id==='atf'&&!auto(o.spec))?i.cure:'',base=(i,k)=>i[k]!=null?i[k]:F()[i.cure][k];
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
/* make up a believable past for a car. It has to agree with the faults the car already has.
   mode 'kept' = a car from an older save, 'proof' = comes with full records */
function ensure(o,mode){if(!o||!o.spec||o.spec.trl||o.sv||!window.CFF)return o&&o.sv;window.CFF.sync(o);const r=hash((o.fs||'')+'|sv'),t=now(),age=Math.max(.2,new Date(t).getFullYear()-o.spec.y+.3)*12*MO,rate=Math.max(o.miles,500)/age,care=mode?1:.6*Math.min(1,o.hp/Math.max(1,o.cap))+.4*r()+(o.seller&&records(o)?.3:0),sv={};
  for(const i of items(o.spec)){const mi=i.mi(o.spec),mo=i.mo(o.spec)*MO,bad=has(o,curer(o,i));let u=r()*(1.05+Math.max(0,1-care)*2.2);if(mode)u*=.8;if(i.id==='tires')u=Math.min(u,.92);else if(i.cure)u=Math.min(u,1.25);if(bad)u=1.05+r()*.5;
    let dm=u*mi,dt=dm/rate;if(dt/mo>u){dm*=u*mo/dt;dt=u*mo}sv[i.id]=[Math.round(o.miles-Math.min(o.miles,dm)),Math.round(t-Math.min(age,dt)),mode?1:0];
    if(i.id==='air'){const T=temp();sv.air=[o.miles,t,0,+(mode?35:24+r()*11).toFixed(1),T==null?60:T]}}
  o.sv=sv;return sv}
function psi(o){const a=(o.sv||{}).air;if(!a)return 35;const T=temp();return Math.max(8,a[3]-(now()-a[1])/MO-(T==null?0:(a[4]-T)/10))}
/* how used up something is: 1 means it is due now */
function used(o,id){const i=I[id],a=(o.sv||{})[id];if(!a)return 0;if(id==='air')return Math.max(0,(35-psi(o))/4);const u=Math.max((o.miles-a[0])/i.mi(o.spec),(now()-a[1])/(i.mo(o.spec)*MO));return has(o,curer(o,i))?Math.max(u,1.05):u}
/* tread left, in 32nds of an inch. Only miles wear it down */
function tread(o){const b=(o.sv||{}).mtir;if(b)return Math.round(Math.max(1,Math.min(has(o,'mtire')?2:9,7-5*(o.miles-b[0])/I.mtir.mi(o.spec))));const a=(o.sv||{}).tires;if(!a)return 8;const t=Math.max(1,10-8*(o.miles-a[0])/5e4);return Math.round(has(o,'tires')?Math.min(t,2):t)}
const eachLate=(o,f)=>{if(o.sv)for(const i of items(o.spec)){const u=used(o,i.id);f(i,u)}};
/* skipping service makes some faults far more likely, and fresh service makes them rare */
function bias(o){const m={};eachLate(o,(i,u)=>{for(const k in i.b)m[k]=(m[k]||1)*(u<1?.5+.5*u:1+i.b[k]*Math.min(2,u-1))});return m}
function wear(o){let x=1;eachLate(o,(i,u)=>{if(u>1)x+=i.wx*Math.min(2,u-1)});return x}
const flat=o=>o.sv?(tread(o)<=3?2:1)*(psi(o)<26?1.5:1):1,wet=o=>o.sv&&tread(o)<4?.82:1,mpg=o=>o.sv?1-.002*Math.min(20,Math.max(0,35-psi(o))):1;
/* miles that were just driven. Tires that are low or never rotated wear faster */
function drove(o,mi){if(!o.sv||!o.sv.tires)return;const x=(used(o,'rot')>1?.25:0)+(psi(o)<28?.25:0)+(window.CFWH?CFWH.wear(o):0);if(window.CFWH)CFWH.drove(o,mi);o.sv.tires[0]-=Math.round(mi*x)}
function done(o,id){ensure(o);if(!o.sv||!I[id])return;const T=temp();o.sv[id]=[o.miles,now(),1];if(id==='air')o.sv.air.push(35,T==null?60:T);if(id==='tires')for(const k of['air','rot'])done(o,k)}
/* a repair that includes the service */
const BY={plugs:['plugs'],dist:['plugs'],tires:['tires'],atf:['atf'],trans:['atf'],deadtr:['atf'],belt:['belt'],alt:['belt'],deadalt:['belt'],batt:['batt'],deadbatt:['batt'],tbelt:['tbelt'],hose:['cool'],rad:['cool'],wpump:['cool'],hgask:['cool','oil','plugs'],rings:['oil','cool','plugs'],seized:['oil','cool','plugs','belt','tbelt'],oilpan:['oil'],calip:['brk'],bline:['brk']};
const fixed=(o,f)=>{if(o.sv)for(const k of BY[f]||[])if(o.sv[k])done(o,k)};
/* what you can read off the car without any paperwork */
function sign(o,id){const i=I[id],a=o.sv[id],u=used(o,id);if(id==='air')return'The tires are at about '+Math.round(psi(o))+' psi. The '+(o.spec.bike?'swingarm':'door')+' sticker says 35.';
  if(id==='tires'||id==='mtir'){const d=new Date(a[1]),w=1+Math.floor((d-new Date(d.getFullYear(),0,1))/(7*DAY));return'Tread is '+tread(o)+'/32. The date code is '+String(Math.min(52,w)).padStart(2,'0')+String(d.getFullYear()%100).padStart(2,'0')+', so they are from '+d.getFullYear()+'.'}
  if(id==='batt'){const d=new Date(a[1]);return'The sticker on the battery says '+(d.getMonth()+1)+'/'+d.getFullYear()+'.'}
  return i.sign?i.sign(u,o.spec):''}
const NAGS={plugs:'You can only tell by taking one out.',tbelt:'It sits behind a cover, so you cannot see it. Without a record, assume it is due.',rot:'Uneven wear between front and rear tires is the only clue.'};
/* the paperwork: does this owner have receipts */
const records=o=>{const t=o.seller&&o.seller.type;if(!t)return!!o.rec;return hash((o.fs||'')+'|rec')()<({honest:.75,average:.4,clueless:.25}[t]||0)};
function proof(o){if(o.sv)for(const k in o.sv)if(k!=='air')o.sv[k][2]=1}
/* buyers pay a little more for a car with proof of care, and less for one that was plainly neglected */
function worth(o){if(!o.sv)return 1;const l=['oil','cool','brk','atf','plugs','tbelt'].filter(k=>o.sv[k]),g=l.filter(k=>o.sv[k][2]&&used(o,k)<1).length;return 1+.035*g/l.length-(used(o,'oil')>1.6?.03:0)}
function setup(x){now=x.now;temp=x.temp}
window.CFSV={I,BY,items,name,base,belt,curer,ensure,used,psi,tread,bias,wear,flat,wet,mpg,drove,done,fixed,sign,NAGS,records,proof,worth,setup,MO};
})();
