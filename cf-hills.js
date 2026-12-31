/* CARPG — Redline Digital. Hills: the real height of the land along a route, and what a grade does to a car.
   Heights come from the free Terrain Tiles on AWS (Mapzen / Tilezen). No key is needed. If this file or the
   tiles are missing, roads are treated as flat, the way they were before. */
(function(){
const SRC='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/',G=9.81,MILE=1609.34;
const cache=new Map(),bare=new Map();
/* in many bays the data has the bottom of the sea, 100 m down at the Golden Gate. The streets need the surface. These are the places that really are lower than the sea: [south, north, west, east] */
const LOWS=[[32.55,33.8,-116.3,-115],[35.4,37.1,-117.5,-116.3],[29.9,33.3,35.2,36],[36,49.2,46,55.6],[42.2,43.4,88,90.6],[28.4,30.6,25.2,29.2],[11,15,39.8,42.6],[-49.7,-49.2,-68.7,-68]];
const below=(x,y)=>{const a=Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/16384)))*180/Math.PI,o=(x+.5)/16384*360-180;return LOWS.some(b=>a>b[0]&&a<b[1]&&o>b[2]&&o<b[3])};
/* one tile as it comes: 256 by 256 heights in meters */
function raw(z,x,y){const k=z+'/'+x+'/'+y;if(cache.has(k))return cache.get(k);
  const p=(async()=>{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),9000);try{const r=await fetch(SRC+k+'.png',{signal:ctl.signal});if(!r.ok)throw 0;
    const bm=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bm,0,0);
    const d=g.getImageData(0,0,256,256).data,h=new Float32Array(65536);for(let i=0;i<65536;i++)h[i]=d[i*4]*256+d[i*4+1]+d[i*4+2]/256-32768;if(z===14&&!below(x,y))for(let i=0;i<65536;i++)if(h[i]<0)h[i]=0;return z>11?pits(spikes(h),40075016.7*Math.cos(Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/2**z))))/2**z/256):spikes(h)}finally{clearTimeout(tm)}})();
  cache.set(k,p);p.catch(()=>cache.delete(k));while(cache.size>(matchMedia('(pointer:coarse)').matches?32:80))cache.delete(cache.keys().next().value);return p}
/* a single point far above or below everything around it is a mistake in the data, not a mountain */
function spikes(h){const n=256;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=h[y*n+x];let lo=1e9,hi=-1e9;for(let q=-2;q<=2;q+=2)for(let u=-2;u<=2;u+=2){if(!q&&!u)continue;const a=x+u,b=y+q;if(a<0||b<0||a>=n||b>=n)continue;const w=h[b*n+a];if(w<lo)lo=w;if(w>hi)hi=w}if(v-hi>45)h[y*n+x]=hi;else if(lo-v>45)h[y*n+x]=lo;/* or a whole line of them, one or two points wide */else for(const e of[1,n]){const c=e===1?x:y;if(c<2||c>n-3)continue;const p=h[y*n+x-2*e],q=h[y*n+x+2*e];if(v-Math.max(p,q)>45||Math.min(p,q)-v>45){h[y*n+x]=(p+q)/2;break}}}return h}
/* a hole with no way out for water, where a city never has one: broken data (up to 700 m deep in New York and Seattle) or a building pit
   that was open the day it was measured. Filled up to its rim. M: meters in one point */
function pits(d,M){const n=256,N=65536,f=new Float32Array(N),s=new Uint8Array(N);
  /* the rim of the tile is where water leaves, so it has to be sound itself */const rim=(a,st)=>{const c=[];for(let i=0;i<n;i++)c.push(d[a+i*st]);for(let i=0;i<n;i++){const w=c.slice(Math.max(0,i-30),i+31).sort((p,q)=>p-q),m=w[w.length>>1];if(c[i]<m-60&&c[i]<w[w.length>>2]-40)d[a+i*st]=w[w.length>>2]}};rim(0,1);rim((n-1)*n,1);rim(0,n);rim(n-1,n);
  const K=[],V=[];const put=(i,v)=>{let c=K.length;K.push(i);V.push(v);while(c){const q=(c-1)>>1;if(V[q]<=v)break;K[c]=K[q];V[c]=V[q];c=q}K[c]=i;V[c]=v},pop=()=>{const t=K[0],a=K.pop(),v=V.pop(),L=K.length;if(L){let c=0;for(;;){let q=2*c+1;if(q>=L)break;if(q+1<L&&V[q+1]<V[q])q++;if(v<=V[q])break;K[c]=K[q];V[c]=V[q];c=q}K[c]=a;V[c]=v}return t};
  for(let i=0;i<n;i++)for(const j of[i,(n-1)*n+i,i*n,i*n+n-1])if(!s[j]){s[j]=1;f[j]=d[j];put(j,d[j])}
  while(K.length){const i=pop(),x=i&255,y=i>>8,v=f[i];for(const j of[x<255?i+1:-1,x?i-1:-1,y<255?i+n:-1,y?i-n:-1])if(j>=0&&!s[j]){s[j]=1;f[j]=d[j]>v?d[j]:v;put(j,f[j])}}
  /* first the bottomless parts by themselves, then whatever is left */
  const go=(th,ok)=>{const z=new Uint8Array(N);for(let i=0;i<N;i++){if(z[i]||f[i]-d[i]<th)continue;const q=[i],a=[];z[i]=1;let mx=0,x0=n,x1=0,y0=n,y1=0;while(q.length){const j=q.pop(),x=j&255,y=j>>8;a.push(j);if(f[j]-d[j]>mx)mx=f[j]-d[j];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const e of[x<255?j+1:-1,x?j-1:-1,y<255?j+n:-1,y?j-n:-1])if(e>=0&&!z[e]&&f[e]-d[e]>=th){z[e]=1;q.push(e)}}
    const w=(x1-x0+1)*M,h=(y1-y0+1)*M;if(ok(mx,Math.max(w,h),a.length*M*M/w/h))for(const j of a)d[j]=f[j]}};
  go(25,(m,b)=>m>70&&b<700);go(.5,(m,b,k)=>m>4&&b<160&&k>.45||m>70&&b<700);return d}
/* Where the land was measured from space, the height of a downtown is the height of its roofs, and the streets would climb over
   the skyscrapers. North America and Europe have the real ground. Everywhere else, whatever is narrower than a city block and
   stands up from the land is taken off. Slopes stay as they are. */
const GROUND=new Set('US CA PR GB IE FR DE ES PT IT NL BE LU AT CH LI NO SE FI DK IS EE LV LT PL CZ SK HU SI HR GR NZ'.split(' '));
function flat(S,n,R){const pass=(s,op)=>{const a=new Float32Array(n*n),b=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=s[y*n+x];for(let q=Math.max(0,x-R),e=Math.min(n-1,x+R);q<=e;q++){const w=s[y*n+q];if(op?w>v:w<v)v=w}a[y*n+x]=v}for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=a[y*n+x];for(let q=Math.max(0,y-R),e=Math.min(n-1,y+R);q<=e;q++){const w=a[q*n+x];if(op?w>v:w<v)v=w}b[y*n+x]=v}return b};return pass(pass(S,0),1)}
function tile(z,x,y){if(z!==14)return raw(z,x,y);const k=x+'/'+y;if(bare.has(k))return bare.get(k);const lat=Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/16384)))*180/Math.PI,lng=(x+.5)/16384*360-180,L=window.CFLAND,cc=L&&L.at?L.at(lat,lng):'US';if(!cc||GROUND.has(cc))return raw(z,x,y);
  const p=(async()=>{const T=await Promise.all([-1,0,1].flatMap(j=>[-1,0,1].map(i=>raw(z,(x+i+16384)%16384,y+j).catch(e=>{if(!i&&!j)throw e;return null}))));const M=40075016.7*Math.cos(lat*Math.PI/180)/4194304,R=Math.max(2,Math.round(85/M)),P=2*R+2*Math.max(2,Math.round(48/M))+1,n=256+2*P,S=new Float32Array(n*n),c=T[4];
    for(let b=0;b<n;b++)for(let a=0;a<n;a++){const X=a-P,Y=b-P,i=X<0?0:X>255?2:1,j=Y<0?0:Y>255?2:1,t=T[j*3+i];S[b*n+a]=t?t[((Y+256)%256)*256+(X+256)%256]:c[Math.min(255,Math.max(0,Y))*256+Math.min(255,Math.max(0,X))]}
    const o=flat(S,n,R),B=new Float32Array(n*n),h=new Float32Array(65536);for(let i=0;i<n*n;i++)B[i]=Math.min(S[i],o[i]+1);
    /* that kind of measuring is grainy too: rounded off over about 50 meters, so no steps are left */const q=Math.max(2,Math.round(48/M)),C=new Float32Array(n*n);const bl=(A,O,dx)=>{for(let b=q;b<n-q;b++)for(let a=q;a<n-q;a++){let s=0,w=0;for(let u=-q;u<=q;u++){const g=q+1-Math.abs(u);s+=A[b*n+a+u*dx]*g;w+=g}O[b*n+a]=s/w}};bl(B,C,1);bl(C,B,n);for(let b=0;b<256;b++)for(let a=0;a<256;a++)h[b*256+a]=B[(b+P)*n+a+P];return h})();
  bare.set(k,p);p.catch(()=>bare.delete(k));while(bare.size>40)bare.delete(bare.keys().next().value);return p}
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
