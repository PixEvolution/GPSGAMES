/* CARPG — Redline Digital. Real building shapes, roads and land from Overture Maps (which includes OpenStreetMap).
   The files cover the whole world and are huge, so this reads only the few pieces around you. */
(function(){
const BASE='https://overturemaps-extras-us-west-2.s3.amazonaws.com/';let rel=null,relAt=0;
/* a new set comes out every month and the oldest one is taken away, so ask which is the newest */
function release(){if(rel&&(rel.ok||Date.now()-relAt<120000))return rel.p;relAt=Date.now();const o=rel={ok:0};
  return o.p=fetch(BASE+'?list-type=2&prefix=tiles/&delimiter=/').then(r=>r.text()).then(t=>{const l=[...t.matchAll(/<Prefix>(tiles\/\d[^<]*)<\/Prefix>/g)].map(m=>m[1]).sort();if(!l.length)throw Error('no release');o.ok=1;return l[l.length-1]})}
const part=(u,a,n)=>fetch(u,{headers:{Range:'bytes='+a+'-'+(a+n-1)}}).then(r=>{if(r.status!==206)throw Error('range '+r.status);return r.arrayBuffer()}).then(b=>new Uint8Array(b));
const unzip=b=>b[0]!==31||b[1]!==139?Promise.resolve(b):new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(x=>new Uint8Array(x));
/* numbers packed seven bits at a time */
function vi(s){let x=0,m=1,b;do{b=s.b[s.i++];x+=(b&127)*m;m*=128}while(b>127);return x}
function dir(b){const s={b,i:0},n=vi(s),e=[];let id=0;for(let i=0;i<n;i++){id+=vi(s);e.push({id,run:0,len:0,at:0})}for(const x of e)x.run=vi(s);for(const x of e)x.len=vi(s);e.forEach((x,i)=>{const v=vi(s);x.at=v===0&&i?e[i-1].at+e[i-1].len:v-1});return e}
function tid(z,x,y){let acc=(Math.pow(4,z)-1)/3,d=0;for(let s=Math.pow(2,z-1);s>=1;s/=2){const rx=(x&s)>0?1:0,ry=(y&s)>0?1:0;d+=s*s*((3*rx)^ry);if(!ry){if(rx){x=s-1-(x&(s-1));y=s-1-(y&(s-1))}else{x&=s-1;y&=s-1}const t=x;x=y;y=t}else{x&=s-1;y&=s-1}}return acc+d}
const files={},dirs=new Map();
function file(theme){const f=files[theme];if(f&&(f.ok||Date.now()-f.at<60000))return f.p;const o=files[theme]={ok:0,at:Date.now()};
  return o.p=release().then(r=>{const u=BASE+r+theme+'.pmtiles';return part(u,0,16384).then(b=>{const v=new DataView(b.buffer),q=i=>Number(v.getBigUint64(i,true));if(b[0]!==80||b[7]!==3)throw Error('format');const h={u,leaf:q(40),data:q(56),max:b[101]};return unzip(b.slice(q(8),q(8)+q(16))).then(x=>{h.root=dir(x);o.ok=1;return h})})})}
function leaf(f,at,len){const k=f.u+at;let p=dirs.get(k);if(!p){p=part(f.u,f.leaf+at,len).then(unzip).then(dir);p.catch(()=>dirs.delete(k));dirs.set(k,p);if(dirs.size>40)dirs.delete(dirs.keys().next().value)}return p}
/* what was already downloaded stays on the device, so your own street does not cost data every time */
const box=()=>typeof caches==='undefined'?Promise.resolve(null):caches.open('cf-tiles').catch(()=>null);
async function raw(theme,z,x,y){const key='https://tiles.invalid/'+await release()+theme+'/'+z+'/'+x+'/'+y,c=await box();if(c){const h=await c.match(key).catch(()=>null);if(h)return unzip(new Uint8Array(await h.arrayBuffer()))}
  const b=await pull(theme,z,x,y);if(b&&c){try{await c.put(key,new Response(b));const k=await c.keys();for(let i=0;i<k.length-90;i++)await c.delete(k[i])}catch(e){}}return b?unzip(b):null}
async function pull(theme,z,x,y){const f=await file(theme),id=tid(z,x,y);let d=f.root;for(let n=0;n<4;n++){let a=0,b=d.length-1,e=null;while(a<=b){const m=(a+b)>>1;if(d[m].id<=id){e=d[m];a=m+1}else b=m-1}if(!e)return null;if(e.run){if(id>=e.id+e.run)return null;return part(f.u,f.data+e.at,e.len)}d=await leaf(f,e.at,e.len)}return null}
/* the drawing inside a map tile: layers, shapes and their labels */
const td=new TextDecoder();
function fields(b,a,z,cb){const s={b,i:a};while(s.i<z){const t=vi(s),w=t&7,k=t>>3;if(w===0)cb(k,vi(s),0);else if(w===2){const n=vi(s);cb(k,s.i,s.i+n);s.i+=n}else{cb(k,s.i,-1);s.i+=w===1?8:4}}}
function geom(b,a,z,k){const s={b,i:a},out=[];let x=0,y=0,cur=null;while(s.i<z){const c=vi(s),n=c>>3,o=c&7;if(o===7){if(cur)cur.push(cur[0],cur[1]);continue}for(let i=0;i<n;i++){const p=vi(s),q=vi(s);x+=p%2?-(p+1)/2:p/2;y+=q%2?-(q+1)/2:q/2;if(o===1){cur=[x*k,y*k];out.push(cur)}else cur.push(x*k,y*k)}}return out}
/* want: {layer:(props,type)=>keep}. Shapes come back as flat lists of x,y from 0 to 1 across the tile */
function parse(b,want){const out={};if(!b)return out;const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
  fields(b,0,b.length,(k,a,z)=>{if(k!==3)return;let name='',ext=4096;const keys=[],vals=[],fs=[];
    fields(b,a,z,(k,a,z)=>{if(k===1)name=td.decode(b.subarray(a,z));else if(k===5)ext=a;else if(k===3)keys.push(td.decode(b.subarray(a,z)));else if(k===2)fs.push([a,z]);
      else if(k===4){let v=null;fields(b,a,z,(k,a,z)=>{v=k===1?td.decode(b.subarray(a,z)):k===2?dv.getFloat32(a,true):k===3?dv.getFloat64(a,true):k===6?(a%2?-(a+1)/2:a/2):k===7?!!a:a});vals.push(v)}});
    const keep=want[name];if(!keep)return;const l=out[name]=[];
    for(const[a,z]of fs){let t=0,g=null;const p={};fields(b,a,z,(k,a,z)=>{if(k===3)t=a;else if(k===4)g=[a,z];else if(k===2){const s={b,i:a};while(s.i<z){const n=keys[vi(s)];p[n]=vals[vi(s)]}}});const r=g&&keep(p,t);if(r)l.push({p:r===true?p:r,t,g:geom(b,g[0],g[1],1/ext)})}});return out}

/* ---------- one map square, sorted into what the picture needs ---------- */
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const bb=g=>{let a=9,b=9,c=-9,d=-9;for(const l of g)for(let i=0;i<l.length;i+=2){a=Math.min(a,l[i]);c=Math.max(c,l[i]);b=Math.min(b,l[i+1]);d=Math.max(d,l[i+1])}return[a,b,c,d]};
const inPoly=(g,x,y)=>{let r=false;for(const p of g)for(let i=0,n=p.length/2,j=n-1;i<n;j=i++){const yi=p[2*i+1],yj=p[2*j+1];if((yi>y)!==(yj>y)&&x<(p[2*j]-p[2*i])*(y-yi)/(yj-yi)+p[2*i])r=!r}return r};
/* half the paved width in meters */
const HALF={motorway:8,trunk:7.5,primary:7,secondary:6,tertiary:5.3,residential:4.4,unclassified:4.2,living_street:3.4,service:3,track:1.7,unknown:3,pedestrian:3,footway:.95,path:.7,sidewalk:.95,steps:.95,cycleway:1.3,bridleway:.8,rail:1.3};
const FOOT={footway:1,path:1,steps:1,cycleway:1,bridleway:1,pedestrian:1};
const LAND={residential:'yard',commercial:'lot',retail:'lot',industrial:'lot',grass:'grass',park:'park',cemetery:'park',recreation_ground:'park',golf_course:'golf',fairway:'golf',green:'green',tee:'green',bunker:'sand',driving_range:'golf',pitch:'pitch',track:'track',playground:'play',forest:'wood',wood:'wood',meadow:'field',farmland:'crop',orchard:'wood',school:'yard',university:'yard',college:'yard',hospital:'lot',railway:'gravel',construction:'dirt',landfill:'dirt',quarry:'dirt',plaza:'plaza',beach:'sand',sand:'sand',scrub:'wood',grassland:'field',wetland:'field',village_green:'park',garden:'park',farmyard:'dirt',dog_park:'park',crop:'crop',barren:'dirt',shrub:'field',urban:'',snow:'snow',ice:'snow',mangrove:'wood',moss:'field',bare_rock:'gravel'};
async function square(x,y){const Z=14,got=await Promise.all([raw('buildings',Z,x,y),raw('transportation',Z,x,y),raw('base',13,x>>1,y>>1)]),ox=x&1,oy=y&1,lat=Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/16384)))*180/Math.PI,M=40075016.7*Math.cos(lat*Math.PI/180)/16384,m=1/M;
  const B=parse(got[0],{building:(p,t)=>t===3&&!p.is_underground&&!p.has_parts&&{c:p.class||'',s:p.subtype||'',h:+p.height||0,f:+p.num_floors||0,r:p.roof_shape||'',rc:p.roof_color||'',fc:p.facade_color||'',n:p['@name']||''},building_part:(p,t)=>t===3&&!p.is_underground&&{c:'part',s:'',h:+p.height||0,f:+p.num_floors||0,r:p.roof_shape||'',rc:p.roof_color||'',fc:p.facade_color||'',n:'',lo:+p.min_height||0}});
  const T=parse(got[1],{segment:(p,t)=>t===2&&{c:p.subtype==='rail'?'rail':p.class||'unknown',s:p.subclass||'',n:p['@name']||'',one:/"denied","when":\{"heading":"backward"\}\}/.test(p.access_restrictions||''),dirt:/unpaved|gravel|dirt/.test(p.road_surface||''),br:/is_bridge/.test(p.road_flags||p.rail_flags||''),tu:/"values":\["is_tunnel"\]\}\]$/.test(p.road_flags||p.rail_flags||'')&&!/between/.test(p.road_flags||p.rail_flags||''),w:+((/"value":([\d.]+)/.exec(p.width_rules||'')||[])[1]||0)}});
  const K=(p,t)=>({c:p.class||'',s:p.subtype||''}),A=parse(got[2],{land_cover:K,land_use:K,land:K,water:K,infrastructure:K});
  /* the land file covers four squares. Cut out ours */
  const cut=l=>{const o=[];for(const f of l||[]){for(const g of f.g)for(let i=0;i<g.length;i+=2){g[i]=g[i]*2-ox;g[i+1]=g[i+1]*2-oy}const b=bb(f.g);if(b[2]<-.01||b[3]<-.01||b[0]>1.01||b[1]>1.01)continue;f.b=b;o.push(f)}return o};
  const out={M,lat,build:[],road:[],land:[],water:[],park:[],line:[],tree:[],bush:[],lamp:[],pole:[],hyd:[],stop:[],sig:[],stall:[],name:[]};
  for(const f of(B.building||[]).concat(B.building_part||[])){const b=bb(f.g),p=f.p,ar=(b[2]-b[0])*(b[3]-b[1])*M*M;if(ar<4)continue;const small=/^(garage|garages|shed|carport|roof|greenhouse)$/.test(p.c)||p.s==='outbuilding',house=/^(house|detached|bungalow|duplex|semidetached_house|terrace|residential|cabin|farm|static_caravan)$/.test(p.c)||(!p.c&&ar<420);
    p.h=Math.max(2,Math.min(450,p.h||(p.f?p.f*3.1+1:small?2.8:house?5.2:p.c==='apartments'?8.5:ar>3000?8:5.5)));p.k=small?'small':house?'house':/apart|dormi/.test(p.c)?'apt':/industrial|warehouse|hangar|barn/.test(p.c)?'ware':'biz';if(p.c==='static_caravan')p.h=3.4;delete p.s;out.build.push({p,g:f.g,b})}
  out.build.sort((a,b)=>a.b[3]-b.b[3]);
  const at={};for(const f of T.segment||[]){const p=f.p;if(p.tu)continue;if(p.c==='service'&&(p.s==='driveway'||p.s==='parking_aisle'||p.s==='alley'))p.k=p.s;else if(FOOT[p.c])p.k=p.s==='crosswalk'?'cross':'foot';else p.k=p.c==='rail'?'rail':'road';
    p.w=p.k==='driveway'?1.6:p.k==='alley'?1.9:p.k==='parking_aisle'?3.1:p.s==='link'?3:p.w>4&&p.w<40&&p.k==='road'?p.w/2:HALF[p.c]||3;if(p.one&&/^(primary|secondary|trunk|tertiary)$/.test(p.c)&&p.s!=='link')p.w*=.72;if(p.one&&p.c==='motorway')p.w=6;
    f.b=bb(f.g);out.road.push({p,g:f.g,b:f.b});if(p.k==='road')for(const g of f.g)for(let i=0;i<g.length;i+=2){const k=Math.round(g[i]*16384)*32768+Math.round(g[i+1]*16384);(at[k]=at[k]||[]).push(p.w,i===0||i===g.length-2?1:2)}}
  const node=[];for(const k in at){const a=at[k];let n=0;for(let j=1;j<a.length;j+=2)n+=a[j];if(n>2)node.push(Math.floor(k/32768)/16384,k%32768/16384)}
  /* where roads meet, the painted lines stop */
  for(const f of out.road){if(f.p.k!=='road')continue;f.x=[];for(const g of f.g){let d=0;for(let i=0;i<g.length;i+=2){if(i)d+=Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1])*M;const a=at[Math.round(g[i]*16384)*32768+Math.round(g[i+1]*16384)]||[];let n=0,w=0;for(let j=0;j<a.length;j+=2){n+=a[j+1];w=Math.max(w,a[j])}if(n>2)f.x.push(d,w+2.5)}break}}
  const rank={rail:0,foot:1,driveway:2,alley:3,parking_aisle:3,cross:12},cl=['track','unknown','service','living_street','pedestrian','residential','unclassified','tertiary','secondary','primary','trunk','motorway'];const rk=p=>p.k==='road'?4+cl.indexOf(p.c)*.6+(p.br?10:0):rank[p.k]+(p.br?14:0);out.road.sort((a,b)=>rk(a.p)-rk(b.p));
  const LC=cut(A.land_cover),LU=cut(A.land_use),LD=cut(A.land),IN=cut(A.infrastructure),pt=(o,f)=>{for(const g of f.g)if(g[0]>=-.002&&g[0]<=1.002&&g[1]>=-.002&&g[1]<=1.002)o.push(g[0],g[1])};
  for(const f of LC){const k=LAND[f.p.s];if(k&&f.t===3)out.land.push({k:k==='wood'?'far':k,g:f.g,b:f.b,z:0})}
  const big=f=>-(f.b[2]-f.b[0])*(f.b[3]-f.b[1]);
  for(const f of LU.concat(LD)){if(f.t===1){if(f.p.s==='tree')pt(out.tree,f);else if(f.p.s==='shrub')pt(out.bush,f);continue}if(f.t===2){if(f.p.c==='tree_row')for(const g of f.g)walk(g,8*m,(x,y)=>out.tree.push(x,y));continue}const k=LAND[f.p.c]||LAND[f.p.s];if(k)out.land.push({k,g:f.g,b:f.b,z:1,a:big(f)})}
  out.land.sort((a,b)=>a.z-b.z||(a.a||0)-(b.a||0));
  for(const f of cut(A.water)){if(f.t===1)continue;out.water.push({k:f.p.c==='swimming_pool'?'pool':f.p.c,t:f.t,g:f.g,b:f.b})}
  for(const f of IN){const c=f.p.c;if(f.t===1){const o=c==='street_lamp'?out.lamp:c==='power_pole'||c==='utility_pole'?out.pole:c==='fire_hydrant'?out.hyd:c==='stop'?out.stop:c==='traffic_signals'?out.sig:null;if(o)pt(o,f)}else if(f.t===3&&c==='parking')out.park.push({g:f.g,b:f.b});else if(f.t===2&&/^(fence|wall|hedge|guard_rail)$/.test(c))out.line.push({k:c,g:f.g,b:f.b})}
  /* stop signs and signals are mapped in the lane. Stand them on the corner, on the right for whoever is coming */
  for(const o of['stop','sig']){const l=out[o],n=[];for(let i=0;i<l.length;i+=2){let b=45*m,q=-1;for(let j=0;j<node.length;j+=2){const d=Math.hypot(node[j]-l[i],node[j+1]-l[i+1]);if(d<b&&d>1.5*m){b=d;q=j}}if(q<0){if(o==='sig')n.push(l[i]+6*m,l[i+1]+6*m);continue}const ux=(node[q]-l[i])/b,uy=(node[q+1]-l[i+1])/b,w=6.4*m;n.push(l[i]-uy*w,l[i+1]+ux*w)}out[o]=n}
  /* a quick way to ask if a spot is on a road or in a building */
  const N=128,G={};const put=(k,o,b,pad)=>{for(let i=Math.floor((b[0]-pad)*N);i<=(b[2]+pad)*N;i++)for(let j=Math.floor((b[1]-pad)*N);j<=(b[3]+pad)*N;j++)(G[k+i+','+j]=G[k+i+','+j]||[]).push(o)};
  for(const f of out.build)put('b',f,f.b,2*m);for(const f of out.road)if(f.p.k!=='rail')for(const g of f.g)for(let i=2;i<g.length;i+=2)put('r',[g[i-2],g[i-1],g[i],g[i+1],(f.p.w+1.8)*m],[Math.min(g[i],g[i-2]),Math.min(g[i+1],g[i-1]),Math.max(g[i],g[i-2]),Math.max(g[i+1],g[i-1])],8*m);for(const f of out.water)if(f.t===3)put('w',f,f.b,0);for(const f of out.park)put('p',f,f.b,0);
  const cell=(k,x,y)=>G[k+Math.floor(x*N)+','+Math.floor(y*N)]||[],onRoad=(x,y,e)=>cell('r',x,y).some(s=>{const dx=s[2]-s[0],dy=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(y-s[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-s[0]-t*dx,y-s[1]-t*dy)<s[4]+(e||0)*m}),inB=(x,y)=>cell('b',x,y).some(f=>inPoly(f.g,x,y)),wet=(x,y)=>cell('w',x,y).some(f=>inPoly(f.g,x,y)),clear=(x,y)=>!onRoad(x,y)&&!inB(x,y)&&!wet(x,y)&&!cell('p',x,y).some(f=>inPoly(f.g,x,y));
  /* woods are filled with trees. Yards get a few where nobody has mapped any: those are a guess */
  for(const f of out.land){if(f.k!=='wood')continue;const st=11*m,x0=Math.max(0,f.b[0]),y0=Math.max(0,f.b[1]);let n=0;for(let X=Math.floor(x0/st);X*st<Math.min(1,f.b[2])&&n<6000;X++)for(let Y=Math.floor(y0/st);Y*st<Math.min(1,f.b[3]);Y++){const a=(X+.15+.7*hash(X+x*999,Y))*st,c=(Y+.15+.7*hash(X,Y+y*999))*st;if(inPoly(f.g,a,c)&&!onRoad(a,c)&&!inB(a,c)&&!wet(a,c)){out.tree.push(a,c);n++}}}
  if(out.tree.length<6000)out.build.forEach((f,i)=>{if(f.p.k!=='house'&&f.p.k!=='apt')return;for(let j=0;j<4;j++){if(hash(i*7+j,x+y)>.34)continue;const a=(j&1?f.b[2]+(4+3*hash(i,j))*m:f.b[0]-(4+3*hash(i,j))*m),c=(j&2?f.b[3]+(4+4*hash(j,i))*m:f.b[1]-(4+4*hash(j,i))*m);if(a>0&&a<1&&c>0&&c<1&&clear(a,c))out.tree.push(a,c)}});
  /* painted spaces along the aisles of a parking lot */
  for(const f of out.road){if(f.p.k!=='parking_aisle'||out.stall.length>24000)continue;for(const g of f.g)walk(g,2.7*m,(a,c,ux,uy)=>{for(const s of[1,-1]){const X=a-uy*s*5.7*m,Y=c+ux*s*5.7*m;if(X<0||X>1||Y<0||Y>1)continue;if(cell('p',X,Y).some(q=>inPoly(q.g,X,Y))&&!onRoad(X,Y,.3)&&!inB(X,Y))out.stall.push(X,Y,Math.atan2(uy,ux)+(s>0?0:Math.PI))}})}
  /* no lamps on the map here? Towns still have them */
  if(out.lamp.length<40&&out.build.length>400)for(const f of out.road){if(f.p.k!=='road'||/^(motorway|service|track|unknown)$/.test(f.p.c))continue;let i=0;for(const g of f.g)walk(g,44*m,(a,c,ux,uy)=>{const s=(i++%2?1:-1)*(f.p.w+1.4)*m;out.lamp.push(a-uy*s,c+ux*s)})}
  const seen={};for(const f of out.road){const p=f.p;if(p.k!=='road'||!p.n)continue;const g=f.g[0];let L=0;for(let i=2;i<g.length;i+=2)L+=Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1]);if(L*M<45)continue;let d=0;for(let i=2;i<g.length;i+=2){const s=Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1]);if(d+s>=L/2){const k=(L/2-d)/s,a=g[i-2]+(g[i]-g[i-2])*k,c=g[i-1]+(g[i+1]-g[i-1])*k,l=seen[p.n]=seen[p.n]||[];if(!l.some(q=>Math.hypot(q[0]-a,q[1]-c)*M<210)){l.push([a,c]);let r=Math.atan2(g[i+1]-g[i-1],g[i]-g[i-2]);if(r>Math.PI/2)r-=Math.PI;if(r<=-Math.PI/2)r+=Math.PI;out.name.push([p.n,a,c,r])}break}d+=s}}
  out.water.forEach(f=>{});return out}
/* step along a line */
function walk(g,st,cb){let left=st/2;for(let i=2;i<g.length;i+=2){const dx=g[i]-g[i-2],dy=g[i+1]-g[i-1],l=Math.hypot(dx,dy);if(!l)continue;let d=left;while(d<l){cb(g[i-2]+dx*d/l,g[i-1]+dy*d/l,dx/l,dy/l);d+=st}left=d-l}}
const API={raw,parse,tid,release,file,square,hash,inPoly};
if(typeof window==='undefined'){self.onmessage=e=>{const[n,x,y]=e.data;square(x,y).then(r=>postMessage([n,r]),q=>postMessage([n,null,String(q)]))}}else window.CFTL=API;
})();
