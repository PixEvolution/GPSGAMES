/* CARPG — Redline Digital. The trailer. This page runs the real game, one place after the other, moves the camera, drives, writes the text and puts the music under it.
   The clock of the game stands still between two pictures, so the video has 60 clean pictures a second on any computer, and no loading is ever in it.
   Nothing it does gets into a save: the game inside it writes to a memory of its own. A place is {at, h: hour, wx, v: vehicle, cuts: [{s: seconds, go: start, do: every picture, cam: the camera, tx: text}]}. */
(()=>{'use strict';
const Q=new URLSearchParams(location.search),$=i=>document.getElementById(i),W=1920,H=1080,FPS=+Q.get('fps')||60,st=$('st'),g=st.getContext('2d',{alpha:false}),PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t,0,1);return t*t*(3-2*t)},wait=ms=>new Promise(r=>setTimeout(r,ms)),dA=(a,b)=>((b-a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
/* ---------- the music: it is quiet for 13.9 seconds, then the band comes in. A bar is 1.637 s, and every cut sits on one ---------- */
const SONG='radio/trailer.mp3',DROP=13.9,BAR=60/146.6*4;
/* ---------- the game, tamed ---------- */
let F=null,vt=0,real=1,q=[],qid=0,off=0,CAM=null,got=null,pad=null;
function boot(w){const mem=new Map(),P=w.Storage.prototype,G0=P.getItem;P.getItem=function(k){const m=this===w.sessionStorage?'s:':'l:';return mem.has(m+k)?mem.get(m+k):m==='l:'&&/^cf_(free|radio|main|world|slot|h_|veh|ab|gas|fine|cam|ui|hud|view)/.test(k)?null:G0.call(this,k)};P.setItem=function(k,v){mem.set((this===w.sessionStorage?'s:':'l:')+k,String(v))};P.removeItem=function(k){mem.set((this===w.sessionStorage?'s:':'l:')+k,null)};
  for(const[k,v]of Object.entries(w.parent.TRL.keys))mem.set(k,v);
  const pn=w.performance.now.bind(w.performance),raf=w.requestAnimationFrame.bind(w),T0=Date.now();q=[];vt=pn();real=1;off=0;
  Object.defineProperty(w.performance,'now',{value:()=>real?pn()+off:vt});w.Date.now=()=>T0+(real?pn()+off:vt);
  w.requestAnimationFrame=f=>{const id=++qid;q.push([id,f]);return id};w.cancelAnimationFrame=id=>{q=q.filter(x=>x[0]!==id)};
  const tick=()=>{if(w!==(F&&F.contentWindow))return;if(real)pump(pn()+off);raf(tick)};raf(tick);
  w.TRLpn=pn;w.navigator.getGamepads=()=>pad?[pad]:[];w.AudioContext=w.webkitAudioContext=undefined;
  w.CFTRL={cam:(c,two)=>{if(CAM)CAM(c,two)},done:e=>{got=e},/* nothing parks or drives between the camera and the star */cars:(l,c)=>{const m=CAM&&me();if(!m||NOHIDE)return l;const ax=c.position.x,az=c.position.z,dx=m.x-ax,dz=m.z-az,L=dx*dx+dz*dz||1;return l.filter(o=>{if(Math.hypot(o.x-m.x,o.z-m.z)<1.2)return true;if(RL){const e=RL.e,i0=Math.max(0,Math.floor(RL.s)-4),i1=Math.min(e.length,i0+190);for(let i=i0;i<i1;i+=2)if(Math.hypot(e[i][0]-o.x,e[i][1]-o.z)<2.7)return false}const t=cl(((o.x-ax)*dx+(o.z-az)*dz)/L,0,1);return Math.hypot(o.x-ax-dx*t,o.z-az-dz*t)>(t<.95?3.6:2.2)})}}}
function pump(t){const l=q;q=[];for(const[,f]of l)try{f(t)}catch(e){console.warn(e)}}
let NOHIDE=0;const freeze=()=>{const w=F.contentWindow,R=w.CF3D.world().R;if(R._r){R.render=R._r;R._r=null}vt=w.performance.now();real=0},melt=()=>{const w=F.contentWindow;off=vt-w.TRLpn();real=1};
const E=x=>F.contentWindow.eval(x),myC=()=>E('S.ctl&&S.ctl.c?carById(S.ctl.c):null'),X=()=>F.contentWindow.CF3D.port,me=()=>F.contentWindow.CFPLAY.pos(),w=()=>F.contentWindow;
async function load(p){let qr=null,at=p.at;if(p.race){if(!F)await load({at:[42.3,-83.9]});const W=w(),c=W.CFQR.norm(Object.assign({wx:p.wx||'clear',h:String(p.h||13),laps:3,dmg:0,sd:p.sd||77},p.race)),i=idx(p.v[0],p.v[1]),g=W.CFFREE.index()[i];let v;if(g.ride){v={t:'ride',o:{id:1,k:g.ride,c:'#c22a1c',hp:100,mi:0,e:1,by:0,np:0,loc:null,hdg:0,at:0}};c.b={k:'ride',a:W.CFROLL.K[g.ride].a||3,f:g.ride,i:0}}else{W.CFFREE.cmd('one',i,p.v[1]);W.CFFREE.cmd('pc',p.v[2]||0);v=await new Promise(r=>{W.CFFREE.pick(r);W.CFFREE.cmd('one',i,p.v[1]);W.CFFREE.cmd('pc',p.v[2]||0);W.CFFREE.cmd('take')});v={t:v.t,o:v.o};c.b={k:'car',a:p.ac||6,f:v.o.spec.cls,i,y:v.o.spec.y}}
    const r=await W.CFQR.course(c),s=r.track?W.CFCIRC.start(W.CFCIRC.K.indexOf(r.track)):null;at=s?[s.lat,s.lng]:r.P[0];c.loop=r.loop?1:0;qr={c,host:1};p={...p,fo:{go:1,v,qr},v:0}}
  if(F){F.remove();F=null}CAM=null;pad=null;RL=null;NOHIDE=p.race||p.n==='meet';TRL.keys={'s:cf_go':'1','s:cf_free':JSON.stringify(Object.assign({t:Date.now(),lat:at[0],lng:at[1],who:p.who||WHO,ow:null},p.fo||{})),'l:cf_radio':JSON.stringify({on:0}),'l:cf_free_o':JSON.stringify({dmg:0,wx:p.wx||'clear',tf:p.tf==null?2:p.tf}),'l:cf_h_av':'0'};
  F=document.createElement('iframe');F.id='gm';F.name='cf-trailer';F.src='carpg.html';F.allow='autoplay';document.body.prepend(F);
  const t0=Date.now();let ok=0;while(Date.now()-t0<(+Q.get('max')||90)*1000){await wait(120);try{const W=w(),R=W.CF3D&&W.CF3D.world&&W.CF3D.world().R;/* nobody looks yet: not drawing it makes the loading many times faster */if(R&&!R._r){R._r=R.render;R.render=()=>{}}if(W.CFFREE&&W.CFFREE.peek&&W.CFFREE.peek().placed&&W.CF3D.world().G.left===0&&me()){if(++ok>3)break}else ok=0}catch(e){}}
  const W1=w();if(!qr)W1.CFFREE.set({dmg:0,wx:p.wx||'clear',off:W1.CFFREE.offAt(p.h||13),tf:p.tf==null?2:p.tf});W1.G.close();
  if(p.v)await vehicle(p.v);await wait(p.rest||2500);W1.G.close();for(let i=0;i<60&&w().CF3D.world().G.left>0;i++)await wait(250);return W1}
/* a vehicle by name: [name, year, color, what to do to it] */
const idx=(n,y)=>{const l=w().CFFREE.index(),k=l.map((q,i)=>[q,i]).filter(([q])=>q.n.startsWith(n)&&(!y||q.a<=y&&q.b>=y)).sort((a,b)=>a[0].n.length-b[0].n.length)[0];if(!k)console.warn('no '+n+' '+y);return k?k[1]:-1};
async function vehicle([n,y,pc,f,tr]){const W=w(),i=idx(n,y);if(i<0)return;W.CFFREE.cmd('one',i,y||undefined);if(tr)W.CFFREE.cmd('tr',tr);if(pc!=null)W.CFFREE.cmd('pc',pc);W.CFFREE.cmd('get',1);W.G.close();await wait(900);W.G.close();if(f)await f(W)}
/* ---------- driving on rails: the car goes exactly where the camera expects it, the wheels, the body and the smoke are the game's own ---------- */
const mk=()=>({id:'CARPG trailer (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',timestamp:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}),btn=(i,v)=>{if(!pad)pad=mk();pad.buttons[i].value=v;pad.buttons[i].pressed=v>.1};
let RL=null;function rail(a,far,o){o=o||{};const m=me(),P=w().CFPLAY,r0=m.r+(o.flip?PI:0);/* the longest way from here, or from a few steps away */let l=[];if(o.first)l=P.path(m.x,m.z,r0,far||420)||[];if(l.length<60)for(const d of[0,12,25,45,70,110]){for(let k=0;k<(d?8:1);k++)for(const e of[0,PI,PI/2,-PI/2]){const a=k*PI/4,q=P.path(m.x+Math.sin(a)*d,m.z+Math.cos(a)*d,r0+e,far||420)||[];if(q.length>l.length*1.15)l=q}if(l.length>60)break}l=l.map(p=>[p[0],p[1]]);if(l.length<3)throw new Error('no street here');
  let q=[l[0]];for(const p of l)if(Math.hypot(p[0]-q[q.length-1][0],p[1]-q[q.length-1][1])>.6)q.push(p);/* evenly, every meter, and the corners round */const e=[q[0]];let d=0;for(let i=1;i<q.length;i++){const A=q[i-1],B=q[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]);let u=1-d;for(;u<=L;u+=1)e.push([A[0]+(B[0]-A[0])*u/L,A[1]+(B[1]-A[1])*u/L]);d=L-(u-1)}
  for(let k=0;k<(o.soft==null?10:o.soft);k++){const c=e.map(p=>p.slice());for(let i=1;i<e.length-1;i++){e[i][0]=(c[i-1][0]+2*c[i][0]+c[i+1][0])/4;e[i][1]=(c[i-1][1]+2*c[i][1]+c[i+1][1])/4}}
  RL={e,s:a||0,at:(s,lt)=>{s=cl(s,0,e.length-1.01);const i=Math.floor(s),t=s-i,i0=Math.max(0,i-2),i1=Math.min(e.length-1,i+3),h=Math.atan2(e[i1][0]-e[i0][0],-(e[i1][1]-e[i0][1]));lt=lt||0;return[e[i][0]+(e[i+1][0]-e[i][0])*t+Math.cos(h)*lt,e[i][1]+(e[i+1][1]-e[i][1])*t+Math.sin(h)*lt,h]}};sY=null;return RL}
/* v: m/s. o.sl: how far it hangs out sideways, o.lt: to the right of the lane, o.g: gas, o.st: steering */
function ride(v,o){o=o||{};const m=me();if(!m||!RL)return;RL.s+=v/FPS;const p=RL.at(RL.s,o.lt),n=RL.at(RL.s+4,o.lt),sl=o.sl||0;set(m,p[0],p[1],p[2]+sl,v,sl,o.st!=null?o.st:dA(p[2],n[2])*1.2-sl*.8);btn(7,o.g==null?.45:o.g);btn(6,0)}
function set(m,x,z,r,v,sl,st){m.x=x;m.z=z;m.r=r;m.v=v*Math.cos(sl);m.vy=-v*Math.sin(sl);m.w=0;m.st=st||0;m.pk=0;m.dr=1;m.hg=null;m.cy=r-sl;const C=w().CFROLL,M=C&&C.on()&&C.peek().M;if(M)M.v=m.v}
/* in a real race: somewhere in the field, d to the side */
function inRace(u,d){const R=w().CFQR.peek(),W=R.w,m=(u+R.m0)/W.ds,i0=Math.floor(m),t=m-i0,i=W.I(i0),j=W.I(i0+1);let ux=mix(W.D[i][0],W.D[j][0],t),uz=mix(W.D[i][1],W.D[j][1],t);const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;const q=d+mix(W.sh[i],W.sh[j],t);return[mix(W.A[i][0],W.A[j][0],t)-uz*q,mix(W.A[i][1],W.A[j][1],t)+ux*q,Math.atan2(ux,-uz)]}
const field=()=>w().CFQR.peek().cars.filter(o=>o.c&&o.u!=null).sort((a,b)=>b.u-a.u);
/* stay `gap` meters behind number n of the field */
function chase(S,n,gap,d){const o=S.o=S.o||field()[n];if(!o)return;S.u=S.u==null?o.u-gap:S.u+(o.v||0)/FPS+(o.u-gap-S.u)*.02;S.d=S.d==null?d:S.d;const p=inRace(S.u,d),n2=inRace(S.u+5,d);set(me(),p[0],p[1],p[2],o.v||20,0,dA(p[2],n2[2])*1.1);w().CFQR.peek().me.u=S.u;btn(7,.6);btn(6,0)}
/* ---------- cameras ---------- */
const look=(c,x,y,z,X2,Y2,Z2,fov,roll)=>{c.position.set(x,y,z);c.up.set(Math.sin(roll||0),Math.cos(roll||0),0);c.lookAt(X2,Y2,Z2);c.up.set(0,1,0);c.rotation.reorder('YXZ');if(Math.abs(c.fov-(fov||50))>.01||c.view&&c.view.enabled||c.aspect!==16/9){c.fov=fov||50;c.aspect=16/9;c.clearViewOffset();c.updateProjectionMatrix()}c.updateMatrixWorld()};
let sY=null;const yM=()=>{const m=me(),y=X().meY();return y==null?X().H(m.x,m.z):y};
/* from the car: f forward, s to the right, h up; looks at F2,S2,H2 */
const rig=(c,f,s,h,F2,S2,H2,fov,ro)=>{const m=me(),y=yM(),u=Math.sin(m.r),v=-Math.cos(m.r),at=(a,b)=>[m.x+u*a-v*b,m.z+v*a+u*b],a=at(f,s),b=at(F2,S2);sY=sY==null||Math.abs(sY-y)>3?y:sY+(y-sY)*.25;look(c,a[0],Math.max(sY+h,X().H(a[0],a[1])+(h>1.5?1.1:.22)),a[1],b[0],sY+H2,b[1],fov,ro)};
/* stands still where the car is going to be */
const post=(c,S,f,sd,h,fov)=>{const m=me();if(!S.p){const a=RL.at(RL.s+f,sd);S.p=a;S.y=X().H(a[0],a[1])+h}look(c,S.p[0],S.y,S.p[1],m.x,yM()+.7,m.z,fov||40)};
/* ---------- text ---------- */
const font=(s)=>s+'px "CF Pixel",monospace';
function text(t,o,a){const s=o.s||92,x=o.x==null?W/2:o.x,y=o.y==null?H*.84:o.y;g.save();g.globalAlpha=a;g.textAlign=o.x!=null?'left':'center';g.textBaseline='middle';g.font=font(s);g.transform(1,0,-.12,1,y*.12,0);const w=g.measureText(t).width,x0=o.x!=null?x:x-w/2;if(!o.plain){g.fillStyle='rgba(8,7,6,.82)';g.fillRect(x0-s*.55,y-s*.66,w+s*.95,s*1.26);g.fillStyle='#d8281a';g.fillRect(x0-s*.55,y-s*.66,s*.16,s*1.26);g.fillRect(x0-s*.32,y-s*.66,s*.05,s*1.26)}g.fillStyle=o.c||'#fff';g.fillText(t,x,y+s*.03);g.restore()}
function hazard(y,h){for(let x=-40;x<W+40;x+=56){g.fillStyle='#f0a21c';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+28,y+h);g.lineTo(x+28+h,y);g.lineTo(x+h,y);g.fill()}}
/* who you see on foot and on the bikes */
const WHO=null;
const SFX=[[11.3,'crank'],[12.2,'rev',1.9,[[0,26],[.35,70],[.9,34],[1.25,40],[1.85,160]],.16],[DROP,'hit',240,.9,.5]];
/* the camera around the car: angle from the nose in turns, how far, how high */
const orb=(c,an,d,h,fov,ro,ah)=>{const a=an*2*PI;rig(c,Math.cos(a)*d,Math.sin(a)*d,h,0,0,ah==null?.55:ah,fov,ro)};
const still=()=>{const m=me();if(!RL)return;const p=RL.at(RL.s);set(m,p[0],p[1],p[2],0,0,0);m.pk=1;btn(7,0)};
/* let the race run until the field has spread out a little */
const roll=(sec,n,gap,d)=>S=>{const R=w().CFQR.peek();if(R.st!=='go'){R.st='go';R.t=-.2}const r=w().CF3D.world().R,k=r.render;r.render=()=>{};for(let i=0;i<sec*FPS;i++){if(R.t>1)chase(S,n,gap,d);vt+=1000/FPS;pump(vt)}r.render=k};
const B2=BAR*2,SCN=[
{n:'start',t:'the first car',at:[42.5990,-84.3010],h:8.9,tf:0,v:['Ford Escort',1991,3,()=>rust(myC())],cuts:[
 {s:5.1,fi:1.6,hit:0,go:()=>rail(30),do:still,cam:(c,t)=>orb(c,.1+t*.005,8.8-t*.3,1.15,36),tx:[{t:'REDLINE DIGITAL PRESENTS',a:.9,b:4.6,s:64,plain:1,f:.6,f2:.4}]},
 {s:4.4,hit:0,do:still,cam:(c,t)=>rig(c,3.5-t*.3,2.0,.5,1.1-t*.3,.5,.45,40),tx:[{t:"YOU'RE 18.",a:.35,b:2.15},{t:'ONE WORN OUT CAR.',a:2.35,b:4.3}]},
 {s:4.4,hit:0,do:still,cam:(c,t)=>orb(c,.55-t*.014,6+t*.3,1.1+t*.12,44),tx:[{t:'NO MONEY. NO PLAN.',a:.3,b:2.2},{t:'TURN THE KEY.',a:2.4,b:4.3}]}]},
{n:'vegas',t:'Las Vegas',at:[36.1126,-115.1728],h:21.5,tf:0,v:['Ford Mustang Mach 1',1970,5],cuts:[
 {s:B2,pre:40,go:()=>rail(10),do:()=>ride(33),cam:(c,t)=>rig(c,-6.2,.9-t*.3,1.25,8,0,.7,60),tx:[{t:'THE WHOLE WORLD',y:H*.845-118,a:.1},{t:'IS THE MAP.',y:H*.845,a:.9}]},
 {s:BAR,do:()=>ride(34),cam:(c,t)=>rig(c,5.4,2.1-t*.5,.55,-2,0,.7,48,.05)}]},
{n:'sf',t:'San Francisco',at:[37.7989,-122.4190],h:13,tf:0,v:['Dodge Charger R/T',1969,4],cuts:[
 {s:BAR,pre:30,go:()=>rail(5),do:()=>ride(23),cam:(c,t)=>rig(c,-6.8,1.4,1.2,6,0,.5,54),tx:[{t:'SAN FRANCISCO',x:150,s:70}]}]},
{n:'nyc',t:'New York',at:[40.7560,-73.9865],h:19.6,tf:0,v:['Ford Crown Victoria',2008,1],cuts:[
 {s:BAR,pre:30,go:()=>rail(5),do:()=>ride(13),cam:(c,t)=>rig(c,6.2+t*.4,-2.2,.7,0,0,1.1,52),tx:[{t:'NEW YORK',x:150,s:70}]}]},
{n:'tokyo',t:'Tokyo',at:[35.6717,139.7650],h:22,wx:'rain',tf:0,v:['Nissan Skyline GT-R R34',1999,4],cuts:[
 {s:BAR,pre:30,go:()=>rail(5),do:()=>ride(14),cam:(c,t)=>orb(c,.56+t*.03,6.3,.9,54),tx:[{t:'TOKYO',x:150,s:70}]}]},
{n:'london',t:'London',at:[51.5069,-0.1276],h:15.5,tf:0,v:['Jaguar XJ',2004,6],cuts:[
 {s:BAR,pre:30,go:()=>rail(5),do:()=>ride(14),cam:(c,t)=>orb(c,.12-t*.01,7.4,1.1,48),tx:[{t:'LONDON',x:150,s:70}]}]},
{n:'drift',t:'a drift in the rain',at:[42.3335,-83.0460],h:23,wx:'rain',tf:0,v:['Nissan 240SX',1995,5],cuts:[
 {s:B2,pre:40,go:()=>rail(20,420,{soft:60}),do:t=>ride(13,{sl:.62*sm(t/.5)*(1+.12*Math.sin(t*3)),g:1}),cam:(c,t,S)=>post(c,S,34,5,.8,38),tx:[{t:'REAL PHYSICS.',a:.3}]},
 {s:BAR,do:t=>ride(15,{sl:-.6,g:1}),cam:(c,t)=>orb(c,.14,5.6,.6,58,.05)}]},
{n:'race',t:'a race',race:{n:'Laguna Seca',N:11},h:13,v:['Chevrolet Corvette Z06',2023,5],ac:8,cuts:[
 {s:B2,pre:2,go:roll(24,4,11,-1.5),do:(t,S)=>chase(S,4,11,-1.5),cam:(c,t)=>rig(c,-5.8,.4,1.35,8,0,.6,60),tx:[{t:'RACE THEM.',a:.3}]},
 {s:BAR,go:S=>{S.o=field()[4]},do:(t,S)=>chase(S,4,11,-1.5),cam:(c,t)=>rig(c,4.6,-2.2+t*.5,.6,-3,.6,.7,52,-.04)}]},
{n:'moto',t:'motocross',race:{n:'RedBud Motocross',N:9},h:15,v:['Dirt bike'],cuts:[
 {s:B2,pre:2,go:roll(9,3,8,.6),do:(t,S)=>chase(S,3,8,.6),cam:(c,t)=>rig(c,-5.2,1.6,1.9,6,0,.9,58),tx:[{t:'RIDE ANYTHING.',a:.3}]}]},
{n:'snow',t:'snow',at:[46.5436,-87.3954],h:11,wx:'snow',tf:0,v:['Snowmobile',0,1],cuts:[
 {s:BAR,pre:30,go:()=>rail(5),do:()=>ride(18),cam:(c,t)=>orb(c,.13,4.6,.8,54)}]},
{n:'truck',t:'a big truck',at:[39.6632,-105.8790],h:10,tf:0,v:['Peterbilt 389',0,2,null,'box'],cuts:[
 {s:BAR,pre:30,go:()=>rail(25),do:()=>ride(20),cam:(c,t)=>rig(c,9.6-t*.8,-3.4,.8,0,0,2,54)}]},
{n:'wreck',t:'a crash',at:[41.8850,-87.6280],h:13,tf:0,v:['Dirt bike',0,3],cuts:[
 {s:BAR,pre:10,go:()=>rail(10),do:(t,S)=>{if(t<.25)ride(16);else if(!S.f){S.f=1;const m=me();w().CFFALL.start({x:m.x,z:m.z,y:yM(),r:m.r,vx:Math.sin(m.r)*14,vz:-Math.cos(m.r)*14,ln:.1,how:'over',stop:1,L:2},()=>{})}},cam:(c,t,S)=>post(c,S,17,2.8,1,54),tx:[{t:'WRECK IT.',a:.45}]}]},
{n:'parts',t:'the repair',at:[42.5990,-84.3010],h:16.5,tf:0,v:['Chevrolet Camaro Z28',1979,1,()=>{const c=myC();c.tr={o:{hood:1,wfl:1,wfr:1},u:{},c:{},s:1}}],cuts:[
 {s:B2,go:()=>rail(30),do:still,cam:(c,t)=>orb(c,.13-t*.014,4.8-t*.2,1.5,44),tx:[{t:'FIX IT YOURSELF.',a:.3}]}]},
{n:'meet',t:'the meet',at:[42.3310,-83.0480],h:18.4,tf:0,v:['Honda Civic',1999,4,()=>meet()],cuts:[
 {s:B2,go:()=>rail(1),do:()=>{still();const l=w().CFPLAY.cars();if(l)l.length=0},cam:(c,t)=>rig(c,3.5+t*1.7,.3,2.1,15+t*1.7,0,.5,60),tx:[{t:'ONE WORLD.',y:H*.845-118,a:.1},{t:'EVERYBODY IN IT.',y:H*.845,a:.8}]}]},
{n:'end',t:'the coast',at:[36.3715,-121.9017],h:16.8,tf:0,v:['Ford Mustang Mach 1',1970,5],cuts:[
 {s:BAR*3,pre:30,go:()=>rail(20,900,{first:1}),do:()=>ride(22),cam:(c,t)=>rig(c,-7.5-t*1.9,-1.5+t*.6,1.5+t*1.7,10,0,1,54)},
 {s:BAR*4,fo:1.6,do:()=>ride(22),cam:(c,t)=>rig(c,-17.4-t*1.9,1.5,9.8+t*1.5,14,0,1,54),over:t=>{const a=cl((t-.3)/.2,0,1),f=cl((BAR*4-t)/1.2,0,1),k=1+.25*(1-sm(t/.35));g.save();g.globalAlpha=a*f;g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,W,H);g.translate(W/2,H*.42);g.scale(k,k);g.transform(1,0,-.14,1,0,0);g.textAlign='center';g.textBaseline='middle';g.font=font(300);g.fillStyle='#000';g.fillText('CARPG',10,12);g.fillStyle='#d8281a';g.fillText('CARPG',5,6);g.fillStyle='#fff';g.fillText('CARPG',0,0);g.restore();g.save();g.globalAlpha=f*cl((t-1)/.25,0,1);hazard(H*.575,20);g.textAlign='center';g.textBaseline='middle';g.font=font(58);g.fillStyle='#fff';g.fillText('A CAR LIFE ON THE REAL MAP OF THE WORLD',W/2,H*.655);g.globalAlpha=f*cl((t-2.1)/.25,0,1);g.font=font(50);g.fillStyle='#f0a21c';g.fillText('PLAY IT FREE IN YOUR BROWSER',W/2,H*.735);g.fillStyle='#fff';g.fillText('REDLINESTUDIO.DEV',W/2,H*.805);g.restore()}}]}];
/* twenty years outside */
function rust(c){if(!c)return;c.hp=62;c.cap=70;c.dirt=70;c.miles=214300;c.fl=[['rust',1],['dents',1],['paint',1]];c.looked=3;c.rv=(c.rv||0)+1}
/* a row of other people's cars */
async function meet(){const W=w(),m=me(),u=Math.sin(m.r),v=-Math.cos(m.r),L=[['Toyota Supra',1994,2],['Mazda RX-7',1993,3],['Chevrolet Corvette',1990,5],['Nissan Skyline',1999,0],['Ford F150',1995,1],['Honda Civic',1999,6]];let k=0;for(const[n,y,pc]of L){const i=idx(n,y);if(i<0)continue;W.CFFREE.cmd('one',i,y);W.CFFREE.cmd('pc',pc);const n0=E('S.cars.length');W.CFFREE.cmd('get',0);await wait(120);const o=E('S.cars[S.cars.length-1]'),a=9+(k>>1)*4.2+(k%2)*1.2,s=(k%2?-1:1)*4.6,p=X().LL(m.x+u*a-v*s,m.z+v*a+u*s);if(o){o.loc={lat:p[0],lng:p[1]};o.hdg=[p[0],p[1],Math.round((m.r+(s>0?-1:1)*PI*.42)*180/PI)]}k++}W.G.close();await wait(900)}
/* ---------- one picture ---------- */
let enc=null,fn=0;
function paint(c,t,T){/* the game as it is, in big pixels */g.imageSmoothingEnabled=false;const e=got;if(e&&!c.black){const k=Math.max(W/e.width,H/e.height);g.drawImage(e,(W-e.width*k)/2,(H-e.height*k)/2,e.width*k,e.height*k)}else{g.fillStyle='#050505';g.fillRect(0,0,W,H)}
  const fi=c.fi?cl(t/c.fi,0,1):1,fo=c.fo?cl((c.s-t)/c.fo,0,1):1,d=1-Math.min(fi,fo);if(d>0){g.fillStyle='rgba(0,0,0,'+d+')';g.fillRect(0,0,W,H)}/* a cut on the beat: one bright picture */if(c.hit!==0&&t<.1&&T>DROP-.05){g.fillStyle='rgba(255,240,220,'+(.5*(1-t/.1))+')';g.fillRect(0,0,W,H)}
  g.fillStyle='#000';g.fillRect(0,0,W,H*.075);g.fillRect(0,H*.925,W,H*.075);
  for(const q of c.tx||[]){const a=q.a||0,b=q.b==null?c.s:q.b;if(t<a||t>b)continue;text(q.t,q,Math.min(1,(t-a)/(q.f||.12),(b-t)/(q.f2||.12)))}if(c.over)c.over(t)}
async function emit(){const us=Math.round(fn*1e6/FPS);if(enc){const f=new VideoFrame(st,{timestamp:us,duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:fn%(FPS*2)===0});f.close();while(enc.encodeQueueSize>6)await wait(2);if(ERR)throw ERR}fn++;if(TRL.onframe)await TRL.onframe(fn,st)}
/* ---------- the file: a small WebM writer, video and sound ---------- */
let ERR=null;const V=[],AU=[];
function webm(vc,priv){const U8=a=>new Uint8Array(a),cat=l=>{let n=0;for(const a of l)n+=a.length;const o=U8(n);n=0;for(const a of l){o.set(a,n);n+=a.length}return o},num=(v,n)=>{const o=[];for(let i=n-1;i>=0;i--)o.push(Math.floor(v/2**(8*i))%256);return U8(o)},uint=v=>{let n=1;while(v>=2**(8*n))n++;return num(v,n)},len=n=>{const o=num(n,8);o[0]|=1;return o},id=h=>U8(h.match(/../g).map(x=>parseInt(x,16))),str=s=>new TextEncoder().encode(s),fl=v=>{const b=new ArrayBuffer(8);new DataView(b).setFloat64(0,v);return U8(b)},el=(h,d)=>{d=Array.isArray(d)?cat(d):typeof d==='number'?uint(d):d;return cat([id(h),len(d.length),d])};
  const trk=[el('AE',[el('D7',1),el('73C5',1),el('83',1),el('86',str(vc)),el('E0',[el('B0',W),el('BA',H)])])];if(AU.length)trk.push(el('AE',[el('D7',2),el('73C5',2),el('83',2),el('86',str('A_OPUS')),el('63A2',priv),el('E1',[el('B5',fl(48000)),el('9F',2)])]));
  const all=V.map(c=>Object.assign({n:1},c)).concat(AU.map(c=>Object.assign({n:2},c))).sort((a,b)=>a.t-b.t||a.n-b.n),cl2=[];let cur=null;for(const c of all){const ms=Math.round(c.t/1000);if(!cur||c.n===1&&c.k||ms-cur.t>30000){cur={t:ms,l:[el('E7',ms)]};cl2.push(cur)}const d=ms-cur.t;cur.l.push(el('A3',[U8([0x80|c.n,d>>8&255,d&255,c.k||c.n===2?0x80:0]),c.d]))}
  const dur=all.length?all[all.length-1].t/1000:0;const inf=el('1549A966',[el('2AD7B1',1000000),el('4489',fl(dur)),el('4D80',str('CARPG')),el('5741',str('CARPG'))]),body=[inf,el('1654AE6B',trk)],cues=[];let pos=0;for(const b of body)pos+=b.length;const C=[];for(const c of cl2){const b=el('1F43B675',c.l);cues.push(el('BB',[el('B3',c.t),el('B7',[el('F7',1),el('F1',pos)])]));pos+=b.length;C.push(b)}
  return new Blob([el('1A45DFA3',[el('4286',1),el('42F7',1),el('42F2',4),el('42F3',8),el('4282',str('webm')),el('4287',4),el('4285',2)]),el('18538067',[...body,...C,el('1C53BB6B',cues)])],{type:'video/webm'})}
/* the sound: the song, fading out at the end, and a few hits of our own under the cuts */
async function sound(sec,raw){if(!raw&&typeof AudioEncoder==='undefined')return null;const SR=48000,c=new OfflineAudioContext(2,Math.ceil(sec*SR),SR),b=await c.decodeAudioData(await(await fetch(SONG)).arrayBuffer()),s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.connect(v).connect(c.destination);v.gain.setValueAtTime(1.15,0);v.gain.setValueAtTime(1,DROP);v.gain.setValueAtTime(1,sec-4);v.gain.linearRampToValueAtTime(0.0001,sec-.1);s.start(0);
  const nz=c.createBuffer(1,SR*2,SR),d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;/* an engine: a saw at half the firing rate, rough, through a pipe */
  const rev=(t,n,f,vol)=>{const o=c.createOscillator(),o2=c.createOscillator(),sh=c.createWaveShaper(),lp=c.createBiquadFilter(),a=c.createGain(),k=new Float32Array(257);for(let i=0;i<257;i++)k[i]=Math.tanh((i/128-1)*3.5);sh.curve=k;o.type=o2.type='sawtooth';lp.type='lowpass';lp.Q.value=2;for(const[u,h]of f){o.frequency.linearRampToValueAtTime(h,t+u);o2.frequency.linearRampToValueAtTime(h*.5+1.5,t+u);lp.frequency.linearRampToValueAtTime(160+h*7,t+u)}o.frequency.setValueAtTime(f[0][1],t);o2.frequency.setValueAtTime(f[0][1]*.5,t);lp.frequency.setValueAtTime(160+f[0][1]*7,t);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+.06);a.gain.setValueAtTime(vol,t+n-.25);a.gain.linearRampToValueAtTime(0,t+n);o.connect(sh);o2.connect(sh);sh.connect(lp).connect(a).connect(c.destination);o.start(t);o2.start(t);o.stop(t+n);o2.stop(t+n)},
   hit=(t,f,n,vol,ty)=>{const s=c.createBufferSource(),q=c.createBiquadFilter(),a=c.createGain();s.buffer=nz;q.type=ty||'lowpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(Math.max(60,f*.25),t+n);a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+n);s.connect(q).connect(a).connect(c.destination);s.start(t);s.stop(t+n)};
  for(const q of SFX){if(q[1]==='crank')for(let i=0;i<5;i++)hit(q[0]+i*.17,900,.13,.16,'bandpass');else if(q[1]==='rev')rev(q[0],q[2],q[3],q[4]||.1);else hit(q[0],q[2],q[3],q[4]||.3,q[5])}
  const r=await c.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1);let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const k=pk>.97?.97/pk:1;if(raw)return[L,R,k];let pv=null;const e=new AudioEncoder({output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);AU.push({t:c.timestamp,d});if(m&&m.decoderConfig&&m.decoderConfig.description&&!pv)pv=new Uint8Array(m.decoderConfig.description)},error:x=>{ERR=x}});e.configure({codec:'opus',sampleRate:SR,numberOfChannels:2,bitrate:192000});
  for(let i=0;i<L.length;i+=4800){const n=Math.min(4800,L.length-i),a=new Float32Array(n*2);for(let j=0;j<n;j++){a[j]=L[i+j]*k;a[n+j]=R[i+j]*k}const f=new AudioData({format:'f32-planar',sampleRate:SR,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/SR*1e6),data:a});e.encode(f);f.close()}await e.flush();return pv||new Uint8Array([79,112,117,115,72,101,97,100,1,2,56,1,128,187,0,0,0,0,0])}
const say=t=>{$('say').textContent=t},bar=v=>{$('bar').firstChild.style.width=(v*100).toFixed(1)+'%'};
async function make(only){await document.fonts.load(font(80)).catch(()=>{});V.length=AU.length=0;fn=0;ERR=null;const L=only?SCN.filter(p=>only.includes(p.n)):SCN,tot=L.reduce((a,p)=>a+p.cuts.reduce((b,c)=>b+c.s,0),0);let vc='V_VP9',pick=null;
  if(typeof VideoEncoder!=='undefined'&&!Q.get('noenc')){for(const[id,cd]of[['V_VP9','vp09.00.51.08'],['V_VP9','vp09.00.41.08'],['V_VP8','vp8']]){const c={codec:cd,width:W,height:H,bitrate:16e6,framerate:FPS,latencyMode:'quality'};try{if((await VideoEncoder.isConfigSupported(c)).supported){vc=id;pick=c;break}}catch(e){}}
    if(pick){enc=new VideoEncoder({output:c=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);V.push({t:c.timestamp,d,k:c.type==='key'})},error:e=>{ERR=e}});enc.configure(pick)}}
  if(!pick&&!Q.get('noenc'))throw new Error('This browser cannot make video files. Open this page in Chrome or Edge on a computer.');
  let T=0,done=0;for(const p of L){say('Loading '+p.t+'…');if(only)T=p.T0;await load(p);if(p.ready)await p.ready(w());freeze();for(const c of p.cuts){const S={};sY=null;CAM=null;if(c.go)c.go(S);CAM=(cam,two)=>{if(!two&&c.cam)c.cam(cam,S.t||0,S)};const n=Math.round((T+c.s)*FPS)-Math.round(T*FPS);/* let it settle */for(let i=0;i<(c.pre||6);i++){S.t=0;if(c.do)c.do(0,S);vt+=1000/FPS;pump(vt)}
      for(let i=0;i<n;i++){S.t=i/FPS;if(c.do)c.do(S.t,S);const see=!TRL.skip||i%TRL.skip===Math.min(8,TRL.skip-1),R=w().CF3D.world().R;R._k=R._k||R.render;R.render=see?R._k:()=>{};vt+=1000/FPS;pump(vt);if(!see)continue;paint(c,S.t,T+S.t);await emit();if(i%12===0){bar((done+S.t)/tot);say('Making '+p.t+' · '+Math.round((done+S.t)/tot*100)+'%');await wait(0)}}T+=c.s;done+=c.s}melt()}
  if(F){F.remove();F=null}if(!enc){say('Done');return null}say('Putting the sound under it…');await enc.flush();enc.close();enc=null;const pv=only?null:await sound(T);return webm(vc,pv)}
window.TRL={sound,boot,keys:{},make,skip:+Q.get('skip')||0,SCN,peek:()=>({F,fn,V,got})};
let T1=0;for(const p of SCN){p.T0=T1;for(const c of p.cuts)T1+=c.s}TRL.len=T1;
/* a little of the sound of each place under the music */
{const a=n=>SCN.find(p=>p.n===n).T0;SFX.push([a('vegas'),'rev',B2+BAR,[[0,70],[1.1,128],[1.25,86],[3,142],[3.2,100],[4.8,150]],.1],[a('sf'),'rev',BAR,[[0,90],[1.5,140]],.1],[a('drift'),'rev',B2+BAR,[[0,120],[.5,190],[2,175],[3.3,200],[4.8,185]],.07],[a('drift')+.1,'hit',1500,B2+.8,.1,'bandpass'],[a('drift')+B2,'hit',1700,BAR,.1,'bandpass'],[a('race'),'rev',B2+BAR,[[0,150],[1.4,230],[1.5,165],[3.2,240],[3.35,180],[4.8,250]],.08],[a('moto'),'rev',B2,[[0,110],[.9,210],[1.2,260],[1.7,120],[3.2,220]],.07],[a('wreck'),'rev',.35,[[0,150],[.3,170]],.08],[a('wreck')+.27,'hit',700,.9,.55],[a('wreck')+.3,'hit',2600,.5,.16,'bandpass'])}
g.fillStyle='#050505';g.fillRect(0,0,W,H);document.fonts.load(font(80)).then(()=>{text('CARPG TRAILER',{y:H*.42,s:150,plain:1},1)}).catch(()=>{});
say(Math.round(T1)+' seconds, 1080p, 60 pictures a second. Leave this tab open and in front while it works.');
$('go').onclick=async()=>{$('go').disabled=true;try{const o=Q.get('only'),b=await make(o?o.split(','):0);if(b){const u=URL.createObjectURL(b);$('dl').href=u;$('dl').hidden=false;$('play').hidden=false;say('Done. Save the video, or play it full screen.');$('play').onclick=()=>{const v=document.createElement('video');v.src=u;v.controls=false;document.body.append(v);$('ui').classList.add('off');const end=()=>{v.remove();$('ui').classList.remove('off');if(document.fullscreenElement)document.exitFullscreen()};v.onended=end;v.onclick=end;try{document.documentElement.requestFullscreen()}catch(e){}v.play()}}}catch(e){console.error(e);say('That did not work: '+e.message)}$('go').disabled=false};
})();
