/* CARPG — Redline Digital. Trash cans, bags, news boxes, small signs and benches: light things that a car knocks over.
   They do not stop you. You lose the little speed they weigh, and they fly, roll and lie there. The game runs without this file, then they are solid */
(()=>{'use strict';
const TW=()=>window.CFTOWN,V=()=>window.CF3D,cl=(v,a,b)=>v<a?a:v>b?b:v;const P=[];let paper=null,last=0;
/* takes one piece out of the block it was built into: its triangles shrink to nothing. The list on our side is long gone, so an empty one of the same size is sent, only where it counts */
function cut(m,l){for(const[k,a,b]of l.r){if(b<=a)continue;const o=m.children.find(c=>c.name===k);if(!o)continue;const g=o.geometry,i=g.index;if(i){const A=g.attributes.position.count<65536?Uint16Array:Uint32Array;const was=i.array;i.array=new A(i.count);if(was)i.array.set(was);i.array.fill(0,a,b);i.clearUpdateRanges&&i.clearUpdateRanges();i.addUpdateRange?i.addUpdateRange(a,b-a):(i.updateRange={offset:a,count:b-a});i.needsUpdate=true}else{const p=g.attributes.position;if(!p||!p.array)continue;p.array.fill(0,a*3,b*3);p.addUpdateRange&&p.addUpdateRange(a*3,(b-a)*3);p.needsUpdate=true}}}
function make(l,T,W){const X=V().port,bf={};/* the same piece, standing at its own middle */
  const o={B:k=>bf[k]||(bf[k]=new X.Buf()),col:X.col,wx:x=>x-l.q.x,wz:y=>y-l.q.y,H:()=>0,inn:()=>true,snow:false,sign:l.s,limit:null,d:l.d,M:l.d.M};if(l.q.k==='lim'&&l.l)o.limit=()=>l.v||(l.v=l.l(l.q));TW().solo(o,l.q);
  const g=new T.Group(),c=new T.Group();let y0=0,y1=.3,r=.15;for(const k in bf){const b=bf[k];if(!b.p.length)continue;for(let i=0;i<b.p.length;i+=3){y0=Math.min(y0,b.p[i+1]);y1=Math.max(y1,b.p[i+1]);r=Math.max(r,Math.min(.6,Math.hypot(b.p[i],b.p[i+2])))}const m=new T.Mesh(b.geo(),X.mat(k==='bits'?'plain':k));c.add(m)}
  const h=Math.max(.12,y1);c.position.y=-h/2;g.add(c);return{g,h,r}}
function litter(x,y,z,vx,vz,n){const T=V().dbg().T;if(!paper){paper=[new T.PlaneGeometry(.22,.28),['#d9d4c4','#b9402f','#e6e6e2','#7a5c3a'].map(c=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))]}
  for(let i=0;i<n;i++){const g=new T.Mesh(paper[0],paper[1][i%4]);g.position.set(x,y+.4,z);V().world().scene.add(g);P.push({g,lit:1,h:.02,r:.02,x,y:y+.4+Math.random()*.4,z,vx:vx*(.2+Math.random()*.6)+(Math.random()-.5)*3,vy:1.5+Math.random()*3,vz:vz*(.2+Math.random()*.6)+(Math.random()-.5)*3,w:Math.random()*8,t:0,ax:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize()})}}
/* the car, before it moves: [x, z, heading, half length, half width, speed forward, speed sideways, mass, air under it]. Gives back how much of the speed is left */
function hit(x,z,r,hl,hw,v,vy,mass,air,dt){const w=V()&&V().world&&V().world();if(!w||!TW()||!TW().LIGHT||air>.8)return 1;const sp=Math.hypot(v,vy);if(sp<.15)return 1;const S=Math.sin(r),C=Math.cos(r),vx=S*v+C*vy,vz=-C*v+S*vy;let k=1;
  for(const[,b]of w.G.obj){const m=b.m;if(!m||!m.lo||!m.lo.length)continue;const px=m.position.x,pz=m.position.z;if(x<px-12||z<pz-12||x>px+128+12||z>pz+128+12)continue;
    for(const l of m.lo){if(l.q.dn)continue;const dx=px+l.x-x,dz=pz+l.z-z;if(dx*dx+dz*dz>160)continue;const a=dx*S-dz*C,e=dx*C+dz*S,R=(TW().FAT[l.q.k]||.1)+.08,ah=Math.max(0,v*dt),bk=Math.max(0,-v*dt),sd=Math.abs(vy*dt);if(a>hl+R+ah||a<-hl-R-bk||Math.abs(e)>hw+R+sd)continue;
      const kg=TW().LIGHT[l.q.k]||20;/* slowly it only gets pushed over */k*=mass/(mass+kg);l.q.dn=1;try{cut(m,l)}catch(x2){window.CFLSERR=x2}
      try{const q=make(l,V().dbg().T,w),y=V().port.H(px+l.x,pz+l.z),T=V().dbg().T,side=e/(hw||1);q.g.position.set(px+l.x,y+q.h/2,pz+l.z);q.g.rotation.y=0;w.scene.add(q.g);
        const f=.55+Math.random()*.35;P.push(Object.assign(q,{x:px+l.x,y:y+q.h/2,z:pz+l.z,vx:vx*f+C*side*sp*.18,vz:vz*f+S*side*sp*.18,vy:Math.min(6.5,.6+sp*.2*(.6+Math.random()*.7)*(kg>40?.6:1)),w:Math.min(11,(1+sp*.4)*(q.h>1.6?.45:1)),t:0,ax:new T.Vector3(vz,(Math.random()-.5)*sp*.5,-vx).normalize().negate()}));
        if(l.q.k==='bags'||l.q.k==='bin'||l.q.k==='news')litter(px+l.x,y,pz+l.z,vx,vz,V().port.small&&V().port.small()?4:8)}catch(x2){window.CFLSERR=x2}
      try{const now=performance.now();if(window.CFS&&CFS.play&&now-last>90){last=now;CFS.play(l.q.k==='bags'?'thud':'bonk')}}catch(x2){}}}
  while(P.length>46)kill(0);return k}
function kill(i){const q=P[i];P.splice(i,1);if(q.g.parent)q.g.parent.remove(q.g);if(!q.lit)q.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
function step(dt){if(!P.length)return;const X=V().port,c=V().world().cam.position;dt=Math.min(.05,dt);for(let i=P.length-1;i>=0;i--){const q=P[i];q.t+=dt;if(q.t>(q.lit?14:40)||Math.hypot(q.x-c.x,q.z-c.z)>160){kill(i);continue}if(q.z0)continue;
  q.vy-=(q.lit?3.2:9.81)*dt;if(q.lit){const k=1-1.6*dt;q.vx*=k;q.vz*=k;q.vy=Math.max(q.vy,-1.3)}q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.g.rotateOnWorldAxis(q.ax,q.w*dt);
  /* how high its middle is when it touches: half its height standing, its own thickness lying down */const e=q.g.matrixWorld.elements,up=Math.abs(e[5])/(Math.hypot(e[4],e[5],e[6])||1),lo=q.lit?.02:q.r*Math.sqrt(1-up*up*.999)+q.h/2*up,y=X.H(q.x,q.z)+lo;
  if(q.y<y){q.y=y;const v=Math.hypot(q.vx,q.vz);if(q.vy<-1)q.vy*=-.32;else q.vy=0;const f=Math.exp(-(q.lit?5:2.4)*dt);q.vx*=f;q.vz*=f;/* on the ground it rolls as fast as it moves, and tips over if it is still standing */const ro=v/Math.max(.14,q.r+.1);q.w+=(Math.min(12,ro)-q.w)*Math.min(1,6*dt);if(v<.35&&q.vy===0){if(up>.3&&!q.lit&&q.h>q.r)q.w=Math.max(1.6,q.w);else{q.z0=1;q.w=0}}}
  q.g.position.set(q.x,q.y,q.z)}}
window.CFLOOSE={hit,step,n:()=>P.length,list:()=>P}})();
