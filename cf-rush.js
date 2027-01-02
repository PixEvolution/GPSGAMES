/* CARPG — Redline Digital. The feeling of speed: dust and small things in the air that rush past you. They hang still in the world and you drive through them,
   so they are exactly as fast as you are. Thin lines, one draw call, nothing below 40 mph. cf-3d.js calls draw(). The game runs without this file */
(()=>{'use strict';
const N=54,LX=17,LY=7,LZ=58,S=new Float32Array(N*3);for(let i=0;i<N*3;i++)S[i]=Math.random();let M=null,al=0;
const mod=(a,b)=>((a%b)+b)%b;
function draw(T,scene,cam,v,dir,gy,dark,dt,low){const want=v>17?Math.min(1,(v-17)/34)*(dark?.17:.3):0;al+=(want-al)*(1-Math.exp(-dt/.35));if(al<.008){if(M)M.visible=false;return}
  if(!M||M.parent!==scene){if(M&&M.geometry)M.geometry.dispose();const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(N*6),3);p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);M=new T.LineSegments(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,fog:false}));M.frustumCulled=false;M.renderOrder=4;scene.add(M)}
  M.visible=true;M.material.opacity=al;M.material.color.setHex(dark?0xc9b68c:0xf1f0ea);
  const a=M.geometry.attributes.position.array,s=Math.sin(dir),c=Math.cos(dir),l=Math.min(3.4,v*.05),n=low>1?N>>1:N,X=cam.position.x,Z=cam.position.z;
  /* where a speck hangs: fixed in the world, but always somewhere in the box around you */const fw=X*s-Z*c,rt=X*c+Z*s;let k=0;
  for(let i=0;i<n;i++){let e=mod(S[i*3]*LX*2-rt,LX*2)-LX,f=mod(S[i*3+1]*LZ-fw,LZ)-4,y=gy+.15+S[i*3+2]*LY;/* not through the middle of the picture */if(Math.abs(e)<2.7&&y<gy+4.2)e=e<0?e-2.7:e+2.7;for(const o of[f,f+l]){a[k++]=X+c*e+s*o;a[k++]=y;a[k++]=Z+s*e-c*o}}
  while(k<a.length)a[k++]=0;M.geometry.attributes.position.needsUpdate=true}
window.CFRUSH={draw}})();
