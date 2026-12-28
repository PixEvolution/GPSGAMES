/* CARPG — Redline Digital. Every sound is made on the spot with Web Audio. There are no sound files. */
(function(){
let ac=null,dead=false,out=null,on=localStorage.getItem('cf_snd')!=='0',eng=null,rainG=null,noiseB=null;
/* A phone takes the sound away when it locks, a call comes in or you switch apps. Waking it only works from inside a touch.
   If it will not wake, throw it out, and the next touch builds a new one. */
function drop(){const a=ac;ac=out=eng=rainG=noiseB=null;dead=false;try{if(a&&a.state!=='closed')a.close().catch(()=>{})}catch(e){}}
function start(){if(!on)return;try{if(ac&&(dead||ac.state==='closed'))drop();if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ac.state!=='running'){const a=ac,p=a.resume();if(p&&p.catch)p.catch(()=>{});const s=a.createBufferSource();s.buffer=a.createBuffer(1,1,a.sampleRate);s.connect(a.destination);s.start(0);
    setTimeout(()=>{if(ac===a&&on&&!document.hidden&&a.state!=='running')dead=true},600)}}catch(e){drop()}}
/* sometimes a phone says the sound is running while its clock stands still */
let ckT=0,ckA=0;function check(){if(!live())return;const n=performance.now();if(n-ckT<1500)return;if(ckT&&n-ckT<8000&&ac.currentTime===ckA)dead=true;ckT=n;ckA=ac.currentTime}
/* phones only allow sound after a touch */
['pointerdown','pointerup','touchend','click','keydown'].forEach(e=>window.addEventListener(e,()=>{if(!ac||dead||ac.state!=='running')start()},{passive:true,capture:true}));
const live=()=>on&&ac&&ac.state==='running'&&!document.hidden;
function loop(freq,type){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f);f.connect(g);g.connect(out);s.start();return{f,g}}
/* the engine: pulses at the real firing rate for that many cylinders, with road and wind noise on top */
function engine(o){check();if(!live()||!o){if(eng&&ac)eng.g.gain.setTargetAtTime(0,ac.currentTime,.15),eng.road.g.gain.setTargetAtTime(0,ac.currentTime,.15);return}
  if(!eng){const a=ac.createOscillator(),b=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),gb=ac.createGain();a.type='sawtooth';b.type='triangle';gb.gain.value=.8;f.type='lowpass';f.Q.value=2;g.gain.value=0;a.connect(f);b.connect(gb);gb.connect(f);f.connect(g);g.connect(out);a.start();b.start();eng={a,b,f,g,road:loop(420,'lowpass')}}
  const mph=Math.min(199,Math.max(0,o.mph||0)),top=[14,27,42,58,200],k=Math.max(0,top.findIndex(x=>mph<x)),lo=k?top[k-1]:0,rpm=mph<1?(o.diesel?700:800):k===4?1500+mph*11:1300+(mph-lo)/(top[k]-lo)*1500,hz=rpm*(o.rev||1)/60*Math.max(o.rev>1?1:2,o.cyl||4)/2,t=ac.currentTime,rough=o.rough?1+Math.random()*.05*o.rough:1;
  eng.a.frequency.setTargetAtTime(hz*rough,t,.25);eng.b.frequency.setTargetAtTime(hz/2,t,.25);eng.f.frequency.setTargetAtTime(170+rpm*.12,t,.3);eng.g.gain.setTargetAtTime(mph<1?.05:.075+Math.max(-.03,Math.min(.05,(o.grade||0)*.007)),t,.3);eng.road.g.gain.setTargetAtTime(Math.min(.1,mph/75*.09)*(o.wet?1.5:1),t,.4);eng.road.f.frequency.setTargetAtTime(o.wet?900:o.unpaved?650:380,t,.4)}
function rain(v){if(!live()){if(rainG)rainG.g.gain.value=0;return}if(!rainG){if(!v)return;rainG=loop(1900,'bandpass');rainG.f.Q.value=.4}rainG.g.gain.setTargetAtTime(v*.1,ac.currentTime,.8)}
function tone(f,at,len,type,vol){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.03)}
function hit(at,freq,len,vol){const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;f.type='bandpass';f.frequency.value=freq;f.Q.value=3;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+len+.03)}
const FX={cash(){hit(0,3200,.05,.2);tone(1318,.05,.25,'sine',.1);tone(1760,.12,.4,'sine',.1)},msg(){tone(880,0,.12,'sine',.12);tone(1175,.11,.2,'sine',.12)},knock(){for(const a of[0,.16,.32])hit(a,240,.08,.8)},
  crash(){hit(0,160,.5,.9);hit(.03,2400,.35,.35);hit(.12,900,.4,.3)},bolt(){hit(0,2600,.04,.4);hit(.07,2300,.04,.35)},slip(){tone(210,0,.12,'sawtooth',.08)},click(){hit(0,1900,.04,.6)},crank(){for(let i=0;i<9;i++){hit(i*.15,190,.1,.5);tone(i%2?92:84,i*.15,.13,'sawtooth',.05)}},start(){for(let i=0;i<5;i++){hit(i*.14,200,.1,.5);tone(i%2?95:86,i*.14,.12,'sawtooth',.05)}tone(120,.72,.5,'sawtooth',.09);tone(70,.72,.9,'triangle',.14)},pour(){for(let i=0;i<10;i++)hit(i*.07,420+Math.random()*500,.09,.14)}};
let lastT=0;function play(k){if(!live()||!FX[k])return;const n=performance.now();if(n-lastT<120)return;lastT=n;try{FX[k]()}catch(e){}}
window.CFS={play,engine,rain,on:()=>on,toggle(){on=!on;localStorage.setItem('cf_snd',on?'1':'0');if(on)start();else{engine(null);rain(0);if(ac)ac.suspend()}return on},ctx:()=>ac};
document.addEventListener('visibilitychange',()=>{if(document.hidden){engine(null);rain(0)}else{ckT=0;if(on&&ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})}});
})();
