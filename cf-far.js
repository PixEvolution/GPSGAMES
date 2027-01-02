/* CARPG — Redline Digital. The city in the distance: every real building that is too far away to be built in detail stands there as a plain block
   with rows of windows, in its own size and color, until you come near and the real one takes its place. One draw call for all of them.
   cf-3d.js calls draw(). Without this file the land behind the last street is empty. */
(function(){
const V=()=>window.CF3D,SC=()=>window.CFSCENE,hs=(a,b)=>SC().hash(a,b);
let scene=null,m=null,at=-1e9,px=1e9,pz=1e9,ori='',seen=-1,U={nt:{value:0}},list=[],lk='';
function make(T,n){const g=new T.BoxGeometry(2,1,2);g.translate(0,.5,0);
  const M=new T.MeshLambertMaterial({color:0xffffff});
  M.onBeforeCompile=q=>{q.uniforms.nt=U.nt;q.vertexShader='varying vec3 fL;varying float fS;flat varying float fU;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));fL=vec3(abs(normal.x)>.5?position.z*sz.z:position.x*sz.x,position.y*sz.y,sz.y);fU=normal.y;fS=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);');
    q.fragmentShader='uniform float nt;varying vec3 fL;varying float fS;flat varying float fU;float fh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 gl=vec3(0.);if(fU>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.2,.2),.6);else{float W=fL.z>19.?2.2:3.2;vec2 c=vec2(fL.x/W,(fL.y-.6)/3.3),f=fract(c),k=floor(c);float d=max(fwidth(c.x),fwidth(c.y)),on=step(.2,f.x)*step(f.x,.82)*step(.3,f.y)*step(f.y,.84)*step(0.,c.y)*step(fL.y,fL.z-.5);on=mix(on,.34,smoothstep(.25,.9,d));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.13,.16),on*.8);float r=fh(k+fS*91.);gl=mix(vec3(1.,.78,.45),vec3(.85,.92,1.),step(.8,fract(r*9.)))*on*mix(step(.66,r),.34,smoothstep(.25,.9,d))*nt*.62;}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl;')};
  m=new T.InstancedMesh(g,M,n);m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.count=0;scene.add(m)}
/* the land out there gets its real streets, fields, woods and water, painted small, one map square per picture */
let gm=null,todo=[],cv=null,gk='';
function land(ts,w){const f=w.G.far;if(!f||!f.userData.at)return;const B=SC(),T=V().dbg().T,E=B.env(),O=w.O,low=V().port.low(),[X0,Z0,S]=f.userData.at,N=V().port.wide()?2048:low>1?512:1024;
  if(f!==gm||gk!==E.key){gm=f;gk=E.key;const r=S/O.M;todo=[];for(let Y=Math.floor(O.y+Z0/O.M);Y<=Math.floor(O.y+Z0/O.M+r);Y++)for(let X=Math.floor(O.x+X0/O.M);X<=Math.floor(O.x+X0/O.M+r);X++)todo.push([X,Y,Math.hypot(X+.5-O.x-(X0+S/2)/O.M,Y+.5-O.y-(Z0+S/2)/O.M)]);todo.sort((a,b)=>a[2]-b[2]);
    if(!f.material.map){cv=document.createElement('canvas');cv.width=cv.height=N;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=V().port.wide()?4:1;f.material.map=t;f.material.color.set('#fff');f.material.needsUpdate=true}
    const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle=B.ground('field');x.fillRect(0,0,N,N);f.material.map.needsUpdate=true;land.at=ts}
  if(land.snd){const q=land.snd;land.snd=0;if(f.material.map===q[0])V().port.patch(...q);return}
  if(!todo.length||ts-(land.at||0)<(w.G.left?700:120))return;land.at=ts;const q=todo.find(q=>B.peek(q[0],q[1]));if(!q)return;todo.splice(todo.indexOf(q),1);const d=B.peek(q[0],q[1]),x=cv.getContext('2d'),k=N/S,M=O.M;
  x.setTransform(k*M,0,0,k*M,((q[0]-O.x)*M-X0)*k,((q[1]-O.y)*M-Z0)*k);x.save();x.beginPath();x.rect(0,0,1,1);x.clip();x.fillStyle=B.ground(d.dense?'pave':'yard');x.fillRect(0,0,1,1);
  const poly=(g,c)=>{x.fillStyle=c;x.beginPath();for(const r of g){for(let i=0;i<r.length;i+=2)i?x.lineTo(r[i],r[i+1]):x.moveTo(r[i],r[i+1]);x.closePath()}x.fill('evenodd')};
  for(const f of d.land)try{poly(f.g,f.k==='crop'&&window.CFGROW&&!E.snow&&CFGROW.tone(f,d)||B.ground(f.k))}catch(e){}
  for(const f of d.water)if(f.t===3)poly(f.g,E.dark?'#1d2b33':'#3d5a66');
  x.lineJoin=x.lineCap='round';for(const f of d.road){const c=f.p.k;if(f.p.tn||c==='rail'||c==='foot')continue;x.strokeStyle=E.snow?'#8d9196':f.p.k==='dirt'||f.p.c==='track'?'#8d7a5c':'#54565a';x.lineWidth=Math.max(f.p.w||6,3.6)/d.M;x.beginPath();for(const r of f.g){for(let i=0;i<r.length;i+=2)i?x.lineTo(r[i],r[i+1]):x.moveTo(r[i],r[i+1])}x.stroke()}
  for(const f of d.build)poly(f.g,'#77736c');
  x.restore();const t=gm.material.map,P=V().port.patch;if(!P){t.needsUpdate=true;return}const a=((q[0]-O.x)*M-X0)*k,b=((q[1]-O.y)*M-Z0)*k,x0=Math.max(0,Math.floor(a)),y0=Math.max(0,Math.floor(b)),x1=Math.min(N,Math.ceil(a+k*M)),y1=Math.min(N,Math.ceil(b+k*M));/* painted now, sent in the next picture */if(x1>x0&&y1>y0)land.snd=[t,x0,y0,x1-x0,y1-y0]}
function draw(ts,x,z,w){try{land(ts,w)}catch(e){window.CFFARERR=e;gm=w.G.far}const d=V(),B=SC(),T=d.dbg().T,low=d.port.low(),pc=d.port.wide(),N=pc?2600:[1100,700,350,0][low],E=B.env();
  if(scene!==w.scene||lk!==N){if(m&&scene)scene.remove(m);scene=w.scene;m=null;lk=N;at=-1e9}
  if(!N){return}if(!m)make(T,N);U.nt.value=E.dark?(E.hour>=23||E.hour<5?.55:1):0;
  const O=w.O,o=O.x+','+O.y,far=pc?1900:1300;
  /* only when something changed: you moved on, or more of the real city is there */
  const real=w.G.obj.size*1000+w.G.left;if(ts-at<900||(o===ori&&Math.hypot(x-px,z-pz)<25&&real===seen))return;
  if(o!==ori||Math.hypot(x-px,z-pz)>120||!list.length){list=[];const R=far/O.M;let wait=0;for(let Y=Math.floor(O.y+z/O.M-R);Y<=Math.floor(O.y+z/O.M+R);Y++)for(let X=Math.floor(O.x+x/O.M-R);X<=Math.floor(O.x+x/O.M+R);X++){const q=pc&&!w.G.left?(B.get(X,Y)||{}).d:B.peek(X,Y);if(!q||!q.build){wait++;continue}const s=O.M/q.M,ox=(X-O.x)*O.M,oz=(Y-O.y)*O.M;
      for(const f of q.build){const h=B.wallH(f,q.M);if(h<5.5)continue;const b=B.box(f,q.M),a=ox+b.cx*s,c=oz+b.cy*s,D=Math.hypot(a-x,c-z);if(D>far||D<90)continue;list.push([D/Math.sqrt(h*Math.max(b.w,6)),f,q,a,c,h,b,s])}}
    list.sort((a,b)=>a[0]-b[0]);px=x;pz=z;if(wait)px=1e9}
  at=ts;ori=o;seen=real;const _m=new T.Matrix4(),e=m.instanceMatrix.array,C=new T.Color();let n=0;
  const S=128;for(const[,f,q,a,c,h,b,s]of list){if(n>=N)break;const k=w.G.obj.get(Math.floor(a/S)+','+Math.floor(c/S));if(k&&k.m&&k.m.visible)continue;
    const y=d.port.H(a,c),fill=Math.sqrt(Math.max(.4,Math.min(1,b.ar/(4*b.w*b.h)))),W=b.w*s*fill,L=b.h*s*fill,u=Math.cos(b.a),v=Math.sin(b.a),i=n*16;
    e.set([u*W,0,v*W,0,0,h+3,0,0,-v*L,0,u*L,0,a,y-3,c,1],i);let t=b.col;if(!t){try{C.set(B.sheet(f,q.M).wall)}catch(e){C.set('#9a948a')}t=b.col=[C.r,C.g,C.b]}C.setRGB(t[0],t[1],t[2]);m.setColorAt(n,C);n++}
  m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
window.CFFAR={draw,n:()=>m?m.count:0};
})();
