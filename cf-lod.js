/* CARPG — Redline Digital. Less work for the graphics chip, without a difference you can see:
   thin()  a rougher copy of a shape for things far away: points in the same small box become one point
   part()  strips and slats that are thinner than a dot from a block away go into their own mesh, which is only drawn up close
   send()  a list that did not change since the last picture is not sent again, and a list that did is sent only as far as it is used */
(()=>{
/* keep: names of the values that must be the same before two points may become one (joints, patches of cloth). nq: how finely directions count */
function thin(T,g,cell,keep,nq){const at=g.attributes,P=at.position,N=at.normal,n=P.count,ix=g.index?g.index.array:null,m=new Map(),rep=[],sum=[],id=new Int32Array(n);nq=nq||1;
  for(let i=0;i<n;i++){let k=Math.round(P.getX(i)/cell)+','+Math.round(P.getY(i)/cell)+','+Math.round(P.getZ(i)/cell);if(N&&nq)k+='|'+Math.round(N.getX(i)*nq)+Math.round(N.getY(i)*nq)+Math.round(N.getZ(i)*nq);for(const[a,z]of keep||[]){const q=at[a];if(q)for(let e=0;e<q.itemSize;e++)k+='|'+Math.round(q.array[i*q.itemSize+e]*z)}
    let r=m.get(k);if(r==null){r=rep.length;m.set(k,r);rep.push(i);sum.push([0,0,0,0])}const s=sum[r];s[0]+=P.getX(i);s[1]+=P.getY(i);s[2]+=P.getZ(i);s[3]++;id[i]=r}
  const M=new Map(),out=[],c=ix?ix.length:n,V=i=>{const s=sum[i];return[s[0]/s[3],s[1]/s[3],s[2]/s[3]]},pk=i=>{const p=V(i),k=p.map(v=>Math.round(v/cell*2)).join();let q=M.get(k);if(q==null)M.set(k,q=M.size);return q},seen=new Set();
  for(let i=0;i<c;i+=3){const t=[0,1,2].map(j=>id[ix?ix[i+j]:i+j]),q=t.map(pk);if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue;const s=t.slice().sort((a,b)=>a-b).join();if(seen.has(s))continue;seen.add(s);out.push(...t)}
  const o=new T.BufferGeometry();for(const k in at){const a=at[k];if(a.isInstancedBufferAttribute)continue;const S=a.itemSize,d=new a.array.constructor(rep.length*S);rep.forEach((r,i)=>{for(let e=0;e<S;e++)d[i*S+e]=k==='position'?V(i)[e]:a.array[r*S+e]});o.setAttribute(k,new T.BufferAttribute(d,S,a.normalized))}
  o.setIndex(out);return o}
/* b: a list of triangles like Buf in cf-3d.js, d: how thick counts as thin, in meters. Takes the thin ones out of b and gives them back in a new one like it */
/* keep: [[from, to, ...]] pieces that stay together, in order (cf-loose.js needs to find them again). Their new places are written back */
function part(b,z,d,keep){let ki=0,K0=keep&&keep[0];const p=b.p,K=[['p',3],['n',3],['c',3],['u',2]].map(k=>[b[k[0]],z[k[0]],k[1]]),n=p.length/9;let w=0;
  for(let t=0;t<n;t++){while(K0&&t*3>=K0[2]){K0[2]=w*3;K0=keep[++ki]}const held=K0&&t*3>=K0[1];if(held&&t*3===K0[1])K0[3]=w*3;const i=t*9,ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2],x=ay*bz-az*by,y=az*bx-ax*bz,q=ax*by-ay*bx,l=Math.max(ax*ax+ay*ay+az*az,bx*bx+by*by+bz*bz,(ax-bx)**2+(ay-by)**2+(az-bz)**2);
    /* twice the area by the longest side is how thick it is */if(!held&&x*x+y*y+q*q<d*d*l){for(const[a,o,s]of K)for(let e=t*3*s;e<(t+1)*3*s;e++)o.push(a[e])}else{if(w!==t)for(const[a,,s]of K)for(let e=0;e<3*s;e++)a[w*3*s+e]=a[t*3*s+e];w++}}
  if(K0)K0[2]=w*3;for(const k of keep||[])if(k[3]!=null)k[1]=k[3];
  for(const[a,,s]of K)a.length=w*3*s;return z}
function send(a,n){if(!a)return;const e=n*a.itemSize,d=a.array;let o=a._o;if(o&&a._n>=n){let i=0;while(i<e&&o[i]===d[i])i++;if(i>=e)return;if(e)o.set(e<d.length?d.subarray(0,e):d);a._n=n}else{if(!o)o=a._o=new Float32Array(d.length);o.set(e<d.length?d.subarray(0,e):d);a._n=n}
  if(a.clearUpdateRanges){a.clearUpdateRanges();a.addUpdateRange(0,e)}a.needsUpdate=true}
/* The world, packed the way it went onto a disc: corners two triangles share are stored once, directions and colors are small numbers instead of long ones,
   and once the graphics chip has its copy the other one is thrown away. Less than a third of the memory, and a third fewer points to work out */
function pack(T,b){const P=b.p,N=b.n,C=b.c,U=b.u,n=P.length/3,src=new Uint32Array(n),ix=new Uint32Array(n);let m=0,hot=0;for(let i=0;i<C.length;i++)if(C[i]>1){hot=1;break}
  for(let i=0;i<n;i++){const t=i-i%3;let f=-1;for(let j=Math.max(0,t-6);j<t;j++){const a=i*3,q=j*3;if(P[a]===P[q]&&P[a+1]===P[q+1]&&P[a+2]===P[q+2]&&N[a]===N[q]&&N[a+1]===N[q+1]&&N[a+2]===N[q+2]&&U[i*2]===U[j*2]&&U[i*2+1]===U[j*2+1]&&C[a]===C[q]&&C[a+1]===C[q+1]&&C[a+2]===C[q+2]){f=ix[j];break}}if(f<0){f=m;src[m++]=i}ix[i]=f}
  const p=new Float32Array(m*3),u=new Float32Array(m*2),nn=new Int8Array(m*4),c=hot?new Float32Array(m*3):new Uint8Array(m*4);let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
  for(let i=0;i<m;i++){const s=src[i]*3,o=i*3,w=i*4,x=p[o]=P[s],y=p[o+1]=P[s+1],z=p[o+2]=P[s+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;u[i*2]=U[src[i]*2];u[i*2+1]=U[src[i]*2+1];const a=N[s],b2=N[s+1],d=N[s+2],l=127/(Math.hypot(a,b2,d)||1);nn[w]=Math.round(a*l);nn[w+1]=Math.round(b2*l);nn[w+2]=Math.round(d*l);if(hot){c[o]=C[s];c[o+1]=C[s+1];c[o+2]=C[s+2]}else{c[w]=Math.round(Math.max(0,C[s])*255);c[w+1]=Math.round(Math.max(0,C[s+1])*255);c[w+2]=Math.round(Math.max(0,C[s+2])*255)}}
  const g=new T.BufferGeometry(),gone=function(){this.array=null},F=(k,a,s)=>{const q=new T.BufferAttribute(a,s);q.onUpload(gone);g.setAttribute(k,q)},S=(k,a)=>{const q=new T.InterleavedBuffer(a,4);q.onUpload(gone);g.setAttribute(k,new T.InterleavedBufferAttribute(q,3,0,true))};
  F('position',p,3);S('normal',nn);hot?F('color',c,3):S('color',c);F('uv',u,2);const I=new T.BufferAttribute(m<65536?Uint16Array.from(ix):ix,1);I.onUpload(gone);g.setIndex(I);
  if(m){const q=new T.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.boundingSphere=new T.Sphere(q,Math.hypot(x1-x0,y1-y0,z1-z0)/2+.01)}return g}
/* the shadow of a car needs no mirrors and no door handles: one plain outline for every car there is, pulled into the length, width, hood and roof of each.
   All shadows of all cars are one call, 30 triangles each, the way the racing games on the old machines did it */
function shades(T,scene,cap){const g=new T.BufferGeometry(),p=[],ix=[],id=(s,c,t)=>(s*6+c)*2+t;for(let s=0;s<2;s++)for(let c=0;c<6;c++)for(let t=0;t<2;t++)p.push(s?1:-1,t,c);
  for(let c=0;c<5;c++){for(let s=0;s<2;s++)ix.push(id(s,c,0),id(s,c+1,0),id(s,c+1,1),id(s,c,0),id(s,c+1,1),id(s,c,1));ix.push(id(0,c,1),id(0,c+1,1),id(1,c+1,1),id(0,c,1),id(1,c+1,1),id(1,c,1))}for(const c of[0,5])ix.push(id(0,c,0),id(1,c,0),id(1,c,1),id(0,c,0),id(1,c,1),id(0,c,1));
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const a={};for(const k of['sP','sQ']){a[k]=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);a[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,a[k])}
  const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});dm.onBeforeCompile=s=>{s.vertexShader='attribute vec4 sP,sQ;\n'+s.vertexShader.replace('#include <begin_vertex>','float c=position.z,L=sP.x*.5,top=c<.5?sP.w*.78:c<1.5?sP.w:c<3.5?sQ.x:c<4.5?sP.w:sP.w*.94,zz=c<.5?-L+.06:c<1.5?sP.z:c<2.5?sQ.y:c<3.5?sQ.z:c<4.5?sQ.w:L-.06;vec3 transformed=vec3(position.x*sP.y*(c>1.5&&c<3.5&&position.y>.5?.8:.97),mix(.08,top,position.y),zz);')};dm.customProgramCacheKey=()=>'cfshd1';
  const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,side:T.DoubleSide}),cap);m.customDepthMaterial=dm;m.frustumCulled=false;m.castShadow=true;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);let n=0;m.onBeforeShadow=()=>{m.count=n};m.onAfterShadow=()=>{m.count=0};scene.add(m);
  return{m,begin(){n=0},add(M,g){if(n>=cap)return;m.setMatrixAt(n,M);const by=g.beltY,bk=Math.min(g.back==null?g.Len*.4:g.back,g.Len/2-.08),top=g.open?by+.12:g.roofY;a.sP.setXYZW(n,g.Len,g.W,g.cowl,by);a.sQ.setXYZW(n,top,Math.min(g.roofZ,bk-.1),Math.min(g.roofB==null?bk:g.roofB,bk),bk);n++},end(){m.visible=n>0;if(n){send(m.instanceMatrix,n);send(a.sP,n);send(a.sQ,n)}},n:()=>n}}
window.CFLOD={pack,thin,part,send,shades}})();
