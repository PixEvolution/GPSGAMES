/* CARPG: where people live.
   A seller, a customer or a job is first only a rough point on the map. Before you go there this finds the real house or business
   closest to that point, on a street with neighbors, and moves it to the curb in front. Everybody gets the same answer for the same point. */
(function(){'use strict';
const SC=()=>window.CFSCENE,N=16384,Q=Math.PI/180,X=g=>(g+180)/360*N,Y=a=>(1-Math.asinh(Math.tan(a*Q))/Math.PI)/2*N,
 lng=x=>x/N*360-180,lat=y=>Math.atan(Math.sinh(Math.PI*(1-2*y/N)))/Q,mOf=y=>40075016.7*Math.cos(lat(y)*Q)/N;
const HOME=/^(residential|living_street|unclassified|tertiary|secondary)$/,WORK=/^(residential|living_street|unclassified|tertiary|secondary|primary|service)$/;
const raw=new Map();
/* a square of the map, without drawing it. Only the last few stay in memory */
function square(x,y){const k=x+','+y;let p=raw.get(k);if(!p){const ready=SC().peek(x,y);const slow=new Promise(r=>setTimeout(()=>r(null),15000));p=ready?Promise.resolve(list(ready,x,y)):Promise.race([SC().raw(x,y).then(d=>list(d,x,y)).catch(()=>null),slow]);p.then(v=>{if(!v)raw.delete(k)});raw.set(k,p);while(raw.size>12)raw.delete(raw.keys().next().value)}return p}
/* all front curbs in a square: [x,y,neighbors,'h' house or 'b' business] */
function list(d,x,y){const M=mOf(y+.5),out=[],cell={},R=48/M,key=(a,b)=>Math.floor(a/R)+','+Math.floor(b/R);
  for(const f of d.road){const p=f.p;if(p.k!=='road'||p.br||p.tu||p.dirt||!WORK.test(p.c)||p.lv)continue;for(const l of f.g)for(let i=2;i<l.length;i+=2){const s=[l[i-2],l[i-1],l[i],l[i+1],f],n=Math.max(1,Math.ceil(Math.hypot(s[2]-s[0],s[3]-s[1])/R*2)),seen={};for(let j=0;j<=n;j++){const k=key(s[0]+(s[2]-s[0])*j/n,s[1]+(s[3]-s[1])*j/n);if(!seen[k]){seen[k]=1;(cell[k]=cell[k]||[]).push(s)}}}}
  for(const f of d.build){const kind=f.p.k==='house'?'h':f.p.k==='biz'?'b':0;if(!kind||f.no)continue;const cx=(f.b[0]+f.b[2])/2,cy=(f.b[1]+f.b[3])/2;if(cx<0||cy<0||cx>=1||cy>=1)continue;let b=null;const I=Math.floor(cx/R),J=Math.floor(cy/R);
    for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++)for(const s of cell[i+','+j]||[]){if(kind==='h'&&!HOME.test(s[4].p.c))continue;const dx=s[2]-s[0],dy=s[3]-s[1],t=Math.max(0,Math.min(1,((cx-s[0])*dx+(cy-s[1])*dy)/(dx*dx+dy*dy||1))),px=s[0]+dx*t,py=s[1]+dy*t,e=Math.hypot(cx-px,cy-py)*M;if(e<62&&e>s[4].p.w+1&&(!b||e<b.e))b={e,px,py,w:s[4].p.w}}
    if(b){const k=(b.w+.8)/b.e;out.push([x+b.px+(cx-b.px)*k,y+b.py+(cy-b.py)*k,0,kind])}}
  const g={},r=130/M,c=(a,b)=>Math.floor(a/r)+','+Math.floor(b/r);for(const o of out)g[c(o[0],o[1])]=(g[c(o[0],o[1])]||0)+1;for(const o of out)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)o[2]+=g[c(o[0]+i*r,o[1]+j*r)]||0;return out}
/* the best door near a point. A lonely farm counts as 3 km further away than it is */
async function near(p,kind){const x=X(p.lng),y=Y(p.lat),M=mOf(y);let best=null,ok=0;const see=L=>{if(!L)return;ok++;for(const o of L){if(kind&&o[3]!==kind)continue;const e=Math.hypot(o[0]-x,o[1]-y)*M+(o[2]<6?3000:0);if(!best||e<best.e)best={e,o}}};
  const cx=Math.floor(x),cy=Math.floor(y);see(await square(cx,cy));if(!best||best.e>Math.min(x-cx,1-x+cx,y-cy,1-y+cy)*M)for(let i=-1;i<2;i++){const L=[];for(let j=-1;j<2;j++)if(i||j)L.push(square(cx+i,cy+j));for(const l of await Promise.all(L))see(l)}
  return{ok,e:best?best.e:1e9,p:best?{lat:+lat(best.o[1]).toFixed(5),lng:+lng(best.o[0]).toFixed(5)}:null}}
function town(p){let b=null,bd=60000;for(const l of[S.towns,S.farTowns,CITIES])for(const t of l||[]){const d=hav(p,t);if(d<bd){bd=d;b=t}}return b}
/* {lat,lng} at a real curb, or null when the map did not answer */
async function real(p,kind){if(!SC()||!SC().raw||!isFinite(p.lat+p.lng))return null;let a=await near(p,kind);if(a.p&&a.e<3000)return a.p;
  /* nothing but fields, woods or water here: the closest town then */const t=town(p);if(t){const h=p.lat*1000%6.283,q={lat:t.lat+Math.sin(h)*.004,lng:t.lng+Math.cos(h)*.005},b=await near(q,kind);if(b.p&&(b.e<3000||!a.p))return b.p}
  return a.p||(kind==='b'?real(p,'h'):a.ok?{lat:p.lat,lng:p.lng,no:1}:null)}
/* ---------- sellers ---------- */
const busy=new Map(),five=q=>({lat:+q.lat.toFixed(5),lng:+q.lng.toFixed(5)}),on=l=>S.loc&&S.loc.place==='listing'&&S.loc.id===l.id||S.trip&&(S.trip.destKind==='listing'&&S.trip.destId===l.id||S.trip.carL===l.id)||S.ctl&&(S.ctl.td===l.id||S.ctl.to&&S.ctl.to.kind==='listing'&&S.ctl.to.id===l.id&&l.meet&&hav(S.loc,l.meet)<150);
function fix(l){if(!l||l.sp||l.mkp||l.done||l.deliv||on(l))return Promise.resolve();if(busy.has(l.id))return busy.get(l.id);const s0=S,p=(async()=>{try{
  const a=await real(l,'h');if(S!==s0||l.sp||on(l)||!a)return;const m=l.meet;let q=null,lab='';if(m&&Math.abs(m.lat-l.lat)+Math.abs(m.lng-l.lng)>1e-4){const z=nearPois(m,['fuel','store'],0,5000).sort((x,y)=>x.d-y.d)[0];if(z){q=five(z.p);lab=z.p.n}else q=await real(m,'b')}
  if(S!==s0||l.sp||on(l))return;l.sp=1;l.lat=a.lat;l.lng=a.lng;l.town=nearTown(l);if(m){if(q){m.lat=q.lat;m.lng=q.lng;if(lab)m.label=('the '+lab).slice(0,60)}else{m.lat=a.lat;m.lng=a.lng}}save();if(m)render()}catch(e){window.CFDOORERR=e}finally{busy.delete(l.id)}})();busy.set(l.id,p);return p}
/* before you set off. Never holds you up for long */
const ready=(kind,id)=>{const l=kind==='listing'&&listingById(id);return l&&!l.sp&&!l.mkp?Promise.race([fix(l),new Promise(r=>setTimeout(r,9000))]):Promise.resolve()};
/* meetings that were made before this existed */
setInterval(()=>{try{if(typeof S==='undefined'||!S||!S.garage||document.hidden)return;const l=S.listings.find(l=>l.addr&&l.meet&&!l.sp&&!l.mkp&&!l.done&&!l.deliv&&!on(l)&&!busy.has(l.id)&&!(l.dt>Date.now()));if(l){l.dt=Date.now()+60000;fix(l)}}catch(e){window.CFDOORERR=e}},4000);
/* ---------- work: a stop that was only a rough point ---------- */
async function job(o){for(const k of['pick','drop']){const p=o[k];if(!p||!p.w)continue;const h=/house|address|rider/.test(p.label)?'h':'b';try{const a=await real(p,h),sh=S.shift;if(!a||!p.w||!sh||sh.offer!==o&&sh.job!==o||sh.job===o&&(k==='pick'&&sh.stage!=='offer'||k==='drop'&&sh.stage==='toDrop'))continue;p.lat=a.lat;p.lng=a.lng;delete p.w;if(sh.offer===o&&o.dMi){const c=typeof carById==='function'&&carById(sh.carId);if(c&&c.loc)o.toMi=+miles(hav(c.loc,o.pick)*1.3).toFixed(1);o.dMi=+miles(hav(o.pick,o.drop)*1.3).toFixed(1);render()}}catch(e){window.CFDOORERR=e}}}
window.CFDOOR={real,fix,ready,job,near};
})();
