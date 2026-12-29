/* CARPG — Redline Digital. How the 3D world is drawn: like a game from the disc days.
   'ps2' = small photo-like pictures on every surface, soft picture, hazy warm light. 'ps1' = big pixels, few colors with a dot pattern, corners that jump a little. 'hd' = sharp and clean.
   If this file is missing the 3D view still works and looks like 'hd'. */
(function(){
const hs=(a,b)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let cur='hd',ORG=null,DET=null;
const want=()=>{const k=window.CFUI?CFUI.get('look'):'ps1';return k==='ps2'||k==='hd'?k:'ps1'};
/* called once when the 3D view starts, before anything is painted */
function init(T,R){cur=want();DET=null;const C=T.ShaderChunk;if(!ORG)ORG={project_vertex:C.project_vertex,dithering_fragment:C.dithering_fragment};Object.assign(C,ORG);if(cur==='hd')return;
  /* corners land on whole dots. What is right in front of your eyes stays put, or the dash would shake */
  if(cur==='ps1')C.project_vertex+='\nif(projectionMatrix[3][3]==0.&&gl_Position.w>2.2){vec2 gd=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);gd=gd.x<1.?vec2(1.,1./gd.x)*150.:gd*150.;gl_Position.xy=floor(gl_Position.xy/gl_Position.w*gd+.5)/gd*gl_Position.w;}\n';
  const by='\n#ifdef TONE_MAPPING\n{vec2 p=floor(mod(gl_FragCoord.xy,4.));vec2 a=mod(p,2.),b=floor(p*.5);float d=(mod(a.x*2.+a.y*3.,4.)*4.+mod(b.x*2.+b.y*3.,4.))/16.;gl_FragColor.rgb=floor(clamp(gl_FragColor.rgb,0.,1.)*LV+d)/LV;}\n#endif\n';
  C.dithering_fragment+=by.replace(/LV/g,cur==='ps1'?'31.':'95.');
  /* the color of those years: shade a bit cool, light a bit warm, less candy green */
  C.tonemapping_pars_fragment=C.tonemapping_pars_fragment.replace('return clamp(mix(vec3(l),c,.9),0.,1.);',cur==='ps1'?'c=mix(vec3(l),c,1.02);c=mix(c,c*c*(3.-2.*c),.55*smoothstep(.03,.32,l))*1.07;c+=.005*(1.-smoothstep(0.,.2,l));return clamp(c*mix(vec3(.9,.97,1.1),vec3(1.09,1.02,.9),smoothstep(.05,.75,l)),0.,1.);':'c=mix(vec3(l),c,.8);c=mix(c,c*c*(3.-2.*c),.3);return clamp(c*mix(vec3(.93,.98,1.06),vec3(1.08,1.02,.9),smoothstep(.05,.8,l)),0.,1.);')}
/* how many dots: about what those machines put on a TV */
const ratio=(w,h,p,low)=>cur==='hd'?0:Math.min(p,(cur==='ps1'?[260,240,220,200]:[500,440,380,300])[low]/Math.max(200,Math.min(w,h)));
/* pictures on things: hard dots up close, or a soft smear */
function filt(T,t){if(cur==='ps1'){t.magFilter=T.NearestFilter;t.minFilter=T.NearestMipmapLinearFilter;t.anisotropy=1}else if(cur==='ps2')t.anisotropy=Math.min(2,t.anisotropy);return t}
const shrink=(c,w)=>{if(cur==='hd')return c;const k=w*(cur==='ps1'?.5:1)/c.width;if(k>=1)return c;const o=cv(Math.round(c.width*k),Math.round(c.height*k)),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o};
/* years of weather on a painted wall: blotches, runs of dirt from the top, splashes at the foot */
function age(c,s,k){if(cur==='hd')return c;const x=c.getContext('2d'),w=c.width,h=c.height;k=k||1;for(const[n,a]of[[7,.2],[19,.14],[53,.1]]){const q=cv(n,Math.max(2,Math.round(n*h/w))),y=q.getContext('2d');for(let i=0;i<q.width;i++)for(let j=0;j<q.height;j++){const v=hs(i*7+s,j*13+n);y.fillStyle=v>.5?'rgba(255,250,238,'+((v-.5)*a*1.1*k).toFixed(3)+')':'rgba(22,20,24,'+((.5-v)*2*a*k).toFixed(3)+')';y.fillRect(i,j,1,1)}x.imageSmoothingEnabled=true;/* wraps around, so no seam shows where the picture repeats */x.drawImage(q,0,0,w,h);x.drawImage(q,0,0,1,q.height,w-w/n/2,0,w/n/2,h)}
  for(let i=0;i<46*k;i++){const a=hs(i,s+1)*w,b=hs(i,s+2)*h,l=(.08+.3*hs(i,s+3))*h,g=x.createLinearGradient(0,b,0,b+l);g.addColorStop(0,'rgba(28,24,20,'+(.05+.13*hs(i,s+4)).toFixed(3)+')');g.addColorStop(1,'rgba(28,24,20,0)');x.fillStyle=g;x.fillRect(a,b,2+hs(i,s+5)*9,l)}
  for(let i=0;i<w*h/160;i++){const v=hs(i,s+6);x.fillStyle=v>.55?'rgba(255,255,255,.06)':'rgba(0,0,0,.09)';x.fillRect(hs(i,s+7)*w,hs(i,s+8)*h,2+2*v,2+2*v)}return c}
/* one small picture with four grays in it: concrete, wood, painted steel, cloth. It goes on everything that has only a color */
function sheet(T){if(DET)return DET;const N=128,d=new Uint8Array(N*N*4),nz=(x,y,p,s)=>{/* smooth noise that repeats after N */const a=x/N*p,b=y/N*p,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,q=u*u*(3-2*u),r=v*v*(3-2*v),h=(i,j)=>hs(((i%p)+p)%p+s*31,((j%p)+p)%p+s*17);return(h(i,j)*(1-q)+h(i+1,j)*q)*(1-r)+(h(i,j+1)*(1-q)+h(i+1,j+1)*q)*r};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4,f=hs(x+3,y+7);
    let c=.3*nz(x,y,4,1)+.3*nz(x,y,11,2)+.4*f;if(hs(x>>1,(y>>1)+90)>.965)c-=.3;
    const wv=nz(x,y*.12,16,3),g=Math.sin((x/N*9+nz(x,y*.25,4,4)*1.6)*6.283*2);let w=.5+.2*g*(.4+wv)+.34*(wv-.5)+.16*(f-.5);if(x%32<1)w-=.3;
    let m=.52+.3*(nz(x,y,5,5)-.5)+.12*(f-.5);const rn=nz(x,y*.18,30,6);if(rn>.72)m-=(rn-.72)*1.3;if(hs(x>>1,y>>2)>.985)m+=.22;
    let t=.5+.13*((x+y)%4<2?1:-1)*.6+.3*(nz(x,y,6,8)-.5)+.12*(f-.5);
    [c,w,m,t].forEach((v,i)=>{d[k+i]=Math.max(0,Math.min(255,Math.round(v*255)))})}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=cur==='ps1'?T.NearestMipmapLinearFilter:T.LinearMipmapLinearFilter;t.magFilter=cur==='ps1'?T.NearestFilter:T.LinearFilter;t.needsUpdate=true;return DET=t}
/* how: 0 by its color, 1 car paint (only dust), 2 cloth and skin */
function skin(T,m,how,scale){if(cur==='hd'||!m)return m;const old=m.onBeforeCompile,ok=m.customProgramCacheKey,U={value:sheet(T)},K=how||0;m.onBeforeCompile=function(s,r){if(old)old.call(this,s,r);s.uniforms.lkD=U;s.vertexShader='varying vec3 lkP,lkN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlkP=position;lkN=normal;');
    s.fragmentShader='uniform sampler2D lkD;varying vec3 lkP,lkN;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 an=abs(lkN);vec2 q=an.y>max(an.x,an.z)?lkP.zx:an.x>an.z?lkP.zy:lkP.xy;vec4 a=texture2D(lkD,q*'+(scale||.62).toFixed(3)+'),b=texture2D(lkD,q*'+((scale||.62)*.21).toFixed(3)+'+.3);vec3 c=diffuseColor.rgb;'+(K===1?'float t=mix(.5,a.b*.6+b.b*.4,.35);':K===2?'float t=mix(.5,a.a,.55);':'float mx=max(c.r,max(c.g,c.b)),sa=(mx-min(c.r,min(c.g,c.b)))/(mx+.001),wd=smoothstep(.28,.5,sa)*step(c.g,c.r)*step(c.b,c.g)*(1.-smoothstep(.45,.7,mx))*smoothstep(.25,.4,c.g/(c.r+.001));float t=mix(mix(a.r*.6+b.r*.4,a.b*.6+b.b*.4,smoothstep(.08,.35,sa)),a.g*.75+b.g*.25,wd);')+'diffuseColor.rgb*=.42+1.16*t;}')};m.customProgramCacheKey=function(){return'lk'+cur+K+(scale||'')+(ok?ok.call(this):'')};return m}
/* a chain-link fence is a picture with holes in it */
function link(T,canvas){const t=new T.CanvasTexture(canvas(64,64,x=>{x.clearRect(0,0,64,64);x.lineWidth=3.4;for(const[c,o]of[['#59615e',1.5],['#a9b3b0',0]]){x.strokeStyle=c;x.beginPath();for(const s of[-64,0,64]){x.moveTo(s+o,-1+o);x.lineTo(s+66+o,65+o);x.moveTo(s+66+o,-1+o);x.lineTo(s+o,65+o)}x.stroke();x.lineWidth=2.2}}));t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return filt(T,t)}
window.CFSTYLE={init,ratio,filt,shrink,age,skin,link,get:()=>cur,want}
})();
