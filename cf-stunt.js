/* CARPG — Redline Digital. Your car in the air. Both axles hang on springs: over the top of a hill or off a ramp they leave the ground, the car keeps the
   turn and the nose it had, and the springs take the landing. Also the ramps you can put down in freeroam.
   Without this file cars stay on the ground. */
(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),X=()=>window.CF3D&&CF3D.port,RO=()=>window.CFROLL,G9=9.8;
/* L length, H height, W width, in meters. dn = a landing: high side first */
const K={kick:{n:'Kicker',d:'Small. Good for a dirt bike or a skateboard',L:5.5,H:1.15,W:3.2},big:{n:'Big ramp',d:'For cars. 50 mph is plenty',L:15,H:3.3,W:5.4},mega:{n:'Mega ramp',d:'Three stories high. Bring speed',L:30,H:8.5,W:8},land:{n:'Landing ramp',d:'The way down on the other side',L:20,H:3.3,W:7,dn:1}};
const list=()=>typeof S!=='undefined'&&S&&S.rmp||[];
let wo=null,ws=[],wk='';function world(){const O=X()&&X().O();if(!O)return[];const l=list(),k=O.x+','+O.y+','+l.map(r=>r.id).join();if(wk!==k){wk=k;wo=O;ws=l.filter(r=>K[r.k]).map(r=>{const p=X().W(r.lat,r.lng);return{id:r.id,k:K[r.k],x:p[0],z:p[1],s:Math.sin(r.a),c:Math.cos(r.a)}})}return ws}
const shape=(k,t)=>k.dn?k.H*Math.pow(1-t,1.25):k.H*Math.pow(t,1.55);
function loc(r,x,z){const a=x-r.x,b=z-r.z;return[a*r.s-b*r.c,a*r.c+b*r.s]}
/* how high the ramps are at this spot */
function h(x,z){let m=window.CFCIRC&&CFCIRC.h?CFCIRC.h(x,z):0;if(!list().length)return m;for(const r of world()){const[u,v]=loc(r,x,z);if(u<0||u>r.k.L||Math.abs(v)>r.k.W/2)continue;m=Math.max(m,shape(r.k,u/r.k.L))}return m}
/* ---------- the springs ---------- */
let s=null;const more=(x,z)=>RO()&&RO().more?RO().more(x,z):h(x,z);
const fresh=(me,f,r)=>({x:me.x,z:me.z,f,r,vf:0,vr:0,gf:f,gr:r,on:0,air:0,calm:0,ex:0,ep:0});
function step(me,wb,dt,ts,gas,brk,o){const P=X();if(!P||!P.O()||me.y==null){s=null;return}dt=Math.min(dt,.05);if(RO()&&RO().wild)RO().wild(me,o);const a=wb/2,sn=Math.sin(me.r),cs=Math.cos(me.r),fx=me.x+sn*a,fz=me.z-cs*a,rx=me.x-sn*a,rz=me.z+cs*a;
  const bf=P.roadY(fx,fz,sn,-cs,me.y),br=P.roadY(rx,rz,sn,-cs,me.y),gf=bf+more(fx,fz),gr=br+more(rx,rz);/* the ground itself moved (the map was still loading), not the car: that is no fall */const mv=s?Math.hypot(me.x-s.x,me.z-s.z):0,jp=.22+mv*1.6;if(!s||mv>12||Math.abs(s.f-gf)>40||Math.abs(gf-s.gf)>jp&&Math.abs(gr-s.gr)>jp||window.CFQR&&CFQR.held()){s=fresh(me,gf,gr);s.bf=bf;s.br=br;return}
  /* a step in the map, like where a bridge deck meets its road: nothing real goes up that fast, so it lifts the car but never throws it */if(s.bf!=null){const lim=.02+mv*.32;for(const[b,q,g,y]of[['bf',bf,'gf','f'],['br',br,'gr','r']]){let e=q-s[b];e=e>lim?e-lim:e<-lim&&e>-.9?e+lim:0;if(e){s[g]+=e;s[y]+=e;s.ex=cl(s.ex-e/2,-.8,.8);s.ep=cl(s.ep+(y==='f'?-1:1)*e/wb,-.3,.3)}}}s.bf=bf;s.br=br;
  s.x=me.x;s.z=me.z;const n=Math.max(1,Math.ceil(dt/.006)),e=dt/n,uf=cl((gf-s.gf)/dt,-22,22),ur=cl((gr-s.gr)/dt,-22,22),was=s.air;let hit=0,cf=0,cr=0;
  for(let i=1;i<=n;i++){const qf=s.gf+(gf-s.gf)*i/n,qr=s.gr+(gr-s.gr)*i/n;
    for(const[y,v,q,u]of[['f','vf',qf,uf],['r','vr',qr,ur]]){const d=q-s[y];let ac=-G9;/* d > 0: the spring is pressed in. At rest it carries the car at zero */if(d>-.1){const k=105*(d+.0933)+8.5*(u-s[v]);ac+=Math.max(0,k)}s[v]+=ac*e;s[y]+=s[v]*e;const lo=q-.13;if(s[y]<lo){/* all the way in */const w=u-s[v];if(w>hit)hit=w;s[y]=lo;if(s[v]<u)s[v]=u+Math.min(1.1,w*.1)}}
    /* in the air the wheels pull the nose around a little: gas lifts it, the brake drops it */if(s.f>qf+.1&&s.r>qr+.1){const t=(gas*.5-brk*1.3)*a*e;s.vf+=t;s.vr-=t;const p=(s.vf-s.vr)*Math.min(1,.12*e);s.vf-=p/2;s.vr+=p/2}}
  s.gf=gf;s.gr=gr;cf=s.f-gf;cr=s.r-gr;s.air=cf>.1&&cr>.1?1:0;if(cf>.07||cr>.07||Math.min(more(fx,fz),9)>.02||more(rx,rz)>.02||hit>2){if(!s.on){s.on=1;s.nw=1}s.calm=0}else if(s.on&&Math.abs(cf)<.04&&Math.abs(cr)<.04){s.calm+=dt;if(s.calm>.25)s.on=0}
  if(s.air&&!was){s.t=ts;s.x0=me.x;s.z0=me.z;s.hi=0;const v=me.v,l=me.vy||0;s.wx=sn*v+cs*l;s.wz=-cs*v+sn*l}if(s.air)s.hi=Math.max(s.hi,Math.min(cf,cr));
  const p=Math.atan2(s.f-s.r,wb);if(hit>1.6&&window.CFS&&CFS.on&&CFS.on())try{snd('bump')}catch(q){}if(hit>2.5&&window.CFPAD&&CFPAD.feel)CFPAD.feel(cl(hit/10,.2,1),.3,180);
  if(was&&!s.air){const t=(ts-s.t)/1000,d=Math.hypot(me.x-s.x0,me.z-s.z0);if(t>.75&&d>6)done(t,d,s.hi)}
  /* on its roof, or down so hard that the frame touches */if(Math.abs(p)>1.2&&!s.air){s=fresh(me,gf,gr);me.v*=.3;o.hit(8);return}if(hit>8.2)o.hit((hit-7)*1.15)}
/* no tire touches the ground: where you go is what you left with */
function fly(me,dt){const w=me.w||0,r=me.r+w*dt,a=Math.sin(r),b=Math.cos(r);me.v=s.wx*a-s.wz*b;me.vy=s.wx*b+s.wz*a;me.sld=0;me.sldF=0;return{r:w*dt,x:s.wx*dt,z:s.wz*dt}}
const feet=()=>!(window.CFLAND&&CFLAND.metric&&CFLAND.metric()),ft=m=>feet()?Math.round(m*3.281)+' ft':Math.round(m)+' m';
function done(t,d,hi){let b=0;try{b=+localStorage.getItem('cf_jump')||0}catch(e){}const rec=d>b+.5;if(rec)try{localStorage.setItem('cf_jump',d.toFixed(1))}catch(e){}if(window.CFPLAY)CFPLAY.say((rec&&b?'New record! ':'')+ft(d)+' far, '+ft(hi)+' high, '+t.toFixed(1)+' seconds of air.'+(rec?'':' Your best is '+ft(b)+'.'))}
/* what the picture needs. Coming on it takes over from where the car was drawn, without a step */
function pose(y,p){if(!s||!s.on)return null;const Y=(s.f+s.r)/2,A=Math.atan2(s.f-s.r,2*Math.hypot(1.35,0));if(s.nw){s.nw=0;s.ex=cl(y-Y,-.6,.6);s.ep=cl(p-A,-.3,.3)}s.ex*=.8;s.ep*=.8;return[Y+s.ex,A+s.ep]}
/* how high you are above the ground, to pass over what stands there */
const over=()=>s&&s.on?Math.min(s.f-s.gf,s.r-s.gr):0;
/* the sides and the back of a ramp are a wall, unless you come down on it */
function wall(x,z,me){if(!list().length)return false;for(const r of world()){const k=r.k,[u,v]=loc(r,x,z);if(u<0||u>k.L||Math.abs(v)>k.W/2)continue;const H=shape(k,u/k.L);if(H<.6)continue;const[a,b]=loc(r,me.x,me.z);if(Math.abs(b)<k.W/2+.25&&(a>=0&&a<=k.L||(k.dn?a>k.L:a<0)))continue;const q=RO()&&RO().on&&RO().on()?RO().peek().M:null,y=q?q.y:s&&s.on?(s.f+s.r)/2:me.y,g=X().H(x,z);if(y!=null&&y>g+H-.7)continue;return true}return false}
/* ---------- putting them down ---------- */
function put(k){const me=window.CFPLAY&&CFPLAY.pos();if(!me||!K[k]||!X()){toast('One moment, the world is still loading.');return}S.rmp=S.rmp||[];if(S.rmp.length>=24){toast('That is all the ramps there are. Clear some first.');return}
  /* a landing goes behind the last ramp, at the distance a car flies off it */const L=S.rmp[S.rmp.length-1];let x,z,a=me.r;if(K[k].dn&&L&&!K[L.k].dn){const p=X().W(L.lat,L.lng),d=K[L.k].L+K[L.k].H*6.5;a=L.a;x=p[0]+Math.sin(a)*d;z=p[1]-Math.cos(a)*d}else{const d=k==='mega'?60:k==='kick'?16:34;x=me.x+Math.sin(a)*d;z=me.z-Math.cos(a)*d}
  for(let i=0;i<=8;i++){const u=K[k].L*i/8;for(const e of[-.5,0,.5]){const px=x+Math.sin(a)*u+Math.cos(a)*K[k].W*e,pz=z-Math.cos(a)*u+Math.sin(a)*K[k].W*e;if(CFPLAY.wall(px,pz)){toast('There is no room for it there. Turn to open ground and try again.');return}}}
  const q=X().LL(x,z);S.rmp.push({id:S.nextId++,k,lat:q.lat!=null?q.lat:q[0],lng:q.lng!=null?q.lng:q[1],a});G.close();CFPLAY.say(K[k].n+' ahead of you.')}
function page(){modal('<h2>Stunt ramps</h2><p class="dim">They go down straight ahead of you. A landing ramp goes behind the last one you put down, right where a car comes down.</p>'+Object.keys(K).map(k=>'<button class="b g" style="display:block;width:100%;text-align:left" onclick="CFSTUNT.put(\''+k+'\')"><b>'+K[k].n+'</b><br><small>'+K[k].d+'</small></button>').join('')+(list().length?'<button class="b g" onclick="CFSTUNT.clear()">Take all ramps away</button>':'')+'<button class="b" onclick="G.close()">Close</button>')}
/* ---------- how they look: a wooden deck on a painted frame ---------- */
let T=null,MT=null,sc=null;const M3=new Map();
function tex(f){const c=document.createElement('canvas');c.width=c.height=64;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function mats(){const wood=tex(x=>{for(let i=0;i<8;i++){const g=128+(i*37%5)*9;x.fillStyle='rgb('+(g+30)+','+(g-4)+','+(g-44)+')';x.fillRect(0,i*8,64,8);x.fillStyle='rgba(40,24,10,.55)';x.fillRect(0,i*8+7,64,1);for(let j=0;j<7;j++){x.fillStyle='rgba(60,36,16,.25)';x.fillRect((i*29+j*23)%64,i*8+1+j%6,9,1)}x.fillStyle='#3a3530';x.fillRect(3,i*8+3,1,1);x.fillRect(60,i*8+3,1,1)}/* tire marks */x.fillStyle='rgba(15,13,12,.4)';x.fillRect(15,0,6,64);x.fillRect(43,0,6,64)}),side=tex(x=>{x.fillStyle='#8f1f17';x.fillRect(0,0,64,64);x.fillStyle='#b32a1f';x.fillRect(3,3,58,58);x.strokeStyle='#4a0f0b';x.lineWidth=5;x.beginPath();x.moveTo(0,64);x.lineTo(64,0);x.moveTo(0,0);x.lineTo(64,64);x.stroke();x.fillStyle='rgba(60,40,26,.5)';for(let i=0;i<60;i++)x.fillRect(i*37%64,i*53%64,2+i%3,1+i%2)}),haz=tex(x=>{x.fillStyle='#e8b21a';x.fillRect(0,0,64,64);x.fillStyle='#16140f';for(let i=-1;i<3;i++){x.beginPath();x.moveTo(i*32,64);x.lineTo(i*32+16,64);x.lineTo(i*32+80,0);x.lineTo(i*32+64,0);x.fill()}});MT=[wood,side,haz].map(t=>new T.MeshLambertMaterial({map:t,side:T.DoubleSide}))}
function build(r){const k=r.k,n=k.H>5?14:9,H=X().H,g=new T.Group(),at=(u,v)=>[r.x+r.s*u+r.c*v,r.z-r.c*u+r.s*v],y=(u,v)=>{const p=at(u,v);return H(p[0],p[1])},o=[{p:[],u:[]},{p:[],u:[]},{p:[],u:[]}],quad=(m,a,b,c,d,ua)=>{o[m].p.push(...a,...b,...c,...a,...c,...d);o[m].u.push(...[0,1,2,0,2,3].flatMap(i=>ua[i]))},pt=(u,v,h)=>{const p=at(u,v);return[p[0],H(p[0],p[1])+h,p[1]]},w=k.W/2;
  for(let i=0;i<n;i++){const a=k.L*i/n,b=k.L*(i+1)/n,ha=shape(k,i/n)+.03,hb=shape(k,(i+1)/n)+.03,hz=k.dn?i===0:i===n-1;quad(hz?2:0,pt(a,-w,ha),pt(a,w,ha),pt(b,w,hb),pt(b,-w,hb),hz?[[0,0],[k.W/2,0],[k.W/2,1],[0,1]]:[[0,a/2],[1,a/2],[1,b/2],[0,b/2]]);for(const v of[-w,w])quad(1,pt(a,v,-.6),pt(b,v,-.6),pt(b,v,hb),pt(a,v,ha),[[a/2.4,0],[b/2.4,0],[b/2.4,hb/2.4],[a/2.4,ha/2.4]])}
  const e=k.dn?0:k.L;quad(1,pt(e,-w,-.6),pt(e,w,-.6),pt(e,w,k.H+.03),pt(e,-w,k.H+.03),[[0,0],[k.W/2.4,0],[k.W/2.4,k.H/2.4],[0,k.H/2.4]]);
  o.forEach((q,i)=>{if(!q.p.length)return;const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(q.p,3));b.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));b.computeVertexNormals();const m=new T.Mesh(b,MT[i]);m.castShadow=m.receiveShadow=true;g.add(m)});g.y0=y(0,0);return g}
async function draw(){const W3=window.CF3D&&CF3D.on&&CF3D.on()&&CF3D.world();if(!W3||!X()||!X().O())return;if(!T){T=1;try{T=await import(new URL('js/three.module.min.js',document.baseURI).href);mats()}catch(e){T=1}return}if(T===1)return;if(sc!==W3.scene){M3.clear();sc=W3.scene}const l=world(),O=X().O(),seen=new Set();for(const r of l){const id=r.id+'/'+O.x+O.y;seen.add(id);let g=M3.get(id);/* the land came in later */if(g&&Math.abs(g.y0-X().H(r.x,r.z))>.05){sc.remove(g);g=null}if(!g){g=build(r);sc.add(g);M3.set(id,g)}}for(const[id,g]of M3)if(!seen.has(id)){sc.remove(g);g.traverse(m=>m.geometry&&m.geometry.dispose());M3.delete(id)}}
setInterval(()=>{if(list().length||M3.size)draw().catch(e=>{window.CFSTERR=e})},200);
window.CFSTUNT={h,step,fly,pose,over,wall,put,page,ft,air:()=>!!(s&&s.air),state:()=>s,K,clear(){S.rmp=[];G.close();draw()}};
})();
