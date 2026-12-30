/* CARPG — Redline Digital. The old look for everything around the 3D view: letters made of dots, square buttons with a lit edge, and every
   icon, car picture and map square drawn with few big dots and few colors, about as many as a 1996 console put on a TV.
   It only changes how things look. The menus and buttons always look like this; PS1, PS2 or Sharp is only for the 3D world. If this file is missing, the page is plain.
   Letters: CF Pixel, made from Jersey 10 (c) The Soft Type Project Authors, SIL Open Font License, see fonts/OFL.txt */
(function(){
const DOT=1.5,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),want=()=>true,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
let on=false,ob=null;
/* 32 steps for each color, and a dot pattern between them */
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function few(c){const x=c.getContext('2d'),w=c.width,h=c.height,I=x.getImageData(0,0,w,h),d=I.data;for(let y=0;y<h;y++)for(let i=0;i<w;i++){const k=(y*w+i)*4,t=BY[(y&3)*4+(i&3)]/16-.47;for(let j=0;j<3;j++)d[k+j]=cl(Math.round(d[k+j]/255*21+t)/21*255,0,255);d[k+3]=d[k+3]>104?255:0}x.putImageData(I,0,0);return c}
/* ---------- letters, colors and edges ---------- */
/* a strip that goes from light to dark in dots, for the top of a card */
function strip(a,b,H){const c=mk(4,H),x=c.getContext('2d');for(let y=0;y<H;y++)for(let i=0;i<4;i++){const t=y/H*4,f=Math.floor(t),q=(t-f)>BY[(y&3)*4+i]/16?f+1:f,m=q/4;x.fillStyle='rgb('+a.map((v,j)=>Math.round(v+(b[j]-v)*m)).join()+')';x.fillRect(i,y,1,1)}return'url('+c.toDataURL()+')'}
const RING='polygon(32% 0,68% 0,68% 4%,80% 4%,80% 10%,90% 10%,90% 20%,96% 20%,96% 32%,100% 32%,100% 68%,96% 68%,96% 80%,90% 80%,90% 90%,80% 90%,80% 96%,68% 96%,68% 100%,32% 100%,32% 96%,20% 96%,20% 90%,10% 90%,10% 80%,4% 80%,4% 68%,0 68%,0 32%,4% 32%,4% 20%,10% 20%,10% 10%,20% 10%,20% 4%,32% 4%)';
function css(){const B='body.px1 ',up='inset 2px 2px 0 rgba(255,255,255,.3),inset -2px -2px 0 rgba(0,0,0,.5)!important',dn='inset 2px 2px 0 rgba(0,0,0,.5),inset -2px -2px 0 rgba(255,255,255,.22)!important',s=document.createElement('style');s.id='cfpx';
 s.textContent=`@font-face{font-family:"CF Pixel";src:url(fonts/cf-pixel.woff2) format("woff2");font-display:swap}@font-face{font-family:"CF Pixel";src:url(fonts/cf-pixel-ext.woff2) format("woff2");font-display:swap;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113}
${B}{--bg:#0b0d18;--card:#1a1e33;--line:#3a4164;--dim:#a6aec8}
${B}*{font-family:"CF Pixel",system-ui,sans-serif!important;font-synthesis:none;font-weight:400!important;letter-spacing:.2px;border-radius:0!important;box-shadow:none!important;text-shadow:none!important;-webkit-font-smoothing:none}
${B}canvas,${B}img,${B}.leaflet-tile{image-rendering:pixelated}${B}svg{shape-rendering:crispEdges}
${B}canvas.px{display:inline-block;flex:none}
${B}canvas.pe{width:1.2em;height:1.2em;vertical-align:-.25em;margin:0 .5px}
${B}#panel{background:#0b0d18 var(--p1) 0 0/6px 192px repeat-x}
${B}.card{background:#14172a var(--p2) 0 0/6px 96px repeat-x!important;border:2px solid #05060c;box-shadow:inset 2px 2px 0 #474f7a,inset -2px -2px 0 #0a0c17!important}
${B}.card .card,${B}.sub,${B}.say,${B}.msg{background:#0d1020!important;border:0;box-shadow:${dn}}
${B}.msg.me{background:#4a1f2a!important}
${B}#top,${B}#nav{background:#14172a var(--p3) 0 0/6px 60px repeat-x;border-color:#05060c}
${B}#nav{box-shadow:inset 0 2px 0 #474f7a!important}${B}#nav button.on{background:rgba(255,90,71,.16);box-shadow:inset 0 2px 0 #ff5a47!important}
${B}button.b,${B}.chip,${B}#mapbtns button,${B}#ffb,${B}#cfub,${B}#ckb,${B}#cfu button:not(.sw),${B}.cfu .ch button{box-shadow:${up}}
${B}button.b:active,${B}.chip:active,${B}.chip.on,${B}#mapbtns button:active,${B}#mapbtns button.on,${B}.cfu .ch button.on{box-shadow:${dn};transform:none}
${B}button.b{background:#d8402f}${B}button.b.g{background:#343b5c}${B}.chip,${B}#mapbtns button{background:#262b48}${B}.chip.on{background:#d8402f}${B}#cfub,${B}#ckb{background:#262b48}${B}#mapbtns button,${B}.chip{border-color:#05060c}
${B}input,${B}select,${B}textarea{background:#080a14!important;border:2px solid #05060c;box-shadow:${dn}}
${B}#modal{background:rgba(2,3,10,.74)}${B}#modal .box,${B}#cfu,${B}#ckp,${B}#toast div{background:#14172a var(--p2) 0 0/6px 96px repeat-x!important;border:2px solid #05060c;box-shadow:inset 2px 2px 0 #5a638f,inset -2px -2px 0 #0a0c17!important}
${B}.bar{height:9px;background:#080a14;box-shadow:${dn}}${B}.pin{background:#14172a;box-shadow:${up}}
${B}#ply .st,${B}#ply .st i,${B}#cfdo .go,${B}.cfu .sw i:after,${B}#ply .sl i,${B}.you{clip-path:${RING}}${B}#cfdo .go{box-shadow:none!important;background-image:linear-gradient(rgba(255,255,255,.22) 0 14%,transparent 14% 82%,rgba(0,0,0,.28) 82%)!important}${B}.cfu .sw i:after{border-radius:0}${B}.you{clip-path:none}
${B}#ply .pd,${B}#ply .fw,${B}#ply .gr,${B}#ply .sl{border-color:#05060c;box-shadow:inset 2px 2px 0 rgba(255,255,255,.4),inset -2px -2px 0 rgba(0,0,0,.5)!important}
${B}#ply .tx,${B}#ply .tx *{text-shadow:1.5px 1.5px 0 #000,-1px 0 0 #000,0 -1px 0 #000!important}${B}#ply .sy{background:#14172a}
${B}h2{font-size:24px;letter-spacing:.2px}${B}h3{color:#ffb04a;font-size:14px;letter-spacing:.6px}
${B}.leaflet-control-attribution,${B}.leaflet-control-attribution *{font-size:11px}`;
 document.head.appendChild(s);const r=document.documentElement.style;r.setProperty('--p1',strip([26,30,56],[11,13,24],128));r.setProperty('--p2',strip([40,46,78],[20,23,42],64));r.setProperty('--p3',strip([42,48,80],[20,23,42],40))}
/* ---------- small pictures ---------- */
const EMO=(()=>{try{return new RegExp('(?:[\\u{1F1E6}-\\u{1F1FF}]{2}|(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)[\\u{1F3FB}-\\u{1F3FF}]?(?:\\u200d\\p{Extended_Pictographic}\\uFE0F?)*)','gu')}catch(e){return null}})(),EC=new Map();
function emoji(t,px){const n=cl(Math.round(px*1.2/DOT),11,40),k=t+n;let c=EC.get(k);if(!c){const S=n*6,b=mk(S,S),y=b.getContext('2d');y.font=Math.round(S*.8)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';y.textAlign='center';y.textBaseline='middle';y.fillStyle='#e8ebf5';y.fillText(t,S/2,S*.54);c=mk(n,n);const x=c.getContext('2d');x.imageSmoothingQuality='high';/* half, and half again: a clean small picture */let a=b,w=S;while(w>n*2){const h=mk(w/2,w/2);h.getContext('2d').drawImage(a,0,0,h.width,h.height);a=h;w=h.width}x.drawImage(a,0,0,n,n);few(c);EC.set(k,c)}
  const o=mk(n,n);o.getContext('2d').drawImage(c,0,0);o.className='px pe';o.textContent=t;return o}
function words(n){const s=n.data;EMO.lastIndex=0;if(!EMO.test(s))return;const p=n.parentElement;if(!p||p.closest('svg,canvas,select,textarea,style,script'))return;const px=parseFloat(getComputedStyle(p).fontSize)||14,f=document.createDocumentFragment();let i=0;EMO.lastIndex=0;for(let m;m=EMO.exec(s);){if(m.index>i)f.append(s.slice(i,m.index));f.append(emoji(m[0],px));i=m.index+m[0].length}if(i<s.length)f.append(s.slice(i));n.replaceWith(f)}
/* a drawing (svg) becomes a small picture. First time it is a moment later, after that at once */
const SV=new Map(),wait=new Set();
const shared=s=>{let o='',seen={};const go=t=>{for(const m of t.matchAll(/url\((?:&quot;|["'])?#([\w-]+)|href="#([\w-]+)"/g)){const id=m[1]||m[2];if(seen[id])continue;seen[id]=1;if(s.includes('id="'+id+'"'))continue;const e=document.getElementById(id);if(e){const h=e.outerHTML;o+=h;go(h)}}};go(s);return o};
const DASH='.nd{}.lp{opacity:.1}.lp[data-on="1"],.lp[data-on="2"]{opacity:1}.off .lp,.off text{opacity:.08}';
const ink=g=>'color:'+g.color+';fill:'+g.fill+';stroke:'+g.stroke+';stroke-width:'+g.strokeWidth+';stroke-linecap:'+g.strokeLinecap+';stroke-linejoin:'+g.strokeLinejoin+';font-family:Arial,sans-serif';
function pic(v,w,h,cb,ik){const base=ik||ink(getComputedStyle(v)),live=v.classList.contains('cfdash'),key=w+'x'+h+base+v.innerHTML,hit=SV.get(key);if(hit){if(hit.c)cb(hit.c);else hit.q.push(cb);return}
  const e={q:[cb]};SV.set(key,e);if(SV.size>260)SV.delete(SV.keys().next().value);const W=cl(Math.round(w/(v.querySelector('text')?1:DOT)),8,560),H=Math.max(8,Math.round(W*h/w)),q=v.cloneNode(true);q.removeAttribute('class');q.setAttribute('xmlns','http://www.w3.org/2000/svg');q.setAttribute('width',W*2);q.setAttribute('height',H*2);q.setAttribute('style',base);if(live)q.setAttribute('class',v.getAttribute('class'));let s=new XMLSerializer().serializeToString(q);const d=shared(s);s=s.replace(/>/,'>'+(live?'<style>'+DASH+'</style>':'')+(d?'<defs>'+d+'</defs>':''));
  const im=new Image();im.onload=()=>{const b=mk(W*2,H*2);b.getContext('2d').drawImage(im,0,0,W*2,H*2);const c=mk(W,H),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,W,H);try{few(c)}catch(_){}e.c=c;for(const f of e.q)f(c);e.q=[]};im.onerror=()=>{e.q=[];SV.delete(key)};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}
const size=v=>{const g=getComputedStyle(v);return[parseFloat(g.width)||0,parseFloat(g.height)||0]};
/* look at all of them first and change them after: going back and forth would make the page lay itself out again for each one */
const meas=v=>{const g=getComputedStyle(v);return{w:parseFloat(g.width)||0,h:parseFloat(g.height)||0,ik:ink(g),pw:v.parentElement.clientWidth,bl:g.display==='block'}},many=l=>{const m=l.map(v=>v._px||!v.isConnected?null:meas(v));l.forEach((v,i)=>m[i]&&draw(v,m[i]))};
function draw(v,Z){if(v._px||!v.isConnected)return;if(v.parentElement.closest('svg,.leaflet-overlay-pane,#cfdefs')||v.id==='wsh'){v._px=1;return}Z=Z||meas(v);const{w,h}=Z;if(w<4||h<4){wait.add(v);return}wait.delete(v);v._px=1;
  if(v.closest('.cfdash,#mapbtns,#nav')){dash(v);return}/* others hold on to this one and turn it: only what is in it changes */const keep=v.closest('#ply .wh');if(!keep&&(v.id||v.querySelector('[onclick]')||[...v.querySelectorAll('[id]')].some(e=>!e.closest('defs')&&!/Gradient|pattern|clipPath|filter|mask/i.test(e.tagName)))){/* you can press things in this one, like the garage: it stays, unseen, and the picture lies over it */dash(v);return}
  pic(v,w,h,c=>{if(!v.isConnected||!on)return;if(keep){v.style.background='url('+c.toDataURL()+') 0 0/100% 100%';v.style.imageRendering='pixelated';for(const e of v.children)e.style.opacity=0;return}
    const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);for(const a of v.attributes)if(!/^(viewBox|xmlns|width|height|fill|stroke|preserveAspectRatio)/.test(a.name))o.setAttribute(a.name,a.value);if(!o.hasAttribute('role'))o.setAttribute('aria-hidden','true');o.classList.add('px');const pw=Z.pw,s=o.style;if(!(v.style.width||'').includes('%')||w<pw*.5){s.width=w+'px';if(s.position!=='absolute')s.maxWidth='100%'}else s.width=v.style.width;s.aspectRatio=c.width+'/'+c.height;s.height='auto';if(v.classList.contains('cfhero'))s.width='100%';if(Z.bl)s.display='block';v.replaceWith(o)},Z.ik)}
/* gauges move, so they are painted again a few times a second, like the old ones */
const live=new Set();function dash(v){v.style.opacity=0;const p=v.parentElement;if(getComputedStyle(p).position==='static')p.style.position='relative';const c=mk(8,8);c.className='px';c.style.cssText='position:absolute;pointer-events:none';v.after(c);live.add({v,c,k:''})}
function gauges(){for(const q of live){if(!q.v.isConnected||!on){q.c.remove();q.v.style.opacity='';q.v._px=0;live.delete(q);continue}const k=q.v.innerHTML+q.v.getAttribute('class')+getComputedStyle(q.v).color;const r=q.v.getBoundingClientRect(),b=q.v.parentElement.getBoundingClientRect(),[w,h]=size(q.v);if(w<4||r.width<4)continue;const Z=window.CFZOOM||1,at=((r.left-b.left)/Z-q.v.parentElement.clientLeft).toFixed(1)+'px '+((r.top-b.top)/Z-q.v.parentElement.clientTop).toFixed(1)+'px '+w;if(at!==q.at){q.at=at;[q.c.style.left,q.c.style.top]=at.split(' ')}if(k+w===q.k)continue;q.k=k+w;q.c.style.width=w+'px';q.c.style.height=h+'px';pic(q.v,w,h,c=>{q.c.width=c.width;q.c.height=c.height;q.c.getContext('2d').drawImage(c,0,0)})}}
function scan(n){if(n.nodeType===3){words(n);return}if(n.nodeType!==1||/^(CANVAS|STYLE|SCRIPT|SELECT|TEXTAREA)$/.test(n.tagName))return;if(n.tagName==='svg'){draw(n);return}if(n.ownerSVGElement)return;
  if(EMO){const w=document.createTreeWalker(n,4),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(words)}many([...n.querySelectorAll('svg')])}
/* ---------- on and off ---------- */
function set(){const v=want();if(v===on)return;on=v;document.body.classList.toggle('px1',v);if(v){if(!document.getElementById('cfpx'))css();if(!ob)ob=new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')words(m.target);else for(const n of m.addedNodes)if(n.isConnected)scan(n)}});ob.observe(document.body,{childList:true,subtree:true,characterData:true});if(document.fonts&&document.fonts.load)document.fonts.load('14px "CF Pixel"').then(()=>{if(on&&window.CFSCENE&&CFSCENE.look)CFSCENE.look()},()=>{});scan(document.body)}else{if(ob)ob.disconnect();gauges();document.querySelectorAll('canvas.pe').forEach(c=>c.replaceWith(c.textContent));try{if(typeof render==='function')render()}catch(e){}}
  if(window.CFSCENE&&CFSCENE.look)CFSCENE.look()}
function start(){set();setInterval(()=>{if(!on)return;for(const v of wait)if(v.isConnected)draw(v);else wait.delete(v);gauges()},260)}
window.CFRETRO={set,on:()=>on,font:()=>on?'"CF Pixel",':'',dot:DOT,few,pic};
if(document.body)start();else addEventListener('DOMContentLoaded',start);
})();
