/* CARPG — Redline Digital. People talk: on the street, when you honk, get too close or bump into them, when you buy a car, race, or hit somebody's car.
   Every voice is one small recording in voices/, made ahead of time by tools/voice, and only fetched when you are about to hear it. Somebody keeps the same voice.
   Where people speak another language they do so here, with the English under it. Also the car horn. Without this file or that folder nobody says anything. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),F=()=>window.CFS,X=()=>window.CF3D,P=()=>window.CFPLAY,GAP=.18,R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
const hs=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return(n^n>>>16)>>>0},num=v=>typeof v==='number'?Math.floor(v*97):[...String(v)].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,7);
const opt=k=>window.CFUI?CFUI.get(k):undefined,vol=()=>{const v=opt('vo');return v==null?1:[0,.5,1][v]};
let I=null,asked=0;function load(){if(asked)return;asked=1;fetch('voices/index.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>{I=j}).catch(()=>{setTimeout(()=>{asked=0},60000)})}
const live=()=>{const c=F()&&F().on()&&F().ctx&&F().ctx();return c&&c.state==='running'?c:null};
/* ---------- which language, and which voice ---------- */
const BY={de:'DE AT CH LI LU',fr:'FR MC',nl:'NL',es:'ES MX AR CO CL PE EC GT CU BO DO HN PY SV NI CR PA UY VE PR',it:'IT SM VA',pt:'PT BR AO MZ',pl:'PL'},LC={};for(const l in BY)for(const c of BY[l].split(' '))LC[c]=l;
const cc=()=>{try{return window.CFLAND&&CFLAND.home&&CFLAND.home()||'US'}catch(e){return'US'}};
function lang(n){const c=cc();if(c==='BE')return n%5<3?'nl':'fr';if(c==='US')return n%100<6?'es':'en';if(c==='CA')return n%100<8?'fr':'en';return LC[c]||'en'}
/* w: {id, b: 0 a man, 1 a woman, sell: somebody with more to say, why: which reason they must be able to give} */
const got=new Map();function voice(w){if(!I)return null;const k=w.id+'|'+(w.b?1:0)+(w.sell?'s':'p')+(w.why==null?'':w.why);let v=got.get(k);if(v)return v;const n=hs(num(w.id)),pool=l=>{const a=l==='en'&&/^(GB|IE|AU|NZ|ZA)$/.test(cc())?'gb':l==='en'?'us':'';let q=((I.V[l]||{})[a+(w.b?'F':'M')]||[]).filter(x=>!w.sell||x[2]);if(w.why!=null&&l==='en'){const y=I.L.en.s.findIndex(t=>t[0]==='why'&&t[3]===w.why),z=q.filter(x=>x[2].some((t,i)=>i%2===0&&t===y));if(z.length)q=z}return q};
  let l=lang(n>>>8),q=pool(l);if(!q.length)q=pool(l='en');if(!q.length)return null;const e=q[n%q.length];v={id:e[0],l,d:w.sell?'s':'p',e:w.sell?e[2]:e[1]};if(got.size>500)got.clear();got.set(k,v);return v}
/* ---------- the recordings: a few at a time ---------- */
const bufs=new Map();let bac=null;function get(v){const c=live();if(!c)return Promise.resolve(null);if(c!==bac){bac=c;bufs.clear()}const f=v.d+'/'+v.id;let p=bufs.get(f);if(p){bufs.delete(f);bufs.set(f,p);return p}
  p=fetch('voices/'+f+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((y,n)=>{const q=c.decodeAudioData(b,y,n);if(q&&q.catch)q.catch(()=>{})})).catch(()=>{setTimeout(()=>{if(bufs.get(f)===p)bufs.delete(f)},20000);return null});bufs.set(f,p);while(bufs.size>8)bufs.delete(bufs.keys().next().value);return p}
/* where a line is in the recording: [line, seconds in, how long] */
function find(v,cat,i){let t=.05;const L=I.L[v.l][v.d],o=[];for(let k=0;k<v.e.length;k+=2){const q=L[v.e[k]];if(q[0]===cat&&(i==null||q[3]===i))o.push([q,t,v.e[k+1]]);t+=v.e[k+1]+GAP}return o.length?pick(o):null}
/* where your ears are */
const ear=()=>{const w=X()&&X().on()?X().world():null,c=w&&w.cam;return c&&!c.isOrthographicCamera?{x:c.position.x,z:c.position.z,y:c.position.y,a:c.rotation.y,me:P()&&P().pos()||w.me}:null};
const on=[];function place(q){const e=ear();if(!q.w||q.w.x==null||!e){q.g.gain.setTargetAtTime(vol()*q.k,q.c.currentTime,.05);return}
  /* the camera floats behind you: listen from where you are, and turn with the camera */const m=e.me&&e.me.x!=null?e.me:e,dx=q.w.x-m.x,dz=q.w.z-m.z,D=Math.hypot(dx,dz),side=D>.3?(dx*Math.cos(e.a)-dz*Math.sin(e.a))/D:0;q.g.gain.setTargetAtTime(vol()*q.k*Math.min(1.1,1.25/(1+Math.pow(D/(q.far||7),1.6))),q.c.currentTime,.05);if(q.p)q.p.pan.setTargetAtTime(cl(side,-1,1)*.7*Math.min(1,D/3),q.c.currentTime,.05)}
let until=0;
/* o: {i: which one of the choices, k: loudness, far: meters it carries, now: cut in, name: who it is, still: no words on the screen} */
function say(w,cat,o){o=o||{};if(!I){load();return Promise.resolve(0)}if(!vol()||!live()||document.hidden)return Promise.resolve(0);const t=performance.now();if(t<until&&!o.now)return Promise.resolve(0);const v=voice(w);if(!v)return Promise.resolve(0);const s=find(v,cat,v.l==='en'?o.i:null);if(!s)return Promise.resolve(0);until=t+2500;
  return get(v).then(b=>{const c=live();if(!b||!c||performance.now()-t>(o.wait||1600)){until=0;return 0}if(o.now)for(const q of on)try{q.s.stop(c.currentTime+.05)}catch(e){}
    const n=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;n.buffer=b;n.connect(g);if(p){g.connect(p);p.connect(c.destination)}else g.connect(c.destination);const q={s:n,g,p,c,w,k:(o.k||1)*2.3,far:o.far};g.gain.value=0;place(q);on.push(q);n.start(c.currentTime+.01,Math.max(0,s[1]-.02),s[2]+.1);n.onended=()=>{const i=on.indexOf(q);if(i>=0)on.splice(i,1)};until=performance.now()+s[2]*1000+350;if(!o.still)words(o.name,s[0],s[2]);return s[2]}).catch(()=>0)}
/* ---------- the words on the screen ---------- */
const esc=t=>String(t).replace(/[<>&"]/g,c=>'&#'+c.charCodeAt(0)+';');let bt=null;
function words(name,q,d){if(opt('cap')===0)return;const m=document.getElementById('modal'),t=document.getElementById('toast');if(!t||m&&m.style.display==='flex')return;if(bt)bt.remove();const e=bt=document.createElement('div');e.className='vo';e.innerHTML=(name?'<b>'+esc(name)+':</b> ':'')+esc(q[1])+(q[2]?'<i>'+esc(q[2])+'</i>':'');t.appendChild(e);while(t.children.length>2)t.children[0].remove();setTimeout(()=>e.remove(),Math.max(1800,d*1000+900))}
/* ---------- the horn: two notes, an old one is a little off ---------- */
let hn=null;function horn(v){const c=live();if(v){if(hn||!c)return;const S1=typeof S!=='undefined'&&S.ctl||{},car=S1.c&&typeof carById==='function'?carById(S1.c):null,sp=car&&car.spec||{},h=hs(num((sp.make||'')+(sp.model||''))),big=/Truck|Pickup|Van/i.test(sp.cls||''),f0=(big?330:405)+h%50,g=c.createGain(),l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=2600;g.gain.value=0;g.gain.setTargetAtTime(.16,c.currentTime,.008);l.connect(g);g.connect(c.destination);const o=[f0,f0*(sp.bike?1.01:1.249+(car&&car.hp<45?.02:0))].map(f=>{const a=c.createOscillator();a.type='sawtooth';a.frequency.value=f;a.connect(l);a.start();return a});hn={g,o,c,t:performance.now()};heard()}
  else if(hn){const q=hn;hn=null;const w=Math.max(0,110-(performance.now()-q.t))/1000;q.g.gain.setTargetAtTime(0,q.c.currentTime+w,.02);for(const a of q.o)a.stop(q.c.currentTime+w+.2)}}
let hT=0;function heard(){const n=performance.now();if(n-hT<2600)return;const me=P()&&P().pos();if(!me)return;const a=folk().map(p=>[p,Math.hypot(p.x-me.x,p.z-me.z)]).filter(q=>q[1]<24).sort((a,b)=>a[1]-b[1])[0];if(a&&R()<.8){hT=n;const p=a[0];for(const q of folk().slice(0,3));setTimeout(()=>say(p,'horn',{now:1,far:11}),260);return}
  const d=drivers(me).filter(q=>q[1]<17)[0];if(d&&R()<.55){hT=n;setTimeout(()=>say(d[0],'yell',{now:1,far:9}),350)}}
/* ---------- who is around ---------- */
const who=p=>({id:p.id,b:p.look&&p.look.e?p.look.e[0]&1:0,get x(){return p.x},get z(){return p.z},p}),folk=()=>{const w=X()&&X().on()?X().world():null;return(w&&w.ped||[]).filter(p=>p.D<40&&p.x!=null).map(who)};
const drv=c=>{const n=(c.id||0)*3+11,l=window.CFPPL&&CFPPL.look(n);return{id:'d'+(c.id||0),b:l?l.e[0]&1:0,sell:1,get x(){return c.x},get z(){return c.z}}},drivers=me=>(P()&&P().cars?P().cars():[]).filter(c=>c.k!=='bike'&&!c.cop).map(c=>[drv(c),Math.hypot(c.x-me.x,c.z-me.z)]).sort((a,b)=>a[1]-b[1]);
const told=new Map();let next=0,nearT=0,hitT=0,last=0;
function tick(){for(const q of on)place(q);if(hn&&(!P()||!P().on()))horn(0);if(typeof S==='undefined'||!S||!S.garage||!X()||!X().on()||ui.tab!=='map'||document.hidden)return;if(!live()||!vol())return;load();if(!I)return;const w=X().world();if(w.two)return;
  const T=performance.now(),C=P()&&P().on()?S.ctl:null,me=P()&&P().pos()||w.me;if(!me||me.x==null)return;const k=C?C.k:S.trip?S.trip.mode==='walk'?'walk':'drive':'walk',v=C?Math.hypot(me.v||0,me.vy||0):0,L=folk().map(p=>[p,Math.hypot(p.x-me.x,p.z-me.z)]).sort((a,b)=>a[1]-b[1]);
  /* have the voices of the closest two ready */if(T-last>900){last=T;for(const q of L.slice(0,2))if(q[1]<20){const z=voice(q[0]);if(z)get(z)}}
  if(!L.length)return;const[p,D]=L[0];
  if(C&&k==='drive'&&v>5&&T-nearT>3200){const s=Math.sign(me.v||1),fx=Math.sin(me.r)*s,fz=-Math.cos(me.r)*s;for(const[q,d]of L){if(d>v*.7+4)break;const dx=q.x-me.x,dz=q.z-me.z,al=dx*fx+dz*fz,la=Math.abs(dx*fz-dz*fx);if(al>-2.5&&al<v*.55+3&&la<2.1){nearT=T;told.set(q.id,T);say(q,'near',{now:1,far:12});return}}}
  if(C&&k==='walk'&&D<.62&&(me.v||0)+0>=0&&T-hitT>6000&&T-(told.get('h'+p.id)||-1e6)>20000){hitT=T;told.set('h'+p.id,T);say(p,'hit',{now:1});return}
  if(T<next||T<until)return;const reach=k==='walk'?4.2:v<3.5&&C?8:0;if(!reach||D>reach||T-(told.get(p.id)||-1e6)<150000)return;next=T+700;if(R()>.33)return;
  const E=window.CFSCENE&&CFSCENE.env?CFSCENE.env():{},wet=/rain|snow/.test(E.w||''),nt=E.hour!=null&&(E.hour>=22||E.hour<5),pr=k!=='walk'?['car','car','talk']:p.p.ld||L[1]&&L[1][0].p.ld===p.p?['talk','talk','talk','hi']:['hi','talk','talk'];if(k==='walk'&&wet)pr.push('wet','wet');if(k==='walk'&&nt)pr.push('night','night');
  let q=pick(pr),z=voice(p);if(z&&!find(z,q))q='talk';told.set(p.id,T);next=T+7000+R()*9000;if(told.size>300)told.clear();say(p,q,{far:6})}
setInterval(()=>{try{tick()}catch(e){window.CFVOERR=e}},200);
/* ---------- the horn button ---------- */
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='q'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test((e.target||{}).tagName)||!P()||!P().on()||!S.ctl||S.ctl.k!=='drive')return;const m=document.getElementById('modal');if(m&&m.style.display==='flex')return;horn(1)});
document.addEventListener('keyup',e=>{if(e.key.toLowerCase()==='q')horn(0)});window.addEventListener('blur',()=>horn(0));
/* ---------- sellers ---------- the same person as the one who rides along on the test drive */
const RS=['Bought a newer one.','Moving and it has to go.','Was my dad\'s car.','Don\'t need a second vehicle anymore.','Kid went off to college.','Need the driveway space.','Got a work truck now.','Selling for a friend.','Too many projects.','Downsizing.'];
function seller(l,at){const id=window.CFPPL?CFPPL.match(l.id*7+3,l.seller&&l.seller.name):l.id,k=window.CFPPL&&CFPPL.look(id),i=RS.indexOf(l.seller&&l.seller.reason);return{id:'s'+l.id,b:k?k.e[0]&1:0,sell:1,why:i<0?null:i,x:at&&at.x,z:at&&at.z}}
/* returns what they said, or '' when that voice has nothing for it */
function sell(l,cat,at,o){if(!l||!l.seller)return'';const w=seller(l,at),i=cat==='why'?w.why:null;load();const v=voice(w);if(!v||cat==='why'&&v.l!=='en'&&w.why!==0)return'';const s=find(v,cat,v.l==='en'?i:null);if(!s)return'';say(w,cat,Object.assign({now:1,i:s[0][3],wait:4000,name:l.seller.name},o));return s[0][1]+(s[0][2]?' ('+s[0][2]+')':'')}
window.CFVOICE={say,horn,sell,seller,voice,load,find:(w,c)=>{const v=voice(w);return v&&find(v,c)},ready:w=>{const v=voice(w);if(v)get(v)},crash(o){if(o&&o.x!=null&&o.k!=='bike')setTimeout(()=>say(drv(o),'crash',{now:1,far:10}),700)},peek:()=>({I,on,bufs,next,until}),named:(id,name,cat,o)=>{const n=window.CFPPL?CFPPL.match(id,name):id,k=window.CFPPL&&CFPPL.look(n);return say({id:'n'+id,b:k?k.e[0]&1:0,sell:1},cat,Object.assign({now:1,name,wait:3000},o))}};
})();
