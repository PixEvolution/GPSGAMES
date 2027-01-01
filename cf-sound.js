/* CARPG — Redline Digital. Every sound is made on the spot with Web Audio. There are no sound files. */
(function(){
/* Safari keeps every change of a volume or a tone ever asked for and walks through all of them for each new one. An engine asks 30 times a second, so a long drive got slower and slower. The old ones are done: throw them out now and then, the sound stays where it is */
try{const A=window.AudioParam&&AudioParam.prototype,f=A&&A.setTargetAtTime;if(f)A.setTargetAtTime=function(v,t,c){if((this._n=(this._n||0)+1)>40){this._n=1;this.cancelScheduledValues(0)}return f.call(this,v,t,c)}}catch(e){}
let ac=null,dead=false,out=null,on=localStorage.getItem('cf_snd')!=='0',eng=null,rainG=null,noiseB=null;
/* A phone takes the sound away when it locks, a call comes in or you switch apps. Waking it only works from inside a touch.
   If it will not wake, throw it out, and the next touch builds a new one. */
function drop(){const a=ac;ac=out=eng=rainG=noiseB=null;for(const k in bufs)delete bufs[k];dead=false;try{if(a&&a.state!=='closed')a.close().catch(()=>{})}catch(e){}}
function start(){if(!on)return;try{if(ac&&(dead||ac.state==='closed'))drop();if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ac.state!=='running'){const a=ac,p=a.resume();if(p&&p.catch)p.catch(()=>{});const s=a.createBufferSource();s.buffer=a.createBuffer(1,1,a.sampleRate);s.connect(a.destination);s.start(0);
    setTimeout(()=>{if(ac===a&&on&&!document.hidden&&a.state!=='running')dead=true},600)}}catch(e){drop()}}
/* sometimes a phone says the sound is running while its clock stands still */
let ckT=0,ckA=0;function check(){if(!live())return;const n=performance.now();if(n-ckT<1500)return;if(ckT&&n-ckT<8000&&ac.currentTime===ckA)dead=true;ckT=n;ckA=ac.currentTime}
/* phones only allow sound after a touch */
['pointerdown','pointerup','touchend','click','keydown'].forEach(e=>window.addEventListener(e,()=>{if(!ac||dead||ac.state!=='running')start()},{passive:true,capture:true}));
const live=()=>on&&ac&&ac.state==='running'&&!document.hidden;
function loop(freq,type){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f);f.connect(g);g.connect(out);s.start();return{f,g}}
/* ---------- the engine ----------
   Every cylinder gives one soft push of exhaust in two turns of the crank. The loop below holds 16 such rounds in the order that engine really fires, no two pushes quite alike, and it plays faster as the engine turns faster.
   The pipes, the muffler and the body of the car do not change with speed, so they are filters that stay where they are. That is what makes it an engine and not a buzzer. */
const REF=1500,CYC=16;
/* where in the 720 degrees each cylinder fires, and which side of the engine it is on */
const FIRE={S2:[[0,1],[360,.95]],T2:[[0,1],[180,.9],[360,1],[540,.9]],1:[[0,1]],2:[[0,1],[360,1]],V2:[[0,1],[405,.86]],3:[[0,1],[240,.95],[480,1]],4:[[0,1],[180,.93],[360,.98],[540,.95]],5:[[0,1],[144,.93],[288,1],[432,.95],[576,.97]],6:[[0,1],[120,.84],[240,1],[360,.84],[480,1],[600,.84]],I6:[[0,1],[120,.97],[240,1],[360,.97],[480,1],[600,.97]],8:[[0,1],[90,.66],[180,.66],[270,1],[360,.66],[450,1],[540,1],[630,.66]],10:[...Array(10)].map((_,i)=>[i*72,i%2?.85:1]),12:[...Array(12)].map((_,i)=>[i*60,i%2?.92:1])};
const bufs={};
function pulses(key,cyl,dz,sick,hard){const id=key+dz+sick+hard+ac.sampleRate;if(bufs[id])return bufs[id];const sr=ac.sampleRate,cyc=120/REF*sr,n=Math.round(cyc*CYC),d=new Float32Array(n),F=FIRE[key]||FIRE[cyl]||FIRE[4];let h=7;const rnd=()=>{h=Math.imul(h^h>>>15,2246822519)+0x9E3779B9|0;return((h^h>>>13)>>>0)/4294967296};
  /* the push itself: up fast, down slower, and a small pull after it. Wider with few cylinders. Gas pedal down makes it steeper */
  const w=cyc/Math.pow(F.length,.6)*(hard?.052:.085)*(dz?.8:1),len=Math.round(w*11);
  for(let c=0;c<CYC;c++)F.forEach((f,k)=>{let a=f[1]*(1+(rnd()-.5)*(hard?.1:.16));if(sick&&k===F.length-1)a*=sick>1?.12:.55;if(sick&&rnd()<.03*sick)a*=.5;const at=Math.round((c+f[0]/720+(rnd()-.5)*.004)*cyc);for(let i=0;i<len;i++){const x=i/w,y=x*Math.exp(1-x)-.42*Math.max(0,x-1.6)*Math.exp(1-Math.max(0,x-1.6)*.8)*.6;d[(at+i+n)%n]+=a*y}
    /* a diesel knocks each time it fires */if(dz){const q=Math.round(sr*.007);for(let i=0;i<q;i++){const e=Math.exp(-i/(sr*.0013));d[(at+i+n)%n]+=a*e*.42*Math.sin(i/sr*6.283*1750)*(.7+.6*rnd())}}});
  /* the breath of the gas itself, strongest while a valve is open */
  let lp=0;for(let i=0;i<n;i++){lp+=(rnd()*2-1-lp)*.22;d[i]+=lp*(hard?.3:.16)*Math.max(.15,Math.min(1.2,d[i]))}
  let m=0;for(const x of d)m+=x;m/=n;let e=0;for(let i=0;i<n;i++){d[i]-=m;e+=d[i]*d[i]}e=.2/Math.sqrt(e/n);for(let i=0;i<n;i++)d[i]*=e;const b=ac.createBuffer(1,n,sr);b.getChannelData(0).set(d);return bufs[id]=b}
function build(key,cyl,dz,sick){const g=ac.createGain(),lp=ac.createBiquadFilter(),l2=ac.createBiquadFilter(),hp=ac.createBiquadFilter(),sum=ac.createGain(),a=ac.createBufferSource(),b=ac.createBufferSource(),ga=ac.createGain(),gb=ac.createGain(),t=ac.currentTime+.02;
  a.buffer=pulses(key,cyl,dz,sick,0);b.buffer=pulses(key,cyl,dz,sick,1);a.loop=b.loop=true;a.connect(ga);b.connect(gb);ga.connect(sum);gb.connect(sum);gb.gain.value=0;hp.type='highpass';hp.frequency.value=38;let p=sum;
  /* exhaust pipe, muffler box, the body around you */for(const[f,q,v]of key==='V2'||cyl<3?[[95,1.1,5],[260,1.2,5],[620,1.4,2]]:cyl>=8?[[72,1,5],[155,1.1,6],[330,1.3,3]]:[[88,1,4],[190,1.1,5],[410,1.4,2]]){const k=ac.createBiquadFilter();k.type='peaking';k.frequency.value=f;k.Q.value=q;k.gain.value=v;p.connect(k);p=k}
  lp.type=l2.type='lowpass';lp.Q.value=.6;l2.Q.value=.5;lp.frequency.value=l2.frequency.value=420;p.connect(hp);hp.connect(lp);lp.connect(l2);l2.connect(g);g.gain.value=0;g.connect(out);a.playbackRate.value=b.playbackRate.value=.5;a.start(t);b.start(t);return{a,b,ga,gb,lp,l2,g}}
/* an automatic gearbox that makes up its mind: it shifts up later with your foot down, waits before it shifts again, and does not hunt between two gears */
const UP=[15,27,41,56],PER=[118,72,48,35.5,27.5];
function box(s,mph,load,dt,rev,idle){rev=rev||1;idle=idle||760;dt=Math.min(.6,Math.max(0,dt||0));if(s.g==null){s.g=Math.max(0,UP.filter(u=>mph>u).length);s.w=0;s.rpm=0}s.ld=(s.ld||0)+(load-(s.ld||0))*(1-Math.exp(-dt/.5));s.w-=dt;const k=1+s.ld*.75;
  if(s.w<=0){if(s.g<4&&mph>UP[s.g]*k){s.g++;s.w=1.6}else if(s.g>0&&mph<UP[s.g-1]*Math.min(k,1+s.ld*.45)-6){s.g--;s.w=mph<12?.4:1.3}}
  const slip=mph<30||s.ld>.3?load*(420+260*load):load*120,want=mph<.6?idle+load*1500:Math.max(idle+90+load*450,mph*PER[s.g]+slip);s.rpm=s.rpm?s.rpm+(want-s.rpm)*(1-Math.exp(-dt/(want>s.rpm?.3:.22))):want;return s.rpm*rev}
let bx={},lastE=0,mS=0,ldS=0;
function engine(o){check();if(!live()||!o){if(eng&&ac){const t=ac.currentTime;eng.g.gain.setTargetAtTime(0,t,.12);eng.road.g.gain.setTargetAtTime(0,t,.15);eng.wind.g.gain.setTargetAtTime(0,t,.15)}if(!o){bx={};lastE=0}return}
  const now=performance.now(),dt=lastE?Math.min(1,(now-lastE)/1000):.25;if(!lastE){mS=o.mph||0;ldS=0}lastE=now;const m0=mS;mS+=(Math.min(199,Math.max(0,o.mph||0))-mS)*(1-Math.exp(-dt/(o.rpm?.12:.7)));if(mS<.3)mS=0;const mph=mS;
  /* how hard it pulls: your foot, or how fast the car gains speed and how steep the road is */
  const acc=(mph-m0)/Math.max(.05,dt),ld=o.load!=null?o.load:Math.max(0,Math.min(1,.1+acc*.13+(o.grade||0)*.07+(mph>45?.08:0)));ldS+=(ld-ldS)*(1-Math.exp(-dt/(o.load!=null?.12:.6)));
  const cyl=Math.max(1,Math.min(12,Math.round(o.cyl||4))),key=o.key?o.key:o.twin||cyl===2&&o.rev>1?'V2':cyl===6&&o.inline?'I6':FIRE[cyl]?cyl:cyl>8?10:cyl===7?8:4,dz=o.diesel?1:0,sick=o.rough>=2?2:o.rough>.62?1:0,id=key+'|'+dz+'|'+sick;
  const rpm=o.rpm||box(bx,mph,ldS,dt,o.rev,dz?700:760),t=ac.currentTime;
  if(!eng)eng={road:loop(420,'lowpass'),wind:loop(900,'bandpass')},eng.wind.f.Q.value=.35;
  if(eng.id!==id){if(eng.a){const x=eng;x.g.gain.setTargetAtTime(0,t,.08);x.a.stop(t+.6);x.b.stop(t+.6)}Object.assign(eng,build(key,cyl,dz,sick),{id})}
  const r=Math.max(.16,Math.min(9,rpm/REF)),tc=o.rpm?Math.max(.045,Math.min(.12,dt*.6)):Math.max(.09,Math.min(.35,dt*.55));for(const x of[eng.a,eng.b])x.playbackRate.setTargetAtTime(r,t,tc);
  const L=ldS,hi=Math.min(1,rpm/6000/(o.rev||1)),c=(o.cab?.72:1)*(dz?1.5:1)*(o.rev>1?1.35:1)*(o.raw||1)*(230+330*hi+520*L*(.35+hi)+(dz?300:0));eng.lp.frequency.setTargetAtTime(c,t,.15);eng.l2.frequency.setTargetAtTime(c*2.1,t,.15);
  eng.ga.gain.setTargetAtTime(1-.75*L,t,.12);eng.gb.gain.setTargetAtTime(.95*L,t,.12);
  /* quiet at idle, a hum on the highway, loud only when you ask for it */
  eng.g.gain.setTargetAtTime((o.cab?.85:1)*(o.vol||1)*(cyl>=8?.82:1)*(.2+.1*hi+.3*L*(.5+hi*.5)),t,.15);
  const q=Math.min(1,mph/75);eng.road.g.gain.setTargetAtTime(Math.min(.3,q*(o.unpaved?.34:.2))*(o.wet?1.4:1),t,.4);eng.road.f.frequency.setTargetAtTime(o.wet?800:o.unpaved?520:150+q*170,t,.4);eng.wind.g.gain.setTargetAtTime(q*q*(o.cab?.03:.05),t,.5);eng.wind.f.frequency.setTargetAtTime(500+q*500,t,.5)}
function rain(v){if(!live()){if(rainG)rainG.g.gain.value=0;return}if(!rainG){if(!v)return;rainG=loop(1900,'bandpass');rainG.f.Q.value=.4}rainG.g.gain.setTargetAtTime(v*.1,ac.currentTime,.8)}
function tone(f,at,len,type,vol){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.03)}
function hit(at,freq,len,vol){const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;f.type='bandpass';f.frequency.value=freq;f.Q.value=3;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+len+.03)}
const FX={door(){hit(0,170,.16,.9);hit(.012,900,.05,.35);tone(74,0,.13,'sine',.25)},cash(){hit(0,3200,.05,.2);tone(1318,.05,.25,'sine',.1);tone(1760,.12,.4,'sine',.1)},msg(){tone(880,0,.12,'sine',.12);tone(1175,.11,.2,'sine',.12)},knock(){for(const a of[0,.16,.32])hit(a,240,.08,.8)},
  crash(){hit(0,160,.5,.9);hit(.03,2400,.35,.35);hit(.12,900,.4,.3)},chirp(){tone(880,0,.22,'sawtooth',.05);tone(1040,.03,.2,'sawtooth',.04);hit(0,3000,.22,.25)},bolt(){hit(0,2600,.04,.4);hit(.07,2300,.04,.35)},slip(){tone(210,0,.12,'sawtooth',.08)},click(){hit(0,1900,.04,.6)},crank(){for(let i=0;i<9;i++){hit(i*.15,190,.1,.5);tone(i%2?92:84,i*.15,.13,'sawtooth',.05)}},start(){for(let i=0;i<5;i++){hit(i*.14,200,.1,.5);tone(i%2?95:86,i*.14,.12,'sawtooth',.05)}tone(120,.72,.5,'sawtooth',.09);tone(70,.72,.9,'triangle',.14)},squeal(){tone(2650,0,.5,'sawtooth',.025);tone(2720,.08,.6,'square',.012)},grind(){for(let i=0;i<7;i++)hit(i*.07,700+i%2*160,.09,.45)},clunk(){hit(0,150,.1,.9);hit(.13,190,.09,.6)},bump(){hit(0,110,.12,.6);hit(.16,100,.14,.5)},ticks(){for(let i=0;i<9;i++)hit(i*.1,2100,.03,.4)},pops(){for(const a of[0,.13,.31,.42])hit(a,130,.09,.8)},pump(){tone(310,0,1.7,'triangle',.018);tone(622,0,1.7,'sine',.006)},chime(){for(const a of[0,.55,1.1])tone(1046,a,.45,'sine',.045)},
  bounce(){tone(92,0,.11,'sine',.4);hit(0,260,.06,.3)},board(){hit(0,420,.09,.5);tone(150,0,.09,'sine',.2)},rim(){tone(410,0,.4,'triangle',.1);tone(655,0,.28,'triangle',.06);hit(0,1500,.04,.3)},swish(){for(let i=0;i<4;i++)hit(i*.03,3600-i*500,.12,.22)},throw(){hit(0,900,.07,.12)},splash(){hit(0,700,.3,.4);hit(.05,1700,.35,.25);hit(.16,2600,.25,.12)},reel(){for(let i=0;i<5;i++)hit(i*.045,3300,.018,.2)},vend(){hit(0,1900,.04,.5);hit(.5,300,.12,.6);hit(.62,520,.1,.4);tone(120,.5,.12,'sine',.2)},
  pour(){for(let i=0;i<10;i++)hit(i*.07,420+Math.random()*500,.09,.14)}};
/* the starter: a gear whines while each cylinder pushes back in turn. A weak battery turns it slowly */
function crank(sec,cyl,slow){if(!live())return;try{const t=ac.currentTime,o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),r=slow?.45:1,step=.42/(r*Math.max(3,cyl||4));hit(0,1700,.04,.5);o.type='sawtooth';f.type='lowpass';f.frequency.value=950;o.frequency.setValueAtTime(70*r,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.06);for(let x=.06;x<sec;x+=step){g.gain.linearRampToValueAtTime(.035,t+x+step*.4);g.gain.linearRampToValueAtTime(.1,t+x+step*.9);o.frequency.setValueAtTime(150*r,t+x);o.frequency.linearRampToValueAtTime(118*r,t+x+step*.8);hit(x,170*r+40,.07,.22)}g.gain.setValueAtTime(.05,t+sec);g.gain.exponentialRampToValueAtTime(.0005,t+sec+.12);o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+sec+.15)}catch(e){}}
let lastT=0;function play(k){if(!live()||!FX[k])return;const n=performance.now();if(n-lastT<120)return;lastT=n;try{FX[k]()}catch(e){}}
/* trains: the bell at the crossing, the horn (five notes at once) and the ground shaking */
let trn=null;const train={bell(v){if(!live())return;try{for(const[f,a,l]of[[780,1,.42],[1575,.5,.3],[2440,.3,.18]])tone(f,0,l,'sine',.11*a*v);hit(0,2600,.03,.12*v)}catch(e){}},
  on(){if(trn&&trn.ac===ac)return trn;const g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;g.gain.value=0;f.connect(g);g.connect(out);const o=[311,370,415,494,622].map((h,i)=>{const o=ac.createOscillator(),k=ac.createGain();o.type='sawtooth';o.frequency.value=h;o.detune.value=(i%2?5:-4);k.gain.value=.05;o.connect(k);k.connect(f);o.start();return o});return trn={ac,g,f,o,r:loop(95,'lowpass'),s:loop(2300,'bandpass'),c:0}},
  horn(v,hi){if(!live()||!v&&!trn)return;const t=train.on();t.g.gain.setTargetAtTime(v*.5,ac.currentTime,v?.09:.16);t.f.frequency.setTargetAtTime(500+1500*v,ac.currentTime,.2);if(hi!=null)t.o.forEach((o,i)=>o.detune.setTargetAtTime((i%2?5:-4)+(hi?260:0),ac.currentTime,.05))},
  rumble(v,sp){if(!live()||!v&&!trn)return;const t=train.on(),n=ac.currentTime;t.r.g.gain.setTargetAtTime(v*.95,n,.3);t.s.g.gain.setTargetAtTime(v*v*.05,n,.3);if(v>.25&&sp&&n>t.c){/* wheels over a joint */t.c=n+Math.max(.35,17/sp);hit(0,260,.05,.35*v);hit(.11,240,.05,.3*v)}}};
window.CFS={wake:start,train,play,crank,engine,box,rain,on:()=>on,toggle(){on=!on;localStorage.setItem('cf_snd',on?'1':'0');if(on)start();else{engine(null);rain(0);if(ac)ac.suspend()}return on},ctx:()=>ac};
document.addEventListener('visibilitychange',()=>{if(document.hidden){engine(null);rain(0);if(trn&&ac){for(const g of[trn.g,trn.r.g,trn.s.g])g.gain.value=0}}else{ckT=0;if(on&&ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})}});
})();
