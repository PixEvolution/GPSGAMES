/* CARPG — Redline Digital. The game is played in 3D: it opens there, with you in control, and comes back there after everything else.
   The map is a screen you open to look around or pick a spot, and closing it puts you right back where you stood. Without this file, or without 3D, the map is the game as before. */
(function(){
const V=()=>window.CF3D,P=()=>window.CFPLAY,LF=()=>window.CFLIFE,M=6e4,get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let on=get('cf_main')!=='0',done=0,want=0,idleT=0,prev=null,lastPt=null,told='',due=null,dueT=0,busy1=0,stepT='',stepAt=0;
const here=()=>on&&!!V()&&(V().on()||V().up()),modalOn=()=>{const m=document.getElementById('modal');return!!m&&m.style.display==='flex'};
/* nothing else is going on */
const free=()=>!S.ctl&&!S.trip&&!S.race&&!S.shift&&!S.away&&!(LF()&&LF().busy())&&!modalOn()&&ui.tab==='map'&&!ui.picking&&!document.getElementById('who')&&!document.getElementById('ghm')&&!(typeof busy!=='undefined'&&busy);
/* the next thing on your schedule, and when you have to leave for it */
function next(){const T=performance.now();if(T-dueT>4000){dueT=T;try{due=LF()&&LF().me()&&LF().due?LF().due():null}catch(e){due=null}}return due}
/* 3D closed the page on this phone a moment ago: do not walk into the same wall again */
function hurt(){try{const l=JSON.parse(get('cf_cut')||'[]').pop();return!!l&&Date.now()-l.t<6e5&&l.m<4&&/^3D/.test(l.w||'')}catch(e){return false}}
async function boot(){done=1;if(!on||!V())return;if(hurt()){toast('The 3D view closed on this phone a moment ago, so this time you start on the map. The 3D button takes you back.');return}
  if(ui.tab!=='map')return;await V().open(1);if(!V().on())return;const n=next();if(n&&n.leave-NOW()<10*M){P().say('Next: '+n.label+'. Your character goes there alone, or take control yourself.',7000);return}want=1}
function tick(){if(typeof S==='undefined'||!S||!S.garage||!P())return;if(S.free)return;/* cf-free.js looks after that */if(!done){if(window.CFFRONT&&CFFRONT.up()||modalOn()||document.getElementById('who')||S.log&&LF()&&LF().catching())return;if(!idleT){idleT=performance.now();return}if(performance.now()-idleT>500)boot();return}
  if(!on)return;const v=V();if(!v)return;
  /* a spot was picked for you to look at on the map */
  if(v.on()&&ui.tab==='map'&&!modalOn()&&(ui.picking||ui.pt&&ui.pt!==lastPt)){lastPt=ui.pt;v.atlas(1);map.setView([(ui.picking||ui.pt).lat,(ui.picking||ui.pt).lng],16,{animate:false})}
  /* a ride, a walk or a drive you asked for is over: your feet are yours again */
  if(S.trip)prev=S.trip;else if(prev){if(!prev.life&&!prev.job)want=1;prev=null}
  if(want&&(S.trip||S.ctl||S.race||S.shift||S.away||LF()&&LF().busy()))want=0;
  if(want&&v.on()&&free()){if(!idleT)idleT=performance.now();if(performance.now()-idleT>900&&!busy1){want=0;idleT=0;busy1=1;Promise.resolve(P().cmd(1)).finally(()=>{busy1=0})}}else idleT=0;
  /* you have the wheel, and it is time to go to work */
  if(S.ctl&&!S.ctl.td&&!S.ctl.rc){const n=next();if(n&&n.leave-NOW()<6*M&&told!==n.key){told=n.key;P().say(n.label+' is coming up. Drive there yourself, or stop and let the AI take you.',9000)}}
  if(S.ctl&&v.on()&&!S.ctl.td&&typeof gdStep==='function'){const g=gdStep();if(g&&g[0]!==stepT&&performance.now()-(stepAt||(stepAt=performance.now()))>6500){stepT=g[0];P().say('Next step: '+g[0]+'. The menu in the corner has it.',8000)}}
  const s=document.querySelector('#nav button[data-tab="map"]');if(s){const t=here()?'Play':'Map';if(s.lastChild.nodeType===3&&s.lastChild.textContent.trim()!==t)s.lastChild.textContent=t}}
setInterval(()=>{try{tick()}catch(e){window.CFMAINERR=e}},300);
/* a ride, a tow or an AI drive needs your hands off the wheel. If you change your mind you get them back */
function hands(){const k=S.ctl;if(!k)return true;if(k.td||k.rc){toast(k.td?'Finish the test drive first.':'Not in the middle of a race.');return false}const m=P().pos();if(m&&Math.abs(m.v||0)>1){toast('Stop the car first.');return false}k.to=0;P().lose();if(S.ctl)return false;want=1;return true}
/* go there yourself, with the way on the small map */
async function way(kind,id){const pt=kind?null:ui.pt;if(!kind){if(!pt)return;kind='point';id=pt}ui.pt=null;ui.tab='map';G.close();if(V())V().atlas(0);if(!S.ctl){if(S.trip||S.race||S.shift){toast('Finish this first.');return}await P().cmd(1)}for(let i=0;i<60&&!P().pos();i++)await new Promise(r=>setTimeout(r,100));const k=S.ctl;if(!k||k.td||k.rc)return;k.to={kind,id};k.go=null;k.life=0;save();P().say('To '+destName(kind,id)+': follow the orange line on the small map.',6000);render()}
/* on the screen when it is time to leave */
function offer(me,D){const n=S.ctl&&!S.ctl.td&&!S.ctl.rc?next():null;if(!n||n.leave-NOW()>6*M)return'';return'<button class="b g" onclick="CFMAIN.go()">🤖 Let the AI take you: '+esc(n.label)+'</button>'}
const toMap=()=>{if(S.ctl&&S.ctl.rc){toast('Not in the middle of a race.');return}ui.tab='map';if(V())V().atlas(1);render()};
window.CFMAIN={step(){if(window.CFHUD)CFHUD.menu(0);const h=gdHtml(true);if(h)modal('<h2>Next step</h2>'+h.replace(/onclick="(?!G\.gdHide)/g,'onclick="G.close();')+'<button class="b g" onclick="G.close()">Close</button>')},on:()=>on,here,hands,way,offer,toMap,go(){S.ctl.to=0;P().lose()},set(v){on=!!v;try{localStorage.setItem('cf_main',on?'1':'0')}catch(e){}},want:()=>want};
})();
