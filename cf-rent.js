/* CARPG — Redline Digital. Real local rents.
   rents.bin holds the median rent, utilities included, around every ZIP code area in the US for 0 to 4 bedrooms.
   Source: U.S. Census Bureau, American Community Survey, public domain. Built by tools/rents.py, about once a year.
   It is only loaded when you look for a place. Without it, or outside the US, CARPG works out a rent from the state. */
(function(){
let D=null,V=null,H=null,p=null;const R=13;
function read(b){const u=new Uint8Array(b),i=u.indexOf(10);if(i<2)return false;const h=JSON.parse(new TextDecoder().decode(u.subarray(0,i)));if(!(h.n>0)||u.length<i+1+h.n*R)return false;H=h;D=u;V=new DataView(b,i+1);return true}
async function load(){if(D)return true;if(p)return p;p=(async()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch('rents.bin',{signal:c.signal});return r.ok&&read(await r.arrayBuffer())}catch(e){return false}finally{clearTimeout(t)}})();const ok=await p;p=null;return ok}
/* the ZIP code area a spot is most likely in: near its middle, compared with how big it is */
function at(lat,lng){if(!D)return null;const la=x=>15+V.getUint16(x*R,true)*60/65535,kx=111.32*Math.cos(lat*Math.PI/180);
  /* rows go from south to north, so jump to the right band first */
  const seek=v=>{let a=0,b=H.n;while(a<b){const m=a+b>>1;if(la(m)<v)a=m+1;else b=m}return a};let best=null,bd=1e9;
  for(let i=seek(lat-.6),z=seek(lat+.6);i<z;i++){const y=(la(i)-lat)*111.32,x=(-180+V.getUint16(i*R+2,true)*120/65535-lng)*kx,km=V.getUint8(i*R+4)/4,d=Math.hypot(x,y);if(d>60+km)continue;const s=d/(km+.4);if(s<bd){bd=s;best=i}}
  if(best==null)return null;const o=best*R;return{s:bd,r:[0,1,2,3,4].map(k=>150*Math.exp(V.getUint8(o+7+k)/75)),c:H.c[V.getUint16(o+5,true)],y:H.y}}
window.CFRENT={load,at,ready:()=>!!D};
})();
