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
/* one road comes as one long line with a note like "bridge from 17% to 27%". The corners it shares with other roads say how far along they are,
   so the percent can be turned into a place on the line. Cut the line there: only the real bridge is a bridge, the rest lies on the land */
/* A long road is cut off where the map square ends, and the notes count along all of it. So follow the same road into the next squares,
   or look at it on a smaller map, to know which part of it is here: f.an = for each piece, how far along the whole road it starts and ends */
const NOTE=p=>/is_bridge|is_tunnel/.test(p.road_flags||p.rail_flags||'')||/"heading":"backward"/.test(p.access_restrictions||'')&&/"between":\[/.test(p.access_restrictions||''),IDS=new Map(),IN=v=>v>-.0154&&v<1.0154,inside=(g,i)=>IN(g[i])&&IN(g[i+1]);
function ids(z,x,y){const k=z+'/'+x+'/'+y;let p=IDS.get(k);if(!p){p=raw('transportation',z,x,y).then(b=>{const m=new Map();for(const f of parse(b,{segment:(p,t)=>t===2&&NOTE(p)&&{id:p.id}}).segment||[]){const l=m.get(f.p.id);l?l.push(...f.g):m.set(f.p.id,f.g.slice())}return m});p.catch(()=>IDS.delete(k));IDS.set(k,p);if(IDS.size>24)IDS.delete(IDS.keys().next().value)}return p}
/* where a point is on a line: [how far from it, how far along], and the length of the line */
function along(g,x,y){let c=0,b=9,s=0;for(let i=2;i<g.length;i+=2){const dx=g[i]-g[i-2],dy=g[i+1]-g[i-1],l=Math.hypot(dx,dy),t=l?Math.max(0,Math.min(1,((x-g[i-2])*dx+(y-g[i-1])*dy)/(l*l))):0,d=Math.hypot(x-g[i-2]-dx*t,y-g[i-1]-dy*t);if(d<b){b=d;s=c+l*t}c+=l}return[b,s,c]}
async function beyond(id,x,y,g,end){let far=0;for(let hop=0;hop<3;hop++){const i=end?g.length-2:0;if(inside(g,i))return far;const px=g[i],py=g[i+1],u=Math.floor(px),v=Math.floor(py);x+=u;y+=v;let best=null;for(const q of(await ids(14,x,y)).get(id)||[]){const a=along(q,px-u,py-v);if(a[0]<.0012&&(!best||a[0]<best[0]))best=[...a,q]}if(!best)return null;far+=end?best[2]-best[1]:best[1];g=best[3]}return null}
async function parts(T,x,y){await Promise.all((T.segment||[]).filter(f=>(f.p.fl||f.p.tf||f.p.ol&&/"between":\[/.test(f.p.ol))&&(f.g.length>1||!inside(f.g[0],0)||!inside(f.g[0],f.g[0].length-2))).map(async f=>{const id=f.p.id;
  if(f.g.length===1&&f.p.c!=='rail'){const g=f.g[0],a=await beyond(id,x,y,g,0),b=a==null?null:await beyond(id,x,y,g,1);if(b!=null){const l=along(g,0,0)[2],w=a+l+b;f.an=[[a/w,(a+l)/w]];return}}
  if(FOOT[f.p.c]||f.p.c==='service'||f.p.c==='track')return;
  for(const z of[13,12,10]){const k=1<<(14-z),X=Math.floor(x/k),Y=Math.floor(y/k),l=(await ids(z,X,Y)).get(id);if(!l||l.length!==1||!inside(l[0],0)||!inside(l[0],l[0].length-2))continue;const at=(a,b)=>{const q=along(l[0],(a+x-X*k)/k,(b+y-Y*k)/k);return q[0]*k<.012?q[1]/q[2]:null};
    const an=f.g.map(g=>{const a=at(g[0],g[1]),b=at(g[g.length-2],g[g.length-1]);return a!=null&&b!=null&&b>a?[a,b]:null});if(an.every(Boolean))f.an=an;return}}).map(p=>p.catch(()=>{})))}
function spans(T,M,key){const one=key==='one',tn=key==='tu',flag=tn?'is_tunnel':'is_bridge',C=new Map();for(const f of T.connector||[]){const g=f.g[0],k=f.p.id;if(g)C.set(k,[g[0],g[1]])}const out=[];
  for(const f of T.segment||[]){const fl=tn?f.p.tf:one?f.p.ol:f.p.fl,cn=f.p.cn;if(tn)delete f.p.tf;else if(one){delete f.p.ol;delete f.p.cn}else delete f.p.fl;if(!fl){out.push(f);continue}let R=[],cs=[];try{for(const r of JSON.parse(fl))if(one?r.access_type==='denied'&&r.when&&r.when.heading==='backward'&&!r.when.mode&&!r.when.during:(r.values||[]).includes(flag)){if(!r.between){R=null;break}R.push(r.between)}cs=JSON.parse(cn||'[]')}catch(e){R=[]}
    if(!R){f.p[key]=true;out.push(f);continue}f.p[key]=false;const seen={};for(const c of cs)seen[c.connector_id]=(seen[c.connector_id]||0)+1;
    f.g.forEach((g,gi)=>{const c=[0];for(let i=2;i<g.length;i+=2)c.push(c[c.length-1]+Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1])*M);const L=c[c.length-1],n=c.length-1,A=[],put=(s,a)=>A.push([s,a]),inn=i=>inside(g,2*i)/* a line that was cut off ends right on the rim, 1/64 outside the square */,pe=f.e||f.an&&f.an[gi];
      if(pe){put(0,pe[0]);put(L,pe[1])}else{if(gi===0&&inn(0))put(0,0);if(gi===f.g.length-1&&inn(n))put(L,1)}
      if(!pe)for(const q of cs){const p=C.get(q.connector_id);if(!p||seen[q.connector_id]>1||q.at<=0||q.at>=1)continue;let b=1.5/M,s=-1;for(let i=1;i<=n;i++){const x=g[2*i-2],y=g[2*i-1],dx=g[2*i]-x,dy=g[2*i+1]-y,t=Math.max(0,Math.min(1,((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(p[0]-x-t*dx,p[1]-y-t*dy);if(d<b){b=d;s=c[i-1]+(c[i]-c[i-1])*t}}if(s>=0)put(s,q.at)}
      A.sort((a,b)=>a[1]-b[1]);const K=[];for(const a of A)if(!K.length||a[0]>K[K.length-1][0]+.5&&a[1]>K[K.length-1][1])K.push(a);
      const whole=()=>out.push({t:f.t,p:{...f.p},g:[g],e:pe});if(K.length<2||L<2){whole();return}
      const at=v=>{let i=1;while(i<K.length-1&&K[i][1]<v)i++;const a=K[i-1],b=K[i];return a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1])},back=v=>{let i=1;while(i<K.length-1&&K[i][0]<v)i++;const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])},cuts=[];
      for(const r of R){let a=Math.max(0,at(r[0])),b=Math.min(L,at(r[1]));if(a<1)a=0;if(b>L-1)b=L;if(b-a>1)cuts.push([a,b])}cuts.sort((a,b)=>a[0]-b[0]);if(!cuts.length){whole();return}
      const piece=(a,b,br)=>{if(b-a<.01)return;const P=s=>{let i=1;while(i<n&&c[i]<s)i++;const t=(s-c[i-1])/(c[i]-c[i-1]||1);return[g[2*i-2]+(g[2*i]-g[2*i-2])*t,g[2*i-1]+(g[2*i+1]-g[2*i-1])*t]},l=a?P(a):[g[0],g[1]];for(let i=0;i<=n;i++)if(c[i]>a+.01&&c[i]<b-.01)l.push(g[2*i],g[2*i+1]);if(b<L)l.push(...P(b));else l.push(g[2*n],g[2*n+1]);out.push({t:f.t,p:{...f.p,[key]:br},g:[l],e:[back(a),back(b)]})};
      let s=0;for(const[a,b]of cuts){if(b<=s)continue;piece(s,Math.max(s,a),false);piece(Math.max(s,a),b,true);s=b}piece(s,L,false)})}
  return out}
/* which floor of a stacked crossing this piece of bridge is on: 1, 2, 3 */
const level=f=>{let v=1;try{const m=f.e?(f.e[0]+f.e[1])/2:null;for(const r of JSON.parse(f.p.lr||'[]'))if(!r.between||m==null||m>=r.between[0]&&m<=r.between[1])v=Math.max(v,+r.value||0)}catch(e){}return Math.min(5,v)};
/* streets are not the same width everywhere: half the pavement in meters where they differ from the American ones above */
const EUW={primary:5.4,secondary:4.2,tertiary:3.8,residential:3.8,unclassified:3,living_street:2.7,service:2.3},ASW={primary:6.4,secondary:5,tertiary:3.7,residential:2.3,unclassified:2.7,living_street:2.2,service:1.9};
const halfOf=(c,k)=>{const t=!c||/^(US|CA|AU|NZ|MX|PR)$/.test(c)?null:/^(JP|KR|TW|HK|MO|TH|VN|PH|ID|IN|BD|NP|LK|MY)$/.test(c)?ASW:EUW;return t&&t[k]||HALF[k]};
/* a street is never wider than the gap between the houses. Measured every few meters; one house that sticks out does not count */
function squeeze(out,m){const N=96,G={};for(const f of out.build){if(f.p.lo)continue;for(let i=Math.floor(f.b[0]*N);i<=f.b[2]*N;i++)for(let j=Math.floor(f.b[1]*N);j<=f.b[3]*N;j++)(G[i+','+j]=G[i+','+j]||[]).push(f)}
  const hit=(x,y)=>(G[Math.floor(x*N)+','+Math.floor(y*N)]||[]).some(f=>x>=f.b[0]&&x<=f.b[2]&&y>=f.b[1]&&y<=f.b[3]&&inPoly(f.g,x,y));
  for(const f of out.road){const p=f.p;if(p.br||!/^(road|alley|driveway|parking_aisle)$/.test(p.k)||p.c==='motorway')continue;const lo=p.k==='road'&&p.c!=='service'?1.5:1.25,l=[];
    for(const g of f.g)walk(g,5*m,(x,y,ux,uy)=>{if(hit(x,y))return;let b=99;for(const s of[1,-1])for(let r=1;r<=p.w+.5;r+=.45)if(hit(x-uy*s*r*m,y+ux*s*r*m)){b=Math.min(b,r);break}l.push(b)});
    if(l.length<2)continue;l.sort((a,b)=>a-b);const q=l[Math.floor(l.length*.12)]-.45;if(q<p.w){p.w=Math.max(lo,q);p.nr=1}}}
async function square(x,y,left,land){const Z=14,got=await Promise.all([raw('buildings',Z,x,y),raw('transportation',Z,x,y),raw('base',13,x>>1,y>>1)]),ox=x&1,oy=y&1,lat=Math.atan(Math.sinh(Math.PI*(1-2*(y+.5)/16384)))*180/Math.PI,M=40075016.7*Math.cos(lat*Math.PI/180)/16384,m=1/M;
  const B=parse(got[0],{building:(p,t)=>t===3&&!p.is_underground&&!p.has_parts&&{c:p.class||'',s:p.subtype||'',h:+p.height||0,f:+p.num_floors||0,r:p.roof_shape||'',rc:p.roof_color||'',fc:p.facade_color||'',n:p['@name']||''},building_part:(p,t)=>t===3&&!p.is_underground&&{c:'part',s:'',h:+p.height||0,f:+p.num_floors||0,r:p.roof_shape||'',rc:p.roof_color||'',fc:p.facade_color||'',n:'',lo:+p.min_height||0}});
  const T=parse(got[1],{connector:(p,t)=>t===1&&{id:p.id},segment:(p,t)=>t===2&&p.subtype!=='water'/* a ferry line is not a street */&&{id:p.id,c:p.subtype==='rail'?'rail':p.class||'unknown',s:p.subclass||'',rc:p.subtype==='rail'?p.class||'':'',du:p.subtype==='rail'&&/is_(disused|abandoned|under_construction)/.test(p.rail_flags||'')?1:0,pa:p.subtype==='rail'&&/is_passenger/.test(p.rail_flags||'')?1:0,n:p['@name']||'',one:false,ol:/"heading":"backward"/.test(p.access_restrictions||'')?p.access_restrictions:'',dirt:/unpaved|gravel|dirt/.test(p.road_surface||''),br:false,fl:/is_bridge/.test(p.road_flags||p.rail_flags||'')?p.road_flags||p.rail_flags:'',lr:p.level_rules||'',tf:/is_tunnel/.test(p.road_flags||p.rail_flags||'')?p.road_flags||p.rail_flags:'',cn:/is_bridge|is_tunnel/.test(p.road_flags||p.rail_flags||'')||/"heading":"backward"/.test(p.access_restrictions||'')?p.connectors||'':'',tu:false,w:+((/"value":([\d.]+)/.exec(p.width_rules||'')||[])[1]||0)}});
  await Promise.race([parts(T,x,y),new Promise(r=>setTimeout(r,5000))]);for(const f of T.segment||[])delete f.p.id;
  const K=(p,t)=>({c:p.class||'',s:p.subtype||''}),A=parse(got[2],{land_cover:K,land_use:K,land:K,water:K,infrastructure:K});
  /* the land file covers four squares. Cut out ours */
  const cut=l=>{const o=[];for(const f of l||[]){for(const g of f.g)for(let i=0;i<g.length;i+=2){g[i]=g[i]*2-ox;g[i+1]=g[i+1]*2-oy}const b=bb(f.g);if(b[2]<-.01||b[3]<-.01||b[0]>1.01||b[1]>1.01)continue;f.b=b;o.push(f)}return o};
  const out={M,lat,left:!!left,build:[],road:[],land:[],water:[],park:[],line:[],tree:[],bush:[],lamp:[],pole:[],hyd:[],stop:[],sig:[],stall:[],pad:[],curb:[],node:[],bar:[],name:[],tun:[]};
  for(const f of(B.building||[]).concat(B.building_part||[])){const b=bb(f.g),p=f.p,ar=(b[2]-b[0])*(b[3]-b[1])*M*M;if(ar<4)continue;const small=/^(garage|garages|shed|carport|roof|greenhouse)$/.test(p.c)||p.s==='outbuilding',house=/^(house|detached|bungalow|duplex|semidetached_house|terrace|residential|cabin|farm|static_caravan)$/.test(p.c)||(!p.c&&ar<420);
    p.h=Math.max(2,Math.min(450,p.h||(p.f?p.f*3.1+1:small?2.8:house?5.2:p.c==='apartments'?8.5:ar>3000?8:5.5)));p.k=small?'small':house?'house':/apart|dormi/.test(p.c)?'apt':/industrial|warehouse|hangar|barn/.test(p.c)?'ware':'biz';if(p.c==='static_caravan')p.h=3.4;delete p.s;out.build.push({p,g:f.g,b})}
  out.build.sort((a,b)=>a.b[3]-b.b[3]);
  const under=spans(T,M,'tu');for(const f of under){const p=f.p;if(p.tu&&p.c!=='rail'&&!FOOT[p.c]){const link=p.s==='link'||/_link$/.test(p.c),P={k:'road',c:p.c,s:p.s,n:p.n,one:!!p.one,ol:p.ol,cn:p.cn,tn:1,lv:-1,br:false,w:p.w>4&&p.w<40?p.w/2:link?3:halfOf(land,p.c)||3};for(const q of spans({connector:T.connector,segment:[{t:f.t,p:P,g:f.g,e:f.e}]},M,'one')){const o=q.p;try{for(const r of JSON.parse(p.lr||'[]')){const m=q.e?(q.e[0]+q.e[1])/2:null;if(!r.between||m==null||m>=r.between[0]&&m<=r.between[1])o.lv=Math.max(-4,Math.min(o.lv,+r.value||0))}}catch(e){}if(o.one&&/^(primary|secondary|trunk|tertiary)$/.test(o.c)&&!link)o.w*=.72;if(o.one&&o.c==='motorway'&&!link)o.w=6;
    const b=bb(q.g);/* a way through a building is not under the ground */{const g=q.g[0],h=g.length>>2<<1,x=(g[h]+g[Math.max(0,h-2)])/2,y=(g[h+1]+g[Math.max(1,h-1)])/2;let L=0;for(let i=2;i<g.length;i+=2)L+=Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1])*M;if(L<14||L<70&&out.build.some(a=>x>a.b[0]&&x<a.b[2]&&y>a.b[1]&&y<a.b[3]&&inPoly(a.g,x,y)))o.pg=1}out.tun.push({p:o,g:q.g,b,w:o.w})}}}
  for(const f of spans({connector:T.connector,segment:spans({connector:T.connector,/* the part that is under the ground is not drawn, the rest is */segment:under.filter(f=>!f.p.tu)},M,'br')},M,'one')){const p=f.p;p.lv=p.br?level(f):0;delete p.lr;if(p.c==='service'&&(p.s==='driveway'||p.s==='parking_aisle'||p.s==='alley'))p.k=p.s;else if(FOOT[p.c])p.k=p.s==='crosswalk'?'cross':'foot';else p.k=p.c==='rail'?'rail':'road';
    p.w=p.k==='driveway'?1.6:p.k==='alley'?1.9:p.k==='parking_aisle'?3.1:p.s==='link'?3:p.w>4&&p.w<40&&p.k==='road'?p.w/2:halfOf(land,p.c)||3;if(p.one&&/^(primary|secondary|trunk|tertiary)$/.test(p.c)&&p.s!=='link')p.w*=.72;if(p.one&&p.c==='motorway')p.w=6;
    f.b=bb(f.g);out.road.push({p,g:f.g,b:f.b})}
  squeeze(out,m);const cross=junctions(out,m,M);
  const rank={rail:0,foot:1,driveway:2,alley:3,parking_aisle:3,cross:12},cl=['track','unknown','service','living_street','pedestrian','residential','unclassified','tertiary','secondary','primary','trunk','motorway'];const rk=p=>p.k==='road'?4+cl.indexOf(p.c)*.6+(p.lv||0)*10:rank[p.k]+(p.lv||0)*14;out.road.sort((a,b)=>rk(a.p)-rk(b.p));
  const LC=cut(A.land_cover),LU=cut(A.land_use),LD=cut(A.land),IN=cut(A.infrastructure),pt=(o,f)=>{for(const g of f.g)if(g[0]>=-.002&&g[0]<=1.002&&g[1]>=-.002&&g[1]<=1.002)o.push(g[0],g[1])};
  for(const f of LC){const k=LAND[f.p.s];if(k&&f.t===3)out.land.push({k:k==='wood'?'far':k,g:f.g,b:f.b,z:0})}
  const big=f=>-(f.b[2]-f.b[0])*(f.b[3]-f.b[1]);
  for(const f of LU.concat(LD)){if(f.t===1){if(f.p.s==='tree')pt(out.tree,f);else if(f.p.s==='shrub')pt(out.bush,f);continue}if(f.t===2){if(f.p.c==='tree_row')for(const g of f.g)walk(g,8*m,(x,y)=>out.tree.push(x,y));continue}const k=LAND[f.p.c]||LAND[f.p.s];if(k)out.land.push({k,g:f.g,b:f.b,z:1,a:big(f)})}
  out.land.sort((a,b)=>a.z-b.z||(a.a||0)-(b.a||0));
  for(const f of cut(A.water)){if(f.t===1)continue;out.water.push({k:f.p.c==='swimming_pool'?'pool':f.p.c,t:f.t,g:f.g,b:f.b})}
  for(const f of IN){const c=f.p.c;if(f.t===1){const o=c==='street_lamp'?out.lamp:c==='power_pole'||c==='utility_pole'?out.pole:c==='fire_hydrant'?out.hyd:c==='stop'?out.stop:c==='traffic_signals'?out.sig:null;if(o)pt(o,f)}else if(f.t===3&&c==='parking')out.park.push({g:f.g,b:f.b});else if(f.t===2&&/^(fence|wall|hedge|guard_rail)$/.test(c))out.line.push({k:c,g:f.g,b:f.b})}
  signs(out,cross,m,M,left);
  /* a quick way to ask if a spot is on a road or in a building */
  const N=128,G={};const put=(k,o,b,pad)=>{for(let i=Math.floor((b[0]-pad)*N);i<=(b[2]+pad)*N;i++)for(let j=Math.floor((b[1]-pad)*N);j<=(b[3]+pad)*N;j++)(G[k+i+','+j]=G[k+i+','+j]||[]).push(o)};
  for(const f of out.build)put('b',f,f.b,2*m);for(const f of out.road)if(f.p.k!=='rail')for(const g of f.g)for(let i=2;i<g.length;i+=2)put('r',[g[i-2],g[i-1],g[i],g[i+1],(f.p.w+1.8)*m,f],[Math.min(g[i],g[i-2]),Math.min(g[i+1],g[i-1]),Math.max(g[i],g[i-2]),Math.max(g[i+1],g[i-1])],8*m);for(const f of out.water)if(f.t===3)put('w',f,f.b,0);for(const f of out.park)put('p',f,f.b,0);
  const cell=(k,x,y)=>G[k+Math.floor(x*N)+','+Math.floor(y*N)]||[],onRoad=(x,y,e,own)=>cell('r',x,y).some(s=>{if(own&&s[5].p.k===own.p.k&&s[5].p.n===own.p.n)return false;const dx=s[2]-s[0],dy=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(y-s[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-s[0]-t*dx,y-s[1]-t*dy)<s[4]+(e||0)*m}),inB=(x,y)=>cell('b',x,y).some(f=>inPoly(f.g,x,y)),wet=(x,y)=>cell('w',x,y).some(f=>inPoly(f.g,x,y)),clear=(x,y)=>!onRoad(x,y)&&!inB(x,y)&&!wet(x,y)&&!cell('p',x,y).some(f=>inPoly(f.g,x,y));
  /* woods are filled with trees. Yards get a few where nobody has mapped any: those are a guess */
  for(const f of out.land){if(f.k!=='wood')continue;const st=11*m,x0=Math.max(0,f.b[0]),y0=Math.max(0,f.b[1]);let n=0;for(let X=Math.floor(x0/st);X*st<Math.min(1,f.b[2])&&n<6000;X++)for(let Y=Math.floor(y0/st);Y*st<Math.min(1,f.b[3]);Y++){const a=(X+.15+.7*hash(X+x*999,Y))*st,c=(Y+.15+.7*hash(X,Y+y*999))*st;if(inPoly(f.g,a,c)&&!onRoad(a,c)&&!inB(a,c)&&!wet(a,c)){out.tree.push(a,c);n++}}}
  if(out.tree.length<6000)out.build.forEach((f,i)=>{if(f.p.k!=='house'&&f.p.k!=='apt')return;for(let j=0;j<4;j++){if(hash(i*7+j,x+y)>.34)continue;const a=(j&1?f.b[2]+(4+3*hash(i,j))*m:f.b[0]-(4+3*hash(i,j))*m),c=(j&2?f.b[3]+(4+4*hash(j,i))*m:f.b[1]-(4+4*hash(j,i))*m);if(a>0&&a<1&&c>0&&c<1&&clear(a,c))out.tree.push(a,c)}});
  /* painted spaces along the aisles of a parking lot. A lot nobody drew the edge of still gets its pavement */
  const lots=(x,y)=>cell('p',x,y).filter(q=>inPoly(q.g,x,y)),SG={},sk=(x,y)=>Math.floor(x*M/8)+','+Math.floor(y*M/8);
  const fits=(X,Y,r)=>{const c=Math.floor(X*M/8),d=Math.floor(Y*M/8);for(let i=c-1;i<=c+1;i++)for(let j=d-1;j<=d+1;j++)for(const q of SG[i+','+j]||[])if(over([X*M,Y*M,r],q))return false;return true};
  const stall=(X,Y,r,pad)=>{if(X<0||X>1||Y<0||Y>1||out.stall.length>75000||!fits(X,Y,r))return;const k=sk(X,Y);(SG[k]=SG[k]||[]).push([X*M,Y*M,r]);out.stall.push(X,Y,r);if(pad)out.pad.push(X,Y,r)};
  for(const f of out.road){if(f.p.k!=='parking_aisle')continue;for(const g of f.g)walk(g,2.7*m,(a,c,ux,uy)=>{const L=lots(a,c);for(const q of L)q.ai=1;for(const s of[1,-1]){const X=a-uy*s*5.7*m,Y=c+ux*s*5.7*m;const l=lots(X,Y);if((l.length||!L.length)&&!onRoad(X,Y,.3)&&!inB(X,Y)&&(l.length||!wet(X,Y)))stall(X,Y,Math.atan2(uy,ux)+(s>0?0:Math.PI),!l.length)}})}
  /* a building standing in the middle of a lot with no aisles means the parking is underneath, so nothing shows on top */
  out.park=out.park.filter(f=>f.ai||!out.build.some(b=>b.b[0]>f.b[0]&&b.b[2]<f.b[2]&&b.b[1]>f.b[1]&&b.b[3]<f.b[3]&&(b.b[2]-b.b[0])*(b.b[3]-b.b[1])*M*M>250&&inPoly(f.g,(b.b[0]+b.b[2])/2,(b.b[1]+b.b[3])/2)));
  /* a lot with no aisles on the map: rows along its longest side, the way one is usually painted */
  for(const f of out.park){if(f.ai)continue;const g=f.g[0];let ar=0,l=0,ux=1,uy=0,px=0,py=0;for(let i=0;i<g.length;i+=2){const j=(i+2)%g.length,dx=g[j]-g[i],dy=g[j+1]-g[i+1],q=Math.hypot(dx,dy);ar+=g[i]*g[j+1]-g[j]*g[i+1];
      /* the edge of a map square is not the edge of the lot */
      const cutx=dx===0&&(g[i]<0||g[i]>1),cuty=dy===0&&(g[i+1]<0||g[i+1]>1);if(q>l&&!cutx&&!cuty){l=q;ux=dx/q;uy=dy/q;px=g[i];py=g[i+1]}}
    if(!l||Math.abs(ar)*M*M/2<60)continue;const sg=ar>0?1:-1,vx=-uy*sg,vy=ux*sg;let a0=1e9,a1=-1e9,h=0;for(let i=0;i<g.length;i+=2){const A=(g[i]-px)*ux+(g[i+1]-py)*uy;a0=Math.min(a0,A);a1=Math.max(a1,A);h=Math.max(h,(g[i]-px)*vx+(g[i+1]-py)*vy)}a0*=M;a1*=M;h*=M;
    const ok=(X,Y,r)=>{const c=Math.cos(r)*1.1*m,d=Math.sin(r)*1.1*m,e=-Math.sin(r)*2.1*m,k=Math.cos(r)*2.1*m;for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const x=X+c*i+e*j,y=Y+d*i+k*j;if(!inPoly(f.g,x,y)||inB(x,y))return false}return!onRoad(X,Y,.3)};
    const put1=(A,B,r)=>{const X=px+(ux*A+vx*B)*m,Y=py+(uy*A+vy*B)*m;if(ok(X,Y,r))stall(X,Y,r)};
    if(h<4.4){for(let A=a0+3.2;A<a1-3;A+=6)put1(A,h/2,Math.atan2(ux,-uy));continue}
    for(let B=2.7,k=0;B<h-2.2&&k<80;k++){const r=k%2?Math.atan2(-vx,vy):Math.atan2(vx,-vy);for(let A=a0+1.5;A<a1-1;A+=2.7){const q=((A-a0)%68+68)%68;if(a1-a0>80&&q>60)continue;put1(A,B,r)}B+=k%2?5.2:11.6}}
  /* cars left along the curb on streets with houses */
  if(out.build.length>150)for(const f of out.road){const p=f.p;if(p.k!=='road'||p.br||p.dirt||!/^(residential|living_street)$/.test(p.c)||p.w<3.8||p.w>5.6)continue;let D=0;const L=f.g[0].reduce((a,_,i,g)=>i>1&&i%2===0?a+Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1])*M:a,0);
    walk(f.g[0],6.6*m,(a,c,ux,uy)=>{D+=6.6;const d=D-3.3;if(d<16||d>L-16||(f.x||[]).some((v,i)=>i%2===0&&Math.abs(d-v)<f.x[i+1]+6))return;for(const s of[1,-1]){const o=p.w-1.15,X=a-uy*s*o*m,Y=c+ux*s*o*m;if(X<0||X>1||Y<0||Y>1||onRoad(X,Y,.6,f))continue;const hx=a-uy*s*17*m,hy=c+ux*s*17*m;if(!cell('b',hx,hy).length)continue;p.pk=1;out.curb.push(a,c,Math.atan2(uy,ux)+(s>0?0:Math.PI),p.w)}})}
  /* no lamps on the map here? Towns still have them */
  /* the map often has them on a few streets only: every other street in town gets its own, one about every 44 meters */
  if(out.build.length>400){const G=new Map(),c=60*m,k=(a,b)=>Math.floor(a/c)+','+Math.floor(b/c),pt2=(a,b)=>{const q=k(a,b);(G.get(q)||G.set(q,[]).get(q)).push(a,b)},lit=(a,b)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=G.get(k(a+i*c,b+j*c));if(l)for(let n=0;n<l.length;n+=2)if(Math.hypot(l[n]-a,l[n+1]-b)<38*m)return true}return false};for(let i=0;i<out.lamp.length;i+=2)pt2(out.lamp[i],out.lamp[i+1]);const add=[];
    for(const f of out.road){if(f.p.k!=='road'||f.p.tn||/^(motorway|service|track|unknown)$/.test(f.p.c))continue;let i=0;for(const g of f.g)walk(g,44*m,(a,c2,ux,uy)=>{const s=(i++%2?1:-1)*(f.p.w+1.4)*m,x=a-uy*s,y=c2+ux*s;if(!lit(x,y))add.push(x,y)})}for(const v of add)out.lamp.push(v)}
  const seen={};for(const f of out.road){const p=f.p;if(p.k!=='road'||!p.n)continue;const g=f.g[0];let L=0;for(let i=2;i<g.length;i+=2)L+=Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1]);if(L*M<45)continue;let d=0;for(let i=2;i<g.length;i+=2){const s=Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1]);if(d+s>=L/2){const k=(L/2-d)/s,a=g[i-2]+(g[i]-g[i-2])*k,c=g[i-1]+(g[i+1]-g[i-1])*k,l=seen[p.n]=seen[p.n]||[];if(a<.975&&c<.975&&a>.025&&c>.025&&!l.some(q=>Math.hypot(q[0]-a,q[1]-c)*M<210)){l.push([a,c]);let r=Math.atan2(g[i+1]-g[i-1],g[i]-g[i-2]);if(r>Math.PI/2)r-=Math.PI;if(r<=-Math.PI/2)r+=Math.PI;out.name.push([p.n,a,c,r])}break}d+=s}}
  out.water.forEach(f=>{});return out}
/* two painted spaces on top of each other? Each is 2.6 by 5 meters, given as x, y, turn */
function over(a,b){const dx=b[0]-a[0],dy=b[1]-a[1];if(dx*dx+dy*dy>31)return false;for(const r of[a[2],a[2]+Math.PI/2,b[2],b[2]+Math.PI/2]){const c=Math.cos(r),s=Math.sin(r);let w=0;for(const q of[a,b])w+=Math.abs(Math.cos(q[2]-r))*1.28+Math.abs(Math.sin(q[2]-r))*2.45;if(Math.abs(dx*c+dy*s)>=w)return false}return true}
/* where roads meet: every arm of the crossing, how wide it is, which way it points and where traffic has to stop.
   A straight road loses the points where side streets join it, so those are put back first */
const DRV={road:1,alley:1,driveway:1,parking_aisle:1},key=(x,y)=>Math.round(x*16384)*32768+Math.round(y*16384);
function junctions(out,m,M){const rd=out.road.filter(f=>DRV[f.p.k]),N=64,G={},V=new Map();
  for(const f of rd)for(const g of f.g){for(let i=0;i<g.length;i+=2){const k=key(g[i],g[i+1]);V.set(k,(V.get(k)||0)+1)}if(f.p.k==='road')for(let i=2;i<g.length;i+=2){const x0=Math.min(g[i],g[i-2]),x1=Math.max(g[i],g[i-2]),y0=Math.min(g[i+1],g[i-1]),y1=Math.max(g[i+1],g[i-1]);for(let a=Math.floor(x0*N);a<=x1*N;a++)for(let b=Math.floor(y0*N);b<=y1*N;b++)(G[a+','+b]=G[a+','+b]||[]).push([g,i,f.p.br])}}
  const add=new Map();for(const f of rd)for(const g of f.g)for(const i of[0,g.length-2]){const x=g[i],y=g[i+1];if(x<0||y<0||x>1||y>1||V.get(key(x,y))>1)continue;let b=1.6*m,h=null;
    for(let a=Math.floor((x-b)*N);a<=(x+b)*N;a++)for(let c=Math.floor((y-b)*N);c<=(y+b)*N;c++)for(const s of G[a+','+c]||[]){const q=s[0],j=s[1];if(q===g||s[2]!==f.p.br)continue;const dx=q[j]-q[j-2],dy=q[j+1]-q[j-1],l2=dx*dx+dy*dy;if(!l2)continue;const t=((x-q[j-2])*dx+(y-q[j-1])*dy)/l2;if(t<=0||t>=1)continue;const d=Math.hypot(x-q[j-2]-t*dx,y-q[j-1]-t*dy);if(d<b){b=d;h=[q,j,t,x,y]}}
    if(h){const l=add.get(h[0])||[];l.push(h);add.set(h[0],l)}}
  for(const[g,l]of add){l.sort((a,b)=>b[1]-a[1]||b[2]-a[2]);for(const h of l)g.splice(h[1],0,h[3],h[4])}
  const minor=p=>p.k!=='road'||p.c==='service'||p.c==='track'||p.c==='unknown',J=new Map();
  for(const f of rd)for(const g of f.g)for(let i=0;i<g.length;i+=2){const k=key(g[i],g[i+1]);let j=J.get(k);if(!j)J.set(k,j={x:g[i],y:g[i+1],n:0,r:0,a:[]});const e=i===0||i===g.length-2?1:2;j.n+=e;if(!minor(f.p))j.r+=e}
  for(const f of rd)for(const g of f.g){const c=[0];for(let i=2;i<g.length;i+=2)c.push(c[c.length-1]+Math.hypot(g[i]-g[i-2],g[i+1]-g[i-1])*M);const last=g.length/2-1,js=[];for(let i=0;i<=last;i++){const j=J.get(key(g[2*i],g[2*i+1]));js.push(j.n>2||(j.n===2&&(i===0||i===last))?j:null)}
    for(let i=0;i<=last;i++){const j=js[i];if(!j)continue;for(const d of[1,-1]){let e=i+d;if(e<0||e>last)continue;while(e+d>=0&&e+d<=last&&Math.abs(c[e]-c[i])<5)e+=d;const dx=g[2*e]-j.x,dy=g[2*e+1]-j.y,l=Math.hypot(dx,dy);if(!l)continue;let q=i+d;while(q>0&&q<last&&!(js[q]&&(js[q].r>2||js[q].n>2&&minor(f.p))))q+=d;
      j.a.push({u:dx/l,v:dy/l,w:f.p.w,len:Math.abs(c[q]-c[i]),p:f.p,in:f.p.one?(d<0?1:0):1,one:f.p.one?1:0,mi:minor(f.p)?1:0,f,g,at:c[i],d,s:0})}}}
  const all=[];for(const j of J.values()){if(j.a.length<2)continue;all.push(j);if(j.r<3)continue;
    for(const a of j.a)for(const b of j.a){if(a===b||b.mi)continue;const cr=Math.abs(a.u*b.v-a.v*b.u),dt=Math.abs(a.u*b.u+a.v*b.v);if(cr>.4)a.s=Math.max(a.s,Math.min(24,(b.w+a.w*dt)/cr))}}
  /* the painted lines stop a little before the corner, or at the crosswalk if there is one */
  const cw=out.road.filter(f=>f.p.k==='cross'),fw=out.road.filter(f=>f.p.k==='foot'&&f.p.c!=='path'&&f.p.c!=='steps');for(const j of all)if(j.r>2){const ft=fw.filter(f=>f.b[0]<j.x+28*m&&f.b[2]>j.x-28*m&&f.b[1]<j.y+28*m&&f.b[3]>j.y-28*m);const near=cw.filter(f=>f.b[0]<j.x+30*m&&f.b[2]>j.x-30*m&&f.b[1]<j.y+30*m&&f.b[3]>j.y-30*m);for(const a of j.a){let s=a.s+1.6;for(const f of near)for(const g of f.g)for(let i=2;i<g.length;i+=2){const x=(g[i-2]-j.x)*M,y=(g[i-1]-j.y)*M,dx=(g[i]-g[i-2])*M,dy=(g[i+1]-g[i-1])*M,D=a.u*dy-a.v*dx;if(Math.abs(D)<.2)continue;const t=(x*dy-y*dx)/D,q=(x*a.v-y*a.u)/D;if(q>=-.15&&q<=1.15&&t>a.s-4&&t<a.s+9)s=Math.max(s,t+2.6)}
    /* no painted crosswalk: people still cross where the sidewalk of the other street runs, so stop before that */
    if(!a.mi)for(const f of ft)for(const g of f.g)for(let i=2;i<g.length;i+=2){const dx=(g[i]-g[i-2])*M,dy=(g[i+1]-g[i-1])*M,l=Math.hypot(dx,dy);if(l<2||Math.abs(dx*a.u+dy*a.v)>.35*l)continue;for(const k of[i-2,i]){const x=(g[k]-j.x)*M,y=(g[k+1]-j.y)*M,t=x*a.u+y*a.v,q=Math.abs(x*a.v-y*a.u);if(q<a.w+7&&t>a.s-1&&t<a.s+8)s=Math.max(s,t+2.4)}}a.cs=s;if(a.len<24&&!a.mi)a.cs=a.len/2+1,a.sh=1}}
  for(const f of rd)if(f.p.k==='road')f.x=[];
  for(const j of all)if(j.r>2)for(const a of j.a)if(!a.mi&&a.f.x&&a.g===a.f.g[0])a.f.x.push(a.at+a.d*a.cs/2,a.cs/2);
  for(const j of all)out.node.push({x:j.x,y:j.y,n:j.n,r:j.r,a:j.a.map(a=>[a.u,a.v,a.w,a.len,a.p,a.mi])});return all}
/* stop signs and signals are mapped in the lane or right on the crossing. Stand them on the corner of the road they are for,
   and paint the line where you stop */
function signs(out,all,m,M,left){const big=all.filter(j=>j.r>2),sd=left?-1:1,near=(x,y,r)=>{let b=r*m,q=null;for(const j of big){const d=Math.hypot(j.x-x,j.y-y);if(d<b){b=d;q=j}}return q&&[q,b*M]},pole=(j,a)=>{const s=a.cs||a.s+1.6,w=a.w+1.3;return[j.x+(a.u*s+a.v*w*sd)*m,j.y+(a.v*s-a.u*w*sd)*m]};
  const arm=(j,x,y)=>{let b=.75,q=null;for(const a of j.a){const dx=x-j.x,dy=y-j.y,d=(dx*a.u+dy*a.v)/(Math.hypot(dx,dy)||1);if(d>b&&a.in){b=d;q=a}}return q};
  const sg=[],st=[];for(let i=0;i<out.sig.length;i+=2){const x=out.sig[i],y=out.sig[i+1],n=near(x,y,32);if(!n){sg.push(x+6*m,y+6*m);continue}n[0].sig=1}
  /* where a divided road crosses, the map has two or four points close together. It is one intersection, so all of them get the signal */
  for(let r=0;r<3;r++)for(const j of big){if(!j.sig)continue;for(const a of j.a){if(!a.sh||a.mi)continue;const X=j.x+a.u*a.len*m,Y=j.y+a.v*a.len*m;for(const k of big)if(!k.sig&&Math.hypot(k.x-X,k.y-Y)<4*m&&(j.a.some(q=>q.one)||k.a.some(q=>q.one)))k.sig=1}}
  for(let i=0;i<out.stop.length;i+=2){const x=out.stop[i],y=out.stop[i+1],n=near(x,y,40);if(!n)continue;if(n[1]<1.5){for(const a of n[0].a)if(a.in&&!a.mi)a.st=1;continue}const a=arm(n[0],x,y);if(a)a.st=1}
  for(const j of big)for(const a of j.a){if(!a.in||a.sh||!(j.sig&&!a.mi||a.st)||a.p.dirt)continue;(j.sig?sg:st).push(...pole(j,a));out.bar.push({x:j.x,y:j.y,u:a.u,v:a.v,s:a.cs||a.s+1.6,w:a.w,one:a.one,sd,far:a.s,k:j.sig&&!a.mi?'l':'s'})}
  out.sig=sg;out.stop=st}
/* step along a line */
function walk(g,st,cb){let left=st/2;for(let i=2;i<g.length;i+=2){const dx=g[i]-g[i-2],dy=g[i+1]-g[i-1],l=Math.hypot(dx,dy);if(!l)continue;let d=left;while(d<l){cb(g[i-2]+dx*d/l,g[i-1]+dy*d/l,dx/l,dy/l);d+=st}left=d-l}}
const API={raw,parse,tid,release,file,square,hash,inPoly};
if(typeof window==='undefined'){self.onmessage=e=>{const[n,x,y,l,c]=e.data;square(x,y,l,c).then(r=>postMessage([n,r]),q=>postMessage([n,null,String(q)]))}}else window.CFTL=API;
})();
