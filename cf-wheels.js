/* CARPG — Redline Digital. What turns the car and what it stands on: front, rear, all and four wheel drive that really pull at those wheels;
   rims and tires you can buy or trade between your own cars; lift kits, lowering springs, wheel spacers and camber.
   Everything that shows is written in spec.bf, so the side view and the 3D car always agree (cf-art.js reads it):
   L = lift in tenths of an inch (below 0: lowered), T = tires taller than stock in tenths of an inch, K = spacer in mm, C = negative camber in tenths of a degree,
   Ys Ya Ym = summer, all-terrain, mud tires, w0-w5 = rims. o.tc = the 4WD lever: 2, H or L. The game runs without this file. */
(()=>{'use strict';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),A=()=>window.CFA,shp=s=>A().shape(A().designOf(s),A().eraOf(s.y));
/* ---------- which wheels are driven ----------
   The fuel economy data lists nearly every two wheel drive car of 1984 as front-wheel drive, and a few later ones too. These are the real ones. */
const R84=/^(Alfa Romeo|Aston Martin|BMW|Bertone|Ferrari|Jaguar|Lamborghini|Lotus|Maserati|Mercedes-Benz|Pininfarina|Porsche|Rolls-Royce|Bentley|Volvo|TVR|Bill Dovell|Kenyon|Merkur|Peugeot|Avanti|Excalibur|Bitter|DeLorean)\b|Regal(?! Som)|Camaro|Caprice|Chevette|Corvette|Monte Carlo|Newport|Fifth Avenue|Conquest|Starion|Diplomat|Gran Fury|\bLTD|Mustang|Thunderbird|Town Car|Continental|Mark VII|RX-7|\bGLC Wagon|Cougar|Marquis|Capri\b|200SX|300ZX|280ZX|Cutlass Supreme|Custom Cruiser|Delta 88|LeSabre|Bonneville|Parisienne|Fiero|Firebird|Grand Prix|Pontiac 1000|T1000|Supra|Celica|Cressida|Starlet|Impulse|I-Mark/;
const RL=/^Mitsubishi Truck|Toyota Tundra|Toyota MR2|Lotus Esprit|Mercedes-Benz (S560|GLC300)/;
function fix(s){if(s.drive!=='F'||s.fx4||s.trl||s.bike)return s;const n=s.make+' '+s.model;if(s.y===1984&&/quattro|4WD/i.test(n)){s.drive='4';return s}if(s.y===1984?(R84.test(n)||/Pickup|Van|Sport Utility|Special/.test(s.cls)&&!/Caravan|Voyager|Vista|Colt|Rabbit|Rampage|Scamp/.test(n)):RL.test(n))s.drive='R';return s}
/* 4WD with a lever and a low range, 4WD that is always on and still has a low range, or all-wheel drive that does it by itself */
const PART=/pickup|^(Chevrolet|GMC) (K|V|T)\d|Blazer(?! EV)|Suburban|Tahoe|Yukon(?! Denali)|Jimmy|Ramcharger|Bronco|Trooper|\bCJ|Wrangler|Gladiator|Wagoneer|Jeep Cherokee [24]|Jeep Liberty|Commander|Montero(?! Sport AWD)|Raider|Samurai|\bSJ 410|Sidekick|Tracker|Vitara|X-90|Rocky|4Runner|Tacoma|Pathfinder(?! .*(CVT|Platinum))|Xterra|Armada|Amigo|Rodeo|Passport 4WD|Navajo|Explorer (4WD|Sport)|Expedition|Navigator|Sequoia|Durango 4WD|Dakota|Sorento|Kia Sportage 4WD|QX4|QX56|TrailBlazer 4WD|Envoy|Ascender|Axiom|Nitro|Hummer H3|Brat|Subaru (Sedan|Wagon|Hatchback|3 ?Door)|Tercel Wagon|Hilux|Ranger|Navara|Pajero|Jimny|Mahindra|FJ Cruiser/i;
const FULL=/Land Rover (?!Freelander|LR2|Range Rover Evoque|Discovery Sport)|Land Cruiser|Lexus (LX|GX)|Mercedes-Benz G\d|Hummer|Grand Cherokee|Defender|Laforza|Volga|Lada|Niva|Vanagon Syncro|Touareg|Porsche Cayenne/i;
const LY=new Map();
function layout(s){fix(s);const key=s.make+s.model+s.y+s.drive;let q=LY.get(key);if(q)return q;const n=s.make+' '+s.model,T=/Pickup|Truck/i.test(s.cls),four=s.drive==='4'||s.drive==='A';
  if(four){if(FULL.test(n))q={k:'4',full:1,low:1};else if(s.drive==='4'&&!/AWD/.test(n)&&(T&&!/Ridgeline|Maverick|Santa Cruz|Baja/.test(n)||PART.test(n)&&!(/Vitara|Sorento|Explorer/.test(n)&&s.y>=2010)))q={k:'4',part:1,low:!/Tercel/.test(n)};else q={k:'A'}}else q={k:s.drive==='F'?'F':'R'};
  /* how much of the weight stands on the front wheels */
  const mid=/MR2|Fiero|NSX|X1\/9|Boxster|Cayman|Esprit|Elise|Exige|Evora|Lamborghini (?!Urus)|McLaren|Audi R8|Ford GT(?! 350| 500)|Testarossa|F40|F50|Enzo|\b(308|328|348|355|360|458|488|F430)\b|Bugatti|Alfa Romeo 4C|DeLorean/.test(n)||/Corvette/.test(n)&&s.y>=2020,rear=/^Porsche.*(911|Carrera|Turbo(?! S? ?(Cayenne|Pan))|GT[23])|Vanagon|\bsmart\b|fortwo|Beetle/i.test(n)&&!(/Beetle/i.test(n)&&s.y>1980);
  q.w=mid?.43:rear?.39:q.k==='F'?.62:T?.58:q.k==='R'?.53:q.k==='A'?.57:.55;LY.set(key,q);return q}
const WORD={F:'front-wheel drive',R:'rear-wheel drive',A:'all-wheel drive'},words=s=>{const q=layout(s);return q.k==='4'?q.full?'full-time 4-wheel drive with low range':q.low?'4-wheel drive with 2H, 4H and 4L':'4-wheel drive with 2H and 4H':WORD[q.k]};
/* the lever. Nobody drives around in 4H on dry roads, so the AI only uses it when it is slippery */
const LEV={2:'2H',H:'4H',L:'4L'},levs=s=>{const q=layout(s);return q.k!=='4'?null:q.full?['H','L']:q.low?['2','H','L']:['2','H']},lev=c=>{const l=levs(c.spec);return l?l.includes(c.tc)?c.tc:l[0]:''};
/* which wheels pull right now */
const now=c=>{const q=layout(c.spec);return q.k==='4'?lev(c)==='2'?'R':'A':q.k};
/* in snow the engine is not the limit, the driven wheels are. a: what the weather leaves of a normal start */
function wxA(c,a){if(a>=1||!c||!c.spec||c.spec.bike||c.spec.trl)return a;const k=layout(c.spec).k,w=c.wt&&c.wt.on?.7:1;return cl(1-(1-a)*({F:.95,R:1.15,A:.5,4:.48}[k])*w,.15,1)}
const risk=(c,g)=>g<.7&&c&&c.spec&&!c.spec.bike&&!c.spec.trl&&layout(c.spec).k==='R'?1.12:1;
/* ---------- what is bolted on ---------- */
const bits=s=>{const o={L:0,T:0,K:0,C:0,Y:'',w:''};for(const q of(s.bf||'').split('.')){let m;if(m=/^([LTKC])(-?\d+)$/.exec(q))o[m[1]]=+m[2];else if(m=/^Y([sam])$/.exec(q))o.Y=m[1];else if(/^w\d$/.test(q))o.w=q}return o};
const put=(s,k,v)=>{const l=(s.bf||'').split('.').filter(q=>q&&!(k==='w'?/^w\d$/:k==='Y'?/^Y/:new RegExp('^'+k+'-?\\d')).test(q));if(v)l.push(k==='w'?v:k+v);if(l.length)s.bf=l.join('.');else delete s.bf};
const kind=s=>shp(s).kind,tall=s=>/^(pickup|truck|suv|jeep|van|pvan)$/.test(kind(s)),mid=s=>/^(cross|wagon)$/.test(kind(s))||layout(s).k==='A';
const maxT=(s,L)=>tall(s)?L>=60?50:L>=40?30:L>=20?20:10:L>=15?14:L<-15?4:L<0?7:10;
/* how tall the tires are, in inches */
const dia=(s,b)=>{const g=shp(s),k=4.95*g.z/120;return 2*(g.r*k)/.0254+(b||bits(s)).T/10};
const rim=s=>{const c=s.cls,y=s.y;if(tall(s))return y<1997?15:y<2005?16:y<2014?17:18;const big=/Large|Midsize|Two Seat|Sport Utility|Wagon/.test(c)||s.cyl>=8;return(y<1992?13:y<2001?14:y<2008?15:y<2016?16:17)+(big?1:0)};
/* the bolt pattern: how many studs, and the circle they stand on in millimeters */
function pat(s){const m=s.make,n=s.model,y=s.y,T=/Pickup/.test(s.cls)||tall(s),P=(a,b)=>a+'x'+b;
  if(/^(Honda|Acura)$/.test(m))return /Ridgeline|Pilot|MDX|Passport/.test(n)&&y>=2003?P(5,y<2005?114.3:120):/Passport/.test(n)?P(6,139.7):/Fit|CRX|Del Sol|Insight/i.test(n)&&y<2020||/Civic/.test(n)&&y<2006||/Accord|Prelude|Integra/.test(n)&&y<1998?P(4,/Accord|Prelude/.test(n)&&y>1990?114.3:100):P(5,114.3);
  if(/^(Toyota|Lexus|Scion)$/.test(m))return /Tundra|Sequoia/.test(n)&&y>=2007||/Land Cruiser|LX/.test(n)&&y>=1998?P(5,150):T&&/Tacoma|4Runner|Tundra|Sequoia|Truck|Pickup|Land Cruiser|GX|LX|Hilux/i.test(n)?/2WD/.test(n)&&y<2005?P(5,114.3):P(6,139.7):/Corolla|Yaris|Echo|Tercel|Paseo|MR2|Prius/.test(n)&&y<2009?P(4,100):/Celica|Matrix|tC/i.test(n)?P(5,100):P(5,114.3);
  if(/^(Ford|Mercury|Lincoln)$/.test(m))return /F-?150/.test(n)?y<1997?P(5,139.7):y<2004?P(5,135):P(6,135):/F-?[23]50|Excursion/.test(n)?y<1999?P(8,165.1):P(8,170):/Expedition|Navigator/.test(n)?y<2003?P(5,135):P(6,135):/Bronco(?! II)/.test(n)&&y<1997?P(5,139.7):/Bronco$|Bronco [^IS]/.test(n)&&y>2020?P(6,139.7):/Ranger/.test(n)&&y>2015?P(6,139.7):/Mustang/.test(n)&&y<1994||/Fiesta|Escort|Aspire|Festiva/.test(n)?P(4,108):/Focus|Fusion|Taurus|Escape|Edge/.test(n)&&(y>2012||/Focus|Taurus/.test(n)&&y<2008)?P(5,108):P(5,114.3);
  if(/^(Chevrolet|GMC|Cadillac|Buick|Pontiac|Oldsmobile|Hummer|Saturn|Geo)$/.test(m))return T?/2500|3500/.test(n)?P(8,y<2011?165.1:180):/S10|S15|Sonoma|Blazer 2|Jimmy 2/.test(n)&&/2WD/.test(n)||/Astro|Safari/.test(n)?P(5,120.7):/2WD/.test(n)&&y<1999?P(5,127):P(6,139.7):/Cavalier|Cobalt|Sunfire|Sonic|Spark|Metro|Prizm|Ion|S[LCW]\d/.test(n)&&!/ SS/.test(n)?P(4,100):/Camaro|Firebird|Corvette|Fiero|CTS|ATS|GTO/.test(n)?P(5,120.7):P(5,y>=2010?/Malibu|LaCrosse|Regal/.test(n)?120:115:115);
  if(/^(Dodge|Chrysler|Plymouth|Ram)$/.test(m))return /Ram|Pickup|1500|2500/.test(n)&&T?/2500|3500/.test(n)?P(8,165.1):y>=2019&&!/Classic/.test(n)?P(6,139.7):P(5,139.7):/Dakota|Durango/.test(n)?y<2004?P(6,114.3):P(5,y<2011?139.7:127):/Charger|Challenger|300|Magnum/.test(n)&&y>=2005?P(5,115):/Caravan|Voyager|Town/.test(n)?P(5,y<2008?114.3:127):/Neon|Dart/.test(n)?P(5,y<2006?100:110):P(5,114.3);
  if(m==='Jeep')return /Wrangler|Gladiator|Grand Cherokee|Commander/.test(n)&&y>=(/Wrangler/.test(n)?2007:1999)?P(5,127):/CJ|Grand Wagoneer/.test(n)?/CJ/.test(n)?P(5,139.7):P(6,139.7):P(5,114.3);
  if(m==='Subaru')return /STI/.test(n)&&y>=2005||/WRX/.test(n)&&y>=2015||y>=2015&&/Legacy|Outback|Ascent/.test(n)?P(5,114.3):y<1990?P(4,140):P(5,100);
  if(/^(Nissan|Infiniti)$/.test(m))return T?P(6,y>=2005&&!/Armada|QX56|Titan/.test(n)?114.3:139.7):/Sentra|Versa|Cube|200SX|240SX|Pulsar/.test(n)&&y<2013?P(4,/240SX|200SX/.test(n)&&y<1995?114.3:100):P(5,114.3);
  if(m==='BMW')return /318|325/.test(n)&&y<1992?P(4,100):P(5,y>=2019?112:120);if(m==='MINI')return y<2014?P(4,100):P(5,112);
  if(/^(Mercedes-Benz|Audi)$/.test(m))return m==='Audi'&&y<1996?P(4,108):P(5,112);if(m==='Volkswagen')return y<1999?P(4,100):y<2005?P(5,100):P(5,112);
  if(m==='Porsche')return P(5,130);if(/^(Volvo|Jaguar|Land Rover)$/.test(m))return P(5,m==='Land Rover'&&y>=2005?120:108);if(/^(Fiat|Suzuki|Daewoo|Daihatsu)$/.test(m))return T?P(5,139.7):P(4,m==='Fiat'?98:100);
  if(m==='Mazda')return /Miata|MX-5|323|Protege|Mazda2/.test(n)&&y<2006?P(4,100):T&&/B\d{4}/.test(n)&&/4WD/.test(n)&&y<1994?P(6,139.7):P(5,114.3);if(/^(Hyundai|Kia)$/.test(m))return /Accent|Rio|Elantra|Spectra|Sephia/.test(n)&&y<2011?P(4,100):P(5,114.3);if(m==='Mitsubishi')return /Mirage|Colt/.test(n)?P(4,100):/Montero|Truck|Raider/.test(n)?P(6,139.7):P(5,114.3);if(m==='Isuzu')return T?P(6,139.7):P(4,100);return P(T?6:5,T?139.7:114.3)}
/* ---------- what it does to the drive ---------- */
const camG=C=>C<=15?1+C*.002:C<=30?1.03:1.03-(C-30)*.0043,camL=C=>C<=15?C*.006:C<=30?.09+(C-15)*.017:.35+(C-30)*.045;
function grip(c,wet){const s=c.spec;if(s.trl||s.bike)return 1;const b=bits(s),y=c.wt&&c.wt.on?'':b.Y,snow=wet<.7,dry=wet>=.99;return(y==='s'?dry?1.07:snow?.68:1:y==='a'?snow?1.12:.98:y==='m'?snow?1.08:dry?.93:.9:1)*camG(b.C)*(b.L>0?1-.0018*b.L:1-.002*b.L)*(b.K?1.01:1)}
/* taller tires are heavier and turn slower: the engine has a harder time. A lifted car pushes more air */
const pull=c=>{if(c.spec.trl||c.spec.bike||!c.spec.bf)return 1;const b=bits(c.spec);return cl(1-.003*b.T-(b.Y==='m'?.01:0),.75,1.02)};
const mpg=c=>{if(c.spec.trl||c.spec.bike||!c.spec.bf)return 1;const b=bits(c.spec);return(1-.0014*b.L)*(1-.0022*Math.max(0,b.T))*(b.Y==='m'?.95:b.Y==='a'?.98:1)};
/* extra miles of wear on the tires for every mile, and what spacers do to the wheel bearings */
const wear=c=>{const b=bits(c.spec);return camL(b.C)+(b.Y==='m'?.6:b.Y==='s'?.5:0)};
function drove(c,mi){if(!c.spec.bf||c.spec.bike||c.spec.trl)return;const b=bits(c.spec),p=mi/60000*(b.K/25+(b.T>20?.6:0)+(b.L>=60?.4:0));if(p&&FAULT&&Math.random()<p&&!(c.fl||[]).some(x=>x[0]==='bearing'))FAULT.add(c,'bearing',3)}
/* the most the driven wheels can push, in m/s². mu: how well rubber holds here. a: how hard it is going forward now: that moves weight to the back wheels.
   st: how hard it goes when nothing slips, so that a healthy stock car on a dry road can use nearly all it has */
const OFF={'':.6,s:.42,a:.8,m:.92};
function hold(c,mu,o){const q=layout(c.spec),k=now(c),b=bits(c.spec),y=c.wt&&c.wt.on?'a':b.Y;if(o.off)mu*=OFF[y];if(o.wet<.7)mu*=.72;const h=(tall(c.spec)?.7:.54)+b.L*.00254,x=mu*h/(o.wb||2.7),g=9.81;let f=k==='A'?.97:k==='F'?q.w/(1+x):Math.min(.88,(1-q.w)/(1-Math.min(.5,x)));return Math.max(mu*g*f,o.wet<.7?0:.985*o.st*o.wet*(o.off?OFF[y]:1))}
/* ---------- the jobs ---------- */
const RIM={w0:['Plain steel wheels',240],w1:['Five-spoke wheels',620],w2:['Many-spoke wheels',760],w3:['Black off-road wheels',820],w4:['Deep-dish mesh wheels',980],w5:['Factory six-spoke wheels',560]},TY={'':['All-season tires',460,'The middle of the road: fine at everything, best at nothing.'],s:['Summer tires',640,'Grips best on warm dry roads and wears out faster. Bad in the snow.'],a:['All-terrain tires',720,'Holds on dirt, gravel and snow. A little louder, and a little less mpg.'],m:['Mud tires',880,'Digs through mud and grass. Slides sooner on pavement, burns more gas and wears fast.']};
const look=s=>{const g=shp(s);return bits(s).w||['w0','w1','w2','w3','w4','w5'].find(k=>g.f[k])||(g.look===0?'w0':/^(pickup|truck|suv|van)$/.test(g.kind)?'w5':g.look===1?'w1':'w2')};
const inch=v=>{const x=Math.round(Math.abs(v)*10)/10;return x+(x===1?' inch':' inches')},free=(c,d)=>d.id!==c.id&&!d.trailer&&!d.spec.bike&&!d.spec.trl&&d.at==='garage'&&c.at==='garage'&&d.prop===c.prop&&!d.job&&!d.lookT1&&!d.onTrl&&!d.sp&&!(d.wt&&d.wt.on)&&!(d.sale&&d.sale.buyer);
/* would the wheels of d go on c? '' or why not */
function goes(c,d){const a=dia(c.spec),b=bits(c.spec),D=dia(d.spec),t=Math.round((D-(a-b.T/10))*10);if(t>maxT(c.spec,b.L))return'They are '+inch(D-a)+' taller and would rub on the '+c.spec.model+'. It needs a lift first.';if(t<-28)return'They are too small to carry the '+c.spec.model+'.';return''}
function options(c,k,all){const s=c.spec,b=bits(s),o=[],add=(g,t,n,parts,hrs,skill,gain,x)=>o.push(Object.assign({g,t:'b_W_'+t,n,parts,hrs,skill,inside:false,gain},x)),T0=tall(s),wt=c.wt&&c.wt.on;
  const me=look(s);for(const r in RIM)if(r!==me&&(r!=='w3'||T0||mid(s))&&(r!=='w5'||T0)&&(r!=='w4'||!T0))add('wheel','w_'+r,'Rims: '+RIM[r][0].toLowerCase(),RIM[r][1]*k*(T0?1.2:1),1.2,1,'A set of four. Your tires move over.');
  if(!wt){const Ts=[...new Set([0,b.T>0?b.T:0,...(T0?[10,20,30,50]:[])])].filter(t=>t<=maxT(s,b.L)).sort((p,q)=>p-q);
    for(const y in TY)for(const t of Ts){if(t&&y!=='a'&&y!=='m'&&t!==b.T)continue;const nw=y===b.Y&&t===b.T;add('wheel','t_'+(y||'x')+'_'+t,(nw?'New ':'')+(nw?TY[y][0].toLowerCase():TY[y][0])+(t?', '+inch(t/10)+' taller':''),TY[y][1]*k*(T0?1.25:1)*(1+t*.012),1.4,1,TY[y][2]+(t?' About '+Math.round(dia(s)-b.T/10+t/10)+' inches tall.':''))}
    if(!c.sp)for(const d of all)if(free(c,d)){const n='your '+d.spec.y+' '+d.spec.model,w=goes(c,d)||goes(d,c),pa=pat(s),pb=pat(d.spec),ad=pa!==pb;if(!w)add('wheel','x_'+d.id,'Trade wheels with '+n,ad?340*k:12*k,ad?2.4:1.5,1,'Rims and tires together. '+(ad?'The bolts do not line up ('+pa+' and '+pb+'), so both cars get 1 inch adapters.':'Same bolt pattern, '+pa+'. They bolt right on.'));
      if(!w&&rim(s)===rim(d.spec))add('wheel','y_'+d.id,'Trade only the tires with '+n,95*k,2.2,2,'Both have '+rim(s)+' inch rims. The tires come off the rims, move over, and get balanced.')}}
  const ls=T0?[20,40,60]:mid(s)?[15]:[];if(kind(s)!=='van'&&kind(s)!=='pvan'||T0)for(const L of ls)if(L!==b.L)add('stance','L_'+L,'Lift kit, '+inch(L/10),(L>=60?2400:L>=40?1300:350)*k,L>=60?12:L>=40?8:3.5,L>=60?5:L>=40?4:2,(L>=40?'Room for tires up to '+inch(maxT(s,L)/10)+' taller. ':T0?'Levels it out, with room for tires up to '+inch(maxT(s,L)/10)+' taller. ':'A little more room under it. ')+'Sits higher, leans more in turns and burns more gas.',{inside:L>=60});
  for(const L of[-10,-20])if(L!==b.L&&b.T<=maxT(s,L))add('stance','L_'+L,'Lowering springs, '+inch(L/10),(L<-10?620:330)*k,5,3,'Sits lower and leans less in turns. Rides stiffer.');
  if(b.L)add('stance','L_0','Back to stock height',0,4,3,b.T>maxT(s,0)?'The tires are too tall for that. Put smaller ones on first.':'The factory springs go back in.',b.T>maxT(s,0)?{no:1}:{});
  for(const K of[25,50])if(K!==b.K)add('stance','K_'+K,'Wheel spacers, '+(K/25)+(K>25?' inches':' inch'),(K>25?190:130)*k,.8,1,'The wheels stand out wider. Hard on the wheel bearings.');
  if(b.K)add('stance','K_0','Take the spacers off',0,.7,1,'The wheels go back in under the fenders.');
  for(const C of[15,30,60])if(C!==b.C)add('stance','C_'+C,'Camber, '+(C/10)+'° in at the top',b.C?40*k:210*k,b.C?1.5:4,3,C===15?'A mild street setting: a bit more grip in turns, and the tires last nearly as long.':C===30?'A track setting: the most grip in turns, but the inside edges of the tires wear a third faster.':'For looks only. It grips worse than stock and eats a set of tires in no time.');
  if(b.C)add('stance','C_0','Camber back to stock',30*k,1.5,3,'The tires stand flat on the road again.');return o.filter(x=>!x.no)}
/* why the wheels of a car that is parked here will not trade */
function why(c,all){if(c.wt&&c.wt.on)return'Put the regular wheels back on before you change them: the winter tires are on now.';const l=[];for(const d of all)if(d.id!==c.id&&!d.trailer&&!d.spec.bike&&d.prop===c.prop&&d.at==='garage'&&c.at==='garage'){const w=!free(c,d)?'It is busy, has a flat, or is on winter tires.':goes(c,d)||goes(d,c);if(w)l.push('No trade with your '+d.spec.y+' '+d.spec.model+': '+w.charAt(0).toLowerCase()+w.slice(1))}return l.join(' ')||(all.filter(d=>!d.trailer&&!d.spec.bike).length<2?'Park another car of yours here to trade rims and tires between them.':'')}
/* the job is done */
const age=o=>o.sv&&o.sv.tires?[o.miles-o.sv.tires[0],...o.sv.tires.slice(1)]:null,bad=o=>FAULT&&(o.fl||[]).find(x=>x[0]==='tires'),toA=(o,a,f)=>{if(o.sv&&a)o.sv.tires=[o.miles-a[0],...a.slice(1)];if(!FAULT)return;const h=bad(o);if(h&&!f)o.hp=+Math.min(o.cap,o.hp+FAULT.remove(o,'tires')).toFixed(1);else if(!h&&f){FAULT.add(o,'tires',f);o.hp=+Math.max(1,o.hp-f).toFixed(1)}};
const sum=o=>{const P=window.CFPART;if(P&&P.own&&P.own(o)){P.match(o);P.sum(o)}};
function apply(c,p,api,kind){const[a,v,t]=p,s=c.spec,low=x=>x.toLowerCase();if(a==='w'){put(s,'w',v);return RIM[v][0]+' on.'}
  if(a==='t'){put(s,'Y',v==='x'?'':v);put(s,'T',+t);toA(c,null,0);if(SERV)SERV.done(c,'tires');sum(c);return TY[v==='x'?'':v][0]+' on'+(+t?', '+inch(t/10)+' taller than stock':'')+'.'}
  if(a==='x'||a==='y'){const d=api.byId(+v);if(!d||!free(Object.assign({},c,{at:'garage'}),d)||goes(c,d)||goes(d,c))return'The other car was not ready, so nothing was traded.';const e=d.spec,A0=bits(s),B0=bits(e),da=dia(s),db=dia(e),wa=look(s),wb=look(e),fa=bad(c),fb=bad(d),ta=age(c),tb=age(d),ad=pat(s)!==pat(e);
    const nT=(q,b0,D)=>{const t2=Math.round((D-(dia(q,b0)-b0.T/10))*10);put(q,'T',Math.abs(t2)<3?0:t2)};nT(s,A0,db);nT(e,B0,da);put(s,'Y',B0.Y);put(e,'Y',A0.Y);const f1=fa&&fa[1],f2=fb&&fb[1];toA(c,tb,f2);toA(d,ta,f1);sum(c);sum(d);
    if(a==='x'){put(s,'w',wb);put(e,'w',wa);if(ad){if(A0.K<25)put(s,'K',25);if(B0.K<25)put(e,'K',25)}}return(a==='x'?'Wheels':'Tires')+' traded with the '+e.y+' '+e.model+'.'}
  put(s,a,+v);let x=a==='L'?+v>0?'Lifted '+inch(v/10)+'.':+v<0?'Lowered '+inch(v/10)+'.':'Back at stock height.':a==='K'?+v?'Spacers on.':'Spacers off.':+v?'Camber set to '+(v/10)+'°.':'Camber back to stock.';
  /* new springs move the wheels. A shop lines them up, at home you cannot */
  if(a==='L'&&kind==='diy'&&FAULT&&!(c.fl||[]).some(q=>q[0]==='align')){FAULT.add(c,'align',2.5);c.hp=+Math.max(1,c.hp-2.5).toFixed(1);sum(c);x+=' It needs an alignment now: new springs move the wheels.'}return x}
/* in words. seen: only what a stranger sees from outside */
function line(s,seen){const b=bits(s),l=[];if(b.L)l.push((b.L>0?'lifted ':'lowered ')+inch(b.L/10));if(RIM[b.w])l.push(low1(RIM[b.w][0]));if(b.Y)l.push(low1(TY[b.Y][0]));if(b.T>3)l.push('tires '+inch(b.T/10)+' taller than stock');else if(b.T<-3)l.push('tires '+inch(b.T/10)+' smaller than stock');if(b.K)l.push((b.K/25)+' inch wheel spacers');if(b.C)l.push('-'+(b.C/10)+'° camber');return l.join(', ')}const low1=x=>x.toLowerCase();
const worth=s=>{if(!s.bf)return 1;const b=bits(s);return(b.L>0&&tall(s)?1+b.L*.0008:1)*(b.C>=60?.93:1)*(b.L<-15?.98:1)*(b.K?.99:1)*(b.Y==='m'?.99:1)};
/* some cars for sale already have it done */
function roll(s){if(s.trl||s.bike||s.bf||!A())return;const r=Math.random;if(tall(s)&&!/van/.test(kind(s))){if(r()>=(levs(s)?.13:.03))return;const L=r()<.5?20:r()<.75?40:60;put(s,'L',L);if(r()<.8){put(s,'T',Math.min(maxT(s,L),L));put(s,'Y',r()<.5?'m':'a')}if(r()<.45)put(s,'w','w3');if(r()<.25)put(s,'K',25)}
  else if(/^(sedan|coupe|hatch|sports|muscle|convert)$/.test(kind(s))&&r()<(s.trans==='M'?.09:.025)){put(s,'L',r()<.5?-10:-20);if(r()<.5)put(s,'w',r()<.5?'w4':'w2');if(r()<.45)put(s,'C',r()<.4?60:r()<.5?30:15);if(r()<.35)put(s,'K',25)}}
/* a line about what the drive type means, for the page of a car */
const TIP={F:'The front wheels pull and steer. Good in snow for its price, but it pushes wide if you floor it in a turn.',R:'The back wheels push. Fun and balanced, but the back can step out in the wet, and snow is hard on it.',A:'All four wheels pull by themselves when they need to. Best starts in rain and snow. It does not stop or turn any shorter.'};
const tip=s=>{const q=layout(s);return TIP[q.k]||(q.full?'All four wheels pull all the time. Low range is for crawling and steep hills.':'2H is for normal roads. Use 4H in snow, mud and gravel, and 4L to crawl. 4H on dry pavement wears the driveline.')};
window.CFWH={fix,layout,words,tip,why,levs,lev,LEV,now,wxA,risk,grip,pull,mpg,wear,drove,hold,options,apply,line,worth,roll,bits,put,pat,rim,dia,look,tall};
})();
