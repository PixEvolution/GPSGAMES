/* CARPG — Redline Digital. Game controllers, steering wheels, pedals and shifters.
   A normal controller works at once. A wheel reports its parts in its own order, so the game asks you to move each one once and remembers it.
   Pedals and a shifter with their own USB plug work too: every part knows which device it belongs to. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),KEY='cf_pad',GR=['1','2','3','4','5','6','-1'],GN={'-1':'reverse',1:'1st gear',2:'2nd gear',3:'3rd gear',4:'4th gear',5:'5th gear',6:'6th gear'};
let W=null,last=[],lastId='',seen=0,wiz=null,held=null,tried=0,told={};
try{W=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(W))}catch(e){}};
const pads=()=>{let l=[];try{l=navigator.getGamepads?[...navigator.getGamepads()]:[]}catch(e){}return l.filter(p=>p&&p.connected!==false&&p.axes&&p.buttons)};
const std=p=>p.mapping==='standard'&&p.axes.length>=2&&p.buttons.length>=8;
const nm=p=>String(p.id||'Controller').replace(/\s*\((STANDARD|Vendor|Vend).*$/i,'').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i,'').trim().slice(0,40)||'Controller';
const PLAY=()=>window.CFPLAY,ctl=()=>PLAY()&&PLAY().on(),busy=()=>{const m=document.getElementById('modal');return m&&m.style.display==='flex'};
/* one part: a = axis, b = button */
const raw=(b,l)=>{if(!b)return null;const p=l.find(p=>p.id===b.id);if(!p)return null;return b.t==='a'?p.axes[b.i]:p.buttons[b.i]&&p.buttons[b.i].value};
const pedal=(b,l)=>{const v=raw(b,l);if(v==null)return null;/* a pedal nobody has touched yet reads exactly 0 */if(b.t==='a'&&v===0&&Math.abs(b.r)>.5&&!b.w)return 0;if(v)b.w=1;const x=(v-b.r)/((b.f-b.r)||1);return cl((x-.03)/.94,0,1)};
const down=(b,l)=>{const v=raw(b,l);return v!=null&&(b.t==='b'?v>.5:Math.abs(v-b.r)>Math.abs(b.f-b.r)*.5)};
const wheelOn=l=>!!(W&&W.st&&l.some(p=>p.id===W.st.id));
const dz=(v,d)=>{const a=Math.abs(v||0);return a<d?0:Math.sign(v)*(a-d)/(1-d)};
/* what your hands and feet are doing right now. cf-play.js asks for this in every step */
function read(){const l=pads(),o={on:0,st:0,g:0,b:0,c:null,cd:0,hb:0,mx:0,my:0,lx:0,ly:0,h:null,run:0};if(!l.length||wiz||busy())return o;
  if(wheelOn(l)){const s=W.st,v=raw(s,l),x=(v-s.c)*(s.L-s.c)>0?-(v-s.c)/(s.L-s.c):(v-s.c)/((s.R-s.c)||1);o.on=2;o.st=cl(dz(x,.006)*(W.k||2),-1,1);o.g=pedal(W.g,l)||0;o.b=pedal(W.b,l)||0;o.c=W.c?pedal(W.c,l):null;if(W.hb)o.hb=down(W.hb,l)?1:0;if(W.H){o.h=0;for(const g of GR)if(W.H[g]&&down(W.H[g],l))o.h=+g}}
  for(const p of l){if(!std(p)||W&&W.st&&W.st.id===p.id)continue;const B=i=>p.buttons[i]?p.buttons[i].value||(p.buttons[i].pressed?1:0):0,x=dz(p.axes[0],.11),y=dz(p.axes[1],.14);if(!o.st)o.st=Math.sign(x)*Math.pow(Math.abs(x),1.45);/* a trigger moves very little: the first half of it is for small amounts */o.g=Math.max(o.g,Math.pow(cl((B(7)-.03)/.94,0,1),1.5));o.b=Math.max(o.b,Math.pow(cl((B(6)-.03)/.94,0,1),1.3));o.cd=o.cd||B(4)>.5?1:0;o.hb=o.hb||B(0)>.5?1:0;o.mx=x;o.my=-y;o.run=B(10)>.5||B(7)>.4?1:0;o.lx=dz(p.axes[2],.14);o.ly=dz(p.axes[3],.14);o.on=o.on||1}
  return o}
/* buttons do one thing when you press them */
function press(k){const P=PLAY();if(!P||window.CFHUD&&CFHUD.pad(k))return;const on=P.on();if(k==='ctl'){if(on)P.cmd(0);else{const b=document.querySelector('[onclick="G.play(1)"]');if(b)b.click();else P.cmd(1)}return}if(k==='cam'){if(window.CF3D)CF3D.next();return}if(!on)return;
  if(k==='ok'){const b=[...document.querySelectorAll('#ply .bt button')].find(b=>!/'out'/.test(b.getAttribute('onclick')||''));if(b)b.click()}else if(k==='out')P.cmd('out');else if(k==='up'||k==='dn')P.shift(k==='up'?1:-1);else if(k==='4u'||k==='4d')P.four(k==='4u'?1:-1);else if(k==='lane')P.cmd('lane');else if(k==='clu')P.cmd('clu');else if(k==='gm')P.cmd('gm')}
const SB={0:'ok',1:'up',2:'dn',3:'cam',5:'up',8:'out',9:'ctl',10:'gm',12:'4u',13:'4d',14:'lane',15:'clu'};let was={};
function edge(k,v){const a=was[k];was[k]=v;return v&&!a}
function loop(){const l=pads();if(!l.length){if(seen){seen=0;was={};document.body.classList.remove('padon');say('Controller disconnected.')}setTimeout(loop,700);return}
  if(!seen){seen=1}for(const p of l)if(!told[p.id]){told[p.id]=1;say(std(p)?'🎮 '+nm(p)+' connected. The buttons are listed under Me, Controller and wheel.':wheelOn(l)?'🎮 '+nm(p)+' connected.':'🎮 '+nm(p)+' found. Set it up once under Me, Controller and wheel.')}
  if(wiz)step(l);else{const on=!busy();for(const p of l)if(std(p)&&!(W&&W.st&&W.st.id===p.id))for(const i in SB)if(edge(p.index+':'+i,p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5)))if(on)press(SB[i]);
    if(wheelOn(l))for(const k of['up','dn','ok','cam','out'])if(W[k]&&edge('w'+k,down(W[k],l))&&on)press(k);
    const r=ctl()?read():null;if(r&&(r.on===2||r.st||r.g>.1||r.b>.1||r.mx||r.my)&&!document.body.classList.contains('padon')){document.body.classList.add('padon')}}
  requestAnimationFrame(loop)}
const say=t=>{try{toast(t)}catch(e){}};
document.addEventListener('pointerdown',e=>{if(e.isTrusted&&e.pointerType!=='mouse')document.body.classList.remove('padon')},true);
const st=document.createElement('style');st.textContent='body.padon #ply .wh,body.padon #ply .st,body.padon #ply .gx,body.padon #ply .gr{opacity:0;pointer-events:none}.pbar{display:block;height:10px;border-radius:5px;background:#2a3038;overflow:hidden;margin:4px 0 10px;position:relative}.pbar i{position:absolute;left:0;top:0;bottom:0;background:#ff5a47;border-radius:5px}';document.head.appendChild(st);
/* a shake in the hands when something hits or grinds */
function buzz(k){const s={crash:[1,1,420],grind:[.2,.9,260],clunk:[.7,.3,140],chirp:[.1,.4,120]}[k];if(!s||!ctl())return;for(const p of pads()){const v=p.vibrationActuator;if(v&&v.playEffect)try{const r=v.playEffect('dual-rumble',{duration:s[2],strongMagnitude:s[0],weakMagnitude:s[1]});if(r&&r.catch)r.catch(()=>{})}catch(e){}}}
let fT=0;function feel(a,b,ms){const n=performance.now();if(n-fT<90||!ctl())return;fT=n;for(const p of pads()){const v=p.vibrationActuator;if(v&&v.playEffect)try{const r=v.playEffect('dual-rumble',{duration:ms||140,strongMagnitude:cl(a,0,1),weakMagnitude:cl(b,0,1)});if(r&&r.catch)r.catch(()=>{})}catch(e){}}}
/* ---------- the set-up: move each part once ---------- */
const STEPS=[['rest','Hands and feet off everything','Put the wheel straight and the shifter in neutral, then press Next.'],['L','Turn the wheel all the way left','Hold it there for a second.'],['R','Now all the way right','Hold it there for a second.'],['g','Gas','Let the wheel go. Press the gas all the way down, then let it up.'],['b','Brake','Press the brake all the way down, then let it up.'],['c','Clutch','Press the clutch all the way down, then let it up. No clutch pedal? Skip.',1],...GR.map(g=>['h'+g,'Shifter: '+GN[g],'Put the lever in '+GN[g]+' and leave it there.'+(g==='1'?' No shifter? Press "No shifter".':''),1]),['up','Paddle: shift up','Pull the paddle or press the button for one gear up.',1],['dn','Paddle: shift down','Pull the paddle or press the button for one gear down.',1],['hb','E-brake','Pull the handbrake, or press the button or paddle you want for it. Pull it in a turn to swing the back of the car around.',1],['ok','Main button','Press the button for "do it": start the engine, get in, use the pump.',1],['out','Get out','Press the button for getting out of the car.',1],['cam','Camera','Press the button that switches the view.',1]];
const snap=l=>l.map(p=>({id:p.id,a:[...p.axes],b:p.buttons.map(b=>b.value||(b.pressed?1:0))}));
function begin(){if(!pads().length){show();return}wiz={i:0,n:{k:W&&W.k||2},f1:{}};draw()}
function next(){if(!wiz)return;const s=STEPS[wiz.i];if(s[0]==='rest')wiz.rest=snap(pads());go()}
function go(j){if(wiz.one){W=wiz.n;wiz=null;keep();was={};show('Saved.');return}wiz.i+=j||1;wiz.s0=null;wiz.f1={};wiz.hit=null;wiz.sf=null;if(wiz.i>=STEPS.length){W=wiz.n;wiz=null;keep();was={};show('Saved. It works the next time you plug it in, too.');return}draw()}
function noShift(){while(wiz&&/^h/.test(STEPS[wiz.i][0]))wiz.i++;wiz.i--;go()}
function draw(){const s=STEPS[wiz.i];modal('<h2>'+s[1]+'</h2><p>'+s[2]+'</p><span class="pbar"><i id="pbar" style="width:0"></i></span>'+(s[0]==='rest'?'<button class="b" onclick="CFPAD.next()">Next</button>':'')+(s[3]?'<button class="b g" onclick="CFPAD.skip()">Skip</button>':'')+(s[0]==='h1'?'<button class="b g" onclick="CFPAD.noShift()">No shifter</button>':'')+'<button class="b g" onclick="CFPAD.stop()">Cancel</button><p class="dim">Step '+(wiz.i+1)+' of '+STEPS.length+'</p>')}
/* watch what moves. A turn of the wheel counts when it has stood still at the end, a pedal when it has come back up */
function step(l){if(!busy()){wiz=null;return}const s=STEPS[wiz.i][0],T=performance.now();if(s==='rest')return;const now=snap(l);if(!wiz.s0||wiz.s0.length!==now.length){wiz.s0=now;wiz.tm=T;return}if(T-wiz.tm<250){wiz.s0=now;return}
  const isP=s==='g'||s==='b'||s==='c',isW=s==='L'||s==='R',done=o=>{const n=wiz.n;if(isW){const q=wiz.rest.find(p=>p.id===o.id);if(s==='L')n.st={id:o.id,t:'a',i:o.i,c:q?q.a[o.i]:0,L:o.v};else n.st.R=o.v}else if(/^h/.test(s))(n.H=n.H||{})[s.slice(1)]=o;else n[s]=o;go()};
  const bar=v=>{const e=document.getElementById('pbar');if(e)e.style.width=Math.round(cl(v,0,1)*100)+'%'};
  if(!wiz.hit){let m=null;now.forEach((p,k)=>{const q=wiz.s0[k];if(q.id!==p.id)return;p.a.forEach((v,i)=>{if(Math.abs(q.a[i])>1.05||Math.abs(v)>1.05)return;if(v!==q.a[i]&&wiz.f1[k+':'+i]==null)wiz.f1[k+':'+i]=v;if(wiz.n.st&&!isW&&p.id===wiz.n.st.id&&i===wiz.n.st.i)return;if(s==='R'){const z=wiz.n.st;if(p.id!==z.id||i!==z.i||(v-z.c)*(z.L-z.c)>=0)return}const d=Math.abs(v-(s==='R'?wiz.n.st.c:q.a[i]));if(d>(isW?.3:.4)&&(!m||d>m.d))m={id:p.id,t:'a',i,d,k,r:q.a[i],lo:Math.min(v,q.a[i]),hi:Math.max(v,q.a[i])}});if(!isW)p.b.forEach((v,i)=>{if(v>.5&&q.b[i]<.3&&(!m||m.t==='a'&&!isP))m={id:p.id,t:'b',i,d:1,k,r:0,lo:0,hi:v}});/* a button that was held when the step began counts again once it is let go */p.b.forEach((v,i)=>{if(v<.3)q.b[i]=v})});
    if(m){if(m.t==='b'&&!isP){done({id:m.id,t:'b',i:m.i,r:0,f:1});return}m.at=T;m.v=null;m.v1=m.t==='a'?wiz.f1[m.k+':'+m.i]:0;wiz.hit=m}return}
  const h=wiz.hit,p=now.find(p=>p.id===h.id);if(!p)return;const v=h.t==='a'?p.a[h.i]:p.b[h.i];h.lo=Math.min(h.lo,v);h.hi=Math.max(h.hi,v);if(h.v==null||Math.abs(v-h.v)>.015){h.v=v;h.at=T}bar(isW?Math.abs(v-h.r):isP?(h.hi-h.lo?Math.max(v-h.lo,h.hi-v)/(h.hi-h.lo):0):1);
  if(isW){if(T-h.at>650&&Math.abs(v-h.r)>.25)done({id:h.id,i:h.i,v});return}
  /* a pedal counts when it is back up. One that nobody had touched reads 0 at first, and then the first thing it says is where it rests */
  if(T-h.at>350){const f=h.hi-v>v-h.lo?h.hi:h.lo,back=Math.abs(v-h.r)<.12||Math.abs(h.r)<.1&&Math.abs(v)>.8&&v*h.v1>0;if(isP){if(back&&Math.abs(f-v)>.35)done({id:h.id,t:h.t,i:h.i,r:v,f})}else done({id:h.id,t:h.t,i:h.i,r:h.r,f:v})}}
const LAY=[['Left stick','Steer or walk'],['Right stick','Look around'],['Right trigger','Gas, or run on foot'],['Left trigger','Brake'],['LB / L1','Clutch, hold'],['B or RB / ○ or R1','Gear up, or D'],['X / □','Gear down, or R'],['A / ✕','E-brake while you drive. Also: start the engine, get in, use what is next to you'],['View / Share','Get out'],['Y / △','Switch the view'],['Menu / Options','Take control, or give it back to the AI'],['D-pad up and down','4-wheel drive'],['D-pad left','Lane help'],['D-pad right','Clutch help']];
function show(note){wiz=null;const l=pads();modal('<h2>Controller and wheel</h2>'+(note?'<p>'+note+'</p>':'')+(l.length?l.map(p=>'<p><b>'+nm(p).replace(/[<>&"]/g,'')+'</b><br>'+(std(p)&&!(W&&W.st&&W.st.id===p.id)?'Ready to use.':W&&[W.st,W.g,W.b,W.c].concat(Object.values(W.H||{})).some(b=>b&&b.id===p.id)?'Set up and ready.':'Not set up yet.')+'</p>').join(''):'<p>Nothing is connected yet. Pair or plug in your controller or wheel, then press any button on it. It shows up here.</p>')
  +(W&&W.st?'<p>How far you turn the wheel</p><div>'+[[1,'All the way'],[2,'Half'],[3.5,'A little']].map(q=>'<button class="chip'+((W.k||2)===q[0]?' on':'')+'" onclick="CFPAD.sens('+q[0]+')">'+q[1]+'</button>').join('')+'</div>':'')
  +(l.length?'<button class="b" onclick="CFPAD.begin()">Set up a wheel, pedals or shifter</button>':'<button class="b" onclick="CFPAD.show()">Look again</button>')+(W&&W.st&&l.length?'<button class="b g" onclick="CFPAD.only(\'hb\')">'+(W.hb?'Change the e-brake button':'Set an e-brake button')+'</button>':'')+(W?'<button class="b g" onclick="CFPAD.forget()">Forget my wheel</button>':'')+'<button class="b g" onclick="G.close()">Close</button>'
  +'<h3>Buttons on a controller</h3>'+LAY.map(q=>'<p style="margin:5px 0"><b>'+q[0]+'</b>: '+q[1]+'</p>').join('')+'<p class="dim">Controllers work on phones and computers. Steering wheels need a computer: phones do not pass them on to a web page.</p>')}
window.CFPAD={read,show,begin,next,skip(){if(wiz)go()},noShift,stop(){wiz=null;show()},sens(k){if(W){W.k=k;keep();show()}},forget(){W=null;keep();show()},buzz,feel,only(k){if(!W||!pads().length)return;wiz={i:STEPS.findIndex(s=>s[0]===k),n:W,f1:{},one:1};draw()},pads,get W(){return W}};
loop();
})();
