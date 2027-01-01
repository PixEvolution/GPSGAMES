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
function part(b,z,d){const p=b.p,K=[['p',3],['n',3],['c',3],['u',2]].map(k=>[b[k[0]],z[k[0]],k[1]]),n=p.length/9;let w=0;
  for(let t=0;t<n;t++){const i=t*9,ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2],x=ay*bz-az*by,y=az*bx-ax*bz,q=ax*by-ay*bx,l=Math.max(ax*ax+ay*ay+az*az,bx*bx+by*by+bz*bz,(ax-bx)**2+(ay-by)**2+(az-bz)**2);
    /* twice the area by the longest side is how thick it is */if(x*x+y*y+q*q<d*d*l){for(const[a,o,s]of K)for(let e=t*3*s;e<(t+1)*3*s;e++)o.push(a[e])}else{if(w!==t)for(const[a,,s]of K)for(let e=0;e<3*s;e++)a[w*3*s+e]=a[t*3*s+e];w++}}
  for(const[a,,s]of K)a.length=w*3*s;return z}
function send(a,n){if(!a)return;const e=n*a.itemSize,d=a.array;let o=a._o;if(o&&a._n>=n){let i=0;while(i<e&&o[i]===d[i])i++;if(i>=e)return;if(e)o.set(e<d.length?d.subarray(0,e):d);a._n=n}else{if(!o)o=a._o=new Float32Array(d.length);o.set(e<d.length?d.subarray(0,e):d);a._n=n}
  if(a.clearUpdateRanges){a.clearUpdateRanges();a.addUpdateRange(0,e)}a.needsUpdate=true}
window.CFLOD={thin,part,send}})();
