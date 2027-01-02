/* CARPG — Redline Digital. What you hear outside: wind, leaves, birds, crickets, cars going by, the town far away and your own steps.
   Everything is made on the spot with Web Audio and follows what is really around you: the weather, the month, the hour, the trees and houses near you and the cars you see.
   In a vehicle or at home you hear it through the glass or the walls. In the menus it is quiet. Without this file the street is simply silent. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rn=(a,b)=>a+Math.random()*(b-a),Q=Math.PI/180;
let c=null,N=null,E={t:0},wh='',last=null,gone=0,side=1,nextB=0,nextX=0,gust=.5,gT=0;
/* ---------- the pieces ---------- */
const live=()=>{const F=window.CFS;if(!F||!F.on()||document.hidden)return null;const a=F.ctx&&F.ctx();return a&&a.state==='running'?a:null};
const pan=v=>{if(!c.createStereoPanner)return null;const p=c.createStereoPanner();p.pan.value=v||0;return p};
function bed(freq,type,q,to){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=N.noise;s.loop=true;s.loopStart=0;f.type=type;f.frequency.value=freq;f.Q.value=q||.7;g.gain.value=0;s.connect(f);f.connect(g);g.connect(to||N.lp);s.start(0,Math.random()*2);return{s,f,g}}
/* a field of crickets: a few near ones, each with its own beat, side by side in stereo */
function chirps(){const sr=c.sampleRate,n=Math.round(sr*4),b=c.createBuffer(2,n,sr);for(let k=0;k<7;k++){const f=4150+k*137,per=n/(5+k%3),at0=Math.random()*per,p=k/6,v=.05+.05*Math.random(),L=b.getChannelData(0),R=b.getChannelData(1);for(let m=0;m<5+k%3;m++)for(let j=0;j<3;j++){const a=Math.round(at0+m*per+j*sr*.034),len=Math.round(sr*.024);for(let i=0;i<len;i++){const y=Math.sin(i/len*Math.PI)**2*Math.sin(i/sr*6.283*f)*v,q=(a+i)%n;L[q]+=y*(1-p);R[q]+=y*p}}}return b}
function build(a){c=a;N={};const n=c.sampleRate*3,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;/* no click where it starts over */const x=2000;for(let i=0;i<x;i++)d[n-x+i]=d[n-x+i]*(1-i/x)+d[i]*(i/x);N.noise=b;
  N.g=c.createGain();N.g.gain.value=0;N.lp=c.createBiquadFilter();N.lp.type='lowpass';N.lp.frequency.value=16000;N.lp.Q.value=.3;N.lp.connect(N.g);N.g.connect(c.destination);
  /* your own steps do not go through the wall */N.me=c.createGain();N.me.gain.value=1.7;N.me.connect(c.destination);
  N.wind=bed(330,'lowpass',.4);N.leaf=bed(3600,'bandpass',.35);N.town=bed(170,'lowpass',.3);
  const s=c.createBufferSource(),g=c.createGain();s.buffer=chirps();s.loop=true;g.gain.value=0;s.connect(g);g.connect(N.lp);s.start();N.cri={s,g};
  N.cic=bed(5600,'bandpass',5);const o=c.createOscillator(),og=c.createGain();o.frequency.value=.13;og.gain.value=.006;o.connect(og);N.cicL=og;o.start();N.cicO=o;
  N.car=[0,1,2,3].map(()=>{const p=pan(0),t=bed(950,'lowpass',.3,p||N.lp),m=bed(130,'lowpass',.8,p||N.lp);if(p)p.connect(N.lp);return{p,t,m,id:null,d:0}})}
/* one note that slides: from, to, seconds, loudness, where, wobble */
function note(f0,f1,at,len,v,p,wob,type){const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);if(wob){const w=c.createOscillator(),k=c.createGain();w.frequency.value=wob[0];k.gain.value=wob[1];w.connect(k);k.connect(o.frequency);w.start(t);w.stop(t+len+.05)}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.02,len*.25));g.gain.setValueAtTime(v,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(p);o.start(t);o.stop(t+len+.05)}
function puff(freq,q,at,len,v,p,type){const t=c.currentTime+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=N.noise;f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.012,len*.2));g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(f);f.connect(g);g.connect(p);s.start(t,Math.random()*2);s.stop(t+len+.03)}
/* somewhere around you: the farther away, the softer and duller */
function spotAt(far){const p=pan(rn(-.9,.9)),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=9000-6500*far;if(p){f.connect(p);p.connect(N.lp)}else f.connect(N.lp);setTimeout(()=>{try{f.disconnect();p&&p.disconnect()}catch(e){}},26000);return f}
/* ---------- the birds. Each one sings the way that kind really does ---------- */
const BIRD={
  robin(p,v){let t=0;for(let i=0,n=3+Math.random()*4|0;i<n;i++){const f=rn(2100,3000);note(f,f*rn(.8,1.25),t,.14,v,p,[24,120]);note(f*1.1,f*rn(.75,1.2),t+.15,.13,v*.9,p,[20,90]);t+=rn(.36,.5)}},
  cardinal(p,v){for(let i=0,n=3+Math.random()*3|0;i<n;i++)note(3600,1900,i*.42,.32,v,p)},
  chickadee(p,v){note(3900,3850,0,.38,v*.8,p);note(3400,3350,.46,.42,v*.8,p)},
  sparrow(p,v){note(3300,3300,0,.1,v*.7,p);note(3300,3300,.18,.1,v*.7,p);for(let i=0;i<12;i++)note(4700,4100,.34+i*.055,.04,v*.6,p)},
  chip(p,v){for(let i=0,n=2+Math.random()*4|0;i<n;i++)note(4600,3500,i*rn(.2,.34),.06,v*.7,p)},
  dove(p,v){note(440,560,0,.3,v*1.2,p);note(620,520,.34,.5,v*1.3,p);for(const a of[1.2,1.95,2.7])note(500,470,a,.48,v*1.2,p)},
  crow(p,v){for(let i=0,n=2+Math.random()*3|0;i<n;i++){const t=i*.48;note(560,470,t,.24,v*.5,p,[62,170],'sawtooth');puff(1500,2,t,.24,v*.7,p)}},
  owl(p,v){for(const[t,l]of[[0,.22],[.5,.16],[.74,.16],[1.2,.4],[1.9,.42]])note(345,315,t,l,v*1.5,p)},
  gull(p,v){for(let i=0,n=3+Math.random()*3|0;i<n;i++)note(1500,950,i*.34,.27,v*.5,p,[38,130],'triangle')}};
function bird(){const e=E,h=e.h,m=e.m,day=h>=e.up-.8&&h<e.dn;let L=[];if(day){L=m>=2&&m<=8?['robin','robin','cardinal','sparrow','chickadee','chip','chip','dove','crow']:m<=10&&m>=9?['chip','chickadee','crow','dove','chip']:['chickadee','crow','chip'];if(e.sea)L.push('gull','gull','gull')}else if(e.tree>12&&e.T>25&&Math.random()<.2)L=['owl'];
  if(!L.length||e.rain>.4)return;const far=rn(.1,1);BIRD[L[Math.random()*L.length|0]](spotAt(far),.05*(1.15-far)*(e.tree>4?1:.6))}
/* things that happen now and then */
function dog(far){const p=spotAt(far),v=.32*(1.1-far),f=rn(300,620);let t=0;for(let i=0,n=2+Math.random()*4|0;i<n;i++){note(f*1.25,f*.7,t,.13,v*.55,p,[70,60],'sawtooth');puff(f*2.2,1.2,t,.12,v,p);t+=rn(.24,.6)}}
function honk(far){const p=spotAt(far),n=Math.random()<.3?2:1;for(let i=0;i<n;i++)for(const f of[392,494])note(f,f,i*.32,n>1?.18:rn(.25,.7),.05*(1.15-far),p,0,'sawtooth')}
function plane(){const p=pan(-.8),f=c.createBiquadFilter(),s=c.createBufferSource(),g=c.createGain(),t=c.currentTime,L=24;s.buffer=N.noise;s.loop=true;f.type='lowpass';f.Q.value=.8;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(620,t+L*.45);f.frequency.linearRampToValueAtTime(190,t+L);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+L*.45);g.gain.linearRampToValueAtTime(0,t+L);s.connect(f);f.connect(g);if(p){p.pan.linearRampToValueAtTime(.8,t+L);g.connect(p);p.connect(N.lp)}else g.connect(N.lp);s.start(t);s.stop(t+L+.1)}
function thunder(){const p=spotAt(rn(.2,.9)),v=rn(1.6,3.4);if(Math.random()<.4)puff(900,.4,0,.5,v*.5,p);let t=0;for(let i=0;i<6;i++){puff(rn(60,150),.5,t,rn(1.2,2.8),v*(1-i*.13),p,'lowpass');t+=rn(.15,.7)}}
function now_(){const e=E,o=[];if(e.house>3)o.push([dog,e.h>6&&e.h<23?3:.8]);if(e.house>25)o.push([honk,e.h>6&&e.h<22?3*e.city+.3:.4]);if(e.rain<.4&&e.h>6)o.push([plane,.9]);if(e.storm)o.push([thunder,12]);let s=0;for(const x of o)s+=x[1];let r=Math.random()*Math.max(s,.01);for(const x of o)if((r-=x[1])<=0){x[0]===dog||x[0]===honk?x[0](rn(.35,1)):x[0]();return}}
/* ---------- what is around you. Looked up every few seconds ---------- */
function here(){try{const V=window.CF3D;if(V&&V.on()){const p=V.port.pose();if(p){const l=V.port.LL(p.x,p.z);return l.lat!=null?l:{lat:l[0],lng:l[1]}}}if(S.trip){const n=tripNow(NOW());if(n&&n.pos)return n.pos}return S.loc&&S.loc.lat!=null?S.loc:S.garage}catch(e){return S.garage}}
const sqr=p=>{const x=(p.lng+180)/360*16384,y=(1-Math.asinh(Math.tan(p.lat*Q))/Math.PI)/2*16384,X=Math.floor(x),Y=Math.floor(y),d=window.CFSCENE&&CFSCENE.peek(X,Y);return d?[d,(x-X)*d.M,(y-Y)*d.M]:null};
function look(){const p=here();E.t=performance.now();E.p=p;const d=new Date(NOW());E.h=d.getHours()+d.getMinutes()/60;E.m=(d.getMonth()+(p.lat<0?6:0))%12;const k=Math.cos((E.m-5.7)/12*6.283);E.up=6.6-1.3*k*cl(Math.abs(p.lat)/40,0,1.3);E.dn=19+1.6*k*cl(Math.abs(p.lat)/40,0,1.3);
  let w=null,q='clear';try{q=weather();w=realWx()}catch(e){}E.T=w?w.temp:40+25*k;E.wind=w?w.wind:7;E.rain=q==='hrain'?1:q==='rain'?.6:0;E.storm=!!(w&&w.storm)||q==='hrain';E.snow=/snow|slush/.test(q)||!!(w&&w.snowIn>=1);E.wet=E.rain>0||q==='wet';
  let tree=0,house=0,sea=0;const o=sqr(p);if(o){const[a,x,y]=o;try{CFSCENE.near(a.tree,[x-55,y-55,x+55,y+55],0,1,(u,v)=>{if(Math.hypot(u-x,v-y)<55)tree++})}catch(e){}for(const f of a.build||[]){const b=f.B||f.b&&f.b.map(v=>v*a.M);if(b&&b[0]<x+170&&b[2]>x-170&&b[1]<y+170&&b[3]>y-170)house++}for(const f of a.water||[]){const b=f.B||f.b&&f.b.map(v=>v*a.M);if(b&&b[2]-b[0]>200&&b[0]<x+300&&b[2]>x-300&&b[1]<y+300&&b[3]>y-300)sea=1}E.tree=tree;E.house=house}else if(E.tree==null){E.tree=6;E.house=15}
  E.sea=sea;E.city=cl(E.house/110,0,1);
  /* the beds */const t=c.currentTime,night=E.h>E.dn+.4||E.h<E.up-1,busy=E.h<5?.25:E.h<7?.6:E.h<20?1:E.h<23?.7:.4;
  N.town.g.gain.setTargetAtTime((.05+.2*E.city)*busy*(E.snow?.6:1),t,2);
  /* crickets sing faster and higher when it is warm, and not at all below 50 */const cr=night&&E.m>=3&&E.m<=9&&E.T>50&&E.rain<.6?cl((E.T-48)/14,0,1)*(1.1-.6*E.city):0;N.cri.g.gain.setTargetAtTime(cr*.55,t,2);N.cri.s.playbackRate.setTargetAtTime(cl(.8+(E.T-55)*.009,.75,1.12),t,2);
  const ci=!night&&E.m>=5&&E.m<=8&&E.T>79&&E.h>9&&E.rain<.4&&E.tree>3?1:0;N.cic.g.gain.setTargetAtTime(ci*.03,t,3);try{if(ci&&!N.cicOn){N.cicL.connect(N.cic.g.gain);N.cicOn=1}else if(!ci&&N.cicOn){N.cicL.disconnect();N.cicOn=0}}catch(e){}}
/* wind comes in gusts, and leaves only rustle when there are any */
function blow(ts){if(ts<gT)return;gT=ts+rn(1500,4500);gust=rn(.35,1);const t=c.currentTime,w=cl(E.wind/26,.06,1.5),v=w*gust;N.wind.g.gain.setTargetAtTime(.05+.38*v,t,1.1);N.wind.f.frequency.setTargetAtTime(210+420*v,t,1.1);N.leaf.g.gain.setTargetAtTime(cl(E.tree/18,0,1)*(E.m>=4&&E.m<=9?1:.22)*(E.snow?.3:1)*v*.13,t,.9)}
/* ---------- the cars that go by ---------- */
function cars(){const V=window.CF3D,t=c.currentTime,L=[];if(V&&V.on())try{const w=V.world(),p=V.port.pose(),m=w.cam.matrixWorld.elements;if(p)for(const a of w.ambient){const x=a.x-p.x,z=a.z-p.z,d=Math.hypot(x,z);if(d<75&&a.v>.4)L.push({a,d,pn:cl((x*m[0]+z*m[2])/Math.max(6,d),-1,1)})}}catch(e){}L.sort((a,b)=>a.d-b.d);L.length=Math.min(4,L.length);
  for(const u of N.car)if(u.a&&!L.some(l=>l.a===u.a))u.a=null;for(const l of L)if(!N.car.some(u=>u.a===l.a)){const u=N.car.find(u=>!u.a);if(u){u.a=l.a;u.d=l.d;u.ts=t}}
  for(const u of N.car){const l=u.a&&L.find(l=>l.a===u.a);if(!l){u.t.g.gain.setTargetAtTime(0,t,.12);u.m.g.gain.setTargetAtTime(0,t,.12);continue}
    const v=Math.abs(l.a.v),k=1/(1+(l.d/9)**2)*(1-l.d/76),vr=t>u.ts?(l.d-u.d)/(t-u.ts):0;u.d=l.d;u.ts=t;/* higher while it comes, lower once it is past you */const dp=cl(1-vr/343*2.2,.75,1.25),big=l.a.len>7?1.6:1;
    if(u.p)u.p.pan.setTargetAtTime(l.pn*.85,t,.08);u.t.g.gain.setTargetAtTime(cl(v/17,0,1.5)**1.4*k*.8*(E.wet?1.5:1)*(E.snow?.5:1),t,.09);u.t.f.frequency.setTargetAtTime((E.wet?2600:850)+v*28,t,.15);u.t.s.playbackRate.setTargetAtTime(dp,t,.1);
    u.m.g.gain.setTargetAtTime((.35+cl(v/14,0,1)*.6)*k*big,t,.09);u.m.f.frequency.setTargetAtTime((105+v*5)*dp/Math.sqrt(big),t,.1)}}
/* ---------- your steps: one each time you have gone the length of a step, and the ground decides how it sounds ---------- */
function under(){const o=E.p&&sqr(here());if(!o)return 1;try{return CFSCENE.onPave(o[0],o[1],o[2])}catch(e){return 1}}
let nS=0;function step(run){nS++;side=-side;const g=under(),v=run?1.35:.8,p=pan(side*.13);if(p)p.connect(N.me);const to=p||N.me,j=rn(.88,1.12);
  if(E.snow){puff(1900*j,.8,0,.16,.16*v,to);puff(3400*j,1.2,.03,.11,.09*v,to)}else if(!g){puff(620*j,.6,0,.13,.17*v,to);puff(3800*j,.6,.02,.1,.035*v,to)}else{puff(170*j,1,0,.075,.5*v,to);puff(1300*j,1.4,.002,.045,.17*v,to);puff(2300*j,2,.05,.03,.05*v,to)}
  if(E.wet&&!E.snow)puff(2900*j,.7,.01,.12,.08*v,to)}
/* only somebody who walks makes steps: not on a motorcycle, a board, a mower or a boat, and not in a seat behind somebody */
const walks=()=>{if(window.CFROLL&&(CFROLL.on()||CFROLL.tripOn()))return false;if(S.ctl)return S.ctl.k==='walk';if(S.race)return false;return!S.trip||S.trip.mode==='walk'};
function feet(ts){if(!walks()){last=null;gone=0;return}const V=window.CF3D;let d=0,v=0;if(V&&V.on()){const p=V.port.pose();if(!p)return;if(last&&last.k===3){const q=Math.hypot(p.x-last.x,p.z-last.z);if(q<3){d=q;const s=(ts-last.t)/1000;v=s>0?q/s:0}}last={k:3,x:p.x,z:p.z,t:ts};const m=window.CFPLAY&&CFPLAY.pos&&S.ctl&&CFPLAY.pos();if(m&&(m.jy>0||m.sit))return}
  else{if(!(S.trip&&S.trip.mode==='walk'&&ui.tab==='map')){last=null;return}if(last&&last.k===2){const s=(ts-last.t)/1000;v=1.34;d=Math.min(.6,s*v)}last={k:2,t:ts}}
  E.v=(E.v||0)+(v-(E.v||0))*.35;gone+=d;const run=E.v>2.7,L=run?cl(.62+E.v*.17,1,2):.74;if(gone>=L){gone=E.v<.25?0:gone%L;step(run)}else if(v<.05)gone=Math.min(gone,L*.6)}
/* ---------- where are you: '' menus, 'out', 'cab' in a vehicle, 'in' at home behind a wall ---------- */
function where(){if(typeof S==='undefined'||!S||!S.garage||ui.tab!=='map')return'';const f=document.getElementById('front');if(f&&getComputedStyle(f).display!=='none'||window.CFINTRO&&CFINTRO.on()||window.CFFRONT&&CFFRONT.note&&CFFRONT.note())return'';
  const bike=x=>x&&x.spec&&x.spec.bike;if(S.ctl)return S.ctl.k==='drive'?bike(carById(S.ctl.c))?'out':'cab':'out';if(S.race)return'cab';if(S.trip){if(S.trip.mode==='walk')return'out';const n=tripNow(NOW());return n&&!n.done&&S.trip.legs[n.leg].pickup||bike(tripCar(S.trip))?'out':'cab'}
  const V=window.CF3D;return V&&V.on()?'out':S.loc&&S.loc.place==='home'?'in':'out'}
const LV={'':[0,16000],out:[1,16000],cab:[.42,620],in:[.45,520]};
function tick(){const a=live();if(!a){last=null;return}const ts=performance.now(),w=where();if(!w&&(!N||wh==='')){wh=w;return}if(a!==c){if(!w)return;build(a);wh='?';E={t:0};gT=0;nextB=ts+1500;nextX=ts+9000}
  if(w!==wh){wh=w;last=null;gone=0;const l=LV[w];N.g.gain.setTargetAtTime(l[0]*.62,c.currentTime,.25);N.lp.frequency.setTargetAtTime(l[1],c.currentTime,.12)}if(!w)return;
  if(!E.t||ts-E.t>3000)look();blow(ts);cars();if(w==='out'){feet(ts)}else last=null;
  if(ts>nextB){const dawn=E.h>E.up-.8&&E.h<E.up+2.5;nextB=ts+rn(1200,dawn?4500:9000)*(E.m<2||E.m>9?2.6:1)*(E.T<20?2:1)*(E.wind>22?2:1);if(w==='out')bird()}
  if(ts>nextX){nextX=ts+rn(14000,42000)*(E.storm?.6:1);if(w==='out'||E.storm)now_()}}
setInterval(()=>{try{tick()}catch(e){window.CFOUTERR=e}},80);
window.CFOUT={steps:()=>nS,state:()=>({wh,E,g:N&&N.g.gain.value,cars:N&&N.car.map(u=>u.a?+u.t.g.gain.value.toFixed(3):0),beds:N&&{wind:N.wind.g.gain.value,leaf:N.leaf.g.gain.value,town:N.town.g.gain.value,cri:N.cri.g.gain.value}}),try:k=>{if(!N)return;if(BIRD[k])BIRD[k](spotAt(.2),.05);else({dog:()=>dog(.4),honk:()=>honk(.4),plane,thunder,step:()=>step(0)})[k]()},_:()=>N};
})();
