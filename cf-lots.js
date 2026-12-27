/* CARPG — Redline Digital. What really stands on an acre: buildings, streets and paving from OpenStreetMap, and how many cars fit around them.
   Sizes come from the drawn outlines. Attached garages, bedrooms and missing floor counts are worked out from the size. */
(function(){
const A=63.615,SQ=10.764,N=32,CS=A/N,clampN=(x,a,b)=>Math.max(a,Math.min(b,x));
/* price per square foot of a home against the US level. Estimates, state by state */
const US_PSF=222,PSF={AL:.72,AK:1,AZ:1.1,AR:.7,CA:2,CO:1.25,CT:1.15,DE:.95,FL:1.15,GA:.85,HI:2.6,ID:1.15,IL:.85,IN:.68,IA:.65,KS:.68,KY:.72,LA:.68,ME:1.1,MD:1,MA:1.75,MI:.72,MN:.85,MS:.62,MO:.7,MT:1.3,NE:.72,NV:1.15,NH:1.3,NJ:1.35,NM:.9,NY:1.5,NC:.93,ND:.68,OH:.66,OK:.66,OR:1.25,PA:.8,RI:1.35,SC:.88,SD:.8,TN:.95,TX:.8,UT:1.15,VT:1.1,VA:1.05,WA:1.5,WV:.6,WI:.85,WY:.95,DC:2.4};
const K={house:['house','🏠'],duplex:['duplex or row house','🏠'],mobile:['mobile home','🏠'],apt:['apartment building','🏢'],garage:['garage','🔧'],shed:['shed','🛖'],barn:['barn','🛖'],business:['business building','🏢'],warehouse:['warehouse','🏭'],public:['public building','🏛️']};
const HOME={house:1,duplex:1,mobile:1,apt:1};
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return Math.abs(a)/2};
const mid=p=>{let x=0,y=0,a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],c=p[i][0]*q[1]-q[0]*p[i][1];a+=c;x+=(p[i][0]+q[0])*c;y+=(p[i][1]+q[1])*c}return Math.abs(a)<1e-6?p[0]:[x/3/a,y/3/a]};
const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
const toLine=(l,x,y)=>{let b=1e9;for(let i=1;i<l.length;i++){const[ax,ay]=l[i-1],dx=l[i][0]-ax,dy=l[i][1]-ay,t=clampN(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);b=Math.min(b,Math.hypot(x-ax-t*dx,y-ay-t*dy))}return b};
/* drop corners that hardly change the shape */
function slim(p,max){p=p.slice();while(p.length>4){let b=-1,ba=p.length>max?1e9:.6;for(let i=0;i<p.length;i++){const a=area([p[(i+p.length-1)%p.length],p[i],p[(i+1)%p.length]]);if(a<ba){ba=a;b=i}}if(b<0)break;p.splice(b,1)}return p}
/* what kind of building it is. Most US houses are only drawn as "a building", so then the size decides */
function kindOf(t,a){const b=t.building||'yes';
  if(/^(house|detached|bungalow|farm|cabin|residential)$/.test(b))return b==='residential'&&(a>420||+t['building:flats']>2)?'apt':'house';
  if(/^(semidetached_house|duplex|terrace)$/.test(b))return'duplex';if(b==='static_caravan')return'mobile';if(/^(apartments|dormitory)$/.test(b))return'apt';
  if(/^(garage|garages|carport)$/.test(b))return'garage';if(b==='shed')return'shed';if(/^(barn|farm_auxiliary|stable|greenhouse|sty|cowshed)$/.test(b))return'barn';
  if(/^(industrial|warehouse|hangar|storage_tank|manufacture)$/.test(b))return'warehouse';
  if(/^(school|church|chapel|hospital|public|civic|government|university|college|kindergarten|train_station|fire_station|mosque|synagogue|temple|cathedral)$/.test(b)||/^(school|place_of_worship|hospital|fire_station|police|townhall|library|university|college|courthouse)$/.test(t.amenity||''))return'public';
  if(/^(commercial|retail|office|hotel|supermarket|kiosk|service|strip_mall|parking|stadium|toilets)$/.test(b)||t.shop||t.office||t.amenity||t.tourism||t.craft||t.healthcare)return'business';
  return a<38?'shed':a<62?'garage':a<=380?'house':a<1100?(t['addr:housenumber']&&!t.name?'apt':'business'):'warehouse'}
function size(k,a,t){const f=clampN(parseFloat(t['building:levels'])||(k==='apt'?2:HOME[k]&&k!=='mobile'&&a<85?1.5:1),1,60),g=k==='house'?(a>=200?2:a>=135?1:0):0;return{f,g,sf:Math.max(200,Math.round((a*f-g*22)*SQ*.88/10)*10)}}
const beds=sf=>sf<650?1:sf<1100?2:sf<1900?3:sf<3000?4:5;
/* a building anywhere on the map, for lists */
function one(e){const g=e.geometry,t=e.tags||{};let a=0;if(g&&g.length>2){const c=Math.cos(g[0].lat*Math.PI/180)*111320;a=area(g.map(q=>[(q.lon-g[0].lon)*c,(q.lat-g[0].lat)*111320]))}if(!a)a=/apart/.test(t.building)?450:/caravan/.test(t.building)?70:120;const k=kindOf(t,a);
  let lat=e.center&&e.center.lat,lng=e.center&&e.center.lon;if(lat==null&&g){const ys=g.map(q=>q.lat),xs=g.map(q=>q.lon);lat=(Math.min(...ys)+Math.max(...ys))/2;lng=(Math.min(...xs)+Math.max(...xs))/2}return Object.assign({id:e.id,k,a:Math.round(a),lat,lng,st:t['addr:street']||''},size(k,a,t))}
const query=c=>{const b='('+c.s+','+c.w+','+c.n+','+c.e+')';return'[out:json][timeout:20];(way["building"]'+b+';rel["building"]'+b+';way["highway"]'+b+';way["amenity"="parking"]'+b+';way["natural"="water"]'+b+';);out geom 160;way["highway"]["name"](around:80,'+c.lat+','+c.lng+');out tags 6;way["building"](around:400,'+c.lat+','+c.lng+');out count;'};
const RW={motorway:14,trunk:13,primary:12,secondary:11,tertiary:10,residential:9,unclassified:8,living_street:7};
/* turn the map's answer into a small description of the acre */
function read(c,els){const mx=111320*Math.cos(c.lat*Math.PI/180),xy=g=>g.filter(q=>q).map(q=>[(q.lon-c.w)*mx,(c.n-q.lat)*111320]),r1=p=>p.map(q=>[Math.round(q[0]*10)/10,Math.round(q[1]*10)/10]),S={b:[],r:[],d:[],pv:[],w:[],st:'',near:0},names=[],seen={};
  for(const e of els||[]){const t=e.tags||{};if(e.type==='count'){S.near=+(t.ways||t.total||0);continue}let g=e.geometry;if(!g&&e.members){const o=e.members.filter(m=>m.role==='outer'&&m.geometry).sort((a,b)=>b.geometry.length-a.geometry.length)[0];g=o&&o.geometry}
    if(!g){if(t.highway&&t.name)names.push(t.name);continue}if(seen[e.type+e.id])continue;seen[e.type+e.id]=1;let p=xy(g);if(p.length<2)continue;const closed=g[0]&&g[g.length-1]&&g[0].lat===g[g.length-1].lat&&g[0].lon===g[g.length-1].lon;if(closed&&p.length>3)p=p.slice(0,-1);
    if(/^(roof|construction|ruins|proposed|collapsed)$/.test(t.building||''))continue;
    if(t.building&&t.building!=='no'){if(p.length<3)continue;const a=area(p),m=mid(p);if(a<6)continue;const k=kindOf(t,a);S.b.push(Object.assign({id:e.id,k,a:Math.round(a),i:m[0]>=0&&m[0]<A&&m[1]>=0&&m[1]<A?1:0,m:r1([m])[0],p:r1(slim(p,14)),st:t['addr:street']||''},size(k,a,t)))}
    else if(t.highway){if(t.tunnel||t.bridge||/^(footway|path|steps|cycleway|track|pedestrian|corridor|proposed|construction|bridleway)$/.test(t.highway))continue;if(t.name)names.unshift(t.name);const l=r1(p);if(t.highway==='service')S.d.push(t.service==='driveway'?[3.5,l]:[t.service==='alley'?4.5:6,l,1]);else S.r.push([(RW[t.highway.replace('_link','')]||8),l])}
    else if(t.amenity==='parking'&&p.length>2)S.pv.push(r1(slim(p,14)));else if(t.natural==='water'&&p.length>2)S.w.push(r1(slim(p,20)))}
  S.b.sort((a,b)=>b.i-a.i||b.a-a.a);S.b=S.b.slice(0,40);const own=S.b.find(b=>b.i&&b.st);S.st=String(own?own.st:names[0]||'').slice(0,40);for(const b of S.b)if(!b.st)delete b.st;return fit(S)}
/* a map with no buildings drawn around here still has houses in real life. Put one plausible house by the street */
function gen(c,S,rnd){const w=10+rnd()*4,h=8+rnd()*3,rd=S.r[0]&&S.r[0][1];let x=A/2,y=A/2;if(rd){for(let n=0;n<60;n++){const X=12+rnd()*(A-24),Y=12+rnd()*(A-24);if(S.r.every(r=>toLine(r[1],X,Y)>r[0]/2+10)){x=X;y=Y;break}}}
  const p=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]].map(q=>[Math.round(q[0]*10)/10,Math.round(q[1]*10)/10]),a=w*h;let ex=x+w/2+2.5,ey=A;if(rd){let b=1e9;for(let i=0;i<=1;i+=.02)for(let j=1;j<rd.length;j++){const X=rd[j-1][0]+(rd[j][0]-rd[j-1][0])*i,Y=rd[j-1][1]+(rd[j][1]-rd[j-1][1])*i,d=Math.hypot(X-x,Y-y);if(d<b){b=d;ex=X;ey=Y}}}
  S.b.unshift(Object.assign({id:c.id,k:'house',a:Math.round(a),i:1,m:[+x.toFixed(1),+y.toFixed(1)],p},size('house',a,{})));S.d.push([3.5,[[+(x+w/2+2.5).toFixed(1),+y.toFixed(1)],[+ex.toFixed(1),+ey.toFixed(1)]]]);S.gen=1;return fit(S)}
/* where cars can stand: 2 meter squares, free of buildings, streets and water, that you can drive to */
function fit(S){const v=new Uint8Array(N*N),at=(x,y)=>y*N+x;let open=0,pav=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=(x+.5)*CS,Y=(y+.5)*CS;let k=0;if(S.b.some(b=>inside(b.p,X,Y)))k=1;else if(S.w.some(p=>inside(p,X,Y)))k=4;else if(S.r.some(r=>toLine(r[1],X,Y)<r[0]/2)||S.d.some(r=>r[2]&&toLine(r[1],X,Y)<r[0]/2))k=2;else if(S.pv.some(p=>inside(p,X,Y))||S.d.some(r=>toLine(r[1],X,Y)<r[0]/2))k=3;v[at(x,y)]=k;if(!k)open++;else if(k===3)pav++}
  const D=new Int16Array(N*N).fill(-1);let q=[];for(let i=0;i<N*N;i++)if(v[i]===2||v[i]===3){D[i]=0;q.push(i)}if(!q.length)for(let i=0;i<N;i++)for(const j of[at(i,0),at(i,N-1),at(0,i),at(N-1,i)])if(D[j]<0&&v[j]===0){D[j]=1;q.push(j)}
  for(let n=0;n<q.length;n++){const i=q[n],x=i%N,y=(i-x)/N;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=N||Y>=N)continue;const j=at(X,Y);if(D[j]<0&&(v[j]===0||v[j]===3)){D[j]=D[i]+1;q.push(j)}}}
  const cand=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const o of[0,1]){const w=o?3:2,h=o?2:3;if(x+w>N||y+h>N)continue;let s=0,ok=1;for(let j=0;j<h&&ok;j++)for(let i=0;i<w;i++){const n=at(x+i,y+j);if((v[n]!==0&&v[n]!==3)||D[n]<0){ok=0;break}s+=D[n]+(v[n]===3?-2:0)}if(ok)cand.push([s,x,y,o])}
  cand.sort((a,b)=>a[0]-b[0]);const used=new Uint8Array(N*N),sp=[];for(const[,x,y,o]of cand){const w=o?3:2,h=o?2:3;let ok=1;for(let j=0;j<h&&ok;j++)for(let i=0;i<w;i++)if(used[at(x+i,y+j)]){ok=0;break}if(!ok)continue;for(let j=0;j<h;j++)for(let i=0;i<w;i++)used[at(x+i,y+j)]=1;sp.push([+((x+w/2)*CS).toFixed(1),+((y+h/2)*CS).toFixed(1),o]);if(sp.length>=120)break}
  const c2=CS*CS;S.open=Math.round(open*c2);S.pav=Math.round(pav*c2);S.sp=sp;S.cap=Math.min(40,sp.length,Math.floor(S.open/90+S.pav/25));return S}
const homes=S=>S.b.filter(b=>b.i&&HOME[b.k]&&b.a>=30);
/* parking and garage space that goes with one home on the acre */
function forHome(S,b,kind){const H=homes(S),near=(p,l)=>l.reduce((m,x)=>{const d=Math.hypot(p[0]-x.m[0],p[1]-x.m[1])-Math.sqrt(x.a)/2;return d<m[1]?[x,d]:m},[null,1e9]),mine=S.sp.filter(p=>{const n=near(p,H);return n[0]===b&&n[1]<24}),cap={room:mine.length>=12?2:1,studio:1,apt:2,mobile:4,duplex:3,house:8}[kind]||2;
  let ind=0;if(kind==='house'){ind=b.g||0;for(const g of S.b)if(g.i&&g.k==='garage'&&near(g.m,H)[0]===b&&near(g.m,H)[1]<30)ind+=bays(g)}
  /* a yard is not a parking lot: a home gets a share of what would fit, and nobody has less than a driveway or the street */
  const out=Math.max(kind==='house'||kind==='mobile'?2:1,Math.min(cap,Math.floor(mine.length/(/^(room|studio|apt)$/.test(kind)?1:8))));return{indoor:Math.min(6,ind),outdoor:out,sp:mine.slice(0,out)}}
const bays=b=>b.k==='garage'?clampN(Math.floor(b.a/20),1,6):b.k==='barn'?clampN(Math.floor(b.a/30),1,8):b.k==='shed'?(b.a>=18?1:0):b.k==='business'?clampN(Math.floor(b.a/45),1,8):b.k==='warehouse'?clampN(Math.floor(b.a/35),4,20):b.g||0;
/* what the whole acre is worth. env: {code: state, loc: how wanted the area is, land: an empty acre here, col: cost of living} */
function worth(S,env){const psf=US_PSF*(env.code&&PSF[env.code]||1)*env.loc,out=[];let nH=0;
  for(const b of S.b){if(!b.i)continue;let v;const adj=clampN(Math.pow(1700/b.sf,.2),.8,1.3);if(HOME[b.k]){nH++;v=b.sf*psf*adj*(b.k==='mobile'?.45:b.k==='apt'?.8:1)}else v=b.k==='business'?b.sf*psf*.7:b.k==='warehouse'?b.sf*psf*.4:b.a*SQ*(b.k==='garage'?45:b.k==='barn'?28:20)*env.col;out.push([b,Math.round(v)])}
  const free=clampN((S.open+S.pav)/(A*A)-.12*nH,.08,1);return{parts:out,land:Math.round(env.land*free)}}
const mainOf=S=>{const l=S.b.filter(b=>b.i).sort((a,b)=>b.sf-a.sf);return l[0]||null};
/* the acre from above. me: the building you live in. cars: colors of the cars parked outside, spots: where they stand */
function draw(S,o){o=o||{};const P=p=>p.map(q=>q[0]+','+q[1]).join(' '),C={house:'#b0896a',duplex:'#b0896a',mobile:'#c9c6ba',apt:'#a8694f',garage:'#8d9096',shed:'#83705a',barn:'#8c4a3c',business:'#7f93a6',warehouse:'#79838b',public:'#a79bb5'},ln=(l,w,c)=>'<polyline points="'+P(l)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';let n=0;const num={};homes(S).forEach(b=>num[b.id]=++n);
  let h='<svg viewBox="0 0 '+A+' '+A+'" role="img" aria-label="Plan of the acre from above" style="width:100%;max-width:'+(o.w||340)+'px;display:block;margin:6px auto;border-radius:8px;overflow:hidden"><rect width="64" height="64" fill="#41583a"/>'+S.w.map(p=>'<polygon points="'+P(p)+'" fill="#3d6a8a"/>').join('')+S.pv.map(p=>'<polygon points="'+P(p)+'" fill="#6b6e72"/>').join('')+S.d.map(r=>ln(r[1],r[0],'#85878a')).join('')+S.r.map(r=>ln(r[1],r[0],'#55585c')+'<polyline points="'+P(r[1])+'" fill="none" stroke="#d9c36a" stroke-width=".25" stroke-dasharray="2 2"/>').join('');
  const sp=o.sp||S.sp.slice(0,S.cap);sp.forEach((p,i)=>{const w=p[2]?4.8:2,k=p[2]?2:4.8,c=o.cars&&o.cars[i];h+='<rect x="'+(p[0]-w/2).toFixed(1)+'" y="'+(p[1]-k/2).toFixed(1)+'" width="'+w+'" height="'+k+'" rx=".6" '+(c?'fill="'+c+'" stroke="#111" stroke-width=".25"':'fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".25" stroke-dasharray=".8 .6"')+'/>'+(c?'<rect x="'+(p[0]-(p[2]?1.1:.75)).toFixed(1)+'" y="'+(p[1]-(p[2]?.75:1.1)).toFixed(1)+'" width="'+(p[2]?2.2:1.5)+'" height="'+(p[2]?1.5:2.2)+'" rx=".3" fill="#1d2731" opacity=".75"/>':'')});
  for(const b of S.b)h+='<polygon points="'+P(b.p)+'"'+(o.tap&&num[b.id]?' style="cursor:pointer" onclick="G.rentSel(\''+b.id+'\')"':'')+' fill="'+(C[b.k]||'#999')+'"'+(b.i?'':' opacity=".55"')+' stroke="'+(b.id===o.me?'#ff5c49':'#1b1b1b')+'" stroke-width="'+(b.id===o.me?1:.3)+'"/>'+(num[b.id]&&n>1?'<text x="'+b.m[0]+'" y="'+(b.m[1]+1.5)+'" font-size="4.5" text-anchor="middle" fill="#fff" font-weight="700" pointer-events="none">'+num[b.id]+'</text>':'');
  return h+'</svg>'}
window.CFLOT={query,read,gen,one,homes,forHome,bays,worth,mainOf,draw,beds,K,HOME};
})();
