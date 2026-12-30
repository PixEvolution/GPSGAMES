/* CARPG — Redline Digital. The real world: weather, sunlight and road surface.
   Weather is the real hourly record for where you are, from Open-Meteo (open-meteo.com, CC BY 4.0).
     Now:            the current observations and forecast.
     Hard mode:      the real weather of that day, back to 1940.
     Past the forecast: that same day in the latest year on record, because nobody knows the future.
   If this file or the service is missing, CARPG falls back to its own made-up weather.
   The free service is for sites with no ads or subscriptions. With a paid key, set CFW_KEY below. */
(function(){
const CFW_KEY='';
const HOUR=3600000,DAY=86400000,BLOCK=5,FC_BACK=60,FC_AHEAD=6;
const real=()=>Date.now();/* the game clock shows the time of day where you live. The sun and the weather need the time of the world */const TZ=()=>window.CFLAND?CFLAND.tz():0;
const cache={};let busy=false,failT=0,order=[];
const cell=x=>Math.round(x*4)/4;
/* which real day to read for a moment on the game clock */
function source(t,nowR){nowR=nowR||real();let kind='real',x=t;
  if(x>nowR+FC_AHEAD*DAY){kind='typical';const d=new Date(x);for(let g=0;g<200&&x>nowR-DAY;g++){d.setUTCFullYear(d.getUTCFullYear()-1);x=d.getTime()}}
  return{t:x,kind,api:x>=nowR-FC_BACK*DAY?'forecast':'archive'}}
const blockOf=t=>Math.floor(t/DAY/BLOCK);
const keyOf=(lat,lng,b)=>cell(lat)+'|'+cell(lng)+'|'+b;
const iso=t=>new Date(t).toISOString().slice(0,10);
function urlFor(lat,lng,s){const b=blockOf(s.t),a=iso((b*BLOCK-1)*DAY),z=iso((b*BLOCK+BLOCK-1)*DAY),sub=CFW_KEY?'customer-':'',host=s.api==='forecast'?sub+'api':sub+'archive-api';
  return'https://'+host+'.open-meteo.com/v1/'+s.api+'?latitude='+cell(lat)+'&longitude='+cell(lng)+'&start_date='+a+'&end_date='+z+
    '&hourly=temperature_2m,precipitation,snowfall,snow_depth,weather_code,wind_speed_10m,wind_gusts_10m'+(s.api==='forecast'?',visibility':'')+
    '&temperature_unit=fahrenheit&wind_speed_unit=mph&timeformat=unixtime&timezone=GMT'+(CFW_KEY?'&apikey='+CFW_KEY:'')}
/* turn one hour, and the hours before it, into the state of the road */
function classify(h,i){const v=(k,n)=>{const a=h[k];return a&&a[n]!=null?a[n]:0},T=v('temperature_2m',i),pr=v('precipitation',i),sn=v('snowfall',i),code=v('weather_code',i),vis=h.visibility&&h.visibility[i]!=null?h.visibility[i]:null;
  let wetBefore=0,snowBefore=0,rainBefore=0;for(let n=1;n<=12&&i-n>=0;n++){const p=v('precipitation',i-n),s=v('snowfall',i-n);if(n<=2)wetBefore+=p;snowBefore+=s;if(n<=6&&!s&&v('temperature_2m',i-n)>32)rainBefore+=p}
  let k='clear';
  if([56,57,66,67].includes(code))k='ice';
  else if(sn>=1.2)k='hsnow';
  else if(sn>=.05&&T<=35)k='snow';
  else if(pr>=4)k='hrain';
  else if(pr>=.1)k='rain';
  else if(T<=29&&rainBefore>=1)k='ice';
  else if(snowBefore>=2&&T<=33)k='slush';
  else if(code===45||code===48||(vis!=null&&vis<800))k='fog';
  else if(wetBefore>=.2)k='wet';
  return{k,temp:Math.round(T),wind:Math.round(v('wind_speed_10m',i)),gust:Math.round(v('wind_gusts_10m',i)),storm:code>=95?1:0,snowIn:+(v('snow_depth',i)*39.37).toFixed(1)}}
/* the weather at a moment and place, or null when it has not been looked up yet */
function at(t,lat,lng){t-=TZ();const s=source(t),c=cache[keyOf(lat,lng,blockOf(s.t))];if(!c||!c.h)return null;const tm=c.h.time,i=Math.floor((s.t/1000-tm[0])/3600);if(!(i>=0&&i<tm.length)||!c.h.temperature_2m||c.h.temperature_2m[i]==null)return null;
  if(!c.r[i]){c.r[i]=classify(c.h,i);c.r[i].src=s.kind}return c.r[i]}
/* look up the weather around now if we do not have it. One request at a time. */
async function ensure(t,lat,lng){t-=TZ();const s=source(t),key=keyOf(lat,lng,blockOf(s.t)),c=cache[key];
  if(c&&(s.api==='archive'||real()-c.got<HOUR))return false;if(busy||real()-failT<2*60000)return false;busy=true;
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),15000);
  try{const r=await fetch(urlFor(lat,lng,s),{signal:ctl.signal});if(!r.ok)throw 0;const j=await r.json();if(!j.hourly||!j.hourly.time||!j.hourly.time.length)throw 0;
    if(!cache[key])order.push(key);cache[key]={h:j.hourly,got:real(),r:{}};while(order.length>16)delete cache[order.shift()];return true}
  catch(e){failT=real();return false}finally{clearTimeout(tm);busy=false}}
/* how high the sun is, in degrees, worked out from the date and place. Below zero it has set. */
function sun(t,lat,lng){t-=TZ();const q=Math.PI/180,d=t/DAY-10957.5,g=(357.529+.98560028*d)*q,l=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*q,e=(23.439-3.6e-7*d)*q,
  dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),st=(18.697374558+24.06570982441908*d)*15*q+lng*q;
  return Math.asin(Math.sin(lat*q)*Math.sin(dec)+Math.cos(lat*q)*Math.cos(dec)*Math.cos(st-ra))/q}

/* ---------- road surface ----------
   Unpaved stretches of a route, read from the map. A dirt road that only crosses yours does not count. */
const SURF={gravel:['Gravel road',40],fine_gravel:['Gravel road',40],compacted:['Gravel road',40],unpaved:['Unpaved road',35],pebblestone:['Gravel road',35],dirt:['Dirt road',30],earth:['Dirt road',30],ground:['Dirt road',30],grass:['Grass track',15],sand:['Sand',15],mud:['Mud',12]};
async function surface(co,dist){const pts=co.map(c=>c[1].toFixed(5)+','+c[0].toFixed(5)).join(','),ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),8000);
  try{const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent('[out:json][timeout:9];way(around:4,'+pts+')[highway]->.a;(way.a[surface~"^('+Object.keys(SURF).join('|')+')$"];way.a[oneway=yes];way.a[toll=yes];way.a[lanes];);out tags geom 900;node(around:12,'+pts+')[highway~"^(stop|traffic_signals)$"];out 300;'),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ctl.signal});
    const j=await r.json(),_n=j.elements?0:(()=>{throw 0})(),w=(j.elements||[]).filter(e=>e.geometry&&e.tags),out=matchSurface(co,w.filter(e=>SURF[e.tags.surface]));
    out.one=matchSurface(co,w.filter(e=>e.tags.oneway==='yes').map(e=>({geometry:e.geometry,tags:{surface:'1'}}))).map(x=>[+x[0].toFixed(5),+x[1].toFixed(5)]);out.tw=w.filter(e=>e.tags.toll==='yes');out.ln=laneRuns(co,w);out.sg=j.elements.filter(e=>e.type==='node'&&e.lat!=null&&e.tags&&/^(stop|traffic_signals)$/.test(e.tags.highway)).map(e=>({lat:e.lat,lng:e.lon,k:e.tags.highway==='stop'?'s':'l'}));return out}finally{clearTimeout(tm)}}
/* how many lanes the road has: [from, to, lanes your way, lanes the other way]. A middle turn lane does not count */
function laneRuns(co,w){return matchSurface(co,w.filter(e=>+e.tags.lanes>0&&!/^(footway|cycleway|service|path)$/.test(e.tags.highway||'')).map(e=>{const t=e.tags,n=Math.min(10,Math.round(+t.lanes)),one=t.oneway==='yes';return{geometry:e.geometry,tags:{surface:one?Math.min(4,n)+'|0':t['lanes:both_ways']||n%2?Math.max(1,(n-1)/2|0)+'|'+Math.max(1,(n-1)/2|0):n/2+'|'+n/2}}})).map(x=>{const n=x[2].split('|').map(Number);return[+x[0].toFixed(5),+x[1].toFixed(5),n[0],n[1]]})}
function matchSurface(co,ways){if(!ways.length)return[];const la0=co[0][1],kx=111320*Math.cos(la0*Math.PI/180),ky=111320,X=(lng,lat)=>[(lng-co[0][0])*kx,(lat-la0)*ky],P=co.map(c=>X(c[0],c[1])),cum=[0];
  for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const tot=cum[cum.length-1];if(!(tot>0))return[];
  const W=ways.map(w=>{const g=w.geometry.filter(p=>p).map(p=>X(p.lon,p.lat)),xs=g.map(p=>p[0]),ys=g.map(p=>p[1]);return{s:w.tags.surface,g,x0:Math.min(...xs)-9,x1:Math.max(...xs)+9,y0:Math.min(...ys)-9,y1:Math.max(...ys)+9}});
  const step=Math.max(20,tot/2500),n=Math.max(1,Math.floor(tot/step)),out=[];let cur=null,i=1;const end=()=>{if(cur&&cur.n>=3)out.push([Math.max(0,(cur.a-.5)/n),Math.min(1,(cur.b+.5)/n),cur.s]);cur=null};
  for(let k=0;k<=n;k++){const d=k/n*tot;while(i<P.length-1&&cum[i]<d)i++;const w=cum[i]-cum[i-1],f=w>0?(d-cum[i-1])/w:0,x=P[i-1][0]+(P[i][0]-P[i-1][0])*f,y=P[i-1][1]+(P[i][1]-P[i-1][1])*f;let hit='';
    for(const a of W){if(x<a.x0||x>a.x1||y<a.y0||y>a.y1)continue;for(let m=1;m<a.g.length&&!hit;m++){const ax=a.g[m-1][0],ay=a.g[m-1][1],dx=a.g[m][0]-ax,dy=a.g[m][1]-ay,l2=dx*dx+dy*dy,t=l2?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)):0;if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<=8)hit=a.s}if(hit)break}
    if(hit&&cur&&cur.s===hit){cur.b=k;cur.n++}else{end();if(hit)cur={s:hit,a:k,b:k,n:1}}}
  end();return out}
/* put the unpaved stretches into the speed limit list: [end of stretch, limit, surface] */
function splitRuns(runs,surf){if(!surf||!surf.length)return runs;const cuts=[...new Set(runs.map(r=>r[0]).concat(...surf.map(s=>[s[0],s[1]])).map(x=>+x.toFixed(6)))].filter(x=>x>0&&x<=1).sort((a,b)=>a-b);let p=0;const out=[];
  for(const c of cuts){const m=(p+c)/2,r=runs.find(r=>m<=r[0])||runs[runs.length-1],s=surf.find(s=>m>=s[0]&&m<=s[1]),q=s?s[2]:'',l=out[out.length-1];if(l&&l[1]===r[1]&&(l[2]||'')===q)l[0]=c;else out.push(q?[c,r[1],q]:[c,r[1]]);p=c}
  return out}
const cap=run=>run[2]&&SURF[run[2]]?SURF[run[2]][1]:999;
const surfName=k=>SURF[k]?SURF[k][0]:'';
const roughShare=runs=>{let p=0,s=0;for(const r of runs||[]){if(r[2])s+=r[0]-p;p=r[0]}return s};
window.CFW={at,ensure,sun,surface,matchSurface,laneRuns,splitRuns,cap,surfName,roughShare,source,classify,urlFor};
})();
