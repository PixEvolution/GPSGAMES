/* CARPG — Redline Digital. What you can tell about a car by looking, starting and driving it.
   Nobody is born knowing cars. At the start you see the outside, hear if it starts and feel if it drives. The rest is learned:
   by checking cars, by fixing them, and by finding out later what you missed.
   S.ey = {x: experience, lv: level 0 to 10, sg: {fault: 1} the signs you know by heart}
   on a car or an ad: ms = {fault: test} what was there and you did not see, vg = {test: [group]} a feeling you could not name,
   oe = {test: level you had}, ppi = 1 a mechanic went over it, ppiT = when that one is done */
(function(){
if(!window.CFF)return;
const FA=window.CFF,F=FA.F,MAX=10,MIN=6e4,rawTest=FA.test,rawLine=FA.line,rawRead=FA.read,lim=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
/* how good your eye has to be to notice each thing. Not listed: you never get it from that check alone */
const NEED={
 look:{rust:0,dents:0,paint:0,glass:0,lamp:0,smash:0,frame:0,tires:0,inter:0,hookup:0,win:1,wiper:0,cap:1,cable:1,alt:1,seized:1,align:2,belt:2,atf:3,rad:2,hose:2,vcover:2,wpump:3,vac:3,hgask:3,mcyl:3,mount:4,turbo:5,accomp:4,acleak:5,oilpan:3,exh:3,cv:3,bline:4,strut:4,ujoint:4,rmain:5,rack:5,trans:4,deadtr:4},
 start:{deadbatt:0,starter:0,deadalt:0,fpump:0,crank:0,tbelt:0,seized:0,smash:0,frame:0,hookup:0,deadtr:0,belt:0,blower:0,exh:0,accomp:0,glow:0,hgask:1,rings:1,batt:1,cable:1,dist:1,carb:1,coil:1,mount:2,plugs:2,dinj:2,vcover:2,wpump:2,vseal:3,inj:3,valve:3,vac:3,evap:3,egr:3},
 drive:{pads:0,rotor:0,trans:0,coil:0,acleak:0,align:0,absen:0,dinj:0,solen:1,calip:1,bline:1,stuck:1,hgask:1,rings:1,cv:1,hcore:1,rpads:1,rack:1,link:2,bjoint:2,strut:2,clutch:2,atf:2,plugs:2,mcyl:2,ujoint:2,turbo:2,hyb:2,stat:3,maf:3,tierod:3,bush:3,bearing:3,tires:3,fan:3,valve:3,o2:4,cat:4}};
/* where on the car it is, for things you see */
const HOOD=new Set(['cable','belt','rad','hose','vcover','wpump','vac','hgask','mcyl','turbo','accomp','acleak','seized','hookup','mount','atf']),UNDER=new Set(['oilpan','exh','cv','bline','strut','ujoint','rmain','rack','trans','deadtr']);
/* the same thing in the words of someone who does not know cars yet */
const PLAIN={start:{deadbatt:'It only clicks, and the dash lights go out.',starter:'It clicks once and nothing else happens.',deadalt:'Nothing happens at all. No lights, no sound.',fpump:'The engine turns over and over, but it never starts.',crank:'The engine turns over and over, but it never starts.',tbelt:'The engine turns over, faster than you would expect, but it never starts.',seized:'It clunks once and will not turn over.',deadtr:'The engine runs, but the car will not move.',belt:'Something squeals for a few seconds, then stops.',exh:'It is loud.',accomp:'It screeches when you turn on the A/C.',glow:'It takes a long time to start, and white smoke comes out.',hgask:'White smoke comes out of the back, and it keeps coming.',rings:'A puff of blue smoke comes out of the back.',coil:'The whole car shakes while it sits there running.',batt:'It turns over slowly before it starts.',cable:'It clicks a few times before it starts.',dist:'It takes a few tries to start.',carb:'You have to pump the gas pedal, and it stalls twice.'},
 drive:{trans:'The engine revs up, and then the car jerks forward.',coil:'A light on the dash flashes when you step on the gas.',dinj:'Black smoke comes out when you step on the gas.',acleak:'The A/C does not get cold.',absen:'There is a yellow ABS light on the dash.',rotor:'The brakes grind and you feel it in your foot.',solen:'It jerks when it changes gear.',calip:'It pulls to one side when you brake.',bline:'The brake pedal feels soft.',stuck:'The temperature needle climbs fast.',hgask:'The temperature needle goes into the red.',rings:'You see blue smoke in the mirror when you step on the gas.',cv:'It clicks when you turn sharply.',hcore:'The windows fog up and it smells sweet inside.',rpads:'Something scrapes in the back when you brake.',rack:'The steering groans and gets heavy when you park.'},
 look:{alt:'There is a red battery light on the dash.',cable:'There is white and green crust on the battery.',seized:'You pull the dipstick. There is nothing on it.',tires:'The tires look smooth. There is not much tread.',frame:'The doors do not line up with the body.',hookup:'The engine is sitting there with nothing connected to it.'}};
/* a feeling with no name to it, when you are close to being able to tell */
const VAGUE={look:'Something in there does not look right to you, but you cannot say what.',start:'It does not sound quite even. You do not know what this car is supposed to sound like.',
 drive:{brake:'The brakes feel a little strange. You are not sure what is normal.',front:'The front end feels a little loose. It could be nothing.',hum:'There is a hum at speed. It might just be the road.',drive:'It feels a little odd when it changes speed.',hot:'You are not sure where the temperature needle is supposed to sit.','':'Something feels a bit off, but you cannot put a finger on it.'}};
const EMPTY={x:0,lv:0,sg:{}},ey=()=>S.ey||EMPTY,lvAt=x=>{let l=0;while(l<MAX&&x>=12*(l+1)*(l+1))l++;return l};
/* fixing cars trains the eye as well, about half as fast */
const lv=()=>Math.max(ey().lv,Math.floor((S.skill||0)/2)),knows=id=>!!(ey().sg[id]||(S.lrn||{})[id]);
/* on your own car you have all the time in the world and the repair book next to you */
const lvFor=o=>o&&o.at!=null?Math.min(MAX,lv()+2):Math.min(MAX,lv()+(o&&o.tx?1:0));
const sees=(o,id,k,l)=>{if(o.ppi)return true;const n=(NEED[k]||{})[id];return n==null?F[id].by===k&&l>=6||k==='look'&&id!=='clutch'&&l>=6:l>=n||knows(id)&&l>=n-3};
function gain(n,quiet){if(!S.ey)migrate();const e=ey();if(e.lv>=MAX)return;e.x+=n;const l=lvAt(e.x);if(l>e.lv){e.lv=l;if(!quiet)log('👁 You are getting better at checking cars: level '+l+'. '+news(l))}}
const NEWS={1:'You know how to lift a hood now: the dipstick, the battery, the coolant.',2:'You can tell a tired belt, a leaking hose and a slipping clutch.',3:'You get down and look underneath now, and you can guess what a noise means.',4:'Brake lines, struts and driveshafts make sense to you now.',5:'You can tell which seal an oil leak comes from.',6:'You hardly miss a sign anymore.'};
const news=l=>NEWS[l]||'Your guesses about the overall shape of a car get closer.';
let raw=false;
/* a mechanic with the car on a lift, a shop, a full list: nothing is left out */
const all=f=>{const p=raw;raw=true;try{return f()}finally{raw=p}};
FA.test=(o,k)=>{if(!NEED[k]||raw||!o||!o.spec||o.spec.trl)return after(o,k,rawTest(o,k));
  const had=(o.ob&&o.ob[k])||[],l=lvFor(o),full=rawTest(o,k),got=full.filter(id=>had.includes(id)||sees(o,id,k,l)),miss=full.filter(id=>!got.includes(id));
  o.ob[k]=got;(o.oe=o.oe||{})[k]=l;o.ms=o.ms||{};for(const id of miss)if(!o.ms[id])o.ms[id]=k;
  /* close, but no name for it. New people also worry about things that are fine */
  const v=[];for(const id of miss){const n=NEED[k][id];if(n!=null&&n-l<=2&&k!=='look'){const t=F[id].t;v.push(k==='drive'&&VAGUE.drive[t]?t:'')}}
  if(!v.length&&!miss.length&&l<3&&k==='drive'&&!o.dead&&hash((o.fs||'')+k)<.3)v.push(['hum','drive','hot'][Math.floor(hash((o.fs||'')+'q')*3)]);(o.vg=o.vg||{})[k]=[...new Set(v)].slice(0,2);
  return after(o,k,got)};
/* can you judge this part with that check? The ones you do not know how to check stay unknown */
const partOk=(o,id,k)=>{if(raw||!NEED[k])return true;const l=lvFor(o),n=NEED[k][id];return sees(o,id,k,l)||l>=(n==null?3:n)};
/* what it turned out to be: that is how you learn the sign for next time */
function after(o,k,got){if(!o||!o.spec||o.spec.trl||o.at==null||typeof S==='undefined'||!S)return got;const e=ey(),les=[];for(const id of rawRead(o).sure)if(!e.sg[id]){const was=o.ms&&o.ms[id];if(Object.values(NEED).some(n=>n[id]>0)){e.sg[id]=1;gain(3);if(was)les.push(id)}if(o.ms)delete o.ms[id]}
  if(les.length)log('👁 You did not see this when you checked the '+carName(o.spec)+': '+les.slice(0,3).map(id=>F[id].n.toLowerCase()+(sign(id)?' ('+sign(id)+')':'')).join('; ')+(les.length>3?'; and '+(les.length-3)+' more':'')+'. You will know the sign next time.');return got}
const sign=id=>{const t=F[id].drive||F[id].start||F[id].look;return t?t.replace(/#/g,'3').replace(/\.$/,'').replace(/^./,c=>c.toLowerCase()):''};
FA.line=(o,id,k)=>!raw&&PLAIN[k]&&PLAIN[k][id]&&lvFor(o)<3&&!knows(id)&&!(o&&o.ppi)?PLAIN[k][id]:rawLine(o,id,k);
/* you cannot rule a thing out if you would not have noticed it */
FA.read=o=>{const r=rawRead(o);if(o.ppi||!o.oe)return r;const open=new Set();for(const k in o.ob||{})for(const id of o.ob[k])if(F[id]&&!r.sure.includes(id))open.add(F[id].t);
  for(const f of Object.values(F))if((f.by==='look'||f.by==='drive')&&o.oe[f.by]!=null&&open.has(f.t)&&f.w>0&&FA.fits(o,f)&&!r.sure.includes(f.id)&&!r.maybe.includes(f.id)&&!(o.no||[]).includes(f.id)&&(!f.dead||o.dead)&&!sees({},f.id,f.by,o.oe[f.by]))r.maybe.push(f.id);return r};
/* ---------- the outside: what anybody can see ---------- */
/* 0 to 1 for each kind of wear, from the faults the car really has, its age, and a bit of luck */
function ex(o){if(!o||!o.spec||o.spec.trl||o.hp==null)return null;FA.sync(o);const B=o.spec.bike&&window.CFBIKE,has=id=>{const q=B?B.id(o,id):id;return(o.fl||[]).some(x=>x[0]===q)},h=q=>hash((o.fs||'')+q),age=Math.max(0,NOWY()-o.spec.y),left=k=>{if(B)k=B.id(o,k);return window.CFPART&&o.pl&&o.pl[k]?Math.max(0,1-window.CFPART.left(o,k)):null};
  const ru=left('rust'),pa=left('paint'),e={rust:has('rust')?.72+.28*h('r'):lim((ru!=null?ru*.42:(age-7)/42)*(.5+h('r')*.8),0,.42),dent:has('dents')?.62+.38*h('d'):lim(age/60*h('d'),0,.24),fade:has('paint')?.7+.3*h('p'):lim((pa!=null?pa*.3:(age-10)/50)*h('p'),0,.22),bald:has('tires')?1:0,crack:has('glass')?1:0,lamp:has('lamp')?1:0,exh:has('exh')?1:0,smash:has('smash')?1:0,frame:has('frame')?1:0};
  e.panel=e.dent>.6&&h('n')<.4?1:0;e.dull=e.fade>.5||e.rust>.7?1:0;e.shine=e.rust<.05&&e.dent<.1&&e.fade<.05?1:0;
  e.v=Math.round(lim(96-Math.min(20,age*.6)-e.rust*42-e.dent*28-e.fade*24-e.crack*6-e.lamp*3-e.bald*5-(has('inter')?4:0)-e.smash*70-e.frame*60,3,97));return e}
const word=v=>v<20?'a wreck':v<45?'rough':v<65?'used, but honest':v<85?'clean':'very clean';
function outside(o){const e=ex(o);if(!e)return[];if(o.spec.bike&&window.CFBIKE)return window.CFBIKE.outside(o,e);const has=id=>(o.fl||[]).some(x=>x[0]===id),l=[];
  l.push(e.fade>.5?'The paint is peeling off the roof and the hood.':e.fade>.1?'The paint has lost its shine.':'The paint shines.');
  l.push(e.rust>.6?'The metal under the doors is rusted through.':e.rust>.22?'There is rust around the wheels and along the bottom.':e.rust>.06?'A few small rust spots.':'No rust that you can see.');
  l.push(e.smash?'The front end is pushed in, and a wheel sits crooked.':e.dent>.5?'There are dents down one side'+(e.panel?', and one door is a different color':'')+'.':e.dent>.1?'A few door dings and scratches.':'The body is straight.');
  if(e.frame)l.push('The doors do not line up with the body.');if(e.crack)l.push('A long crack runs across the windshield.');if(e.lamp)l.push('A headlight and a brake light are out.');l.push(e.bald?'The tires look smooth.':'The tires have tread on them.');if(has('inter'))l.push('Through the window you see torn seats.');if(has('wiper'))l.push('The wiper blades are split.');return l}
/* ---------- the page of a car that is for sale ---------- */
const OUTS=new Set(['rust','dents','paint','glass','lamp','smash','frame','tires','inter','wiper']);
function html(o,row){FA.sync(o);for(const k of['look','start','drive'])if(o.did&&o.did[k]&&!(o.ob&&o.ob[k]))FA.test(o,k);const l=lv(),ob=o.ob||{},T=FA.TESTS,say=(id,k)=>{const t=FA.line(o,id,k);return esc(t)+(/[.!]$/.test(t)?'':'.')},li=(t,x)=>'<li><b>'+t+':</b> '+x+'</li>',vg=k=>((o.vg||{})[k]||[]).map(t=>' <span class="dim">'+(k==='drive'?VAGUE.drive[t]:VAGUE[k])+'</span>').join('');let h='<ul class="obs">';
  if(ob.look&&o.spec.bike&&window.CFBIKE)h+=window.CFBIKE.eye(ob.look,say,li,l,ex(o),o,word);
  else if(ob.look){const e=ex(o),up=ob.look.filter(id=>HOOD.has(id)),un=ob.look.filter(id=>UNDER.has(id)),el=ob.look.filter(id=>!OUTS.has(id)&&!HOOD.has(id)&&!UNDER.has(id));
    h+=li('The outside',outside(o).concat(el.map(id=>say(id,'look'))).join(' ')+' From the outside it looks <b>'+word(e.v)+'</b>.');
    h+=li('Under the hood',l<1&&!up.length?'<span class="dim">You lift the hood. It is an engine. You do not know yet what looks wrong and what does not.</span>':(up.length?up.map(id=>say(id,'look')).join(' '):'Nothing jumps out at you.')+(l<5?' <span class="dim">There may be things here you do not know to look for.</span>':''));
    h+=li('Underneath',l<3&&!un.length?'<span class="dim">You can see the ground. You would not know what to look for down there yet.</span>':(un.length?un.map(id=>say(id,'look')).join(' '):'Nothing jumps out at you.')+(l<5?' <span class="dim">You still miss things down here.</span>':''))}
  if(ob.start)h+=li('Starting it',(ob.start.length?ob.start.map(id=>say(id,'start')).join(' '):o.dead?'It does not start.':'<span class="good">It starts and runs.'+(vg('start')?'':l<3?' It sounds fine to you.':' It idles smoothly.')+'</span>')+vg('start'));
  if(ob.start&&window.CFDASH)h+=li('The dash',window.CFDASH.words(o,l));
  if(ob.drive)h+=li('Driving it',(ob.drive.length?ob.drive.map(id=>say(id,'drive')).join(' '):'<span class="good">'+(vg('drive')?'It goes, turns and stops.':l<3?'It goes, turns and stops. It feels fine to you.':'It drives straight, shifts cleanly and stops well.')+'</span>')+vg('drive'));
  if(ob.scan)h+=li('Codes',o.clr?'<span class="bad">No codes, but the self-checks have not run yet. Someone erased the codes very recently.</span>':ob.scan.length?ob.scan.map(id=>say(id,'scan')).join(' '):'<span class="good">'+esc(T.scan[4])+'</span>');
  h+='</ul>';
  /* what it could mean. You can name what you have fixed or found before; the rest you can look up */
  const r=FA.read(o);for(const t of r.tags){if(t==='body')continue;const c=r.sure.concat(r.maybe).filter(id=>F[id].t===t);if(!c.length)continue;const kn=c.filter(id=>l>=4||knows(id)||l>=2&&r.sure.includes(id)),q=c.length-kn.length;
    h+='<div class="say"><div class="t">'+(l<2&&!kn.length?'Something you noticed':FA.TAGS[t][0])+'</div>'+(l<2&&!kn.length?'<div class="dim">'+esc([].concat(...['look','start','drive'].map(k=>(ob[k]||[]).filter(id=>F[id].t===t).map(id=>FA.line(o,id,k)))).slice(0,2).join(' '))+' You do not know what causes that.</div>':'<div class="dim">'+FA.TAGS[t][1]+'</div>')+(kn.length?(r.sure.includes(kn[0])?'':'<div class="dim" style="margin-top:6px">Could be:</div>')+kn.map(id=>row(id,r.sure.includes(id))).join(''):'')+(q&&kn.length?'<div class="dim">And '+q+' other thing'+(q>1?'s':'')+' you do not know yet.</div>':'')+(q?'<button class="chip" style="margin:6px 0 0" onclick="G.book(\''+t+'\')">📖 Look it up</button>':'')+'</div>'}
  return h}
/* the line under a car for sale: how sure you can be */
function verdict(o,n,band){const l=lv();if(o.ppi)return'';if(l<2)return'<li>'+(o.did&&o.did.look?'It looks '+word(ex(o).v)+' from the outside. That says little about the engine. ':'')+'You cannot tell yet what shape it is really in.</li>';return null}
/* ---------- paying a mechanic to look before you buy ---------- */
const fee=()=>Math.round((SHOP_RATE*1.1+25)*INF()/5)*5;
function ppiHtml(l){if(l.spec.trl)return'';if(l.ppi)return'<div class="good">A mechanic went over this car. The list is complete.</div>';if(l.ppiT)return'<div class="say">🔧 The mechanic is going over it. Done around '+clock(l.ppiT)+'. You get the list by phone if you leave.</div>';if(l.ppiNo)return'<div class="bad">'+esc(l.seller.name)+' did not want a mechanic to look at it.</div>';
  return'<div class="say"><div class="t">Not sure? Pay someone who is</div><div class="dim">A mobile mechanic comes here, puts the car on stands and gives you the full list. It takes about an hour, between 8 AM and 6 PM, and '+esc(l.seller.name)+' has to agree. You learn the signs from it too.</div><button class="b g" onclick="G.ey(\'ppi\','+l.id+')">Ask for a mechanic, '+fmt(fee())+'</button></div>'}
function cmd(a,id){const l=S.listings.find(x=>x.id===id);if(a!=='ppi'||!l||l.spec.trl||l.ppi||l.ppiT||l.ppiNo)return;const dl=!!(l.deliv&&l.deliv.paid&&atHome());if(!dl&&(S.trip||S.loc.place!=='listing'||S.loc.id!==id)){toast('You have to be with the car.');return}
  const hr=new Date(NOW()).getHours();if(hr<8||hr>=18){toast('Mobile mechanics work from 8 AM to 6 PM.');return}
  if(l.seller.type==='shady'&&hash('ppi'+l.id)<.7){l.ppiNo=1;log(l.seller.name+' does not want a mechanic to look at the '+carName(l.spec)+'. "I have other people coming. Take it or leave it."');save();render();return}
  if(!pay(fee(),'Mechanic to check the '+carName(l.spec)+' before you buy'))return;l.ppiT=NOW()+(50+Math.random()*25)*MIN;l.hold=Math.max(l.hold||0,l.ppiT+90*MIN);log('A mechanic is checking the '+carName(l.spec)+'. Done around '+clock(l.ppiT)+'.');save();render()}
function full(o){all(()=>{for(const k in FA.TESTS)if(FA.canTest(o,k))FA.test(o,k)});if(o.clr)delete o.clr}
function tick(now){for(const l of S.listings||[])if(l.ppiT&&now>=l.ppiT){l.ppiT=0;l.ppi=1;l.did=l.did||{};l.did.look=l.did.start=1;if(!l.dead)l.did.drive=1;full(l);if(window.CFPART){window.CFPART.ensure(l);all(()=>{for(const k in FA.TESTS)if(FA.canTest(l,k))window.CFPART.learn(l,k)})}
    const e=ey(),n=(l.fl||[]).length,new_=[];for(const x of l.fl||[])if(!e.sg[x[0]]&&F[x[0]].w>0){e.sg[x[0]]=1;new_.push(x[0])}gain(2+Math.min(10,new_.length*2));log('🔧 The mechanic finished with the '+carName(l.spec)+': '+(n?n+' thing'+(n>1?'s':'')+' to fix, listed on the ad':'nothing wrong beyond normal wear')+'.'+(new_.length?' You watched, and learned the signs of '+new_.length+' of them.':''));toast('The mechanic is done with the '+carName(l.spec)+'.')}}
/* what goes along when you buy it */
const carry=(l,c)=>{for(const k of['ms','vg','oe','ppi'])if(l[k])c[k]=l[k];if(c.ppi){c.looked=2}};
/* experience for a check, once per car and kind of check */
const did=(o,k)=>{if(!o||o.spec.trl)return;gain({look:3,start:2,drive:3,own:4}[k]||0)};
function migrate(){if(S.ey)return;S.ey={x:0,lv:0,sg:{}};{/* a save from before this: nobody forgets what they already know */const l=Math.min(MAX,S.skill||0);S.ey.lv=l;S.ey.x=12*l*l;for(const c of S.cars||[])if(c.looked)c.looked=2}}
const can=()=>{const l=lv();return'You can judge '+(l<1?'the outside of a car, whether it starts, and what you feel on a test drive':l<3?'the outside, the easy things under the hood, and louder noises':l<5?'the outside, under the hood and most of what is underneath':'almost everything you can see, hear and feel')+'. Signs you know by heart: '+Object.keys(ey().sg).length+'.'};
const you=()=>{const e=ey(),l=e.lv,a=12*l*l,b=12*(l+1)*(l+1);return'<div style="margin-top:10px"><div class="row"><span class="t">Checking cars</span><span>Level '+l+' of '+MAX+'</span></div><div class="bar"><i style="width:'+(l>=MAX?100:lim((e.x-a)/(b-a)*100,0,100))+'%"></i></div><div class="dim" style="margin:6px 0 10px">'+can()+' You learn by looking at cars, fixing them, and finding out later what you missed.</div></div>'};
window.CFEYE={partOk,lv,lvFor,knows,sees,gain,ex,word,outside,html,verdict,ppiHtml,cmd,tick,all,full,carry,did,migrate,you,can,fee,NEED};
})();
