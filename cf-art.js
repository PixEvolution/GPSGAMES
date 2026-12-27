/* CARPG — Redline Digital. Drawings: cars from the side, cars from above, night light and weather on the map. */
(function(){
/* the paint real cars wear, about as often as they wear it */
const PAINT=[['White','#e4e6e8',24],['Black','#2b2e33',19],['Gray','#7d838b',16],['Silver','#b9bfc6',15],['Blue','#2f5f9e',10],['Red','#b3312c',9],['Green','#3c6b4b',3],['Beige','#c2b08d',2],['Brown','#6e4d38',2]];
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
/* a car keeps its color from the ad to your garage, because both carry the same eoff number */
function paint(o){const s=o.spec||o;let x=hash((o.eoff!=null?String(o.eoff):'')+'|'+s.y+s.make+s.model)*100;for(const p of PAINT){x-=p[2];if(x<0)return p}return PAINT[0]}
function bodyOf(s){if(s.trl)return'trailer';const c=s.cls;return c.includes('Pickup')?'pickup':c.includes('Minivan')?'minivan':c.includes('Van')?'van':c.includes('Sport Utility')||c.includes('Special')?'suv':c.includes('Wagon')?'wagon':c.includes('Two Seaters')?'sports':c.includes('Minicompact')||c.includes('Subcompact')?'coupe':'sedan'}
/* front of the car points right. b: body, w: windows, x: the two wheels, r: wheel size. Old cars are boxier than new ones. */
const SHAPES={
 sedan:{old:{b:'M5 34V23L8 20L33 19L44 8H72L86 19L111 21L115 25V34Z',w:'M38 19L47 10.5H57V19ZM60 19V10.5H71L81 19Z'},now:{b:'M5 34Q3 25 8 20Q22 18 32 17Q46 7 62 7Q78 7 90 18Q108 20 114 26Q116 31 114 34Z',w:'M38 17Q48 10 58 9.6V18ZM61 18V9.6Q74 10 85 18Z'},x:[26,94],r:8.5},
 coupe:{old:{b:'M7 34V24L11 20L32 18L48 9H70L84 20L108 22L112 26V34Z',w:'M39 18.5L50 11.5H69L79 20H39Z'},now:{b:'M7 34Q5 26 11 20Q26 16 40 10Q56 5 70 10Q80 14 88 19Q106 21 112 27Q113 31 112 34Z',w:'M37 18Q50 10 60 9.8Q72 10.5 83 19Z'},x:[27,92],r:8.5},
 sports:{old:{b:'M5 35V26L10 22L38 20L50 12H66L82 22L112 26L116 30V35Z',w:'M44 20.5L52 14.5H65L76 22Z'},now:{b:'M5 35Q3 27 9 22Q28 20 42 14Q58 9 70 14Q82 20 90 22Q110 24 116 31L115 35Z',w:'M44 19.5Q56 12.5 66 14.5Q76 18.5 82 22Z'},x:[25,95],r:9},
 wagon:{old:{b:'M5 34V20L10 8H72L86 19L111 21L115 25V34Z',w:'M11 19L14.5 10.5H33V19ZM36 19V10.5H54V19ZM57 19V10.5H71L81 19Z'},now:{b:'M5 34Q3 24 6 18Q8 8 16 7H62Q78 7 90 18Q108 20 114 26Q116 31 114 34Z',w:'M11 17Q13 10 18 9.6H34V18ZM37 18V9.6H56V18ZM59 18V9.6Q74 10 85 18Z'},x:[26,94],r:8.5},
 suv:{old:{b:'M7 34V7L10 4H74L84 17L109 18L113 21V34Z',w:'M11 16V7.5H33V16ZM36 16V7.5H54V16ZM57 16V7.5H72L79 16Z'},now:{b:'M6 34Q4 20 8 13Q11 4 20 4H64Q76 4 86 15Q106 17 112 23Q114 30 112 34Z',w:'M12 15Q14 7 20 6.6H35V16ZM38 16V6.6H56V16ZM59 16V6.6Q72 7 81 16Z'},x:[27,92],r:9.5},
 pickup:{old:{b:'M3 33V18H50V6L53 4H76L85 17L111 18L115 21V33Z',w:'M55 16V7.5H74L80 16Z'},now:{b:'M3 33V17H48V7Q49 3 54 3H72Q80 4 88 15Q108 16 114 22Q116 29 114 33Z',w:'M53 15V6H63V15ZM66 15V6H71Q77 7 83 15Z'},x:[24,95],r:9.5},
 minivan:{old:{b:'M6 34V9L9 5H72L92 19L111 22L115 26V34Z',w:'M10 17V8H32V17ZM35 17V8H54V17ZM57 17V8H71L84 17Z'},now:{b:'M6 34Q4 16 9 8Q12 4 20 4H62Q80 5 95 18Q110 21 114 27Q115 32 113 34Z',w:'M11 16Q12 8 18 6.8H34V17ZM37 17V6.8H57V17ZM60 17V6.8Q74 7 88 17Z'},x:[26,95],r:8.5},
 van:{old:{b:'M5 34V5L8 2H86L99 17L113 20L116 24V34Z',w:'M70 15V6H84L92 15Z'},now:{b:'M5 34V4Q6 1 10 1H80Q92 2 100 16Q113 19 116 25V34Z',w:'M72 15V5H80Q87 6 93 15Z'},x:[25,95],r:9}};
const shade=(hex,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.substr(i,2),16)*k))).toString(16).padStart(2,'0')).join('');
function side(o,wide){const s=o.spec||o,t=bodyOf(s),W=wide||52,H=Math.round(W*.4);
  const wheel=(x,r)=>'<circle cx="'+x+'" cy="35" r="'+r+'" fill="#15161a" stroke="#000" stroke-width=".6"/><circle cx="'+x+'" cy="35" r="'+(r*.56).toFixed(1)+'" fill="#a9aeb5"/><circle cx="'+x+'" cy="35" r="'+(r*.2).toFixed(1)+'" fill="#4a4e55"/>';
  const open='<svg class="cfcar" viewBox="0 0 120 48" width="'+W+'" height="'+H+'" aria-hidden="true"><ellipse cx="60" cy="44.5" rx="54" ry="2.5" fill="#000" opacity=".35"/>';
  if(t==='trailer')return open+'<path d="M6 26H92L116 31V34H92L88 31H6Z" fill="#6d737b" stroke="#22252a"/><path d="M12 26L17 21H23V26Z" fill="#4a4e55"/>'+wheel(40,7)+wheel(56,7)+'</svg>';
  const S=SHAPES[t],g=s.y<1997?S.old:S.now,c=paint(o)[1];
  return open+'<path d="'+g.b+'" fill="'+c+'" stroke="'+shade(c,.45)+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M6 '+(t==='pickup'?'28':'29')+'H114V34H6Z" fill="'+shade(c,.62)+'" opacity=".55"/><path d="'+g.w+'" fill="#26333f" stroke="#10161c" stroke-width=".6"/><path d="M108 '+(t==='sports'?27:23)+'h5.5v3.5h-6z" fill="#fff3c4"/><path d="M5 '+(t==='sports'?27:23)+'h3.4v4.6H5z" fill="#c22b22"/>'+wheel(S.x[0],S.r)+wheel(S.x[1],S.r)+'</svg>'}
/* from above, for the map. Points north at 0 degrees. */
function top(kind,color,deg,braking,lights){const long=kind==='tow'||kind==='van'?46:kind==='pickup'||kind==='suv'?42:39,w=kind==='tow'?20:18,c=color||'#b9bfc6',h=long,x=(48-w)/2,y=(60-h)/2;
  let b='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+c+'" stroke="#0a0a0a" stroke-width="1.4"/>';
  if(kind==='pickup'||kind==='tow')b+='<rect x="'+(x+2)+'" y="'+(y+10)+'" width="'+(w-4)+'" height="11" rx="2.5" fill="#1c262e"/><rect x="'+(x+2)+'" y="'+(y+23)+'" width="'+(w-4)+'" height="'+(h-26)+'" rx="1.5" fill="'+shade(c,.55)+'"/>';
  else b+='<path d="M'+(x+2)+' '+(y+13)+'Q24 '+(y+8)+' '+(x+w-2)+' '+(y+13)+'L'+(x+w-3.5)+' '+(y+18)+'H'+(x+3.5)+'Z" fill="#1c262e"/><path d="M'+(x+3.5)+' '+(y+h-10)+'H'+(x+w-3.5)+'L'+(x+w-2.5)+' '+(y+h-5.5)+'H'+(x+2.5)+'Z" fill="#1c262e"/>';
  if(kind==='taxi')b+='<rect x="20" y="'+(y+21)+'" width="8" height="4" rx="1" fill="#111"/>';if(kind==='cop')b+='<rect x="17.5" y="'+(y+20)+'" width="6.5" height="4" fill="#e03131"/><rect x="24" y="'+(y+20)+'" width="6.5" height="4" fill="#3b82f6"/>';
  b+='<rect x="'+(x+1)+'" y="'+(y+h-2)+'" width="4" height="2.4" fill="'+(braking?'#ff3322':'#7c1b16')+'"/><rect x="'+(x+w-5)+'" y="'+(y+h-2)+'" width="4" height="2.4" fill="'+(braking?'#ff3322':'#7c1b16')+'"/>';
  const beam=lights?'<path d="M19 '+(y+1)+'L8 -14H40L29 '+(y+1)+'Z" fill="#fff2b0" opacity=".35"/>':'';
  return'<svg viewBox="0 0 48 60" width="34" height="42" style="position:absolute;left:-17px;top:-21px;overflow:visible;transform:rotate('+Math.round(deg||0)+'deg)">'+beam+b+'</svg>'}

/* ---------- light and weather over the map ---------- */
let cv,cx,parts=[],state={k:'clear',on:false,storm:0},last=0,raf=0;
const calm=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function sky(alt){const p=document.querySelector('#map .leaflet-tile-pane');if(!p)return;const d=Math.max(0,Math.min(1,(alt+8)/14));p.style.filter=d>=.99?'':'brightness('+(.42+.58*d).toFixed(2)+') saturate('+(.6+.4*d).toFixed(2)+')'}
function weatherOn(k,visible,storm){state={k,on:visible,storm};if(!cv){cv=document.createElement('canvas');cv.id='wxcv';cv.style.cssText='position:fixed;pointer-events:none;z-index:600;left:0;right:0;top:44px;display:none';const m=document.getElementById('map');m.parentNode.insertBefore(cv,m.nextSibling);cx=cv.getContext('2d')}
  const show=visible&&['rain','hrain','snow','hsnow','fog'].includes(k);cv.style.display=show?'block':'none';if(!show){cancelAnimationFrame(raf);raf=0;return}
  const m=document.getElementById('map').getBoundingClientRect();if(cv.width!==Math.round(m.width)||cv.height!==Math.round(m.height)){cv.width=Math.round(m.width);cv.height=Math.round(m.height);cv.style.width=m.width+'px';cv.style.height=m.height+'px';parts=[]}
  if(!raf)raf=requestAnimationFrame(draw)}
function draw(t){if(!state.on||document.hidden){raf=0;return}const still=calm();if(!still)raf=requestAnimationFrame(draw);else raf=0;if(t-last<33&&!still)return;last=t;const W=cv.width,H=cv.height,k=state.k,sn=k==='snow'||k==='hsnow';cx.clearRect(0,0,W,H);
  if(k==='fog'){cx.fillStyle='rgba(200,206,212,.42)';cx.fillRect(0,0,W,H);return}
  const n=k==='hrain'?150:k==='rain'?70:k==='hsnow'?160:80;while(parts.length<n)parts.push([Math.random()*W,Math.random()*H,.6+Math.random()*.8]);parts.length=n;
  cx.fillStyle=sn?'rgba(225,232,240,.10)':'rgba(40,55,75,.16)';cx.fillRect(0,0,W,H);
  if(sn){cx.fillStyle='rgba(255,255,255,.92)';cx.strokeStyle='rgba(70,90,115,.35)';cx.lineWidth=.6;for(const p of parts){cx.beginPath();cx.arc(p[0],p[1],1.7*p[2],0,7);cx.fill();cx.stroke();p[1]+=1.9*p[2];p[0]+=Math.sin((p[1]+p[2]*90)/26)*.6;if(p[1]>H){p[1]=-4;p[0]=Math.random()*W}}}
  else{cx.strokeStyle='rgba(95,130,170,.6)';cx.lineWidth=1.1;cx.beginPath();for(const p of parts){cx.moveTo(p[0],p[1]);cx.lineTo(p[0]-2.5,p[1]+13*p[2]);p[1]+=21*p[2];p[0]-=4;if(p[1]>H||p[0]<-5){p[1]=-14;p[0]=Math.random()*(W+40)}}cx.stroke()}}
window.CFA={paint:o=>paint(o),side,top,bodyOf,sky,weather:weatherOn};
})();
