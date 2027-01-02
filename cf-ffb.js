/* CARPG — Redline Digital. Force feedback: what a real steering wheel does in your hands.
   A wheel with a motor holds itself in the middle with a strong spring until a game takes over. Here the game takes over: the spring goes off, and the motor pushes the way the front tires do.
   Two ways to the motor. Chrome and Edge on a computer can talk to a Logitech wheel on their own. Any other wheel goes through the Redline server app on the same computer, which uses the driver of the wheel. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),W=()=>window.CFPAD&&CFPAD.W;
let DMP=.5,dev=null,kind='',rep=0,len=7,slot=0,fi=0,ws=null,on=0,name='',last=0,sent=0,cur=0,out=0,px=null,pv=0,kick=0,kT=0,err='',test=0,tryT=0;
const CL=new Set([0xc294,0xc295,0xc298,0xc299,0xc29a,0xc29b,0xc24f,0xc266,0xc267,0xca03]),PP=new Set([0xc262,0xc26e]);
/* ---------- Logitech, straight from the browser ---------- */
const outs=d=>d.collections.flatMap(c=>c.outputReports||[]),size=r=>(r.items||[]).reduce((n,i)=>n+i.reportSize*i.reportCount,0)/8;
function cmd(...b){if(!dev)return Promise.resolve();const a=new Uint8Array(len);a.set(b.slice(0,len));return dev.sendReport(rep,a)}
/* the newer wheels for Xbox answer questions: what you ask carries a number, and the answer carries it back */
function ask(f,fn,p){return new Promise((ok,no)=>{const big=p.length>16,a=new Uint8Array(big?63:19);a[0]=255;a[1]=f;a[2]=fn|1;a.set(p,3);const end=e=>{dev.removeEventListener('inputreport',hear);clearTimeout(t);e?no(e):0},hear=e=>{const d=new Uint8Array(e.data.buffer,e.data.byteOffset,e.data.byteLength);if(e.reportId<16||e.reportId>18)return;if(d[1]===f&&d[2]===(fn|1)){end();ok(d.slice(3))}else if((d[1]===255||d[1]===143)&&d[2]===f)end(new Error('the wheel said no'))},t=setTimeout(()=>end(new Error('the wheel did not answer')),1500);dev.addEventListener('inputreport',hear);dev.sendReport(big?18:17,a).catch(end)})}
async function openHid(d){if(!d.opened)await d.open();const o=outs(d);dev=d;name=d.productName||'Logitech wheel';if(PP.has(d.productId)){kind='pp';fi=(await ask(0,0,[0x81,0x23]))[0];if(!fi)throw new Error('this wheel has no motor');await ask(fi,0x10,[]);await ask(fi,0x60,[900>>8,900&255]);/* the spring in the middle: off */const sp=new Uint8Array(18);sp[1]=6|128;await ask(fi,0x20,sp);slot=(await ask(fi,0x20,[0,128,0,0,0,0,0,0,0,0,0,0,0,0]))[0];deg(900)}
  else{kind='cl';const r=o.find(r=>r.reportId===0x30)||o[0];rep=r?r.reportId:0;len=r?Math.max(7,Math.round(size(r))||7):7;await cmd(0xf3);await cmd(0xf5);if(![0xc294,0xc295,0xc298,0xca03].includes(d.productId)){await cmd(0xf8,0x81,900&255,900>>8);deg(900)}await cmd(0x11,0,128,0,0,0,0)}
  on=1;err='';return 1}
const deg=v=>{const w=W();if(w&&w.deg!==v){w.deg=v;CFPAD.save()}};
/* ---------- every other wheel: through the app on this computer ---------- */
function openApp(){return new Promise((ok,no)=>{let s;try{s=new WebSocket('ws://127.0.0.1:8770/wheel')}catch(e){return no(new Error('this browser does not allow it'))}let got=0;const t=setTimeout(()=>{s.close();no(new Error('the server app did not answer. Open CARPG Server on this computer, version 1.8.0 or newer'))},9000);
  s.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.ok){clearTimeout(t);got=1;ws=s;kind='app';name=String(m.name||'Steering wheel').slice(0,40);on=1;err='';ok(1)}else if(m.err){clearTimeout(t);got=1;s.close();no(new Error(String(m.err).slice(0,160)))}};
  s.onerror=()=>{};s.onclose=()=>{clearTimeout(t);if(ws===s){ws=null;on=0;err='The server app was closed.'}if(!got)no(new Error('the server app was not found. Open CARPG Server on this computer, version 1.8.0 or newer'))}})}
function put(f){/* -1 .. 1, more than 0 turns the wheel to the right */const n=performance.now();if(!on||n-sent<11)return;const w=W()||{};f=cl(f*(w.fs||1),-1,1);if(Math.abs(f-out)<.004&&n-sent<120)return;sent=n;out=f;
  if(kind==='app'){if(ws&&ws.readyState===1&&ws.bufferedAmount<2000)ws.send('{"f":'+f.toFixed(3)+'}');return}
  const bad=e=>{if(on){on=0;err='The wheel stopped listening.'}};if(kind==='cl')cmd(0x1c,0,cl(Math.round(128-f*127),1,255),0,0,0,0).catch(bad);else if(kind==='pp'){const v=Math.round(f*32767)&65535,a=new Uint8Array(19);a.set([255,fi,0x21,slot,128,0,0,0,0,v>>8,v&255]);dev.sendReport(17,a).catch(bad)}}
/* when nothing tells the motor what to do, it lets go: paused, another tab, a page that hangs */
const loose=()=>{cur=0;if(on&&out!==0){sent=0;put(0);out=0}};
setInterval(()=>{if(on&&!test&&performance.now()-last>260)loose()},100);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loose()});addEventListener('pagehide',()=>{loose()});
if(navigator.hid)navigator.hid.addEventListener('disconnect',e=>{if(e.device===dev){dev=null;on=0;err='The wheel was unplugged.'}});
/* ---------- what you feel ----------
   A tire that is turned away from where it rolls wants to roll straight again. That pull grows until it grips as hard as it can, and then it goes light: that is how you feel the front slide before you see it.
   x = how far your wheel is turned (-1..1), me = the car */
function pull(x,ts,dt,me,o){const v=Math.abs(me.v),n=x-(px==null?x:px);px=x;pv+=(cl(n/Math.max(dt,.004),-6,6)-pv)*.6;let f=0;
  const roll=cl((v-.6)/6,0,1),back=me.v<-.3?.35:1;
  if(o.bike)f=-cl(x*3.6,-1,1)*.3*cl(v/12,0,1);
  else if(me.af!=null&&!o.big){/* on a straight road at speed the pull follows your hands and not every wiggle of the car: the push arrives a moment late, and a late push would make the car weave */const calm=cl((v-6)/9,0,1)*(1-cl((Math.abs(me.beta||0)-.05)/.07,0,1))*(1-cl((Math.abs(me.af)-.07)/.05,0,1)),a=me.af+(cl((me.st||0)*.55,-.07,.07)-me.af)*calm,u=Math.abs(a)/.12,mu=cl((o.grip||8.5)/8.5,.1,1.15),t=(.42*u*Math.exp(1-u)+.2*Math.sin(1.32*Math.atan(2.5*Math.abs(a)/.155)))*(1+.7*cl(-(me.lt||0),-.4,.6));f=-Math.sign(a)*t*mu*roll*back-cl(x*2,-1,1)*.1*roll}
  else f=-cl(x*2.2,-1,1)*cl(.1+v*.035,0,.62)*(v>.3?1:0);
  /* rubber on the ground is heavy to turn while you stand, and a little of it stays */
  const fr=(.16*(1-roll)+.035)*(o.big?1.3:1);f-=cl(pv*6,-1,1)*fr+cl(pv*DMP*(.3+.7*roll),-.62,.62);/* like the oil in a real steering rack: it stops the wheel from swinging by itself at speed */
  /* the road itself: a curb, grass and dirt, brakes that let go and grab again, tires that howl */
  if(kick){const q=(ts-kT)/1000;if(q>.28)kick=0;else f+=kick*Math.cos(q*58)*Math.exp(-q*13)}
  if(v>1.5){if(me.of||me.dt0)f+=(Math.sin(ts*.061)+Math.sin(ts*.143+1))*.055*cl(v/12,.3,1);if(me.absk)f+=(ts%70<35?.09:-.09);if(me.sldF>.25)f+=Math.sin(ts*.21)*.05*me.sldF;if(me.flat)f+=Math.sin(ts*.004*v)*.14}
  return cl(f,-1,1)}
const API={
  on:()=>on,state:()=>({on,kind,name,err,out}),can:()=>!!navigator.hid,
  drive(x,ts,dt,me,o){const w=W();last=performance.now();if(!on||test||!w)return;const g=w.fg==null?.7:w.fg,f=pull(x,ts,dt,me,o)*g,s=14*dt;cur+=cl(f-cur,-s,s);/* a gear-driven motor needs a little before it moves at all */put(Math.abs(cur)<.008?0:Math.sign(cur)*(kind==='app'?Math.abs(cur):.045+.955*Math.abs(cur)))},
  pull,tune(v){DMP=v},bump(s){kick=(Math.random()<.5?-1:1)*cl(s,0,1);kT=performance.now()},
  async start(k){const w=W();if(!w)return;err='';try{if(k==='hid'){const l=await navigator.hid.requestDevice({filters:[...CL,...PP].map(productId=>({vendorId:0x46d,productId}))});if(!l.length){CFPAD.show('No Logitech wheel was picked. If yours is not in the list, or it is another brand, use the server app button.');return}let ok=0,e1=null;for(const d of l)if(outs(d).length)try{await openHid(d);ok=1;break}catch(e){e1=e}if(!ok)throw e1||new Error('the browser cannot reach its motor')}else{CFPAD.show('Looking for the server app. If the browser asks whether this page may reach apps on this device, allow it.');await openApp()}w.ff=k;CFPAD.save();API.page()}catch(e){on=0;err='It did not work: '+e.message+'.';CFPAD.show(err)}},
  page(t){modal('<h2>Force feedback</h2><p>'+(t||'Connected to '+name.replace(/[<>&"]/g,'')+'.')+'</p><p>Put the wheel in the middle and take your hands off it. It will turn a little by itself, so the game learns which way is which.</p><button class="b" onclick="CFFFB.learn()">My hands are off. Test it</button><button class="b g" onclick="CFPAD.show()">Back</button>')},
  async learn(){if(!on)return CFPAD.show(err||'The wheel is not connected.');const w=W(),wait=ms=>new Promise(r=>setTimeout(r,ms)),x=()=>CFPAD.wheelX();test=1;w.fs=1;const a=x();let m=0;for(const p of[.28,.45,.65]){const t=performance.now();while(performance.now()-t<380){put(p);await wait(16);const d=x()-a;if(Math.abs(d)>Math.abs(m))m=d;if(Math.abs(m)>.05)break}if(Math.abs(m)>.012)break}sent=0;put(0);out=0;await wait(250);
    if(Math.abs(m)>.012){w.fs=m>0?1:-1;const t=performance.now();while(performance.now()-t<900&&Math.abs(x()-a)>.008){put(cl((a-x())*6,-.4,.4));await wait(16)}sent=0;put(0);out=0;test=0;CFPAD.save();CFPAD.show('Force feedback works. The wheel now pulls the way the front tires do.')}else{test=0;API.page('The motor did not move the wheel. Check that the wheel has its own power plugged in, close other games, and try again.')}},
  gain(v){const w=W();if(w){w.fg=v;CFPAD.save();CFPAD.show()}},off(){const w=W();loose();if(ws){const s=ws;ws=null;s.close()}if(dev){const d=dev;dev=null;d.close().catch(()=>{})}on=0;if(w){w.ff='';CFPAD.save()}CFPAD.show('Force feedback is off.')},
  html(){const w=W();if(!w||!w.st)return'';return'<h3>Force feedback</h3><p>'+(on?'On: '+name.replace(/[<>&"]/g,'')+'.':(err?err+' ':'')+'Is your wheel stiff, as if it does not want to turn? It holds itself in the middle until a game takes over its motor. Turn this on and the game does that.')+'</p>'+(on?'<div>'+[[.4,'Light'],[.7,'Normal'],[1,'Strong']].map(q=>'<button class="chip'+((w.fg==null?.7:w.fg)===q[0]?' on':'')+'" onclick="CFFFB.gain('+q[0]+')">'+q[1]+'</button>').join('')+'</div><button class="b g" onclick="CFFFB.page()">Test it again</button><button class="b g" onclick="CFFFB.off()">Turn force feedback off</button>':(navigator.hid?'<button class="b" onclick="CFFFB.start(\'hid\')">Logitech wheel</button>':'')+'<button class="b'+(navigator.hid?' g':'')+'" onclick="CFFFB.start(\'app\')">Any other wheel, with the server app</button><p class="dim">'+(navigator.hid?'':'Logitech wheels also work without the app, in Chrome or Edge. ')+'The app is for Windows and has to be open on this computer.</p>')},
  /* plugged in and allowed before: it comes back on its own */
  async again(){const w=W(),n=performance.now();if(on||test||!w||!w.ff||n<tryT)return;tryT=n+8000;try{if(w.ff==='hid'&&navigator.hid){for(const d of await navigator.hid.getDevices())if(d.vendorId===0x46d&&(CL.has(d.productId)||PP.has(d.productId))&&outs(d).length){await openHid(d);break}}else if(w.ff==='app')await openApp()}catch(e){on=0}}};
window.CFFFB=API;
})();
