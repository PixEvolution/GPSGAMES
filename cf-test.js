/* CARPG — Redline Digital. The test drive: about a mile down the road from the seller, turn around, and a mile back.
   S.trip = {mode:'test', carL: the car for sale, legs:[out, back], from: where you stood, did:[what you tried], say: what you felt} */
(function(){
if(!window.CFF)return;
const FA=window.CFF,F=FA.F,EY=()=>window.CFEYE,MILE=1609.34,list=id=>S.listings.find(l=>l.id===id);
/* what to try on the road, and the problems each one brings out */
const DO={
 hands:{s:'🙌 Hands off',b:'🙌 Let go of the wheel',v:15,ids:['align','tierod','tires','bearing'],t:'On a straight, empty road you loosen your grip for two seconds.',good:'It keeps going straight.',tip:'A car that drifts to one side needs an alignment, or something in the front end is worn or bent.'},
 brake:{s:'🛑 Brake hard',b:'🛑 Brake hard',v:18,ids:['pads','rotor','calip','bline','rpads','mcyl','bush','absen'],t:'You check the mirror and press the brake firmly.',good:'It stops straight, with no noise and no shaking.',tip:'A pulsing pedal means uneven rotors. Pulling to one side means a stuck caliper. A pedal that sinks means a leak: do not drive that car.'},
 gas:{s:'💨 Floor it',b:'💨 Floor it',v:10,ids:['plugs','coil','valve','maf','rings','turbo','cat','clutch','atf','solen','trans','dinj'],t:'You press the gas to the floor and watch the tach.',good:'It pulls evenly and shifts cleanly.',tip:'If the revs climb and the speed does not, the clutch or transmission is slipping. That is the most expensive thing you can find.'},
 bumps:{s:'〰️ Bumps',b:'〰️ Take the rough patch',v:8,ids:['link','bjoint','strut'],t:'You aim for the patched part of the road.',good:'It settles after one bounce. Nothing knocks.',tip:'A knock over small bumps is usually a sway bar link. Bouncing on after the bump means worn struts.'},
 turn:{s:'↩️ Full lock',b:'↩️ Turn the wheel all the way',v:0,ids:['cv','rack','ujoint'],t:'In a wide spot you turn the wheel all the way and creep forward.',good:'It turns easily, with no clicking.',tip:'Fast clicking in a tight turn is a worn CV axle on the outside wheel.'},
 heat:{s:'🌡️ Heat, A/C',b:'🌡️ Run the heat and A/C',v:0,ids:['stat','stuck','fan','hgask','hcore','acleak','hyb'],t:'You try the heat, then the A/C, and look at the temperature gauge.',good:'Hot is hot, cold is cold, and the gauge sits in the middle.',tip:'No heat with a hot engine often means low coolant, and the coolant went somewhere.'}};
const TAG={brake:'brake',front:'hands',hum:'hands',hot:'heat',ac:'heat',charge:'heat'},groupOf=id=>{for(const k in DO)if(DO[k].ids.includes(id))return k;return TAG[(F[id]||{}).t]||'gas'};
const tries=l=>Object.keys(DO).filter(k=>!(l.spec.bike&&(k==='heat'||k==='turn')));
const SND_={pads:'squeal',rpads:'grind',rotor:'grind',link:'clunk',bjoint:'clunk',bush:'clunk',cv:'ticks',coil:'pops',plugs:'pops'};
/* keep only the first part of a route */
function cut(r,m){const f=m/r.dist;if(!(f<.97))return r;const p=legPos(r.pts,f),end=a=>{const o=[];let was=0;for(const x of a||[]){if(was>=f)break;o.push([Math.min(1,x[0]/f),...x.slice(1)]);was=x[0]}if(o.length)o[o.length-1][0]=1;return o},at=a=>(a||[]).filter(x=>x[0]<f*.985).map(x=>[+(x[0]/f).toFixed(6),...x.slice(1)]);
  const o={pts:r.pts.slice(0,p.i+1).concat([[+p.lat.toFixed(5),+p.lng.toFixed(5)]]),dist:m,dur:r.dur*f,real:r.real,runs:end(r.runs),turns:at(r.turns),sigs:at(r.sigs)};if(r.roads)o.roads=end(r.roads);if(r.jx)o.jx=at(r.jx);if(r.ln)o.ln=r.ln.filter(x=>x[0]<f).map(x=>[x[0]/f,Math.min(1,x[1]/f),x[2],x[3]]);if(r.one)o.one=r.one.filter(x=>x[0]<f).map(x=>[x[0]/f,Math.min(1,x[1]/f)]);
  if(r.hill&&r.el){o.hill=end(r.hill);const n=24;o.el=[];for(let i=0;i<=n;i++)o.el.push(Math.round(HILLS.elevAt(r.el,f*i/n)));o.up=o.down=0;for(let i=1;i<=n;i++){const d=o.el[i]-o.el[i-1];d>0?o.up+=d:o.down-=d}}return o}
const with_=l=>!S.trip&&!S.shift&&!S.race&&(l.deliv&&l.deliv.paid&&atHome()||S.loc.place==='listing'&&S.loc.id===l.id);
let wait_=false;
async function ask(id){const l=list(id);if(!l||wait_||l.dead||l.spec.trl||!l.did.start||l.did.drive)return;if(!with_(l)){toast('You have to be with the car.');return}if(BIKE&&isBike(l)){const w=BIKE.block(l);if(w){toast(w);return}}
  wait_=true;modal('<h2>Test drive</h2><p>'+esc(l.seller.name)+' '+(l.spec.bike?'keeps your ID while you ride':'gets in on the other side')+'. Looking for a good road…</p>');
  let a,b;try{const from={lat:S.loc.lat,lng:S.loc.lng},b0=R(0,360);a=await route(from,offset(from,MILE*1.05,b0));if(a.real&&(a.dist<MILE*.7||a.dist>MILE*4)){await wait(1100);const q=await route(from,offset(from,MILE*1.05,b0+140));if(q.real&&q.dist>=MILE*.7)a=q}
    a=cut(a,MILE);const e=a.pts[a.pts.length-1];await wait(1100);b=await route({lat:e[0],lng:e[1]},from)}finally{wait_=false}
  if(!list(id)||!with_(l)||!$('modal')||$('modal').style.display==='none')return;
  const hab=DRIVE?DRIVE.habit():0,mk=r=>legOf(r,hab,accelR(l),true,gripR(l),pullOf(l)),A=mk(a),B=mk(b),mi=A.mi+B.mi,rd=(A.roads||[]).find(x=>x[1]);
  modal('<h2>Test drive</h2><div class="card"><div class="row"><span>Out and back</span><span>'+mi.toFixed(1)+' mi</span></div><div class="row"><span>It takes about</span><span>'+durTxt(A.dur+B.dur+9000)+'</span></div>'+(rd?'<div class="row"><span>You start on</span><span>'+esc(rd[1])+'</span></div>':'')+'</div>'+(a.real?'':notReal)+'<p>'+(l.spec.bike?'You ride it out, turn around and ride it back.':esc(l.seller.name)+' rides along. You drive it out, turn around and drive it back.')+' On the way you can try things: brake hard, floor it, let go of the wheel. The more you try, the more you find.</p><button class="b" id="qok">Pull out</button><button class="b g" onclick="G.close()">Not now</button>');
  $('qok').onclick=()=>{if(S.trip||!with_(l))return;const t=NOW();A.t0=t;A.t1=t+A.dur;B.t0=A.t1+9000;B.t1=B.t0+B.dur;l.hold=Math.max(l.hold||0,B.t1+60*MIN);l.tx=0;l.fuelMi=Math.max(l.fuelMi||0,mi+8);
    S.trip={mode:'test',carL:l.id,destKind:'listing',destId:l.id,legs:[A,B],from:{...S.loc},mi,did:[],say:''};FAULT.test(l,'drive');log('You took the '+carName(l.spec)+' out for a test drive.');G.close();G.tab('map');followOn();save();render()}}
/* one thing to try. What you feel is what is really wrong with it, as far as you can tell yet */
function tryIt(k){const tr=S.trip,l=tr&&tr.mode==='test'&&list(tr.carL),d=DO[k];if(!l||!d||tr.did.includes(k))return;const now=NOW(),v=mphNow(tr,now);if(v<d.v){toast('Wait until you are moving at '+d.v+' mph or more.');return}
  if(k==='turn'&&v>30){toast('Not at this speed. Wait for a corner or a stop.');return}
  tr.did.push(k);if(tr.did.length>=3&&!l.tx){l.tx=1;FAULT.test(l,'drive')}const ids=((l.ob||{}).drive||[]).filter(id=>groupOf(id)===k),e=EY(),lv=e?e.lv():6;
  if(SND){const s=ids.map(i=>SND_[i]).find(Boolean);if(s)SND.play(s);else if(k==='bumps')SND.play('bump')}
  tr.say='<b>'+d.b.replace(/^\S+ /,'')+'.</b> '+d.t+' '+(ids.length?'<span class="bad">'+ids.map(id=>esc(FA.line(l,id,'drive'))).join(' ')+'</span>':'<span class="good">'+(lv<2?'It feels fine to you.':d.good)+'</span>')+(ids.length&&l.seller.type==='shady'?' '+esc(l.seller.name)+': "It has always done that. They all do."':'')+'<div class="dim" style="margin-top:4px">'+d.tip+'</div>';save();render()}
function hud(tr){const l=list(tr.carL);if(!l)return'';const left=tries(l).filter(k=>!tr.did.includes(k));return(tr.say?'<div class="say" id="tdS">'+tr.say+'</div>':'<div class="dim" style="margin-top:4px">Try these on the road, then judge the car.</div>')+'<div style="display:flex;gap:6px;overflow-x:auto;margin-top:6px;padding-bottom:4px;-webkit-overflow-scrolling:touch">'+left.map(k=>'<button class="chip" style="margin:0;flex:none" aria-label="'+DO[k].b.replace(/^\S+ /,'')+'" onclick="G.td(\'try\',\''+k+'\')">'+DO[k].s+'</button>').join('')+'</div>'}
async function back(){const tr=S.trip,st=tr&&tr.mode==='test'&&tripNow(NOW());if(!st||st.done||st.leg||wait_)return;wait_=true;toast('Turning around at the next good spot.');let b;try{b=await route(st.pos,{lat:tr.from.lat,lng:tr.from.lng})}finally{wait_=false}
  if(S.trip!==tr)return;const now=NOW(),s2=tripNow(now),l=list(tr.carL);if(!l||!s2||s2.done||s2.leg)return;const L0=tr.legs[0],m=L0.mi*s2.f;
  const B=legOf(b,0,accelR(l),true,gripR(l),pullOf(l));L0.t1=now+1500;B.t0=now+4500;B.t1=B.t0+B.dur;tr.legs=[L0,B];tr.mi=m+B.mi;tr.short=1;save();render()}
function end(tr){const l=list(tr.carL);S.loc=tr.from;if(!l)return;l.miles+=Math.max(1,Math.round(tr.mi));l.hold=Math.max(l.hold||0,NOW()+60*MIN);l.hot={t:NOW(),T:190};if(DRIVE)DRIVE.drove(l,tr.mi);if(!l.did.drive)markCheck(l,'drive');ui.tab='market';ui.listing=l.id;
  log('You are back from the test drive in the '+carName(l.spec)+'. '+(tr.did.length?'You tried '+tr.did.length+' of '+tries(l).length+' things.':'You just drove it. Next time, try things on the way.'))}
window.CFTD={ask,tryIt,hud,back,end,cut,DO,groupOf,cmd(a,x){if(a==='go')ask(+x);else if(a==='try')tryIt(x)}};
})();
