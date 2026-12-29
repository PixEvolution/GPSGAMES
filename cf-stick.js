/* CARPG — Redline Digital. A real stick shift, for when you have the wheel yourself: three pedals, a gear lever, and an engine that stalls.
   The engine and the wheels are two things that turn at their own speed. The clutch is what ties them together, a little or all the way.
   Torque here is in the car's own units: T * (1 / speed per rpm) is how hard it pushes. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),G9=9.81,J=7000,CAP=1.4;
const RED=s=>s.fuel==='D'?4500:s.y<1990?5500:6500;
/* how many gears it left the factory with, and miles an hour per 1000 rpm in each */
const speeds=s=>/truck|pickup/i.test(s.cls||'')&&s.y<1988||s.y<1982?4:s.y<2007?5:6;
const MPH={4:[5.2,9.2,14.2,20.5],5:[5,9,13.6,18.6,24],6:[4.9,8.6,12.6,16.8,21.4,27]};
const NM=g=>g<0?'Reverse':g?['1st','2nd','3rd','4th','5th','6th'][g-1]:'Neutral';
/* strongest in the middle, weaker at both ends */
const tq=x=>cl(1-1.25*(x-.62)*(x-.62),.2,1)*(x>1?0:1),fric=x=>.13+.24*x;
const drag=(v,off)=>.16+v*.018+v*v*.0006+(off?1.6:0);
/* how strong the engine is, so that good shifts give the 0 to 60 of the real car */
function power(z,b,cap){let lo=.5,hi=60;for(let i=0;i<24;i++){const K=(lo+hi)/2;let t=0,v=0,g=1,w=0;while(v<26.8&&t<90){const r=Math.max(v/b.s[g],g===1?b.red*.45:0);if(w>0)w-=.02;else if(r>b.red*.94&&g<b.n){g++;w=.42}v=Math.max(0,v+((w>0?0:Math.min(cap,K*tq(r/b.red)*b.u/b.s[g]))-drag(v))*.02);t+=.02}if(t>z)lo=K;else hi=K}return hi}
/* v: how fast you are going when you take over */
function make(c,z,cap,v){const s=c.spec,n=speeds(s),k=s.fuel==='D'?.8:RED(s)/6500,b={die:s.fuel==='D'||s.y<1990?380:460,id:c.id,n,red:RED(s),idle:s.fuel==='D'?720:780,s:{},u:.00224,cl:0,run:1,rpm:0,heat:0,cap};MPH[n].forEach((m,i)=>b.s[i+1]=m/k*.447/1000);b.s[-1]=-b.s[1]*.95;b.K=power(z,b,cap);let g=0;if(v>1.5){g=1;while(g<n&&v/b.s[g+1]>b.red*.27)g++}b.g=g;b.hb=v<.5?1:0;b.rpm=g?Math.max(b.idle,v/b.s[g]):b.idle;return b}
/* one picture's worth of driving. Gives the new speed */
function run(b,o){const n=Math.max(1,Math.ceil(o.dt/.0025)),h=o.dt/n;let v=o.v;const bite=cl((.76-b.cl)/.5,0,1),cap=CAP*Math.pow(bite,1.8)*(o.slip?.42:1),r0=b.rpm;b.ev=0;let sl=0;
  for(let i=0;i<n;i++){const x=Math.max(0,b.rpm)/b.red,s=b.s[b.g],wr=b.g?v/s:0;let T=0;if(b.run){T=o.G*tq(x)*(o.dead?0:1)-(1-o.G)*fric(x)+cl((b.idle+70-b.rpm)/190,0,1)*(o.dead?0:.4)}
    let Tc=b.g?cl((b.rpm-wr)*cap/70,-cap,cap):0;b.rpm+=(T-Tc)*J*h;if(!b.run){const f=.34*J*h;b.rpm=Math.abs(b.rpm)<=f?0:b.rpm-Math.sign(b.rpm)*f}
    if(b.g)sl+=Math.abs(b.rpm-wr)*Math.abs(Tc)*h;let F=b.g?cl(Tc*b.K*b.u/s,-b.cap,b.cap):0;F-=o.hill*G9*.95;const R=drag(Math.abs(v),o.off)+o.B*o.brk+(b.hb?9:0);v+=F*h;v=Math.abs(v)<=R*h?0:v-Math.sign(v)*R*h;
    if(b.run&&b.rpm<b.die){b.run=0;b.ev='stall'}else if(!b.run&&b.rpm>520&&b.g>0&&cap>.4&&!o.dead&&!b.crk){b.run=1;b.ev='bump'}}
  if(o.dead&&b.run){b.run=0}
  b.slip=sl;b.lock=b.g&&cap>.5&&Math.abs(b.rpm-v/b.s[b.g])<160;b.heat=Math.max(0,b.heat+sl/2600-o.dt*.035);b.wear=(b.wear||0)+sl/1100;b.over=b.g>0&&cap>.5&&b.rpm>b.red*1.1;return v}
/* move the lever. Gives '' if it went in, or why not */
function shift(b,g,v){if(g===b.g)return'';if(g===0){b.g=0;return''}if(g>b.n||g<-1)return'none';if(g<0&&v>1||g>0&&v<-1.5)return'way';const match=Math.abs(b.rpm-v/b.s[g])<260&&b.run&&Math.abs(v)>2;if(b.cl<.55&&!match&&b.run)return'grind';b.g=g;b.hb=0;b.wear=(b.wear||0);return''}
/* the lever on the screen, laid out like the pattern on the knob */
const GATE={4:[[-1,1,3],[null,2,4]],5:[[1,3,5],[2,4,-1]],6:[[-1,1,3,5],[null,2,4,6]]};
const CSS='#ply .cu{right:154px;width:62px;height:124px;overflow:hidden}#ply.stk .lt{top:auto;right:auto;left:12px;bottom:calc(244px + env(safe-area-inset-bottom));padding:9px 8px;font-size:13px}#ply.stk .bk{right:84px;width:62px;height:124px}#ply.stk .gs{right:14px;width:62px}#ply.stk .bt{bottom:calc(356px + env(safe-area-inset-bottom))}#ply .cu i{position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(76,139,245,.75)}#ply .cu u{position:absolute;left:0;right:0;top:32%;height:30%;border-top:2px dashed #ffc24a;border-bottom:2px dashed #ffc24a;opacity:.75}#ply .cu span{position:relative;top:40px;text-shadow:0 1px 2px #000}#ply .gt{position:absolute;right:14px;bottom:calc(226px + env(safe-area-inset-bottom));width:202px;padding:5px;box-sizing:border-box;border-radius:14px;background:rgba(20,24,28,.72);border:2px solid rgba(255,255,255,.35);display:grid;gap:4px}#ply .gt button{all:unset;box-sizing:border-box;text-align:center;color:#fff;font:700 17px system-ui;height:40px;line-height:40px;border-radius:9px;background:rgba(255,255,255,.1);touch-action:none}#ply .gt button.n{grid-column:1/-1;height:24px;line-height:24px;font-size:13px}#ply .gt button.on{background:#ff5a47}#ply .gt button:focus-visible{outline:2px solid #fff}#ply .rv{display:block;position:relative;width:170px;height:8px;margin:6px 0 2px;border-radius:4px;background:rgba(0,0,0,.5);overflow:hidden}#ply .rv i{position:absolute;left:0;top:0;bottom:0}#ply.stk .wz{width:44%}@media(max-width:380px){#ply.stk .wh,#ply.stk .wh svg{width:122px;height:122px}#ply.stk .wh{left:14px}#ply.stk .wz{width:43%}}';
function gate(b){const c=GATE[b.n][0].length,w=g=>g==null?'<span></span>':'<button data-g="'+g+'" aria-label="'+NM(g)+(g?' gear':'')+'">'+(g<0?'R':g)+'</button>';return'<div class="gt" role="group" aria-label="Gear lever" style="grid-template-columns:repeat('+c+',1fr)">'+GATE[b.n][0].map(w).join('')+'<button class="n" data-g="0" aria-label="Neutral">N</button>'+GATE[b.n][1].map(w).join('')+'</div>'}
const bar=b=>{const x=cl(b.rpm/b.red,0,1);return'<span class="rv"><i style="width:'+Math.round(x*100)+'%;background:'+(x>.92?'#ff4433':x>.75?'#ffb02e':'#5fd38a')+'"></i></span>'};
window.CFSTICK={make,run,shift,gate,bar,CSS,NM,speeds,RED};
})();
