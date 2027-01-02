/* CARPG — Redline Digital. The free map services the game asks are shared with the whole world, so this keeps us a good guest:
   an answer is kept on the device and not asked for again, two parts of the game that want the same thing share one request,
   requests wait their turn, and when a service says it is busy we leave it alone for a while and use what we already have.
   Everything that asks one of these services with fetch() goes through here. Without this file the game asks directly. */
(function(){
if(typeof fetch!=='function'||typeof Response==='undefined')return;
const D=864e5,real=window.fetch.bind(window),now=()=>Date.now();
/* at: how many at once, gap: ms between two, keep: how long an answer counts as fresh, max: give up on one after */
const HOSTS={'router.project-osrm.org':{n:'routes',at:2,gap:1000,keep:30*D,max:25000,good:t=>/"code"\s*:\s*"Ok"/.test(t.slice(0,400))||/"code"\s*:\s*"Ok"/.test(t.slice(-400))},
  'overpass-api.de':{n:'places',at:2,gap:350,keep:6*D,max:70000,again:1,good:t=>/^\s*\{/.test(t)&&!/"remark"\s*:\s*"runtime error/.test(t)},
  'nominatim.openstreetmap.org':{n:'addresses',at:1,gap:1100,keep:90*D,max:15000,good:t=>/^\s*\{/.test(t)&&!/"error"/.test(t.slice(0,200))},
  'api.open-meteo.com':{n:'weather',at:1,gap:300,keep:5e7/18,max:20000,good:t=>/"hourly"/.test(t)},'archive-api.open-meteo.com':{n:'weather',at:1,gap:300,keep:7*D,max:20000,good:t=>/"hourly"/.test(t)},'historical-forecast-api.open-meteo.com':{n:'weather',at:1,gap:300,keep:7*D,max:20000,good:t=>/"hourly"/.test(t)}};
/* other free places that answer the same questions. Only when our server is out, and each with its own line and its own breaks */
const ALT={'router.project-osrm.org':[['routing.openstreetmap.de','/routed-car']],'overpass-api.de':[['overpass.private.coffee','']]},MIR={};for(const h in ALT)for(const[a]of ALT[h])MIR[a]=Object.assign({},HOSTS[h],{gap:HOSTS[h].gap*1.5,again:0});
const WAIT=[20e3,60e3,180e3,480e3],KEY='cf_net',ST={};for(const h of[...Object.keys(HOSTS),...Object.keys(MIR)])ST[h]={run:0,last:0,fails:0,until:0,q:[],asked:0,saved:0};
/* a pause also counts after a reload */
try{const o=JSON.parse(sessionStorage.getItem(KEY)||'{}');for(const h in o)if(ST[h]&&o[h][1]<now()+6e5){ST[h].fails=o[h][0];ST[h].until=o[h][1]}}catch(e){}
const keepSt=()=>{try{const o={};for(const h in ST)if(ST[h].until>now())o[h]=[ST[h].fails,ST[h].until];sessionStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
/* ---------- answers kept on the device ---------- */
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
let boxP=null,puts=0;const box=()=>boxP||(boxP=typeof caches==='undefined'?Promise.resolve(null):caches.open('cf-net').catch(()=>null)),at=k=>'https://carpg.kept/'+k;
async function got(k){try{const b=await box(),r=b&&await b.match(at(k));if(!r)return null;return{t:+r.headers.get('x-at')||0,b:await r.text()}}catch(e){return null}}
async function put(k,t){try{const b=await box();if(!b)return;await b.put(at(k),new Response(t,{headers:{'content-type':'application/json','x-at':String(now())}}));if(++puts%20===1){const l=await b.keys();for(let i=0;i<l.length-220;i++)await b.delete(l[i])}}catch(e){}}
/* ---------- the same question written the same way: 1 meter is close enough for a route, 100 for a search of many miles around you ---------- */
function plain(h,s){if(h==='router.project-osrm.org')return s.replace(/(-?\d+\.\d{5})\d+/g,(m,a)=>(+m).toFixed(5));if(h==='overpass-api.de')return s.replace(/around:(\d{4,}),(-?\d+\.\d+),(-?\d+\.\d+)/g,(m,r,a,b)=>+r>=5000?'around:'+r+','+(+a).toFixed(3)+','+(+b).toFixed(3):m);return s}
const reply=(t,s)=>new Response(t,{status:s||200,headers:{'content-type':'application/json'}}),busy=()=>Object.assign(new Error('That service is busy'),{busy:1}),stop=()=>{try{return new DOMException('Aborted','AbortError')}catch(e){return Object.assign(new Error('Aborted'),{name:'AbortError'})}};
/* ---------- the CARPG server, when it is on: it asks the services once for everybody and keeps the answers (tools/server/maps.go). Off, full or too old: the game asks the services itself ---------- */
const VIA={'router.project-osrm.org':'route','nominatim.openstreetmap.org':'find','overpass-api.de':'op','api.open-meteo.com':'wx','archive-api.open-meteo.com':'wxa','historical-forecast-api.open-meteo.com':'wxh'},
  BOOK='https://firestore.googleapis.com/v1/projects/redlinestudio-d23eb/databases/(default)/documents/users/u_Vg?mask.fieldPaths=carpg&key=AIzaSyDoVAWH_X3en2YRrzJyziQ1GJmTKnsT5mo',PLACE=/^([a-z0-9-]+\.(trycloudflare\.com|redlinestudio\.dev)|127\.0\.0\.1:\d{2,5})$/,HK='cf_net_h';let srv='',srvP=null,srvOut=0,viaN=0;
const quick=(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return real(u,{signal:c.signal,cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw 0;return r.json()}).finally(()=>clearTimeout(t))};
async function find(){let h='';try{const o=JSON.parse(localStorage.getItem(HK)||'0');if(o&&now()-o[1]<36e5&&PLACE.test(o[0]))h=o[0]}catch(e){}for(let i=0;i<2;i++){const kept=!!h;if(!h){const j=await quick(BOOK,6000);h=j.fields.carpg.mapValue.fields.host.stringValue;if(!PLACE.test(h))throw 0}
    try{const u=(/^127/.test(h)?'http://':'https://')+h,a=await quick(u+'/hello',4000);if(a.game!=='CARPG'||!a.maps)throw 0;try{localStorage.setItem(HK,JSON.stringify([h,now()]))}catch(e){}return u}catch(e){try{localStorage.removeItem(HK)}catch(x){}if(!kept)throw e;h=''}}throw 0}
/* looks again every ten minutes at most */
function server(){if(srv)return Promise.resolve(srv);if(srvOut>now()||navigator.onLine===false)return Promise.resolve('');return srvP||(srvP=find().then(u=>srv=u,()=>{srvOut=now()+6e5;return''}).finally(()=>{srvP=null}))}
const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,''))]);
/* gives back [answer, 200], or null: then ask the service itself */
async function via(h,url,o,body){const u=await wait(server(),3000);if(!u)return null;const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),h==='overpass-api.de'?45000:15000);try{let p=url.replace(/^https:\/\/[^\/]+/,''),q={signal:ctl.signal,credentials:'omit'};const i=p.indexOf('?data=');if(h==='overpass-api.de'){if(i>=0){body='data='+p.slice(i+6);p=p.slice(0,i)}q.method='POST';q.body=body;q.headers={'Content-Type':'application/x-www-form-urlencoded'}}
    const r=await real(u+'/m/'+VIA[h]+p,q);if(!r.ok){if(r.status!==503&&r.status!==429&&r.status!==400){srv='';srvOut=now()+6e5;lost=now()}return null}const t=await r.text();viaN++;return[t,200]}catch(e){if(e&&e.name!=='AbortError'){srv='';srvOut=now()+6e4*(1+Math.random());lost=now()}return null}finally{clearTimeout(tm)}}
/* ---------- waiting in line ---------- */
function bad(h,after){const s=ST[h];if(navigator.onLine===false)return;s.fails++;if(after==null&&s.fails<2)return;const w=Math.max(after||0,WAIT[Math.min(WAIT.length-1,Math.max(0,s.fails-(after==null?2:1)))]*(.8+.5*Math.random()));s.until=now()+Math.min(w,9e5);keepSt();for(const j of s.q.splice(0))j.no(busy());tell(h)}
let told=0;const out=h=>[h,...(ALT[h]||[]).map(a=>a[0])].every(x=>ST[x].until>now());function tell(h){if(!HOSTS[h]||HOSTS[h].n!=='routes'||!out(h)||now()-told<6e5)return;told=now();try{if(typeof S!=='undefined'&&S&&S.garage)toast('The directions services are busy. Short trips go on with the game\'s own map. Give long ones a minute.')}catch(e){}}
function pump(h){const s=ST[h],c=HOSTS[h]||MIR[h];clearTimeout(s.tm);if(!s.q.length||s.run>=c.at)return;const w=s.last+c.gap-now();if(w>0){s.tm=setTimeout(()=>pump(h),w+5);return}
  s.q=s.q.filter(j=>j.job.want>0||(j.no(stop()),0));if(!s.q.length)return;/* quick questions first: a big search can wait */let i=0;s.q.forEach((j,n)=>{if(j.pr<s.q[i].pr)i=n});const j=s.q.splice(i,1)[0];s.run++;s.last=now();s.asked++;
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),c.max);const o={signal:ctl.signal};if(j.o.method)o.method=j.o.method;if(j.o.body)o.body=j.body;if(j.o.headers)o.headers=j.o.headers;
  real(j.url,o).then(async r=>{const t=await r.text();if(r.status===429||r.status>=500||r.status===403){const a=parseFloat(r.headers.get('retry-after'));bad(h,r.status===429||r.status===403?(a>0?a*1e3:1):null);throw busy()}if(r.ok){s.fails=0;s.until=0}return[t,r.status]},e=>{bad(h,null);throw e}).then(j.ok,j.no).finally(()=>{clearTimeout(tm);s.run--;pump(h)});pump(h)}
const ask=(h,url,o,body,pr,job)=>new Promise((ok,no)=>{ST[h].q.push({url,o,body,ok,no,pr,job});pump(h)});
/* ---------- one question ---------- */
let lost=0,ownN=0;
const fly=new Map();
async function work(h,url,o,body,k,job){const c=HOSTS[h],s=ST[h],old=await got(k);if(old&&now()-old.t<c.keep){s.saved++;return[old.b,200]}
  const pr=+((decodeURIComponent(body||url).match(/\[timeout:(\d+)\]/)||[])[1]||0);
  if(VIA[h]){const r=await via(h,url,o,body);if(r&&c.good(r[0])){put(k,r[0]);return r}/* our server just went out: not everybody at the door of the free ones in the same second */if(now()-lost<6e4)await new Promise(r=>setTimeout(r,Math.random()*3500))}
  const L=[[h,''],...(ALT[h]||[])];let err=null;
  for(const[x,pre]of L){try{const r=await one(x,pre,x===L[L.length-1][0]?0:1);if(r)return r}catch(e){if(e&&e.name==='AbortError'&&!(job.want>0))throw e;err=e}}
  if(old){s.saved++;return[old.b,200]}
  /* nobody answers: the game finds the way on its own map (cf-way.js) */if(c.n==='routes'&&window.CFWAY)try{const t=await CFWAY.ask(url);ownN++;return[t,200]}catch(e){}
  throw err||busy();
  async function one(h,pre,more){const s=ST[h],c=HOSTS[h]||MIR[h],u2=pre||!HOSTS[h]?'https://'+h+pre+url.replace(/^https:\/\/[^\/]+/,''):url;
  for(let i=0;;i++){if(s.until>now()){if(more)return null;if(old){s.saved++;return[old.b,200]}throw busy()}
    try{const r=await ask(h,u2,o,body,pr,job);if(r[1]===200&&c.good(r[0])){put(k,r[0]);}else if(more&&r[1]!==400)return null;else if(old&&r[1]!==200)return[old.b,200];return r}catch(e){if(e&&e.name!=='AbortError'&&c.again&&i<c.again&&s.until<=now()&&job.want>0){await new Promise(r=>setTimeout(r,1500+1500*Math.random()));continue}if(more)return null;if(old){s.saved++;return[old.b,200]}throw e}}}}
function net(h,url,o){url=plain(h,url);let body=typeof o.body==='string'?o.body:'';if(body){const q=/^data=/.test(body)?decodeURIComponent(body.slice(5)):'';if(q){const p=plain(h,q);if(p!==q)body='data='+encodeURIComponent(p)}}else if(/[?&]data=/.test(url)){const i=url.indexOf('data=')+5;url=url.slice(0,i)+encodeURIComponent(plain(h,decodeURIComponent(url.slice(i))))}
  const k=hash(url+'|'+body)+(url.length+body.length).toString(36);let j=fly.get(k);if(!j){j={want:0};j.p=work(h,url,o,body,k,j).finally(()=>fly.delete(k));j.p.catch(()=>0);fly.set(k,j)}j.want++;
  const sg=o.signal;return new Promise((ok,no)=>{let done=0;const end=f=>x=>{if(done)return;done=1;j.want--;if(sg)sg.removeEventListener('abort',ab);f(x)},ab=()=>end(no)(stop());if(sg){if(sg.aborted)return ab();sg.addEventListener('abort',ab)}j.p.then(end(r=>ok(reply(r[0],r[1]))),end(no))})}
window.fetch=function(u,o){try{if(typeof u==='string'){const m=/^https:\/\/([^\/?#]+)/.exec(u),h=m&&m[1].toLowerCase();if(h&&HOSTS[h]&&(!o||!o.method||/^(GET|POST)$/.test(o.method)))return net(h,u,o||{})}}catch(e){}return real(u,o)};
const by=n=>Object.keys(HOSTS).filter(h=>HOSTS[h].n===n);
window.CFNET={own:()=>ownN,alt:ALT,down:n=>by(n).some(out),state:()=>[...new Set(Object.values(HOSTS).map(x=>x.n))].map(n=>{const l=by(n).map(h=>ST[h]);return n+' '+l.reduce((a,s)=>a+s.asked,0)+'/'+l.reduce((a,s)=>a+s.saved,0)+(l.some(s=>s.until>now())?' paused':'')}).join(', '),ST,server:()=>srv,via:()=>viaN};
})();
