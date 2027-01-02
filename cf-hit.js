/* CARPG — Redline Digital. People on foot are not walls. They see you coming and jump out of the way, most of the time. Hit one and they fly, roll, get up and run for the sidewalk.
   In your life it counts: stop and stay, and it goes through the insurance. Drive off, and somebody has your plate. In freeroam and in a race it is only a bump.
   p.ht = {f: the fall (cf-fall.js), ph: 'down' | 'back' | 'jump' | 'look'}. While it is there the walking in cf-people.js stands still. */
(function(){
const cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,P=()=>window.CFPLAY,X=()=>window.CF3D&&CF3D.port,Y=()=>window.CFPPL,FA=()=>window.CFFALL,FREE=()=>!!(window.CFFREE&&CFFREE.on()),RC=()=>{const k=typeof S!=='undefined'&&S&&S.ctl;return!!(k&&k.rc||window.CFQR&&CFQR.on&&CFQR.on())};
const turn=(p,t,dt,q)=>{p.r+=(((t-p.r+Math.PI)%TAU+TAU)%TAU-Math.PI)*(1-Math.exp(-dt/q))};
let OWE=null;
/* q: where it comes from: vx,vz how fast, x,z,r the nose, tough: how heavy. Gives what is left of your speed, or 0 when nothing happened */
function hit(p,q){if(!FA()||!window.CFROLL||!CFROLL.ready()||p.ht&&p.ht.ph==='down')return 0;const v=Math.hypot(q.vx,q.vz);if(v<1.5)return 0;const H=X().H(p.x,p.z),dx=p.x-q.x,dz=p.z-q.z,s=Math.sign(dx*Math.cos(q.r)+dz*Math.sin(q.r))||1,k=.08+Math.random()*.22;
  const f=FA().make({x:p.x,z:p.z,y:H,r:p.r,vx:q.vx*1.2+Math.cos(q.r)*s*v*k,vz:q.vz*1.2+Math.sin(q.r)*s*v*k,vy:v*.18,how:'over',s:p.look&&p.look.s||1});f.ped=1;f.rest=.5+Math.random()*1.3+v*.05;
  /* (the damage of the whole game is half of real life) hit really hard in your life: they do not get up by themselves */const life=!FREE()&&!RC();if(life&&v*.5>10)f.hold=1;
  const o=p.ht||{};p.ht={f,ph:'down',t:0,x0:o.x0!=null?o.x0:p.x,z0:o.z0!=null?o.z0:p.z,m:o.m||p.mode};p.mode='cross';
  if(life)owe(p,v,f.hold);else if(window.CFVOICE&&CFVOICE.other&&Math.random()<.7)setTimeout(()=>{try{CFVOICE.other(p,'crash')}catch(e){}},900);
  return cl(1-75/(q.kg||1500)*1.1,.45,.97)}
/* what follows in your life */
function owe(p,v,bad){const m=P().pos();if(!m)return;const c=window.CFCOP,w=OWE||(OWE={t:0,x:m.x,z:m.z,st:0,bad:0,n:0});w.bad=w.bad||bad;w.n++;w.t=0;if(c&&c.saw)try{c.saw('ped')}catch(e){}if(P().say)P().say(bad?'You hit somebody, and they are not getting up. Stop right now and stay. An ambulance is called.':'You hit somebody! Stop right now and stay there.',9000)}
function tick(dt){const w=OWE;if(!w)return;const m=P()&&P().pos(),k=S&&S.ctl;if(!m||!k){OWE=null;return}w.t+=dt;if(window.CFCOP&&CFCOP.hot()){OWE=null;return}const D=Math.hypot(m.x-w.x,m.z-w.z);
  if(Math.abs(m.v)<.6&&D<110){w.st+=dt;if(w.st>3.5){OWE=null;const c=k.k==='drive'&&!k.td?carById(k.c):null,ins=!c||k.td||insOK(c),a=ins?0:dol(w.bad?4200:1300);if(a)money(-a,'Ambulance and hospital for the person you hit');addPts(w.bad?4:2,'hitting somebody on foot');const t='You stopped and helped. '+(w.bad?'They are on the way to the hospital and will be all right. ':'They are bruised, but all right. ')+(a?'You have no insurance, so you pay '+fmt(a)+' yourself. ':'The insurance pays for it. ')+(w.bad?4:2)+' points on your license.';log(t);P().say(t,11000);save()}return}
  w.st=0;if(D>130||w.t>25){OWE=null;const c=window.CFCOP;if(c&&c.ranover&&k.k==='drive')c.ranover();else{addPts(6,'leaving somebody you hit');log('Somebody saw you leave after you hit a person. 6 points on your license.');save()}}}
/* one person, one picture. Gives 1 when it took over from the walking. e: what cf-3d.js hands to the walkers */
function step(p,e,dt){const h=p.ht;if(!h){if((p.hk=(p.hk||0)-dt)<=0){p.hk=.1+Math.random()*.05;look(p,e)}if(!p.ht)return 0;return 1}
  h.t+=dt;if(h.ph==='down'){const f=h.f;FA().step(f,dt);p.x=f.x;p.z=f.z;p.r=f.h;p.am=0;if(f.done){h.ph='back';h.f=null;h.t=0;h.v=3.1;/* whoever was on the street goes to the near sidewalk by going on with the crossing */}else if(f.hold&&f.ph==='lie'&&h.t>25&&X().sees&&!X().sees(p.x,p.z)){p.D=1e4;return 1}}
  else if(h.ph==='jump'){const v=3.9*(1-h.t*.5);p.x+=h.jx*v*dt;p.z+=h.jz*v*dt;if(P().blocked&&P().blocked(p.x,p.z,.25)){p.x-=h.jx*v*dt;p.z-=h.jz*v*dt}p.ph+=v*dt*TAU/2.3;p.am+=(1-p.am)*Math.min(1,dt*14);p.rn=1;turn(p,Math.atan2(h.jx,-h.jz),dt,.06);if(h.t>.72){h.ph='look';h.t=0}}
  else if(h.ph==='look'){p.am+=(0-p.am)*Math.min(1,dt*9);const m=P().pos();if(m)turn(p,Math.atan2(m.x-p.x,-(m.z-p.z)),dt,.2);if(h.t>1.3){h.ph='back';h.t=0;h.v=1.5;p.rn=0}}
  else{const dx=h.x0-p.x,dz=h.z0-p.z,D=Math.hypot(dx,dz),v=h.v;p.rn=v>2.4;if(D<=v*dt*1.2||h.t>20){p.x=h.x0;p.z=h.z0;p.mode=h.m;p.ht=null;p.rn=0}else{p.x+=dx/D*v*dt;p.z+=dz/D*v*dt;turn(p,Math.atan2(dx,-dz),dt,.12);p.am+=(1-p.am)*Math.min(1,dt*7);p.ph+=v*dt*TAU/(p.rn?2.3:1.42*p.look.s)}}
  p.D=Math.hypot(p.x-e.x,p.z-e.z);return 1}
/* do they see you coming? */
function look(p,e){const m=P()&&P().pos&&P().pos();if(!m||p.x==null||!S.ctl)return;const v=Math.hypot(m.v||0,m.vy||0);if(v<4.5)return;const dx=p.x-m.x,dz=p.z-m.z,D=Math.hypot(dx,dz);if(D>v*1.5+4||D<1.5)return;const a=m.r+Math.atan2(m.vy||0,Math.abs(m.v||0))*(m.v<0?-1:1),s=m.v<0?-1:1,fx=Math.sin(a)*s,fz=-Math.cos(a)*s,al=dx*fx+dz*fz,la=dx*-fz+dz*fx;if(al<1.5||Math.abs(la)>1.9)return;const t=al/v;if(t>1.25)return;if(p.sw===(p.swv=Math.floor((performance.now()||0)/4000)))return;p.sw=p.swv;/* not everybody looks up from their phone */if(Math.random()>.62)return;const q=Math.sign(la)||(Math.random()<.5?1:-1);p.ht={ph:'jump',t:0,jx:-fz*q,jz:fx*q,x0:p.x,z0:p.z,m:p.mode};p.mode='cross'}
window.CFHIT={hit,step,tick,pose:(p,t)=>{const h=p.ht;return h&&h.ph==='down'&&h.f?FA().body(h.f,p.look,t,0):null},get owe(){return OWE}};
})();
