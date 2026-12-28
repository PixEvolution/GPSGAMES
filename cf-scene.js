/* CARPG — Redline Digital. The close-up ground: real streets, buildings, trees and parking lots drawn from map data,
   with shadows that follow the real sun. If the data does not load, the normal map stays underneath. */
(function(){
const T=window.CFTL;if(!T||!window.L)return;const hash=T.hash,Q=Math.PI/180;
/* ---------- getting the squares, off to the side so driving stays smooth ---------- */
let wk=null,wn=0;const wait={},sq=new Map(),MAXSQ=9;
try{if(typeof DecompressionStream!=='undefined'){wk=new Worker('cf-tiles.js');wk.onmessage=e=>{const w=wait[e.data[0]];delete wait[e.data[0]];if(w)e.data[1]?w[0](e.data[1]):w[1](Error(e.data[2]))};wk.onerror=()=>{wk=null;for(const k in wait){wait[k][1](Error('worker'));delete wait[k]}}}}catch(e){wk=null}
const LH=(x,y)=>!!(window.CFLANE&&window.CFLANE.left(Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/16384)))/Q,(x+.5)/16384*360-180));
const ask=(x,y)=>wk?new Promise((a,b)=>{const n=++wn;wait[n]=[a,b];wk.postMessage([n,x,y,LH(x,y)])}):T.square(x,y,LH(x,y));
let bad=0,badAt=0;
function get(x,y){const k=x+','+y,o=sq.get(k);if(o&&!(o.fail&&Date.now()-o.fail>45000)){sq.delete(k);sq.set(k,o);return o}
  const n={d:null,p:null,fail:0};n.p=(bad>3&&Date.now()-badAt<60000?Promise.reject(Error('resting')):ask(x,y)).then(d=>{bad=0;prep(d);d.x=x;d.y=y;n.d=d;settle();return d},()=>{n.fail=Date.now();bad++;badAt=n.fail;return null});sq.set(k,n);while(sq.size>MAXSQ)sq.delete(sq.keys().next().value);return n}
/* everything below is in meters inside the square */
const path=(g,M,open)=>{const p=new Path2D();for(const l of g){for(let i=0;i<l.length;i+=2)i?p.lineTo(l[i]*M,l[i+1]*M):p.moveTo(l[0]*M,l[1]*M);if(!open)p.closePath()}return p};
function prep(d){const M=d.M;for(const k of['build','road','land','water','park','line'])for(const f of d[k]){f.B=f.b.map(v=>v*M);f.i=Math.round(f.B[0]*7+f.B[1]*131)}
  for(const k of['tree','bush','lamp','hyd','stop','sig','pole']){const s=36,g={},l=d[k];for(let i=0;i<l.length;i+=2){const x=l[i]*M,y=l[i+1]*M,c=Math.floor(x/s)+','+Math.floor(y/s);(g[c]=g[c]||[]).push(x,y)}d[k]=g}
  const g={};for(let i=0;i<d.stall.length;i+=3){const x=d.stall[i]*M,y=d.stall[i+1]*M,c=Math.floor(x/36)+','+Math.floor(y/36);(g[c]=g[c]||[]).push(x,y,d.stall[i+2])}d.stall=g;
  const grid=(l,n,f)=>{const g={};for(let i=0;i<l.length;i+=n){const x=l[i]*M,y=l[i+1]*M,c=Math.floor(x/36)+','+Math.floor(y/36);(g[c]=g[c]||[]).push(x,y,...l.slice(i+2,i+n))}return g};d.pad=grid(d.pad,3);d.curb=grid(d.curb,4);
  for(const j of d.node){j.X=j.x*M;j.Y=j.y*M;j.a.sort((a,b)=>Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0]))}for(const b of d.bar){b.X=b.x*M;b.Y=b.y*M}}
const near=(g,v,pad,n,cb)=>{for(let j=Math.floor((v[1]-pad)/36);j<=(v[3]+pad)/36;j++)for(let i=Math.floor((v[0]-pad)/36);i<=(v[2]+pad)/36;i++){const l=g[i+','+j];if(l)for(let a=0;a<l.length;a+=n)cb(l[a],l[a+1],l[a+2],l[a+3])}};
/* ---------- the light ---------- */
function sun(t,lat,lng){const d=t/864e5-10957.5,g=(357.529+.98560028*d)*Q,l=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*Q,e=(23.439-3.6e-7*d)*Q,dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),h=(18.697374558+24.06570982441908*d)*15*Q+lng*Q-ra,
  alt=Math.asin(Math.sin(lat*Q)*Math.sin(dec)+Math.cos(lat*Q)*Math.cos(dec)*Math.cos(h)),az=Math.atan2(-Math.sin(h),Math.tan(dec)*Math.cos(lat*Q)-Math.sin(lat*Q)*Math.cos(h));return{alt:alt/Q,az:(az/Q+360)%360}}
let E={key:'',alt:40,az:200,sh:[0,0],sa:.3,dull:0,snow:0,season:'summer',hour:12};
function env(t,lat,lng,wx,snow){const s=sun(t,lat,lng),D=new Date(t),mo=(D.getMonth()+(lat<0?6:0))%12,cold=Math.abs(lat)>33,season=!cold?'summer':mo<2||mo===11?'winter':mo===2?'winter':mo===3||mo===4?'spring':mo===9||mo===10?'fall':'summer',dull=wx&&wx!=='clear'&&wx!=='wind'?1:0,ab=Math.round(s.alt/3),zb=Math.round(s.az/8),hour=D.getHours(),dark=s.alt<-1;
  const key=[dark?'n'+(hour>=23||hour<5?2:hour>=21?1:0):ab+'/'+zb,season,dull,snow>.4?1:0,Math.round(lat),hour>8&&hour<19?1:0].join('|');if(key===E.key)return false;
  const alt=Math.max(5,ab*3),k=dark?0:Math.min(3.2,1/Math.tan(alt*Q)),a=zb*8*Q;E={key,alt:s.alt,az:s.az,sh:[-Math.sin(a)*k,Math.cos(a)*k],sun:[Math.sin(a),-Math.cos(a)],sa:dark?0:dull?.1:Math.min(.36,.14+s.alt*.012),dull,snow:snow>.4?1:0,season,hour,dark,busy:hour>8&&hour<19?.55:hour>=19&&hour<22?.35:.12};sprites();return true}
/* ---------- colors ---------- */
const mix=(a,b,k)=>{const A=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),B=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')},memo={},lit=(c,k)=>{const q=c+k;return memo[q]||(memo[q]=k>0?mix(c,'#ffffff',k):mix(c,'#0a0e14',-k))};
const GRASS={summer:'#7f9a5b',spring:'#86a660',fall:'#90945a',winter:'#a09a72'};
function ground(k){const g=GRASS[E.season],c={yard:g,grass:lit(g,.05),park:mix(g,'#5f9a4e',.35),golf:mix(g,'#5aa04c',.5),green:mix(g,'#7cc065',.7),pitch:mix(g,'#6fae55',.5),track:'#a8584a',play:'#c8a877',wood:mix(g,'#4e6b3c',.6),far:mix(g,'#5f7a48',.45),field:mix(g,'#a3a262',.4),crop:E.season==='summer'?'#8fa052':E.season==='spring'?'#8c7a55':'#b09a66',lot:'#b3b0a6',gravel:'#a39c90',dirt:'#ab9571',sand:'#dccb9c',plaza:'#c5bfb3',snow:'#eef3f7'}[k]||g;return E.snow&&k!=='sand'?mix(c,'#eef3f8',k==='lot'?.6:.84):c}
const ROOF=['#6f6a66','#5c5854','#7d6a58','#8a7f74','#665048','#74787c','#4f5358','#8b6b58'],FLAT=['#c9c7c1','#b7b5af','#d8d5cd','#a9a7a3','#bfb6a6','#9ea3a6'],WALL=['#d9d0c0','#cfc7ba','#b9a78f','#a8674f','#e3ddd0','#93a3ad','#c2b49a','#9c5b47'];
const css=c=>/^#[0-9a-f]{6}$/i.test(c)?c:/^#[0-9a-f]{3}$/i.test(c)?'#'+c.slice(1).replace(/./g,'$&$&'):null;
let NOISE=null;function noise(){if(NOISE)return NOISE;const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');for(let i=0;i<2600;i++){const a=hash(i,3)*160,b=hash(i,5)*160,r=.4+hash(i,7)*1.1;x.fillStyle=hash(i,9)>.5?'rgba(255,255,235,.07)':'rgba(20,30,0,.08)';x.beginPath();x.arc(a,b,r,0,7);x.fill()}return NOISE=c}
/* trees are drawn once for the season and the light, then stamped */
let SPR=[];function sprites(){SPR=[];const sx=E.sun?E.sun[0]:-.5,sy=E.sun?E.sun[1]:-.7,P={summer:['#4f7a37','#5c8740','#466e33','#6a9149'],spring:['#7ba34e','#8bb05a','#6a9748','#d9a9b9'],fall:['#c07a2e','#b2522b','#c9a03a','#7c8a40'],winter:['#7d6c59','#6f6050','#87765f','#75664f']}[E.season];
  for(let v=0;v<8;v++){const c=document.createElement('canvas');c.width=c.height=80;const x=c.getContext('2d'),ev=v>5,bare=E.season==='winter'&&!ev,b=ev?(v===6?'#33563a':'#3d5f3b'):P[v%4],R=36;x.translate(40,40);
    if(bare){x.strokeStyle=b;x.lineCap='round';const br=(a,l,w,n,X,Y)=>{const X2=X+Math.cos(a)*l,Y2=Y+Math.sin(a)*l;x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(X2,Y2);x.stroke();if(n)for(const d of[-.55,.1,.6])br(a+d+(hash(v,n+d*9)-.5)*.4,l*.68,w*.62,n-1,X2,Y2)};for(let i=0;i<6;i++)br(i*1.05+v,13,3,2,0,0);if(E.snow){x.globalAlpha=.4;x.fillStyle='#fff';x.beginPath();x.arc(0,0,9,0,7);x.fill()}}
    else{const n=ev?12:15;x.fillStyle=lit(b,-.38);for(let i=0;i<n;i++){const a=i/n*6.283+v,r=R*(ev?(i%2?.95:.7):.66+.12*hash(v,i));if(ev){x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a-.3)*r*.7,Math.sin(a-.3)*r*.7);x.lineTo(Math.cos(a)*r,Math.sin(a)*r);x.lineTo(Math.cos(a+.3)*r*.7,Math.sin(a+.3)*r*.7);x.fill()}else{x.beginPath();x.arc(Math.cos(a)*r*.72,Math.sin(a)*r*.72,R*.34,0,7);x.fill()}}
      for(let i=0;i<34;i++){const a=hash(v,i+40)*6.283,r=Math.sqrt(hash(v,i+90))*R*.72,X=Math.cos(a)*r,Y=Math.sin(a)*r,k=(X*sx+Y*sy)/R;x.fillStyle=lit(b,Math.max(-.3,Math.min(.34,k*.5+(hash(i,v)-.5)*.16)));x.globalAlpha=.85;x.beginPath();x.arc(X,Y,R*(ev?.13:.2),0,7);x.fill()}x.globalAlpha=1;
      if(E.snow){x.globalAlpha=.6;x.fillStyle='#f4f8fb';for(let i=0;i<14;i++){const a=hash(v,i+7)*6.283,r=Math.sqrt(hash(v,i+17))*R*.6;x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,R*.17,0,7);x.fill()}}}
    SPR.push(c)}}
/* how a car sits in its space: moved over a little, and turned */
const pull=(a,b,k)=>[(k-.5)*.4,(hash(Math.round(a*5),7)-.5)*.5,(k<.22?0:Math.PI)+(k-.5)*.07],kerbs=()=>E.dark||E.hour>17||E.hour<8?.3:.17;
/* the same parked cars as a list, for the 3D view: x, y, turn, a number that picks the car */
function parked(d,v){const o=[],mine=MINE.filter(q=>q.sq===d.x+','+d.y),took=(a,b)=>mine.some(q=>Math.hypot(q.x-a,q.y-b)<(q.st?1.5:4.4)),inn=(a,b)=>a>=v[0]&&a<v[2]&&b>=v[1]&&b<v[3];
  near(d.stall,v,0,3,(a,b,r)=>{if(!inn(a,b))return;const h=hash(Math.round(a*9),Math.round(b*9)),k=hash(Math.round(b*7),Math.round(a*7));if(h>=E.busy||took(a,b))return;const t=pull(a,b,k),c=Math.cos(r),s=Math.sin(r);o.push([a+t[0]*c-t[1]*s,b+t[0]*s+t[1]*c,r+t[2],Math.floor(h/E.busy*997)])});
  const kerb=kerbs();near(d.curb,v,0,4,(a,b,r,w)=>{if(!inn(a,b))return;const h=hash(Math.round(a*9),Math.round(b*9)+Math.round(r));if(h>kerb)return;const X=a-Math.sin(r)*(w-1.2),Y=b+Math.cos(r)*(w-1.2);if(!took(X,Y))o.push([X,Y,r+Math.PI/2+(d.left?Math.PI:0),Math.floor(h/kerb*997)])});return o}
/* half the width of the road you are on, so nobody walks in the lane. deg = the way you are going */
function roadW(lat,lng,deg){const X=(lng+180)/360*16384,Y=(1-Math.asinh(Math.tan(lat*Q))/Math.PI)/2*16384,o=sq.get(Math.floor(X)+','+Math.floor(Y)),d=o&&o.d;if(!d)return 0;const M=d.M,r=roadNear(d,(X-Math.floor(X))*M,(Y-Math.floor(Y))*M,deg==null?null:[Math.sin(deg*Q),-Math.cos(deg*Q)],9);return r?r.f.p.w:0}
/* the road closest to a spot. dir = only roads that run about that way */
function roadNear(d,x,y,dir,max){const M=d.M;if(!d.rg){const g=d.rg={};for(const f of d.road)if(f.p.k==='road'||f.p.k==='alley'||f.p.k==='parking_aisle')for(const l of f.g)for(let i=2;i<l.length;i+=2){const a=[l[i-2]*M,l[i-1]*M,l[i]*M,l[i+1]*M,f];for(let p=Math.floor(Math.min(a[0],a[2])/48);p<=Math.max(a[0],a[2])/48;p++)for(let q=Math.floor(Math.min(a[1],a[3])/48);q<=Math.max(a[1],a[3])/48;q++)(g[p+','+q]=g[p+','+q]||[]).push(a)}}
  let b=max,o=null;for(let p=Math.floor((x-max)/48);p<=(x+max)/48;p++)for(let q=Math.floor((y-max)/48);q<=(y+max)/48;q++)for(const s of d.rg[p+','+q]||[]){const dx=s[2]-s[0],dy=s[3]-s[1],l=Math.hypot(dx,dy);if(!l||dir&&Math.abs(dx*dir[0]+dy*dir[1])<.8*l)continue;const t=Math.max(0,Math.min(1,((x-s[0])*dx+(y-s[1])*dy)/(l*l))),e=Math.hypot(x-s[0]-dx*t,y-s[1]-dy*t);if(e<b){b=e;o={f:s[4],x:s[0]+dx*t,y:s[1]+dy*t,ux:dx/l,uy:dy/l,d:e}}}return o}
/* ---------- painting one map tile ---------- */
const hit=(b,v,p)=>b[2]>v[0]-p&&b[0]<v[2]+p&&b[3]>v[1]-p&&b[1]<v[3]+p;
/* the way a building points, and the box around it */
function box(f,M){if(f.o)return f.o;const g=f.g[0];let l=0,a=0;for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length,dx=g[j]-g[i],dy=g[j+1]-g[i+1],q=dx*dx+dy*dy;if(q>l){l=q;a=Math.atan2(dy,dx)}}const u=Math.cos(a),v=Math.sin(a);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,ar=0;for(let i=0;i<g.length;i+=2){const x=g[i]*M,y=g[i+1]*M,p=x*u+y*v,q=-x*v+y*u,j=(i+2)%g.length;x0=Math.min(x0,p);x1=Math.max(x1,p);y0=Math.min(y0,q);y1=Math.max(y1,q);ar+=(g[i]*g[j+1]-g[j]*g[i+1])*M*M/2}
  let X=(x0+x1)/2,Y=(y0+y1)/2,w=(x1-x0)/2,h=(y1-y0)/2,A=a;const cx=X*u-Y*v,cy=X*v+Y*u;if(h>w){[w,h]=[h,w];A+=Math.PI/2}return f.o={cx,cy,a:A,w,h,s:ar>0?1:-1,ar:Math.abs(ar)}}
const lift=h=>Math.min(15,h*.42);
function sheet(f,M){const s=f.p;return f.c||(f.c={roof:css(s.rc)||(s.k==='house'||s.k==='apt'&&f.B[2]-f.B[0]<40?ROOF[Math.floor(hash(f.i,1)*8)]:FLAT[Math.floor(hash(f.i,2)*6)]),wall:css(s.fc)||WALL[Math.floor(hash(f.i,3)*(s.k==='house'?6:8))]})}
/* every window on the walls you can see */
function panes(f,M,cb){const g=f.g[0],o=box(f,M),H=f.p.h,L=lift(H),fl=Math.max(1,Math.round(H/3.1));for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length,ax=g[i]*M,ay=g[i+1]*M,dx=g[j]*M-ax,dy=g[j+1]*M-ay,l=Math.hypot(dx,dy);if(l<3.5||-dx*o.s/l<.55*1)continue;const n=Math.floor(l/3);for(let k=0;k<n;k++)for(let q=0;q<fl&&q<34;q++){const t=(k+.5)/n;cb(ax+dx*t,ay+dy*t-L*(q+.35)/fl,Math.min(1.5,l/n*.5),L/fl*.42,Math.atan2(dy,dx),k*31+q*7+i)}}}
function paint(c,d,v,z,px,flat){const M=d.M,x=c.getContext('2d'),ex=[1.6,1.25][z-16]||1,near16=z>16,SX=E.sh[0],SY=E.sh[1];
  /* land */
  x.fillStyle=ground('yard');x.fillRect(v[0],v[1],v[2]-v[0],v[3]-v[1]);
  for(const f of d.land)if(hit(f.B,v,2)){f.P=f.P||path(f.g,M);x.fillStyle=ground(f.k);x.fill(f.P,'evenodd');if(f.k==='crop'&&near16&&!E.snow){x.save();x.clip(f.P,'evenodd');x.strokeStyle='rgba(70,60,20,.16)';x.lineWidth=1.1;x.beginPath();for(let a=Math.floor(v[0]/3)*3;a<v[2]+3;a+=3){x.moveTo(a,v[1]);x.lineTo(a,v[3])}x.stroke();x.restore()}else if(f.k==='pitch'&&near16){x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=.3;x.stroke(f.P)}}
  const pt=x.createPattern(noise(),'repeat');pt.setTransform(new DOMMatrix().scale(z>17?.22:.5));x.globalAlpha=.6;x.fillStyle=pt;x.fillRect(v[0],v[1],v[2]-v[0],v[3]-v[1]);x.globalAlpha=1;
  for(const f of d.water)if(hit(f.B,v,12)){f.P=f.P||path(f.g,M,f.t===2);const ice=E.snow?'#b9cbd6':'#5b8fb0';if(f.t===2){x.strokeStyle=ice;x.lineWidth=f.k==='river'?9:3;x.lineJoin='round';x.stroke(f.P)}else{x.fillStyle=f.k==='pool'?(E.season==='winter'?'#5e8f9c':'#58c4dc'):ice;x.fill(f.P,'evenodd');x.save();x.clip(f.P,'evenodd');x.strokeStyle='rgba(10,30,50,.28)';x.lineWidth=f.k==='pool'?.7:3;x.stroke(f.P);x.restore();if(f.k==='pool'){x.strokeStyle='#ddd9cf';x.lineWidth=.7;x.stroke(f.P)}}}
  /* pavement */
  const as=E.snow?'#7d8389':'#595c60',cc=E.snow?'#cdd3d8':'#c2beb4';
  x.lineJoin='round';const R=d.road.filter(f=>hit(f.B,v,30));for(const f of R)f.P=f.P||path(f.g,M,1);const st=(f,c,w,cap,dash)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=cap||'round';x.setLineDash(dash||[]);x.stroke(f.P)};
  const surf=p=>p.dirt||p.c==='track'?(E.snow?'#c9c4ba':'#a89370'):p.c==='motorway'||p.c==='trunk'?lit(as,.12):p.k==='alley'?lit(as,.14):p.k==='parking_aisle'?(E.snow?'#8d9298':'#66696c'):as;
  const xw=p=>p.k!=='road'||p.c==='service'||p.c==='track'?Math.sqrt(ex):ex,LOT=E.snow?'#8d9298':'#66696c',curbed=p=>p.k==='road'&&!p.dirt&&p.c!=='track',NB=d.node.filter(j=>hit([j.X,j.Y,j.X,j.Y],v,34)),edge=(f,lv)=>st(f,lv?'#d7d3ca':cc,(f.p.w*2+(f.p.br?1.6:.7))*xw(f.p),lv?'butt':'round');
  /* curbs first, then lots, so no curb runs across a parking lot */
  for(const f of R)if(curbed(f.p)&&!f.p.br)edge(f,0);x.setLineDash([]);corners(x,NB,0,xw,1,()=>cc);
  for(const f of d.park)if(hit(f.B,v,2)){f.P=f.P||path(f.g,M);x.fillStyle=LOT;x.fill(f.P,'evenodd');x.strokeStyle='#b5b1a7';x.lineWidth=.35;x.lineCap='round';x.stroke(f.P)}
  x.fillStyle=LOT;near(d.pad,v,6,3,(a,b,r)=>{x.save();x.translate(a,b);x.rotate(r);x.fillRect(-1.6,-3.1,3.2,6.6);x.restore()});
  for(const f of R){const p=f.p;if(p.k==='foot'){if(near16)st(f,p.c==='path'&&p.s!=='sidewalk'?(E.snow?'#d5d1c8':'#b09a78'):cc,Math.max(1.6,p.w*2)*(z<18?1.25:1))}else if(p.k==='rail'){st(f,'#8d8478',3.4,'butt');if(near16)st(f,'#5d4c3e',2.6,'butt',[.35,.45]);x.setLineDash([]);if(z>17){st(f,'#c4c9cd',1.75,'butt');st(f,'#84796c',1.35,'butt')}}else if(p.k==='driveway')st(f,E.snow?'#d9dee2':'#b8b4aa',p.w*2)}
  if(near16)for(const q of DRV){x.strokeStyle=E.snow?'#d9dee2':'#b8b4aa';x.lineWidth=q[0];x.lineCap='butt';x.setLineDash([]);x.beginPath();q[1].forEach((p,i)=>{const X=(p[0]-d.x)*M,Y=(p[1]-d.y)*M;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()}
  for(const lv of flat?[0]:[0,1]){const l=R.filter(f=>(f.p.k==='road'||f.p.k==='alley'||f.p.k==='parking_aisle')&&(f.p.br?1:0)===lv);if(lv)for(const f of l)if(curbed(f.p))edge(f,1);for(const f of l)st(f,surf(f.p),f.p.w*2*xw(f.p),lv||f.p.k==='parking_aisle'?'butt':'round');x.setLineDash([]);corners(x,NB,lv,xw,0,surf);
    /* tire wear, then paint */
    if(near16&&!E.snow)for(const f of l){const p=f.p;if(p.k!=='road'||p.dirt||p.c==='track'||p.c==='service'||!f.x)continue;const len=f.L||(f.L=f.g[0].reduce((a,_,i,g)=>i>1&&i%2===0?a+Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1])*M:a,0));if(len<14)continue;const w=p.w*ex,big=/^(motorway|trunk|primary|secondary|tertiary)$/.test(p.c)||p.w>5.6;if(!big&&z<18)continue;
      const mark=(off,col,lw,dash)=>line(x,f,M,off,col,lw,dash,len);
      if(p.c==='motorway'){mark(w-1.1,'#e9e9e4',.22);mark(-w+1.1,'#e0b83f',.22);const n=Math.max(2,Math.round(p.w*2/3.8));for(let i=1;i<n;i++)mark(-w+2*w*i/n,'#eceae2',.2,[3,9])}
      else if(big){if(p.one){const n=Math.max(2,Math.round(p.w*2/3.6));for(let i=1;i<n;i++)mark(-w+2*w*i/n,'#eceae2',.17,[3,6])}else{mark(.17*ex,'#e0b83f',.14*ex);mark(-.17*ex,'#e0b83f',.14*ex);if(p.w>5.6)for(const s of[-1,1])mark(s*w*.5,'#eceae2',.16,[3,6])}}}
  }
  /* where you stop */
  if(z>17&&!E.snow){x.lineCap='butt';x.lineWidth=.55;x.strokeStyle='rgba(240,240,234,.85)';x.setLineDash([]);x.beginPath();for(const b of d.bar)if(hit([b.X,b.Y,b.X,b.Y],v,34)){const s=b.s,w=(b.w-.45)*ex,o=b.one?-w:.35,X=b.X+b.u*s,Y=b.Y+b.v*s;x.moveTo(X+b.v*b.sd*o,Y-b.u*b.sd*o);x.lineTo(X+b.v*b.sd*w,Y-b.u*b.sd*w)}x.stroke()}
  x.setLineDash([]);if(near16)for(const f of R)if(f.p.k==='cross'){st(f,'rgba(240,240,234,.85)',2.6,'butt',[.55,.6])}x.setLineDash([]);
  /* parking lots */
  const mine=MINE.filter(q=>q.sq===d.x+','+d.y),took=(a,b)=>mine.some(q=>Math.hypot(q.x-a,q.y-b)<(q.st?1.5:4.4));
  /* most people pull straight in, some back in, and nobody parks perfectly */
  if(near16)near(d.stall,v,5,3,(a,b,r)=>{const h=hash(Math.round(a*9),Math.round(b*9)),k=hash(Math.round(b*7),Math.round(a*7)),full=h<E.busy&&!took(a,b);if(!full&&z<18)return;x.save();x.translate(a,b);x.rotate(r);if(z>17){x.strokeStyle='rgba(236,234,226,.75)';x.lineWidth=.13;x.beginPath();x.moveTo(-1.35,-2.5);x.lineTo(-1.35,2.5);x.moveTo(1.35,-2.5);x.lineTo(1.35,2.5);x.stroke()}if(full){if(!flat){const t=pull(a,b,k);x.translate(t[0],t[1]);x.rotate(t[2]);car(x,h/E.busy,z,r+t[2])}}x.restore()});
  const kerb=kerbs();if(near16&&!flat)near(d.curb,v,14,4,(a,b,r,w)=>{const h=hash(Math.round(a*9),Math.round(b*9)+Math.round(r));if(h>kerb)return;const o=w*ex-1.2,X=a-Math.sin(r)*o,Y=b+Math.cos(r)*o;if(took(X,Y))return;x.save();x.translate(X,Y);const t=r+Math.PI/2+(d.left?Math.PI:0);x.rotate(t);car(x,h/kerb,z,t);x.restore()});
  /* your cars, and the ones you are going to look at, where they are really parked */
  if(near16&&!flat)for(const q of mine)if(hit([q.x,q.y,q.x,q.y],v,8)){let X=q.x,Y=q.y;if(q.o!=null){const o=q.o*ex-1.2;X=q.cx+q.nx*o;Y=q.cy+q.ny*o}x.save();x.translate(X,Y);x.rotate(q.r);x.fillStyle=q.own?'rgba(255,120,90,.5)':'rgba(255,255,255,.4)';if(q.bike){rr(x,-.8,-1.5,1.6,3,.8);x.fillStyle='#17191c';rr(x,-.2,-1.05,.4,2.1,.2);x.fillStyle=q.color;rr(x,-.28,-.45,.56,1.1,.25);x.fillStyle='#9aa1a8';x.fillRect(-.4,-.62,.8,.12)}else{rr(x,-1.35,-2.85,2.7,5.7,.9);car(x,.3,z,q.r,q.color,q.kind==='pickup'?1:0)}x.restore()}
  if(z>17&&!flat){near(d.hyd,v,2,2,(a,b)=>{x.fillStyle='#c8352b';x.beginPath();x.arc(a,b,.38,0,7);x.fill();x.fillStyle='#f0d9a0';x.beginPath();x.arc(a,b,.16,0,7);x.fill()});for(const f of d.line)if(hit(f.B,v,2)){f.P=f.P||path(f.g,M,1);x.strokeStyle=f.k==='hedge'?'#4f7040':'#8f8371';x.lineWidth=f.k==='hedge'?1:.22;x.stroke(f.P)}}
  /* shadows, all in one go so they never stack up */
  const bl=d.build.filter(f=>hit(f.B,v,Math.min(130,40+f.p.h*.9)));
  if(E.sa){const p=new Path2D(),quad=(a,b,c,e,f,g,h,i)=>{const s=(c-a)*(g-b)-(e-b)*(f-a);if(s>0){p.moveTo(a,b);p.lineTo(c,e);p.lineTo(f,g);p.lineTo(h,i)}else{p.moveTo(a,b);p.lineTo(h,i);p.lineTo(f,g);p.lineTo(c,e)}p.closePath()};
    for(const f of bl){const h=Math.min(f.p.h,38),X=SX*h,Y=SY*h,g=f.g[0],o=box(f,M);if(!near16&&f.p.h<9)continue;for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length,a=g[i]*M,b=g[i+1]*M,c=g[j]*M,e=g[j+1]*M;quad(a,b,c,e,c+X,e+Y,a+X,b+Y)}if(o.s>0)for(let i=0;i<g.length;i+=2)i?p.lineTo(g[i]*M+X,g[i+1]*M+Y):p.moveTo(g[0]*M+X,g[1]*M+Y);else for(let i=g.length-2;i>=0;i-=2)i<g.length-2?p.lineTo(g[i]*M+X,g[i+1]*M+Y):p.moveTo(g[i]*M+X,g[i+1]*M+Y);p.closePath()}
    if(near16)near(d.tree,v,24,2,(a,b)=>{const r=(2.3+2.6*hash(Math.round(a),Math.round(b)))*(E.season==='winter'?.55:.92),k=Math.min(2.2,1),X=a+SX*4.2*k,Y=b+SY*4.2*k;p.moveTo(X+r,Y);p.arc(X,Y,r,0,6.2832)});
    if(z>17)near(d.lamp,v,20,2,(a,b)=>quad(a-.1,b,a+.1,b,a+.1+SX*7,b+SY*7,a-.1+SX*7,b+SY*7));
    x.fillStyle='rgba(14,20,44,'+E.sa+')';x.fill(p)}
  if(flat)return;if(near16)near(d.bush,v,3,2,(a,b)=>x.drawImage(SPR[6],a-1.1,b-1.1,2.2,2.2));
  /* buildings and trees together, the far ones first */
  const all=bl.map(f=>[f.B[3],f]);if(near16)near(d.tree,v,9,2,(a,b)=>all.push([b+1.5,a,b]));all.sort((a,b)=>a[0]-b[0]);
  for(const q of all){if(q.length===3){const h=hash(Math.round(q[1]),Math.round(q[2])),r=(2.3+2.6*h)*1.12,s=SPR[Math.floor(hash(Math.round(q[1]*3),Math.round(q[2]*3))*8)];x.drawImage(s,q[1]-r,q[2]-r-1.4,2*r,2*r);continue}house(x,q[1],M,z)}
  if(z>17){near(d.stop,v,2,2,(a,b)=>{x.fillStyle='#fff';oct(x,a,b-.6,.95);x.fillStyle='#c42b24';oct(x,a,b-.6,.8)});near(d.sig,v,2,2,(a,b)=>{x.fillStyle='#23262a';x.fillRect(a-.4,b-1.9,.8,1.9);['#e5483d','#e0b83f','#46b864'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(a,b-1.6+i*.6,.23,0,7);x.fill()})});near(d.lamp,v,8,2,(a,b)=>{x.strokeStyle='#6b7076';x.lineWidth=.16;x.beginPath();x.moveTo(a,b);x.lineTo(a,b-2.6);x.stroke();x.fillStyle='#dfe3e6';x.beginPath();x.arc(a,b-2.7,.34,0,7);x.fill()})}}
const oct=(x,a,b,r)=>{x.beginPath();for(let i=0;i<8;i++)x.lineTo(a+r*Math.cos((i+.5)*Math.PI/4),b+r*Math.sin((i+.5)*Math.PI/4));x.fill()};
/* a corner is a curve, not a point: the curb swings around so a car can make the turn. rim draws only the curb.
   Also evens out the step where a wide road becomes a narrow one */
function corners(x,N,lv,xw,rim,col){for(const j of N){const A=j.a.filter(a=>(a[4].br?1:0)===lv&&!a[4].dirt&&a[4].c!=='track');if(A.length<2)continue;
  if(j.n===2){const[a,b]=A,d=a[0]*b[0]+a[1]*b[1],n=a[2]<b[2]?a:b,o=n===a?b:a;if(d<-.86&&n[4].k==='road'&&o[4].k==='road'){const W=o[2]*xw(o[4]),w=n[2]*xw(n[4]);if(W-w<.3)continue;const T=Math.min(18,n[3]*.8),g=rim?.35:0,p=new Path2D(),X=(s,q)=>j.X+n[0]*s-n[1]*q,Y=(s,q)=>j.Y+n[1]*s+n[0]*q;p.moveTo(X(-.5,W+g),Y(-.5,W+g));p.lineTo(X(0,W+g),Y(0,W+g));p.lineTo(X(T,w+g),Y(T,w+g));p.lineTo(X(T,-w-g),Y(T,-w-g));p.lineTo(X(0,-W-g),Y(0,-W-g));p.lineTo(X(-.5,-W-g),Y(-.5,-W-g));x.fillStyle=col(n[4]);x.fill(p);continue}}
  for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length];if(a===b)continue;let t=Math.atan2(b[1],b[0])-Math.atan2(a[1],a[0]);if(t<=0)t+=6.28319;if(t<.6||t>2.9)continue;const wa=a[2]*xw(a[4]),wb=b[2]*xw(b[4]),sn=Math.sin(t),c1=(wb+wa*Math.cos(t))/sn,c2=(wa+wb*Math.cos(t))/sn,k=q=>q.k==='driveway'?1.2:q.k==='road'&&q.c!=='service'?5:2.6,r=Math.min(k(a[4]),k(b[4])),tn=Math.min(r/Math.tan(t/2),9,a[3]*.8-c1,b[3]*.8-c2);if(tn<.3)continue;
    const cx=j.X+a[0]*c1-a[1]*wa,cy=j.Y+a[1]*c1+a[0]*wa,ax=cx+a[0]*tn,ay=cy+a[1]*tn,bx=cx+b[0]*tn,by=cy+b[1]*tn,small=a[2]<b[2]?a:b;
    if(rim){if(a[4].k!=='road'||b[4].k!=='road')continue;x.strokeStyle=col();x.lineWidth=.75;x.lineCap='round';x.beginPath();x.moveTo(ax,ay);x.arcTo(cx,cy,bx,by,tn*Math.tan(t/2));x.lineTo(bx,by);x.stroke();continue}
    x.fillStyle=col(a[4].k==='parking_aisle'?a[4]:b[4].k==='parking_aisle'?b[4]:small[4]);x.beginPath();x.moveTo(ax,ay);x.arcTo(cx,cy,bx,by,tn*Math.tan(t/2));x.lineTo(bx,by);x.lineTo(cx-(a[0]+b[0])*.12,cy-(a[1]+b[1])*.12);x.fill()}}}
/* ---------- where a car really parks ----------
   Your own cars and the ones for sale stand in a driveway, a painted space or along the curb, not on top of a dot. */
let DRV=[],dkey='[]',MINE=[],CARS=[],ckey='';
function spot(d,q){const M=d.M,px=((q.lng+180)/360*16384-d.x)*M,py=((1-Math.asinh(Math.tan(q.lat*Q))/Math.PI)/2*16384-d.y)*M,free=(x,y,r)=>!MINE.some(o=>o.sq===d.x+','+d.y&&Math.hypot(o.x-x,o.y-y)<r),
    seg=(f,cb)=>{const g=f.g[0];for(let i=2;i<g.length;i+=2){const ax=g[i-2]*M,ay=g[i-1]*M,dx=g[i]*M-ax,dy=g[i+1]*M-ay,l=Math.hypot(dx,dy);if(l>.1)cb(ax,ay,dx/l,dy/l,l,i)}};let best=null,b;if(q.deg!=null)return{x:px,y:py,r:q.deg*Q,st:0};
  if(q.home){b=38;for(const f of d.road)if(f.p.k==='driveway'&&hit(f.B,[px,py,px,py],40)){const L=[];seg(f,(ax,ay,ux,uy,l)=>{for(let s=2.6;s<l-1;s+=5.6)L.push([ax+ux*s,ay+uy*s,ux,uy])});for(const c of L){const e=Math.hypot(c[0]-px,c[1]-py);if(e<b&&free(c[0],c[1],5)&&!d.road.some(o=>o.p.k==='road'&&hit(o.B,[c[0],c[1],c[0],c[1]],o.p.w+3)&&dist(o,c[0],c[1],M)<o.p.w+2.8)){b=e;best={x:c[0],y:c[1],r:Math.atan2(c[3],c[2])+Math.PI/2,st:0}}}}if(best)return best}
  b=q.home?32:60;near(d.stall,[px,py,px,py],62,3,(x,y,r)=>{const e=Math.hypot(x-px,y-py);if(e<b&&free(x,y,2)){b=e;best={x,y,r:r+Math.PI,st:1}}});if(best)return best;
  b=75;for(const f of d.road){const p=f.p;if(p.k!=='road'||p.br||/^(motorway|trunk|service|track)$/.test(p.c)&&!(p.c==='service'&&b>60)||!hit(f.B,[px,py,px,py],75))continue;let at=0;seg(f,(ax,ay,ux,uy,l)=>{const near0=(px-ax)*ux+(py-ay)*uy;for(let k=-4;k<=4;k++){const s=near0+k*6.4;if(s<0||s>l||(f.x||[]).some((v,i)=>i%2===0&&Math.abs(at+s-v)<f.x[i+1]+4))continue;const cx=ax+ux*s,cy=ay+uy*s,sd=(px-cx)*-uy+(py-cy)*ux>0?1:-1,nx=-uy*sd,ny=ux*sd,o=p.w-1.2,x=cx+nx*o,y=cy+ny*o,e=Math.hypot(x-px,y-py);if(e<b&&free(x,y,5.6)){b=e;best={x,y,cx,cy,nx,ny,o:p.w,r:Math.atan2(uy,ux)+Math.PI/2+(sd>0!==!LH(d.x,d.y)?Math.PI:0),st:0}}}at+=l})}
  return best}
function dist(f,x,y,M){let b=1e9;for(const g of f.g)for(let i=2;i<g.length;i+=2){const ax=g[i-2]*M,ay=g[i-1]*M,dx=g[i]*M-ax,dy=g[i+1]*M-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));b=Math.min(b,Math.hypot(x-ax-dx*t,y-ay-dy*t))}return b}
/* find a place for every car whose piece of the map is loaded. A car keeps its place until it moves */
function settle(){let ch=false;const old=MINE,keep=new Map(MINE.map(q=>[q.id,q]));MINE=[];for(const q of CARS){const o=keep.get(q.id);if(o&&o.lat===q.lat&&o.lng===q.lng&&o.deg===q.deg)MINE.push(Object.assign(o,{color:q.color}))}
  for(const q of CARS){if(MINE.some(o=>o.id===q.id))continue;const X=Math.floor((q.lng+180)/360*16384),Y=Math.floor((1-Math.asinh(Math.tan(q.lat*Q))/Math.PI)/2*16384),s=sq.get(X+','+Y);if(!s||!s.d)continue;const p=spot(s.d,q);if(!p)continue;MINE.push(Object.assign({},q,p,{sq:X+','+Y,at:[Math.atan(Math.sinh(Math.PI*(1-2*(Y+p.y/s.d.M)/16384)))/Q,(X+p.x/s.d.M)/16384*360-180]}));ch=true}
  if(ch||old.length!==MINE.length){if(shown)repaint(base);if(hooks.placed)hooks.placed()}}
function cars(){if(!hooks.cars)return;const dv=hooks.drives?hooks.drives():[],dk=JSON.stringify(dv);if(dk!==dkey){dkey=dk;DRV=dv.map(q=>[q[0],q[1].map(p=>[(p[1]+180)/360*16384,(1-Math.asinh(Math.tan(p[0]*Q))/Math.PI)/2*16384])]);if(shown)repaint(base)}const l=hooks.cars()||[],k=JSON.stringify(l);if(k===ckey)return;ckey=k;CARS=l;settle();if(shown)repaint(base)}
const where=id=>{const q=shown&&map.getZoom()>16&&MINE.find(o=>o.id===id);return q?q.at:null};
/* a painted line beside the middle of a road, left out where roads cross */
function line(x,f,M,off,col,w,dash,len){const g=f.g[0];x.strokeStyle=col;x.lineWidth=w;x.lineCap='butt';x.setLineDash(dash||[]);x.globalAlpha=.85;let d=0,on=false;x.beginPath();const gap=t=>{for(let i=0;i<f.x.length;i+=2)if(Math.abs(t-f.x[i])<f.x[i+1])return true;return false};
  for(let i=2;i<g.length;i+=2){const ax=g[i-2]*M,ay=g[i-1]*M,dx=g[i]*M-ax,dy=g[i+1]*M-ay,l=Math.hypot(dx,dy);if(!l)continue;const nx=-dy/l*off,ny=dx/l*off,cut=[0,l];for(let q=0;q<f.x.length;q+=2)for(const e of[f.x[q]-f.x[q+1]-d,f.x[q]+f.x[q+1]-d])if(e>0&&e<l)cut.push(e);cut.sort((a,b)=>a-b);
    for(let q=1;q<cut.length;q++){const a=cut[q-1],b=cut[q];if(b-a<.01)continue;if(gap(d+(a+b)/2)){on=false;continue}if(!on)x.moveTo(ax+dx*a/l+nx,ay+dy*a/l+ny);else x.lineTo(ax+dx*a/l+nx,ay+dy*a/l+ny);x.lineTo(ax+dx*b/l+nx,ay+dy*b/l+ny);on=true}d+=l}x.stroke();x.globalAlpha=1;x.setLineDash([])}
const PAINT=['#e9ebed','#e9ebed','#25282c','#25282c','#7b8289','#7b8289','#b9bec4','#b9bec4','#31518a','#98291f','#41604a','#c6b592'];
/* a parked car, nose toward -y */
function car(x,h,z,rot,col,pk){const n=pk==null?Math.floor(h*997):pk?5:1,c=col||PAINT[n%12],l=n%5===0?2.65:2.25,w=.93;if(E.sa){const cs=Math.cos(-rot),sn=Math.sin(-rot),sx=E.sh[0]*.9,sy=E.sh[1]*.9;x.fillStyle='rgba(14,20,44,'+(E.sa*.9)+')';rr(x,-w+sx*cs-sy*sn,-l+sx*sn+sy*cs,2*w,2*l,.5)}
  x.fillStyle=c;rr(x,-w,-l,2*w,2*l,.55);if(z>17){x.fillStyle='#1b242c';rr(x,-w*.82,-l*.42,w*1.64,l*.36,.2);if(n%5)rr(x,-w*.78,l*.52,w*1.56,l*.22,.2);x.fillStyle='rgba(255,255,255,.16)';rr(x,-w*.74,-l*.05,w*1.48,l*.52,.2);x.fillStyle='rgba(0,0,0,.35)';if(n%5===0)rr(x,-w*.84,l*.22,w*1.68,l*.7,.12);x.fillStyle='#fff3d0';x.fillRect(-w*.85,-l,.42,.16);x.fillRect(w*.85-.42,-l,.42,.16);x.fillStyle='#a5221c';x.fillRect(-w*.85,l-.16,.42,.16);x.fillRect(w*.85-.42,l-.16,.42,.16)}
  if(E.snow){x.fillStyle='rgba(244,248,251,.7)';rr(x,-w*.8,-l*.1,w*1.6,l*.7,.3)}}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.fill()}
function house(x,f,M,z){const g=f.g[0],p=f.p,L=lift(p.h),lo=p.lo?lift(p.lo):0,C=sheet(f,M),o=box(f,M);f.P=f.P||path(f.g,M);
  /* walls, shaded by where the sun is */
  const wl=E.dull||E.dark?.0:1;for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length,a=g[i]*M,b=g[i+1]*M,c=g[j]*M,e=g[j+1]*M,dx=c-a,dy=e-b,l=Math.hypot(dx,dy);if(!l)continue;const nx=dy/l*o.s,ny=-dx/l*o.s;if(ny<=.02)continue;const k=Math.max(0,nx*E.sun[0]+ny*E.sun[1])*wl;x.fillStyle=lit(C.wall,Math.round((-.34+.34*k+.08*nx)*20)/20);x.beginPath();x.moveTo(a,b-lo);x.lineTo(c,e-lo);x.lineTo(c,e-L+(lo?0:0));x.lineTo(a,b-L);x.closePath();x.fill()}
  if(z>17&&(p.k==='house'||p.k==='apt'||p.k==='biz'||p.k==='part'))panes(f,M,(a,b,w,h,r)=>{x.fillStyle='rgba(38,52,66,.72)';x.save();x.translate(a,b);x.rotate(r);x.fillRect(-w/2,-h/2,w,h);x.restore()});
  x.save();x.translate(0,-L);let rc=C.roof;if(E.snow)rc=mix(rc,'#f1f5f9',.78);x.fillStyle=rc;x.fill(f.P,'evenodd');
  const pitched=/gabled|hipped|gambrel|pyramidal/.test(p.r)||(!p.r||p.r==='unknown')&&(p.k==='house'||p.k==='small'&&hash(f.i,4)>.25||p.k==='apt'&&o.h<11);
  if(z>16){x.clip(f.P,'evenodd');x.save();x.translate(o.cx,o.cy);x.rotate(o.a);const s=x=>x,nx=-Math.sin(o.a),ny=Math.cos(o.a),k=wl*(nx*E.sun[0]+ny*E.sun[1]);
    if(pitched){const w=o.w+.5,h=o.h+.5,hip=p.r==='hipped'||p.r==='pyramidal'||(!p.r&&hash(f.i,5)>.55),e=hip?Math.min(w*.9,h):0;x.fillStyle=lit(rc,.06+.14*k);x.beginPath();x.moveTo(-w,h);x.lineTo(w,h);x.lineTo(w-e,0);x.lineTo(-w+e,0);x.fill();x.fillStyle=lit(rc,-.1-.16*k);x.beginPath();x.moveTo(-w,-h);x.lineTo(w,-h);x.lineTo(w-e,0);x.lineTo(-w+e,0);x.fill();
      if(e){const q=wl*(Math.cos(o.a)*E.sun[0]+Math.sin(o.a)*E.sun[1]);for(const t of[1,-1]){x.fillStyle=lit(rc,Math.round((-.04+.14*q*t)*50)/50);x.beginPath();x.moveTo(t*w,-h);x.lineTo(t*w,h);x.lineTo(t*(w-e),0);x.fill()}}
      if(z>17){x.strokeStyle='rgba(0,0,0,.09)';x.lineWidth=.12;x.beginPath();for(let q=.9;q<h;q+=.9){x.moveTo(-w,q);x.lineTo(w,q);x.moveTo(-w,-q);x.lineTo(w,-q)}x.stroke()}x.strokeStyle=lit(rc,.22);x.lineWidth=.28;x.beginPath();x.moveTo(-w+e,0);x.lineTo(w-e,0);if(e)for(const t of[1,-1])for(const u of[1,-1]){x.moveTo(t*(w-e),0);x.lineTo(t*w,u*h)}x.stroke();
      if(p.k==='house'&&z>17&&hash(f.i,6)>.4){x.fillStyle='#7a4a3b';x.fillRect(w*.35,-h*.35,.9,.9);x.fillStyle='#1d1a18';x.fillRect(w*.35+.22,-h*.35+.22,.46,.46)}}
    x.restore();if(!pitched){x.strokeStyle=lit(rc,.3);x.lineWidth=p.k==='small'?.5:1.1;x.stroke(f.P);x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=.3;x.stroke(f.P);
      if(o.ar>160&&z>16){const n=Math.min(14,1+Math.floor(o.ar/320));for(let i=0;i<n;i++){const a=f.B[0]+(f.B[2]-f.B[0])*hash(f.i,i+20),b=f.B[1]+(f.B[3]-f.B[1])*hash(f.i,i+60);if(!T.inPoly(f.g,a/M,b/M)||!T.inPoly(f.g,(a+2.6)/M,(b+2)/M))continue;if(E.sa){x.fillStyle='rgba(14,20,44,'+E.sa+')';x.fillRect(a+E.sh[0]*.9,b+E.sh[1]*.9,2.2,1.6)}x.fillStyle='#d5d8da';x.fillRect(a,b,2.2,1.6);x.fillStyle='#8f9498';x.beginPath();x.arc(a+1.1,b+.8,.55,0,7);x.fill()}}}}
  x.restore();x.save();x.translate(0,-L);x.strokeStyle='rgba(20,16,12,.35)';x.lineWidth=z>17?.2:.35;x.stroke(f.P);x.restore()}
/* ---------- on top: street names, and light in the dark ---------- */
let GLOW=null;function glow(){if(GLOW)return GLOW;const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),g=x.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(255,214,140,.62)');g.addColorStop(.25,'rgba(255,196,110,.3)');g.addColorStop(1,'rgba(255,180,90,0)');x.fillStyle=g;x.fillRect(0,0,96,96);return GLOW=c}
const KC={food:'#c2571a',store:'#2563a8',trade:'#7a5a12',repair:'#46515c',bar:'#8a3b86',hotel:'#7b3fa0',post:'#2b4f9e',wash:'#1b7f98',gym:'#a12e3c',hair:'#a03c78',wear:'#b0486a',laundry:'#2f7d86',library:'#5a4632',cinema:'#6a2c91',park:'#2f7a37'};
function over(c,d,v,z,px,pois){const M=d.M,x=c.getContext('2d'),near16=z>16;
  if(E.dark){const late=E.hour>=23||E.hour<5,on=late?.07:E.hour>=21?.32:.5;if(near16)for(const f of d.build){if(f.p.k==='small'||!hit(f.B,v,20))continue;const p=f.p.k==='biz'?(late?.12:.34):f.p.k==='ware'?.05:on;panes(f,M,(a,b,w,h,r,n)=>{const q=hash(f.i,n);if(q>p)return;x.fillStyle=q<p*.75?'rgba(255,214,132,.95)':'rgba(214,230,255,.9)';x.save();x.translate(a,b);x.rotate(r);x.fillRect(-w/2,-h/2,w,h);x.restore()})}
    near(d.lamp,v,20,2,(a,b)=>{x.drawImage(glow(),a-15,b-15,30,30);if(near16){x.fillStyle='#fff3cf';x.beginPath();x.arc(a,b-(z>17?2.7:0),.45,0,7);x.fill()}})}
  if(!near16)return;const u=1/px,put=[];x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  const txt=(s,a,b,r,sz,col,al)=>{x.save();x.translate(a,b);x.rotate(r);x.font='600 '+sz*u+'px system-ui,sans-serif';x.lineWidth=3*u;x.strokeStyle=E.dark?'rgba(12,16,22,.85)':'rgba(255,255,255,.88)';x.fillStyle=E.dark?'#e8edf2':col;x.strokeText(s,0,0);x.fillText(s,0,0);x.restore()};
  for(const n of d.name){const a=n[1]*M,b=n[2]*M;if(hit([a,b,a,b],v,90*u*2))txt(n[0],a,b,n[3],z>17?11.5:10,'#2b3138')}
  if(z>17)for(const q of pois){const a=(q.X-d.x)*M,b=(q.Y-d.y)*M;if(!hit([a,b,a,b],v,170*u))continue;txt(q.n,a,b,0,10.5,KC[q.k]||'#39424c')}}
/* ---------- the map layers ---------- */
let base=null,top=null,map=null,shown=false,hooks={};const queue=new Set();let raf=0;
function pump(){raf=0;const t=performance.now();for(const j of queue){queue.delete(j);if(j.c.isConnected||j.fresh)run(j);if(performance.now()-t>9)break}if(queue.size)raf=requestAnimationFrame(pump)}
const push=j=>{queue.add(j);if(!raf)raf=requestAnimationFrame(pump)};
let PO={k:null,l:[]};function pois(){const l=hooks.pois?hooks.pois():[];if(PO.k===l)return PO.l;PO={k:l,l:(l||[]).filter(q=>KC[q.k]).map(q=>({n:q.n.length>24?q.n.slice(0,23)+'…':q.n,k:q.k,X:(q.lng+180)/360*16384,Y:(1-Math.asinh(Math.tan(q.lat*Q))/Math.PI)/2*16384}))};return PO.l}
function run(j){const{c,z,k,o,kind}=j,d=o.d;if(d)try{const M=d.M,n=Math.pow(2,z-14),s=M/n,fx=(k.x/n-Math.floor(k.x/n))*M,fy=(k.y/n-Math.floor(k.y/n))*M,px=256/s,x=c.getContext('2d'),r=c.width/256;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(px*r,0,0,px*r,-fx*px*r,-fy*px*r);const v=[fx,fy,fx+s,fy+s];kind?over(c,d,v,z,px,pois()):paint(c,d,v,z,px)}catch(e){window.CFSCERR=e;c.getContext('2d').setTransform(1,0,0,1,0,0);if(!kind)c.getContext('2d').clearRect(0,0,c.width,c.height)}c._job=j;if(j.fresh){j.fresh=0;j.done(null,c)}}
const Lay=L.GridLayer.extend({createTile(k,done){const c=document.createElement('canvas'),r=Math.min(2,window.devicePixelRatio||1);c.width=c.height=256*r;const n=Math.pow(2,k.z-14),X=Math.floor(k.x/n),Y=Math.floor(k.y/n),o=get(X,Y),j={c,z:k.z,k:{x:k.x,y:k.y},o,kind:this.options.kind,done,fresh:1};o.p.then(d=>{if(d){d.x=X;d.y=Y}push(j)});return c}});
function start(m,h){map=m;hooks=h||{};env(Date.now(),40,-95,'clear',0);const o={minZoom:16,maxZoom:21,updateWhenIdle:false,updateInterval:200,keepBuffer:1};
  const p=map.createPane('cfTop');p.style.zIndex=250;p.style.pointerEvents='none';base=new Lay({...o,zIndex:5,attribution:'&copy; Overture Maps Foundation'});top=new Lay({...o,kind:1,pane:'cfTop'})}
function show(on){if(!map||on===shown)return;shown=on;for(const l of[base,top])on?l.addTo(map):l.remove()}
function repaint(l){for(const q of[base,top])if(q&&q._tiles&&(!l||l===q))for(const k in q._tiles){const j=q._tiles[k].el._job;if(j)push(j)}}
function tick(t,lat,lng,wx,snow){if(!map)return;try{cars()}catch(e){window.CFSCERR=e}if(env(t,lat,lng,wx,snow||0)&&shown)repaint();const l=hooks.pois?hooks.pois():null;if(shown&&l&&l!==PO.k)repaint(top)}
const ok=()=>typeof DecompressionStream!=='undefined'&&typeof Path2D!=='undefined';
/* ---------- one clock for each intersection ----------
   Every lamp, car and walker at a crossing reads the same light, also where a divided road makes several points out of one crossing. */
function groups(d){if(d.sg)return d.sg;const P=[],G=[];for(const b of d.bar){if(b.k==='s')continue;let p=P.find(q=>Math.hypot(q.X-b.X,q.Y-b.Y)<1);if(!p)P.push(p={X:b.X,Y:b.Y,b:[]});p.b.push(b)}
  for(const p of P){if(p.g)continue;const g={p:[],w:0,u:1,v:0},S=[p];p.g=g;while(S.length){const q=S.pop();g.p.push(q);for(const b of q.b)if(b.w>g.w){g.w=b.w;g.u=b.u;g.v=b.v}for(const o of P)if(!o.g&&Math.hypot(o.X-q.X,o.Y-q.Y)<32){o.g=g;S.push(o)}}const n=g.p.length;g.X=g.p.reduce((a,q)=>a+q.X,0)/n;g.Y=g.p.reduce((a,q)=>a+q.Y,0)/n;const h=Math.sin(Math.round(g.X)*12.9898+Math.round(g.Y)*78.233+d.x*3.17+d.y*7.31)*43758.5453;g.t=(h-Math.floor(h))*66;G.push(g)}
  return d.sg=G}
const sigOf=(d,X,Y)=>{let b=9,o=null;for(const g of groups(d))for(const p of g.p){const D=Math.hypot(p.X-X,p.Y-Y);if(D<b){b=D;o=g}}return o};
/* what it shows somebody going along u,v: [color, ms until it changes] */
const phase=(g,now,u,v)=>{const c=66,al=Math.abs(u*g.u+v*g.v)>.7,s=(((now/1000+g.t+(al?0:c/2))%c)+c)%c;return s<c/2-5.5?['g',(c/2-5.5-s)*1000]:s<c/2-1.5?['y',(c/2-1.5-s)*1000]:['r',(c-s)*1000]};
/* every signal along a line of [lng,lat] points, from the same map the streets are built from */
async function signalsOn(co){const X=l=>(l+180)/360*16384,Y=l=>(1-Math.asinh(Math.tan(l*Q))/Math.PI)/2*16384,K=new Set();let a=null;for(const c of co){const x=X(c[0]),y=Y(c[1]),n=a?Math.max(1,Math.ceil(Math.hypot(x-a[0],y-a[1])*8)):1;for(let i=1;i<=n;i++)K.add(Math.floor(a?a[0]+(x-a[0])*i/n:x)+','+Math.floor(a?a[1]+(y-a[1])*i/n:y));a=[x,y]}if(K.size>24)return[];
  const out=[];await Promise.all([...K].map(async k=>{const[x,y]=k.split(',').map(Number),d=await get(x,y).p;if(d)for(const g of groups(d))for(const p of g.p)out.push({k:'l',lng:(x+p.X/d.M)/16384*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*(y+p.Y/d.M)/16384)))/Q})}));return out}
window.CFSCENE={signalsOn,sigOf,phase,groups,get,env:()=>E,flat:(c,d,v,px)=>paint(c,d,v,19,px,1),parked,roadW,roadNear,mine:()=>MINE,sheet,box,ground,lit,mix,near,pois,KC,start,cars,where,show,tick,sun,ok,light:()=>!(navigator.connection&&navigator.connection.saveData),state:()=>({shown,bad,n:sq.size,env:E,wait:queue.size,err:window.CFSCERR&&String(window.CFSCERR.stack)}),repaint};
})();
