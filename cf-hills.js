/* CARPG — Redline Digital. Hills: the real height of the land along a route, and what a grade does to a car.
   Heights come from the free Terrain Tiles on AWS (Mapzen / Tilezen). No key is needed. If this file or the
   tiles are missing, roads are treated as flat, the way they were before. */
(function(){
const SRC='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/',G=9.81,MILE=1609.34;
const cache=new Map();
/* one tile: 256 by 256 heights in meters */
function tile(z,x,y){const k=z+'/'+x+'/'+y;if(cache.has(k))return cache.get(k);
  const p=(async()=>{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),9000);try{const r=await fetch(SRC+k+'.png',{signal:ctl.signal});if(!r.ok)throw 0;
    const bm=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bm,0,0);
    const d=g.getImageData(0,0,256,256).data,h=new Float32Array(65536);for(let i=0;i<65536;i++)h[i]=d[i*4]*256+d[i*4+1]+d[i*4+2]/256-32768;return h}finally{clearTimeout(tm)}})();
  cache.set(k,p);p.catch(()=>cache.delete(k));while(cache.size>80)cache.delete(cache.keys().next().value);return p}
const zoomFor=d=>d<60000?12:d<250000?10:d<900000?9:8;
/* where a point falls on the grid of heights, in pixels */
function pix(lat,lng,z){const n=256*Math.pow(2,z),s=Math.sin(lat*Math.PI/180);return[(lng+180)/360*n,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]}
/* points spaced evenly along the route. co is [lng,lat]. */
function along(co,n){const cum=[0],kx=Math.cos(co[0][1]*Math.PI/180);for(let i=1;i<co.length;i++)cum.push(cum[i-1]+Math.hypot((co[i][0]-co[i-1][0])*kx,co[i][1]-co[i-1][1]));const tot=cum[cum.length-1],out=[];let i=1;
  for(let k=0;k<=n;k++){const d=tot*k/n;while(i<co.length-1&&cum[i]<d)i++;const w=cum[i]-cum[i-1],f=w>0?(d-cum[i-1])/w:0;out.push([co[i-1][0]+(co[i][0]-co[i-1][0])*f,co[i-1][1]+(co[i][1]-co[i-1][1])*f])}return out}
async function profile(co,dist){if(!(dist>150)||co.length<2)return null;let z=zoomFor(dist);const n=Math.round(Math.max(8,Math.min(600,dist/75))),P=along(co,n);let px,need;
  for(;;z--){px=P.map(p=>pix(p[1],p[0],z));need=new Set();for(const p of px)for(const a of[-1,1])for(const b of[-1,1])need.add(Math.floor((p[0]+a)/256)+'/'+Math.floor((p[1]+b)/256));if(need.size<=40||z<6)break}
  const max=Math.pow(2,z),T={};await Promise.all([...need].map(async k=>{const[x,y]=k.split('/').map(Number);T[k]=y<0||y>=max?null:await tile(z,((x%max)+max)%max,y)}));
  const h=(x,y)=>{const t=T[Math.floor(x/256)+'/'+Math.floor(y/256)];return t?t[((y%256+256)%256)*256+(x%256+256)%256]:0};
  const H=px.map(p=>{const x=p[0]-.5,y=p[1]-.5,x0=Math.floor(x),y0=Math.floor(y),u=x-x0,v=y-y0;return(h(x0,y0)*(1-u)+h(x0+1,y0)*u)*(1-v)+(h(x0,y0+1)*(1-u)+h(x0+1,y0+1)*u)*v});
  return shape(H,dist)}
/* raw heights to road grades. The land under a bridge or over a tunnel is not the road, so sharp spikes are taken
   out, the line is smoothed, and no public road is steeper than 13%. */
function shape(H,dist){const n=H.length-1,step=dist/n,mid=H.map((x,i)=>{const a=H.slice(Math.max(0,i-3),i+4).sort((p,q)=>p-q);return i<3||i>n-3?x:a[a.length>>1]});
  const r=Math.max(1,Math.round(150/step)),sm=mid.map((x,i)=>{let s=0,w=0;for(let k=-r;k<=r;k++){const j=i+k;if(j<0||j>n)continue;const q=r+1-Math.abs(k);s+=mid[j]*q;w+=q}return s/w});
  const Y=[sm[0]];for(let i=1;i<=n;i++){const m=step*.13;Y.push(Y[i-1]+Math.max(-m,Math.min(m,sm[i]-Y[i-1])))}
  let up=0,down=0,ref=Y[0];for(const y of Y)if(Math.abs(y-ref)>=3){if(y>ref)up+=y-ref;else down+=ref-y;ref=y}
  const blk=Math.max(1,Math.round(Math.max(200,dist/90)/step)),hill=[];for(let i=0;i<n;i+=blk){const j=Math.min(n,i+blk),g=(Y[j]-Y[i])/((j-i)*step)*100,l=hill[hill.length-1],a=i/n,b=j/n;if(l&&Math.abs(l[1]-g)<.6){const s=l[0]-l[2];l[1]=(l[1]*s+g*(b-a))/(s+b-a);l[0]=b}else hill.push([b,g,a])}
  const el=[];for(let k=0;k<=48;k++){const q=k/48*n,i=Math.min(n-1,Math.floor(q));el.push(Math.round(Y[i]+(Y[i+1]-Y[i])*(q-i)))}
  return{hill:hill.map(x=>[+x[0].toFixed(6),+x[1].toFixed(1)]),el,up:Math.round(up),down:Math.round(down)}}
/* one list of road stretches with the grade added: [end, limit, surface, grade] */
function merge(runs,hill){if(!hill||!hill.length)return runs;const out=[];let i=0,j=0,p=0;while(i<runs.length&&j<hill.length){const e=Math.min(runs[i][0],hill[j][0]);if(e>p+1e-9)out.push([e,runs[i][1],runs[i][2]||'',hill[j][1]]);p=e;if(runs[i][0]<=e+1e-9)i++;if(j<hill.length&&hill[j][0]<=e+1e-9)j++}
  for(;i<runs.length;i++)out.push([runs[i][0],runs[i][1],runs[i][2]||'',0]);return out}
const gradeAt=(hill,f)=>{for(const x of hill||[])if(f<=x[0])return x[1];return 0};
const elevAt=(el,f)=>{const q=Math.max(0,Math.min(1,f))*(el.length-1),i=Math.min(el.length-2,Math.floor(q));return el[i]+(el[i+1]-el[i])*(q-i)};
/* two routes driven one after the other */
function join(a,b,k){if(!a.hill&&!b.hill)return{};const A=a.hill||[[1,0]],B=b.hill||[[1,0]],ea=a.el||[b.el[0],b.el[0]],eb=b.el||[ea[ea.length-1],ea[ea.length-1]],el=[];for(let i=0;i<=48;i++){const f=i/48;el.push(Math.round(f<=k?elevAt(ea,k>0?f/k:0):elevAt(eb,(f-k)/(1-k))))}
  return{hill:A.map(x=>[+(x[0]*k).toFixed(6),x[1]]).concat(B.map(x=>[+(k+x[0]*(1-k)).toFixed(6),x[1]])),el,up:(a.up||0)+(b.up||0),down:(a.down||0)+(b.down||0)}}
/* the fastest a car can hold on a grade, in mph. Power goes to climbing, rolling and pushing air.
   p = {hp, kg, boost, box}. An engine with no turbo loses about 3% of its power for every 1,000 feet up. */
function climbMph(p,grade,alt){const w=p.hp*745.7*.8*(p.boost?1:Math.max(.5,1-.03*(alt||0)*3.281/1000)),need=v=>v*(p.kg*G*(grade/100+.012)+.5*1.2*(p.box?6:.78)*v*v);if(need(54)<=w)return 120;let a=0,b=54;for(let i=0;i<22;i++){const m=(a+b)/2;if(need(m)<=w)a=m;else b=m}return Math.max(4,a/.44704)}
/* extra gallons a mile for lifting the car. Going down gives some of it back. */
const climbGpm=(p,grade)=>p.kg*G*MILE*(grade/100)/(p.diesel?.36*137e6:.3*121e6);
const segGpm=(base,p,grade)=>Math.max(base*(p.hybrid?.08:.22),base+climbGpm(p,grade));
/* how much of a drive is hard climbing: 0 on the flat, 1 for an unbroken 7% grade */
function work(hill){let s=0,p=0;for(const x of hill||[]){s+=(x[0]-p)*Math.max(0,x[1]-2)/5;p=x[0]}return s}
function steep(hill){let s=0,p=0;for(const x of hill||[]){s+=(x[0]-p)*Math.max(0,Math.abs(x[1])-3)/4;p=x[0]}return s}
const ft=m=>Math.round(m*3.281).toLocaleString('en-US');
/* the drawing of the climb, with a dot where you are */
function draw(el,f){const lo=Math.min(...el),hi=Math.max(...el),sp=Math.max(30,hi-lo),n=el.length-1,X=i=>(i/n*300).toFixed(1),Y=e=>(34-(e-lo)/sp*28).toFixed(1),line=el.map((e,i)=>(i?'L':'M')+X(i)+' '+Y(e)).join('');
  return'<svg viewBox="0 0 300 38" preserveAspectRatio="none" role="img" aria-label="Hills on this drive, '+ft(lo)+' to '+ft(hi)+' feet" style="display:block;width:100%;height:38px;margin:4px 0"><path d="'+line+'L300 38L0 38Z" fill="#3a4a3f"/><path d="'+line+'" fill="none" stroke="#5fd38d" stroke-width="1.6" vector-effect="non-scaling-stroke"/>'+(f==null?'':'<path d="M'+(f*300).toFixed(1)+' 2V38" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>')+'</svg>'}
window.CFH={tile,profile,shape,merge,gradeAt,elevAt,join,climbMph,climbGpm,segGpm,work,steep,ft,draw};
})();
