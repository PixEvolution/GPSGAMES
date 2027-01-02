/* CARPG — Redline Digital. Seats. Every vehicle has a known number of them, and each one is either free or somebody sits in it:
   you, another player, the owner on a test drive, or the people you drive for money.
   Seat 0 is the driver, 1 the front passenger, 2 and 3 the back (2 behind the passenger), 4 the middle of the back, 5 to 7 the third row.
   Players ride with each other through the server (tools/server/ride.go): you ask for a free seat, the driver lets you in, and the server keeps the list. */
(function(){
const cl=(v,a,b)=>v<a?a:v>b?b:v,X=()=>window.CF3D&&CF3D.port,P=()=>window.CFPLAY,V=()=>window.CF3D&&CF3D.on(),K=()=>typeof S!=='undefined'&&S&&S.ctl||null,N=()=>window.CFON?CFON.peek():null,O=()=>{const n=N();return n?n.O:{}},live=()=>{const n=N();return!!n&&n.st==='on'},send=o=>window.CFON&&CFON.tell&&CFON.tell(o);
const E=s=>String(s==null?'':s).replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';'),snd=n=>{try{if(SND&&SND.play)SND.play(n)}catch(e){}};
/* ---------- how many seats ----------
   The body style of the real car says it. Vehicles that were sold with a third row are known by name */
const R3=/\b(armada|sequoia|tahoe|suburban|yukon|expedition|excursion|navigator|escalade|pilot|passport 7|highlander|explorer(?! sport)|durango|telluride|palisade|atlas(?! cross)|ascent|cx-?9|cx-?90|pathfinder|qx ?56|qx ?60|qx ?80|jx ?35|mdx|traverse|acadia|enclave|flex|sorento|veracruz|santa fe xl|model x|x7|gl ?[345]\d\d|gls|q7|xc ?90|aspen|commander|wagoneer|grand cherokee l|tx ?\d|gx ?\d|lx ?\d|land cruiser|freestyle|taurus x|journey|discovery|lr3|lr4|outlander(?! sport)|borrego|tribeca|outlook|mkt|aviator|hummer h2|h2|trailblazer ext|envoy xl|r1s|ev9|id\.? buzz)\b/i,BIG=/\b(suburban|tahoe|yukon|expedition|excursion|navigator|sequoia|armada|sienna|odyssey|pilot|telluride|palisade|highlander)\b/i;
const mem=new Map();
function count(s){if(!s||s.trl)return 0;if(s.bike)return 2;const k=(s.y||0)+'|'+s.model+'|'+s.cls;let n=mem.get(k);if(n)return n;const c=String(s.cls||''),m=String(s.model||''),five=/\b(5|five).?pass/i.test(m);let fix=1;
  if(/two seat/i.test(c)||/cargo/i.test(c+m))n=2;else if(/van.*passenger/i.test(c)&&!/mini/i.test(c))n=8;else if(/minivan/i.test(c))n=BIG.test(m)?8:7;else if(/pickup/i.test(c)){let g=null;try{g=X()&&X().room&&X().room(s)}catch(e){}if(g){n=g.r>.6?5:2}else{fix=0;n=/crew|double|quad|4 ?door/i.test(m)?5:2}}
  else if(R3.test(m)&&!five)n=BIG.test(m)?8:7;else{let g=null;try{g=X()&&X().room&&X().room(s)}catch(e){}if(g)n=g.r<=.6?2:g.nd===2?4:5;else{fix=0;n=5}}
  if(fix)mem.set(k,n);return n}
const NAME=['Driver','Front seat','Back, passenger side','Back, driver side','Back, middle','Third row, passenger side','Third row, driver side','Third row, middle'],name=(i,n)=>n===2&&i===1?'Passenger seat':NAME[i]||'Seat '+(i+1);
/* which seats there are. A two-door with four seats has no middle in the back */
const list=n=>n<=4||n>8?[...Array(cl(n,0,8)).keys()]:n===5?[0,1,2,3,4]:n===7?[0,1,2,3,4,5,6]:[...Array(n).keys()];
/* ---------- the people the game itself puts into your car ---------- */
/* how many come along on one ride: mostly one. They have to fit */
const party=free=>{const r=Math.random();return cl(r<.6?1:r<.83?2:r<.92?3:r<.975?4:r<.99?5:6,1,Math.max(1,free))};
const ORDER=[2,3,1,4,5,6,7];
/* the vehicle you are in, if you drive it yourself or your character does */
function mineCar(){if(!S||!S.garage)return null;const k=K();if(k)return k.k==='drive'?k.td?S.listings.find(l=>l.id===k.td)||null:carById(k.c):null;const t=S.trip;if(!t||t.mode==='walk'||t.mode==='ride'||t.mode==='tow'||S.race)return null;return tripCar(t)||null}
let npcAt='',npcL=[];
function npc(){const c=S.ctl,t=S.trip,l=t&&t.mode==='test'?t.carL:c&&c.td;if(l){const s=S.listings.find(q=>q.id===l);return[{s:1,id:CFPPL.match(l*7+3,s&&s.seller&&s.seller.name),n:s&&s.seller&&s.seller.name||'The owner'}]}
  const s=S.shift;if(s&&(s.type==='ride'||s.type==='taxi')&&s.job&&s.stage==='toDrop'&&t&&t.job){const j=s.job,car=carById(s.carId),n=j.np||1,seed=Math.floor((j.pick&&j.pick.lat||1)*1e5)%9973+Math.floor((j.due||0)/1000)%997,own=of(0).map(o=>o.s),key=[seed,n,car&&car.id,own.join('')].join();if(key!==npcAt){npcAt=key;const all=list(count(car&&car.spec));npcL=ORDER.filter(i=>all.includes(i)&&!own.includes(i)).slice(0,n).map((i,q)=>({s:i,id:seed+q*131,n:'Rider'}))}return npcL}return[]}
/* players in the car of player d. 0: yours */
function of(d){const n=N();if(!n||n.st!=='on')return[];const id=d||n.my,o=[];for(const k in n.O){const q=n.O[k];if(q.d===id&&q.s>0)o.push({s:q.s,p:q,look:q.look,n:q.name})}const k=K();if(d&&k&&k.k==='ride'&&k.d===d)o.push({s:k.s,me:1,n:'You'});return o}
const bits=()=>{try{return npc().reduce((a,q)=>a|1<<q.s,0)}catch(e){return 0}};
/* how many of the people waiting for a ride still fit into this car */
const room=c=>Math.max(0,count(c&&c.spec)-1-(live()?of(0).length:0));
/* everybody in this car besides the driver, for the picture. d: 0 is your own car */
function riders(d){if(!d)return npc().concat(of(0));const o=O()[d],l=of(d).filter(q=>!q.me);if(o&&o.car&&o.car.n)for(let i=1;i<(o.car.s||0);i++)if(o.car.n>>i&1)l.push({s:i,id:o.id*7+i,n:'Passenger'});return l}
/* ---------- riding along ---------- */
const pos=()=>P()&&P().on()?P().pos():null;
/* another player at the wheel, standing still next to you */
function near(){const k=K(),m=pos();if(!k||k.k!=='walk'||!m||!live()||window.CFQR&&CFQR.on&&CFQR.on()||window.CFROLL&&CFROLL.on&&CFROLL.on())return null;let b=null;for(const q of Object.values(O())){if(q.away||q.d||!q.car||!(q.car.s>1)||!q.p||q.p.m!==2||!q.last||Math.abs(q.last.v)>2)continue;const D=Math.hypot(q.p.x-m.x,q.p.z-m.z);if(D<8&&(!b||D<b.D))b={o:q,D}}return b&&b.o}
const taken=d=>{const t=new Set([0]);if(!d){for(const q of riders(0))t.add(q.s);return t}const o=O()[d];for(const q of of(d))t.add(q.s);if(o&&o.car)for(let i=1;i<8;i++)if(o.car.n>>i&1)t.add(i);return t};
let ask=null,wants=[],hopT=0;
function pick(s){const k=K();if(k&&k.k==='ride'){if(k.s!==s&&!taken(k.d).has(s))send({t:'mv',s});return}const o=near();if(!o){toast('Walk up to the car first.');return}if(ask&&performance.now()-ask.t<2500)return;const t=taken(o.id),l=list(o.car.s).filter(i=>!t.has(i));if(s==null)s=l[0];if(s==null){toast('All seats in this car are taken.');return}if(t.has(s))return;ask={id:o.id,s,t:performance.now()};send({t:'ask',to:o.id,s});P().say('You asked '+o.name+' for a ride. '+name(s,o.car.s)+'.');draw(1)}
function let1(id,ok){const w=wants.find(q=>q.id===id);wants=wants.filter(q=>q!==w);if(w)send({t:'let',to:id,ok:!!ok});draw(1)}
/* out. While the car is moving you first ask the driver to stop. Asking again a little later gets you out in any case */
function hop(){const k=K();if(!k||k.k!=='ride')return;const o=O()[k.d],v=o&&o.last?Math.abs(o.last.v):0,t=performance.now();if(v>1.5&&!(hopT&&t-hopT>6000&&t-hopT<60000)){if(!hopT||t-hopT>60000)hopT=t;send({t:'act',to:k.d,a:{k:'stop'}});P().say('You asked '+(o?o.name:'the driver')+' to pull over.');return}hopT=0;send({t:'hop'});out()}
const kick=id=>{const o=O()[id];if(!o||o.d!==N().my)return;const m=pos();if(m&&Math.abs(m.v)>1.5){toast('Stop first.');return}send({t:'hop',to:id})};
/* the server says who sits where. d 0: on foot again */
function seat(j){const n=N(),d=Math.round(+j.d)||0,s=cl(Math.round(+j.s)||0,0,14);if(j.id===n.my){ask=null;const k=K();if(!d){if(k&&k.k==='ride')out('here');return}
    if(!k||k.k!=='walk'&&k.k!=='ride'||!O()[d]){send({t:'hop'});return}const o=O()[d];if(k.k==='ride'){k.s=s;k.d=d}else{S.ctl={k:'ride',d,s,t:NOW(),mi:0,to:0,rep:k.rep||{red:0,stop:0,over:0,hit:0,off:0}};hopT=0;snd('door');P().redo();P().say('You are in. '+o.name+' drives.');log('You got into the car of '+E(o.name)+'.')}save();draw(1);return}
  const o=n.O[j.id];if(!o)return;const was=o.d;o.d=d;o.s=s;o.q.length=0;o.p=null;wants=wants.filter(q=>q.id!==o.id);if(d===n.my&&was!==d){snd('door');P().say(o.name+' got in. '+name(s,8)+'.')}else if(was===n.my&&!d){snd('door');P().say(o.name+' got out.')}draw(1)}
function out(){const k=K(),m=pos();if(!k||k.k!=='ride')return;const sd=X()?X().side():1,u=/^(3|6)$/.test(k.s)?-1:1;S.ctl={k:'walk',c:0,to:0,t:NOW(),mi:0,rep:k.rep};if(m){m.x+=Math.cos(m.r)*1.75*sd*u;m.z+=Math.sin(m.r)*1.75*sd*u;m.v=0;m.y=null;m.st=0}snd('door');P().redo();P().say('You are out of the car.');save();draw(1)}
function no(j){const o=O()[j.id],n=o?o.name:'The driver';ask=null;if(P()&&P().on())P().say({said:n+' said no.',far:'Go closer to the car. It has to stand still.',taken:'Somebody is already in that seat.',nobody:'You cannot ride along in this one.'}[j.w]||'That did not work.');draw(1)}
function got(j){if(j.t==='seat')seat(j);else if(j.t==='no')no(j);else if(j.t==='ask'){const o=O()[j.id];if(!o)return;wants=wants.filter(q=>q.id!==o.id);wants.push({id:o.id,s:cl(Math.round(+j.s)||1,1,14),t:performance.now()});if(wants.length>4)wants.shift();snd('msg');draw(1)}
  else if(j.t==='act'){const o=O()[j.id],a=j.a;if(!o||!a||typeof a!=='object')return;if(a.k==='stop'){if(o.d===N().my&&P()&&P().on())P().say(o.name+' wants to get out. Pull over when you can.')}else if(window.CFGAME)CFGAME.got(o,a)}}
/* where the car is, for cf-play.js: you go with it */
let lost=0;function step(me,ts){const k=K();if(!live()||!O()[k.d]){if(!lost)lost=ts;if(ts-lost>1200||!live()){lost=0;out();return null}}else lost=0;const o=O()[k.d];if(o){CFON.list();if(!o.p||o.p.m!==2){if(o.last&&o.last.m===1){out();return null}}else{const c=o.c;if(c&&c.x!=null){me.x=c.x;me.z=c.z;me.r=c.r;me.v=c.v||0;me.st=c.st||0;me.y=c.y;me.kc=c}}}
  const c=me.kc;return{x:me.x,z:me.z,r:me.r,pi:null,ro:0,hv:0,shk:0,sl:0,v:Math.abs(me.v),car:null,ride:c||null,seat:k.s,st:me.st||0,len:c&&c.len||4.7,ac:0,dir:me.v<-.1?-1:1,rev:me.v<-.1?1:0,bk:c&&c.br?1:0}}
/* got out on the page's side while the server still has you in there: say so */
setInterval(()=>{const n=N();if(!n||n.st!=='on')return;const k=K();if(!(k&&k.k==='ride')&&n.D&&seat.in){seat.in=0;send({t:'hop'})}if(k&&k.k==='ride')seat.in=1;const T=performance.now();if(wants.some(w=>T-w.t>30000||!O()[w.id])){wants=wants.filter(w=>T-w.t<30000&&O()[w.id])}draw()},300);
/* ---------- the picture of the seats, under the small map ---------- */
let el=null,was='';const CS='#rdx{display:none;z-index:1191;background:rgba(10,12,16,.86);color:#fff;border:2px solid #040404;box-shadow:inset 0 0 0 1px #57524b;padding:7px 9px;font:600 13px/1.25 system-ui;pointer-events:auto;-webkit-user-select:none;user-select:none}#rdx .t{margin-bottom:6px}#rdx .c{display:flex;gap:9px;align-items:center}#rdx .g{display:grid;grid-template-columns:repeat(3,26px);gap:3px;padding:7px 5px 6px;background:#2b2927;box-shadow:inset 0 0 0 1px #857d72;flex:none}#rdx .g.b{grid-template-columns:26px}#rdx .g button,#rdx .g i{all:unset;box-sizing:border-box;width:26px;height:26px;display:block;text-align:center;font:700 13px/26px system-ui;background:#0e0f11;color:#cfc8bb;box-shadow:inset 0 0 0 1px #57524b}#rdx .g i.n{visibility:hidden}#rdx .g .x{background:#a83227;color:#fff}#rdx .g .d{background:#4b4f57;color:#fff}#rdx .g .m{background:#ffb347;color:#1a1206}#rdx .g button.f{cursor:pointer;box-shadow:inset 0 0 0 2px #7be39b;color:#7be39b}#rdx .g button:focus-visible{outline:2px solid #fff}#rdx .q+.q,#rdx .c+.q{margin-top:7px}#rdx .q button{all:unset;cursor:pointer;box-sizing:border-box;min-height:34px;padding:7px 12px;margin:5px 6px 0 0;background:#2f7d4a;border:2px solid #040404}#rdx .q button.r{background:#4a4640}#rdx .s{color:#cfc8bb;font-weight:500}';
function view(){if(!V()||!S.garage||ui.tab!=='map')return'';const k=K(),d=0;
  if(k&&k.k!=='drive')return'';const c=mineCar();if(!c||!c.spec)return'';
  /* who sits where you can see for yourself. Here are only the questions */let h='';if(!d){for(const w of wants.slice(0,2))h+='<div class="q">'+E(O()[w.id].name)+' wants a ride.<br><button onclick="CFRIDE.yes('+w.id+',1)">Let in</button><button class="r" onclick="CFRIDE.yes('+w.id+',0)">No</button></div>';const m=pos();if(live()&&m&&Math.abs(m.v)<.7)for(const q of of(0))h+='<div class="q"><button class="r" onclick="CFRIDE.kick('+q.p.id+')">Ask '+E(q.n)+' to get out</button></div>'}return h}
function draw(now){if(ask&&performance.now()-ask.t>31000)ask=null;let h='';try{h=typeof S!=='undefined'&&S?view():''}catch(e){window.CFRDERR=e}if(!h&&!el)return;const host=document.getElementById('v3');if(!host)return;if(!el){const s=document.createElement('style');s.textContent=CS;document.head.appendChild(s);el=document.createElement('div');el.id='rdx';el.className='fd'}const pn=host.parentNode;if(el.parentNode!==pn)pn.appendChild(el);if(h!==was){was=h;el.innerHTML=h}const s=h?'block':'none';if(el.style.display!==s)el.style.display=s}
/* the buttons at the bottom, for cf-play.js */
function btns(){const k=K();if(k&&k.k==='ride')return'<button class="b g" onclick="CFRIDE.hop()">Get out</button>';const o=near();if(!o)return'';const t=taken(o.id),f=list(o.car.s).some(i=>!t.has(i));return f?'<button class="b" onclick="CFRIDE.pick()">'+(ask?'Waiting for ':'Ask for a ride: ')+E(o.name)+'</button>':''}
document.addEventListener('keydown',e=>{if(!wants.length||e.repeat||/INPUT|SELECT|TEXTAREA/.test((e.target||{}).tagName))return;const k=e.key.toLowerCase();if(k==='y'||k==='u')let1(wants[0].id,k==='y')});
window.CFRIDE={count,list,name,party,room,npc,of,riders,bits,got,step,pick,yes:let1,hop,kick,btns,seat:()=>{const k=K();return k&&k.k==='ride'?k:null},reset(){wants=[];ask=null;const k=K();if(k&&k.k==='ride')out()},peek:()=>({ask,wants})};
})();
