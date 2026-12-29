/* CARPG — Redline Digital. People: one body for everyone. You on foot, you on the bike, you behind the wheel,
   the drivers around you, and the people walking down the street. Shapes and poses here, drawing in cf-3d.js.
   Forward is -z, up is y, in meters. If this file is missing the 3D view still works, with nobody in it. */
(function(){
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),hs=(a,b)=>{let h=Math.imul(Math.round(a*7)|0,374761393)^Math.imul(Math.round(b*7)|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},TAU=Math.PI*2;
/* ---------- the body ----------
   what a patch is made of: 0 skin, 1 shirt, 2 pants, 3 hair, 4 shoes, 5 forearm, 6 shin, 7 eye white, 8 dark, 9 helmet, 10 lips, 11 hat,
   12 the outer layer (jacket, hood), 13 stubble hair, 14 eyes, 15 sole, 16 thread and metal, 17 lens.
   when it shows: a group and a mask of the choices it belongs to. Everybody carries every haircut, and only the picked one is drawn */
const SK=0,SH=1,PA=2,HR=3,SO=4,FA=5,SN=6,WT=7,DK=8,HL=9,LP=10,HT=11,OU=12,BZ=13,EY=14,SL=15,MT=16,LE=17;
const M=(...a)=>a.reduce((x,v)=>x|1<<v,0),HAIRTOP=m=>[1,m],HAIR1=m=>[2,m],BEARD=m=>[3,m],HAT=m=>[4,m],HEAD=[5,0],HELM=[6,0],GLAS=m=>[7,m],TOPS=m=>[8,m],BOTS=m=>[9,m],ALL=[0,0];
function mesh(T,n){const P=[],N=[],S=[],K=[];
  const put=(v,s,k)=>{P.push(v[0],v[1],v[2]);N.push(v[3],v[4],v[5]);S.push(...s);K.push(...k)};
  const tri=(a,b,c,sa,sb,sc,k)=>{const x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(x*x+y*y+z*z<1e-14)return;if(x*(a[3]+b[3]+c[3])+y*(a[4]+b[4]+c[4])+z*(a[5]+b[5]+c[5])<0){[b,c]=[c,b];[sb,sc]=[sc,sb]}put(a,sa,k);put(b,sb,k);put(c,sc,k)};
  /* rings: [y, middle x, middle z, half width, half depth, patch, upper joint, lower joint]. lift bends the ring's height around it */
  const loft=(R,type,side,show,m,o)=>{o=o||{};const G=R.map((r,ri)=>{const l=[];for(let i=0;i<=m;i++){const a=i/m*TAU,c=Math.cos(a),s=Math.sin(a),e=o.sq||.86,X=Math.sign(c)*Math.pow(Math.abs(c),e),Z=Math.sign(s)*Math.pow(Math.abs(s),e),b=o.bump?1+o.bump*Math.sin(7*a+ri*2.3)*(ri%2?1:.6):1;l.push([r[1]+X*r[3]*b,r[0]+(o.lift?o.lift(r,-s,Math.abs(c)):0),r[2]+Z*r[4]*b])}return l}),nr=(i,j)=>{const a=G[i][(j+1)%m],b=G[i][(j+m-1)%m],c=G[Math.min(G.length-1,i+1)][j],d=G[Math.max(0,i-1)][j],t=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],u=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let q=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],l=Math.hypot(...q);const g=G[i][j],h=[g[0]-R[i][1],0,g[2]-R[i][2]];if(o.flat){const e=Math.hypot(h[0],h[2])||1;return[h[0]/e,0,h[2]/e]}if(l<1e-7)return[0,R[i][0]>R[Math.max(0,i-1)][0]?1:-1,0];q=q.map(v=>v/l);if(q[0]*h[0]+q[2]*h[2]<-1e-6||Math.abs(q[0]*h[0]+q[2]*h[2])<1e-6&&(i?G[i][0][1]-G[i-1][0][1]:G[0][0][1]-G[1][0][1])*q[1]<0)q=q.map(v=>-v);return q};
    const V=G.map((l,i)=>l.map((g,j)=>[...g,...nr(i,j%m)])),J=R.map(r=>[type,side,r[6]==null?1:r[6],r[7]||0]);
    for(let i=0;i<R.length-1;i++)for(let j=0;j<m;j++){if(o.keep&&!o.keep((j+.5)/m*TAU,i))continue;const k=[R[i][5],show[0],show[1]];tri(V[i][j],V[i][j+1],V[i+1][j+1],J[i],J[i],J[i+1],k);tri(V[i][j],V[i+1][j+1],V[i+1][j],J[i],J[i+1],J[i+1],k)}};
  const patch=(x,y,z,w,h,slot,show,tilt,type,wt)=>{const p=(a,b)=>[x+a*w,y+b*h+(tilt||0)*a*(x<0?-1:1),z+(type===0?0:Math.abs(x+a*w)*.45*Math.abs(x+a*w)/.08),0,.1,-1],q=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],s=[type==null?3:type,1,wt==null?1:wt,0],k=[slot,show[0],show[1]];tri(q[0],q[1],q[2],s,s,s,k);tri(q[0],q[2],q[3],s,s,s,k)};
  const w=n,hi=n>8,front=a=>Math.sin(a),off=a=>Math.abs(a-TAU*.75);
  /* hips, belt, shirt, shoulders, neck. The upper joint number says how much the ring leans with the back */
  loft([[.872,0,.006,.05,.06,PA,0],[.882,0,.008,.13,.1,PA,0],[.92,0,.012,.166,.118,PA,0],[.965,0,.008,.166,.113,PA,.1],[1,0,.004,.156,.104,PA,.3]],0,1,ALL,w,{flat:1});
  loft([[.945,0,.006,.172,.12,SH,.05],[.96,0,.006,.173,.12,SH,.1],[1.04,0,.003,.163,.112,SH,.5],[1.12,0,0,.162,.11,SH,.85],[1.2,0,-.003,.17,.116,SH,1],[1.27,0,-.005,.18,.12,SH,1],[1.33,0,-.006,.187,.122,SH,1],[1.39,0,.001,.19,.112,SH,1],[1.43,0,.006,.184,.094,SH,1],[1.455,0,.012,.14,.078,SH,1],[1.474,0,.014,.092,.068,SH,1],[1.484,0,.014,.07,.062,SH,1],[1.487,0,.014,.06,.055,SH,1],[1.488,0,.013,.002,.002,DK,1]],0,1,ALL,w);
  loft([[1.47,0,.012,.056,.054,SK,1],[1.52,0,.008,.05,.051,SK,1],[1.58,0,.012,.05,.052,SK,1]],3,1,HEAD,w);
  /* head, ears, nose, face */
  loft([[1.538,0,-.052,.004,.004,SK],[1.542,0,-.05,.026,.028,SK],[1.557,0,-.036,.044,.05,SK],[1.585,0,-.018,.058,.074,SK],[1.62,0,-.007,.067,.088,SK],[1.66,0,-.002,.072,.095,SK],[1.7,0,.002,.073,.097,SK],[1.735,0,.004,.066,.087,SK],[1.762,0,.005,.047,.062,SK],[1.775,0,.005,.003,.003,SK]],3,1,HEAD,w,{sq:.95});
  if(hi){for(const s of[1,-1]){loft([[1.62,s*.073,.008,.004,.01,SK],[1.635,s*.079,.012,.008,.017,SK],[1.665,s*.081,.014,.009,.02,SK],[1.682,s*.076,.012,.005,.012,SK]],3,1,HEAD,6);patch(s*.029,1.664,-.0985,.0135,.0056,WT,HEAD);patch(s*.0285,1.664,-.1,.0062,.0058,EY,HEAD);patch(s*.0285,1.664,-.1008,.003,.003,DK,HEAD);patch(s*.029,1.6705,-.1012,.0145,.0013,DK,HEAD);patch(s*.03,1.682,-.1005,.017,.0028,HR,HEAD,-.0003);patch(s*.0105,1.598,-.1005,.0105,.004,LP,HEAD,.0016)}
    loft([[1.622,0,-.088,.015,.02,SK],[1.632,0,-.096,.014,.024,SK],[1.655,0,-.092,.008,.017,SK],[1.672,0,-.088,.005,.011,SK]],3,1,HEAD,7)}
  /* ---- hair: 0 none, 1 buzz, 2 short, 3 swept, 4 curly, 5 afro, 6 mohawk, 7 bob, 8 long, 9 ponytail, 10 bun, 11 locs. Low at the back, up at the forehead */
  const lift=(r,f,c)=>r[0]<1.72?(f>0?.082*Math.pow(f,.7)*(1-c*.25):f*.05):0,H1=HAIR1,HT1=HAIRTOP;
  loft([[1.655,0,.008,.076,.1,HR],[1.67,0,.008,.081,.105,HR],[1.725,0,.007,.079,.102,HR],[1.76,0,.006,.063,.082,HR],[1.782,0,.006,.034,.046,HR],[1.788,0,.006,.002,.002,HR]],3,1,H1(M(2,3,4,5,7,8,9,10,11)),w,{lift,sq:.95});
  loft([[1.655,0,.006,.0745,.098,BZ],[1.67,0,.006,.0758,.1,BZ],[1.725,0,.006,.0725,.095,BZ],[1.757,0,.006,.056,.074,BZ],[1.776,0,.006,.026,.036,BZ],[1.78,0,.006,.002,.002,BZ]],3,1,H1(M(1,6)),w,{lift,sq:.95});
  loft([[1.735,0,-.008,.078,.103,HR],[1.77,0,-.022,.08,.098,HR],[1.803,0,-.038,.07,.08,HR],[1.823,0,-.05,.042,.05,HR],[1.827,0,-.052,.002,.002,HR]],3,1,HT1(M(3)),w,{sq:.9});
  loft([[1.63,0,.014,.078,.1,HR],[1.67,0,.012,.092,.116,HR],[1.72,0,.008,.096,.12,HR],[1.77,0,.006,.086,.108,HR],[1.808,0,.004,.058,.074,HR],[1.822,0,.004,.002,.002,HR]],3,1,HT1(M(4)),hi?28:10,{lift,sq:1,bump:.07});
  loft([[1.62,0,.034,.085,.085,HR],[1.67,0,.026,.122,.128,HR],[1.725,0,.018,.14,.146,HR],[1.79,0,.014,.137,.144,HR],[1.845,0,.012,.105,.11,HR],[1.875,0,.012,.05,.055,HR],[1.881,0,.012,.002,.002,HR]],3,1,HT1(M(5)),hi?24:10,{lift:(r,f,c)=>r[0]<1.72?(f>0?.09*Math.pow(f,.6):f*.04):0,sq:1,bump:.018});
  loft([[1.72,0,.004,.018,.1,HR],[1.79,0,0,.017,.1,HR],[1.84,0,-.006,.011,.088,HR],[1.852,0,-.008,.002,.07,HR]],3,1,HT1(M(6)),w,{sq:.8});
  const back=k=>a=>front(a)>k;
  loft([[1.71,0,.012,.083,.1,HR],[1.65,0,.018,.09,.102,HR],[1.58,0,.02,.095,.096,HR],[1.545,0,.018,.09,.09,HR],[1.54,0,.018,.06,.06,HR]],3,1,H1(M(7)),w,{keep:back(-.42)});
  loft([[1.71,0,.016,.081,.098,HR],[1.62,0,.028,.085,.095,HR],[1.52,0,.04,.09,.082,HR],[1.42,0,.05,.086,.068,HR],[1.36,0,.052,.07,.05,HR],[1.355,0,.052,.03,.02,HR]],3,1,H1(M(8)),w,{keep:back(-.2)});
  for(const s of[1,-1])loft([[1.725,s*.06,-.03,.02,.03,HR],[1.68,s*.082,-.012,.014,.05,HR],[1.58,s*.09,-.006,.018,.05,HR],[1.49,s*.1,-.03,.024,.05,HR],[1.4,s*.098,-.082,.026,.032,HR],[1.33,s*.092,-.094,.014,.018,HR],[1.325,s*.092,-.094,.002,.002,HR]],3,s,H1(M(8)),8,{sq:1});
  loft([[1.735,0,.09,.016,.016,HR],[1.742,0,.12,.026,.026,HR],[1.7,0,.142,.03,.026,HR],[1.6,0,.146,.031,.026,HR],[1.5,0,.132,.025,.022,HR],[1.42,0,.122,.006,.006,HR]],3,1,H1(M(9)),8,{sq:1});
  loft([[1.735,0,.1,.012,.012,HR],[1.748,0,.106,.034,.034,HR],[1.775,0,.108,.043,.042,HR],[1.802,0,.106,.033,.033,HR],[1.815,0,.104,.003,.003,HR]],3,1,HT1(M(10)),10,{sq:1});
  for(let i=0,c=hi?15:7;i<c;i++){const a=(i/(c-1)*1.3-.15)*Math.PI,x=Math.cos(a)*.08,z=.01+Math.sin(a)*.1,e=1.47-(i%3)*.018;loft([[1.735,x*.75,z*.75,.013,.013,HR],[1.69,x*1.04,z*1.02,.015,.015,HR],[1.58,x*1.13,z*1.08,.014,.014,HR],[e,x*1.1,z*1.05,.012,.012,HR],[e-.006,x*1.1,z*1.05,.002,.002,HR]],3,1,H1(M(11)),6,{sq:1})}
  /* ---- beards: 1 stubble (done with color), 2 mustache, 3 goatee, 4 full, 5 long */
  const FB=M(4,5),jaw=(r,f)=>r[0]>1.6&&f>0?-.024*Math.pow(f,3):0;
  loft([[1.531,0,-.05,.004,.004,HR],[1.537,0,-.05,.032,.036,HR],[1.555,0,-.038,.05,.058,HR],[1.585,0,-.02,.0625,.0805,HR],[1.612,0,-.01,.0695,.0905,HR],[1.64,0,-.003,.0715,.088,HR]],3,1,BEARD(FB),w,{sq:.95,lift:jaw,keep:(a,i)=>front(a)<(i>3?.12:.3)&&!(i>3&&front(a)<-.35)});
  loft([[1.44,0,-.082,.006,.006,HR],[1.47,0,-.08,.026,.022,HR],[1.52,0,-.07,.044,.038,HR],[1.565,0,-.05,.052,.055,HR]],3,1,BEARD(M(5)),w,{sq:.95});
  if(hi){loft([[1.6005,0,-.0935,.02,.0095,HR],[1.606,0,-.094,.0265,.0125,HR],[1.614,0,-.0915,.019,.0125,HR],[1.617,0,-.09,.004,.006,HR]],3,1,BEARD(M(2,3,4,5)),8);loft([[1.53,0,-.066,.004,.006,HR],[1.537,0,-.066,.018,.024,HR],[1.557,0,-.06,.024,.036,HR],[1.587,0,-.06,.017,.0405,HR],[1.589,0,-.06,.006,.03,HR]],3,1,BEARD(M(3)),9);
    /* ---- glasses: 1 clear, 2 sunglasses */
    for(const s of[1,-1]){for(let i=0;i<12;i++){const a=i/12*TAU,b=(i+1)/12*TAU,p=(t,r)=>[s*.0305+Math.cos(t)*.0215*r,1.663+Math.sin(t)*.0165*r,-.1055+Math.abs(Math.cos(t))*.002,0,.1,-1],z=[3,1,1,0],k=[DK,7,M(1,2)];tri(p(a,1),p(b,1),p(b,.86),z,z,z,k);tri(p(a,1),p(b,.86),p(a,.86),z,z,z,k);tri(p(a,.87),p(b,.87),p(0,0),z,z,z,[LE,7,M(2)])}const g=[[s*.05,1.667,-.104],[s*.0765,1.668,-.075],[s*.083,1.667,.012]],z=[3,1,1,0];for(let i=0;i<2;i++){const a=g[i],b=g[i+1],q=(p,d)=>[p[0],p[1]+d,p[2],s,0,i?0:-.8],k=[DK,7,M(1,2)];tri(q(a,-.002),q(b,-.002),q(b,.002),z,z,z,k);tri(q(a,-.002),q(b,.002),q(a,.002),z,z,z,k)}}patch(0,1.667,-.1062,.0095,.0016,DK,GLAS(M(1,2)))}
  /* ---- hats: 1 cap, 2 cap backwards, 3 beanie, 4 cowboy hat */
  loft([[1.695,0,.004,.086,.111,HT],[1.735,0,.004,.085,.11,HT],[1.772,0,.004,.069,.09,HT],[1.796,0,.004,.036,.047,HT],[1.804,0,.004,.002,.002,HT]],3,1,HAT(M(1,2)),w,{sq:.95});for(const[z,k]of[[-.118,1],[.126,2]]){loft([[1.712,0,z,.058,.056,HT],[1.7,0,z,.062,.062,HT]],3,1,HAT(M(k)),w);loft([[1.712,0,z,.058,.056,HT],[1.714,0,z,.002,.002,HT]],3,1,HAT(M(k)),w);loft([[1.7,0,z,.062,.062,HT],[1.699,0,z,.002,.002,HT]],3,1,HAT(M(k)),w)}
  loft([[1.683,0,.006,.086,.11,HT],[1.69,0,.006,.0905,.1145,HT],[1.722,0,.006,.0895,.113,HT],[1.728,0,.006,.084,.107,HT],[1.775,0,.008,.078,.098,HT],[1.812,0,.012,.052,.065,HT],[1.828,0,.014,.02,.026,HT],[1.83,0,.014,.002,.002,HT]],3,1,HAT(M(3)),w,{sq:.95});
  loft([[1.71,0,.004,.085,.108,HT],[1.708,0,.0,.17,.19,HT],[1.702,0,.0,.17,.19,HT],[1.704,0,.004,.085,.108,HT]],3,1,HAT(M(4)),w,{sq:1,lift:(r,f,c)=>r[3]>.1?.04*c*c-.012*(1-c):0});loft([[1.705,0,.004,.086,.11,HT],[1.725,0,.004,.086,.11,DK],[1.728,0,.004,.084,.107,HT],[1.8,0,.004,.07,.092,HT],[1.825,0,.004,.05,.074,HT],[1.812,0,.004,.004,.05,HT]],3,1,HAT(M(4)),w,{sq:.95});
  /* ---- a full face helmet */
  loft([[1.525,0,-.03,.085,.105,HL],[1.54,0,-.03,.112,.14,HL],[1.6,0,-.018,.125,.16,HL],[1.635,0,-.01,.129,.162,HL],[1.73,0,0,.128,.156,HL],[1.79,0,.006,.108,.132,HL],[1.83,0,.01,.066,.082,HL],[1.843,0,.01,.002,.002,HL]],3,1,HELM,w,{sq:.98,keep:(a,i)=>!(i===3&&front(a)<-.35)});
  loft([[1.633,0,-.01,.126,.159,LE],[1.732,0,0,.125,.153,LE]],3,1,HELM,w,{sq:.98,keep:a=>front(a)<-.3});
  /* ---- tops: 0 T-shirt, 1 long sleeve, 2 hoodie, 3 jacket, 4 tank top, 5 flannel, 6 polo */
  loft([[1.385,0,.085,.04,.03,OU],[1.42,0,.092,.085,.038,OU],[1.46,0,.078,.108,.052,OU],[1.5,0,.05,.102,.066,OU],[1.522,0,.034,.09,.066,OU],[1.515,0,.03,.074,.054,OU],[1.47,0,.02,.06,.05,OU]],0,1,TOPS(M(2)),w,{lift:(r,f)=>r[0]>1.49?-.03*Math.max(0,f):0});
  loft([[.94,0,.006,.166,.114,OU,.05],[.945,0,.006,.178,.126,OU,.05],[.985,0,.005,.177,.125,OU,.2],[.99,0,.005,.168,.117,OU,.22]],0,1,TOPS(M(2,3)),w,{keep:(a,i)=>true});
  if(hi){loft([[1.0,0,-.012,.085,.114,OU,.3],[1.005,0,-.012,.115,.118,OU,.32],[1.075,0,-.014,.105,.113,OU,.65],[1.125,0,-.013,.07,.11,OU,.88],[1.128,0,-.012,.06,.1,OU,.88]],0,1,TOPS(M(2)),w,{keep:a=>front(a)<-.3});for(const s of[1,-1])patch(s*.026,1.41,-.104,.0022,.05,WT,TOPS(M(2)),0,0);
    for(let i=0;i<6;i++)patch(0,1.42-i*.075,-.117-(i>0&&i<4?.008:0)+(i>4?.0:0),.0045,.0045,MT,TOPS(M(5)),0,0,1-Math.max(0,i-3)*.33);for(let i=0;i<2;i++)patch(0,1.44-i*.04,-.098-i*.012,.004,.004,MT,TOPS(M(6)),0,0)}
  loft([[.96,0,.006,.181,.128,OU,.1],[1.04,0,.003,.174,.122,OU,.5],[1.12,0,0,.173,.12,OU,.85],[1.2,0,-.003,.18,.125,OU,1],[1.27,0,-.005,.188,.128,OU,1],[1.33,0,-.006,.194,.13,OU,1],[1.39,0,.001,.196,.12,OU,1],[1.43,0,.006,.189,.102,OU,1],[1.458,0,.012,.146,.086,OU,1],[1.48,0,.014,.1,.076,OU,1]],0,1,TOPS(M(3)),hi?20:8,{keep:a=>off(a)>.3});
  loft([[1.462,0,.014,.1,.078,OU],[1.49,0,.013,.078,.07,OU],[1.535,0,.014,.07,.066,OU],[1.5,0,.014,.092,.08,OU],[1.478,0,.012,.106,.088,OU]],0,1,TOPS(M(3,5,6)),w,{keep:a=>off(a)>.28,lift:(r,f)=>r[0]>1.51?-.02*Math.max(0,f):0});
  for(const s of[1,-1]){const x=s*.2,q=s*.09,m=Math.max(5,Math.round(w*.7));
    /* the arm down to the elbow: a loose short sleeve, a bare arm or a long sleeve that runs on into the forearm, or one thick sleeve from the shoulder to the wrist */
    const arm=[[1.45,s*.16,.004,.012,.014,SH,.4],[1.443,s*.168,.004,.036,.042,SH,.5],[1.42,s*.183,.002,.05,.055,SH,.8],[1.375,x+s*.002,0,.052,.058,SH,1]],ex=x+s*.006;
    loft([...arm,[1.27,ex,0,.05,.055,SH,1],[1.2,ex,0,.052,.056,SH,1,.12],[1.195,ex,0,.04,.043,SH,1,.15]],1,s,TOPS(M(0,6)),m);
    loft([...arm,[1.29,ex,0,.05,.055,SH,1],[1.24,ex,0,.0455,.049,SH,1,.03],[1.2,ex,0,.042,.045,SH,1,.12],[1.17,ex,0,.039,.041,SH,1,.4]],1,s,TOPS(M(1,4,5)),m);
    loft([...arm,[1.29,ex,0,.053,.058,SH,1],[1.22,ex,0,.052,.056,SH,1,.07],[1.185,ex,0,.0515,.055,SH,1,.28],[1.15,ex,0,.051,.054,SH,1,.55],[1.115,ex,0,.05,.053,SH,1,.82],[1.08,ex,0,.0485,.0515,SH,1,1],[1,x+s*.004,0,.043,.0465,SH,1,1],[.925,x,0,.0385,.042,SH,1,1],[.905,x,0,.0335,.0375,SH,1,1],[.9,x,0,.026,.03,SH,1,1]],1,s,TOPS(M(2,3)),m);
    loft([[1.21,x+s*.006,0,.041,.044,FA,1,.1],[1.17,x+s*.006,0,.0405,.043,FA,1,.4],[1.13,x+s*.006,0,.041,.042,FA,1,.75],[1.08,x+s*.006,0,.041,.043,FA,1,1],[.99,x+s*.004,0,.034,.036,FA,1,1],[.915,x,0,.028,.031,FA,1,1],[.91,x,0,.022,.025,FA,1,1]],1,s,ALL,m);
    loft([[.922,x,0,.021,.026,SK,1,1],[.895,x,-.002,.02,.034,SK,1,1],[.86,x,-.004,.02,.043,SK,1,1],[.82,x-s*.004,-.004,.018,.041,SK,1,1],[.775,x-s*.012,-.002,.013,.034,SK,1,1],[.755,x-s*.018,0,.004,.02,SK,1,1]],1,s,ALL,m);
    if(hi)loft([[.885,x-s*.006,-.03,.012,.012,SK,1,1],[.85,x-s*.012,-.052,.011,.012,SK,1,1],[.818,x-s*.016,-.056,.008,.009,SK,1,1],[.812,x-s*.016,-.056,.002,.002,SK,1,1]],1,s,ALL,5);
    loft([[.955,q*.95,.01,.072,.098,PA,.35],[.9,q,.008,.086,.102,PA,.65],[.83,q,.002,.085,.097,PA,.95],[.72,q,-.002,.076,.086,PA,1],[.6,q,-.002,.066,.074,PA,1,.05],[.54,q,-.002,.061,.069,PA,1,.3],[.5,q,-.002,.06,.067,PA,1,.5]],2,s,ALL,m);
    loft([[.66,q,-.002,.085,.094,PA,1],[.52,q,-.002,.082,.09,PA,1,.4],[.515,q,-.002,.066,.072,PA,1,.42]],2,s,BOTS(M(1)),m);
    loft([[.5,q,-.002,.06,.067,SN,1,.5],[.46,q,0,.058,.065,SN,1,.75],[.41,q,.006,.056,.064,SN,1,1],[.33,q,.011,.053,.061,SN,1,1],[.2,q,.008,.049,.056,SN,1,1],[.095,q,.004,.05,.06,SN,1,1],[.09,q,.004,.038,.044,SN,1,1]],2,s,ALL,m);
    if(hi){loft([[.735,s*.168,.0,.018,.05,PA,1],[.73,s*.172,.0,.022,.055,PA,1],[.61,s*.155,-.002,.022,.052,PA,1,.05],[.605,s*.15,-.002,.018,.045,PA,1,.05]],2,s,BOTS(M(4)),8,{sq:.5});loft([[.752,s*.17,0,.004,.05,PA,1],[.75,s*.174,0,.024,.058,PA,1],[.715,s*.174,0,.025,.058,PA,1],[.712,s*.17,0,.02,.05,PA,1]],2,s,BOTS(M(4)),8,{sq:.5})}
    loft([[.125,q,.006,.036,.043,SO,1,1],[.095,q,-.012,.041,.062,SO,1,1],[.07,q,-.036,.045,.092,SO,1,1],[.045,q,-.05,.048,.118,SO,1,1],[.026,q,-.055,.049,.13,SO,1,1]],2,s,ALL,m);loft([[.026,q,-.055,.05,.133,SL,1,1],[.002,q,-.055,.049,.131,SL,1,1],[0,q,-.055,.002,.002,SL,1,1]],2,s,ALL,m)}
  /* a skirt swings with both legs */
  loft([[.985,0,.006,.168,.116,PA,0],[.93,0,.01,.18,.132,PA,.2],[.82,0,.006,.196,.148,PA,1],[.7,0,.004,.208,.16,PA,1],[.6,0,.002,.216,.168,PA,1],[.598,0,.002,.2,.152,DK,1]],4,1,BOTS(M(5)),w);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aS',new T.Float32BufferAttribute(S,4));g.setAttribute('aK',new T.Float32BufferAttribute(K,3));return g}
/* the joints turn in the graphics chip, so a full street of people costs almost nothing.
   aA hips and knees, aB shoulders and elbows, aD lean, arms out, flags. aE female shape, weight, hat and glasses, top. aF hair, beard, bottoms, shoes.
   aC skin, top, bottoms, hair color. aG shoes, hat, eyes, the shirt under a jacket */
function material(T){const m=new T.MeshLambertMaterial();m.onBeforeCompile=s=>{
  s.vertexShader=`attribute vec4 aS;attribute vec3 aK;attribute vec4 aA,aB,aD,aC,aE,aF,aG;varying vec3 vP;varying vec4 vQ;
vec2 tw(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c-q.y*s,q.x*s+q.y*c);}
vec3 up(float v){return pow(vec3(floor(v/65536.),floor(mod(v,65536.)/256.),mod(v,256.))/255.,vec3(2.));}
float bmp(float y,float c,float w){float d=(y-c)/w;return exp(-d*d);}
void form(inout vec3 p){float t=aS.x,s=aS.y,f=mod(aE.x,2.),y=p.y,mu=floor(aF.w/2.)/100.,w=aE.y<0.?aE.y*.6:aE.y,wp=max(w,0.);int b=int(aF.z+.5);
  if(t<.5){float neck=1.-smoothstep(1.45,1.49,y);p.x*=1.-f*(.1*smoothstep(1.2,1.4,y)*neck+.09*bmp(y,1.12,.11)-.05*bmp(y,.94,.07))+w*(.46*bmp(y,1.08,.17)+.13*bmp(y,1.33,.13)+.16*bmp(y,.93,.09))+mu*(.17*bmp(y,1.36,.13)-.05*bmp(y,1.07,.1));
    float g=1.+w*(.38*bmp(y,1.09,.17)+.16*bmp(y,1.33,.13)+.2*bmp(y,.92,.09))-f*.08*bmp(y,1.12,.12)+mu*.1*bmp(y,1.33,.1);p.z=p.z*g-(p.z<0.?f*.027*bmp(y,1.285,.075)*(1.-.35*bmp(p.x,0.,.03))*smoothstep(.17,.1,abs(p.x))+mu*(1.-f)*.022*bmp(y,1.33,.055)*(1.-.5*bmp(p.x,0.,.02))+wp*(.1*bmp(y,1.06,.12)+.018*(1.-f)*bmp(y,1.28,.06))*smoothstep(.24,.05,abs(p.x)):0.);}
  else if(t<1.5){float k=y>.93?1.+.26*w-.13*f+mu*(.4*bmp(y,1.31,.09)+.2*bmp(y,1.09,.08)+.12*bmp(y,1.41,.05)):1.-.1*f+.08*wp;p.x=s*.206+(p.x-s*.206)*k-s*f*.02+s*wp*.03+s*mu*.018*(1.-f*.5);p.z*=k;}
  else if(t<2.5){float k=1.+.34*w*smoothstep(.1,.5,y)+mu*(.09*bmp(y,.78,.1)+.1*bmp(y,.36,.08))-(b==3?.13:0.)+(b==2?.07:0.)+f*.03*bmp(y,.85,.1)-f*.05*bmp(y,.35,.2);if(y>.13){float c=s*(.09+.018*wp);p.x=c+(p.x-s*.09)*k;p.z*=k;}else{if(f>.5){p.z*=.92;p.x=s*.09+(p.x-s*.09)*.92;}p.x+=s*.018*wp;}}
  else if(t<3.5){if(y<1.64&&y>1.53&&aK.y>4.5&&aK.y<5.5||aK.y>2.5&&aK.y<3.5){p.x*=1.-f*.08*smoothstep(1.64,1.58,y)+w*.2*smoothstep(1.65,1.58,y);if(y<1.6)p.y-=wp*.008;}if(y<1.53&&aK.y>4.5){p.x*=1.-.12*f+.3*w+.18*mu;p.z*=1.-.08*f+.24*w+.1*mu;}}
  else{p.x*=1.+w*.26;p.z*=1.+w*.3;}}
void bend(inout vec3 p,float pt){int f=int(aD.w+.5);bool seat=(f&128)!=0;float t=aS.x,s=aS.y;
  if(t>3.5){float h=(aA.x+aA.y)*.5,d=abs(aA.x-aA.y);p.z*=1.+d*.55*smoothstep(.95,.6,position.y);p.yz=tw(p.yz-vec2(.92,0.)*pt,h*aS.z)+vec2(.92,0.)*pt;}
  else if(t>1.5&&t<2.5){float h=s>0.?aA.x:aA.y,k=s>0.?aA.z:aA.w;if(seat){float a=-(h+k)*.8*smoothstep(.13,.09,position.y);p.yz=tw(p.yz-vec2(.085,0.)*pt,a)+vec2(.085,0.)*pt;}
    p.yz=tw(p.yz-vec2(.5,0.)*pt,k*aS.w)+vec2(.5,0.)*pt;if(seat)p.xy=tw(p.xy-vec2(s*.09,.92)*pt,s*(mod(aE.x,2.)>.5?.05:.13)*aS.z)+vec2(s*.09,.92)*pt;p.yz=tw(p.yz-vec2(.92,0.)*pt,h*aS.z)+vec2(.92,0.)*pt;}
  else{float w=t<.5?aS.z:1.;
    if(t>.5&&t<1.5){float h=s>0.?aB.x:aB.y,k=s>0.?aB.z:aB.w,o=s>0.?aD.y:aD.z;if((f&256)!=0)p.yz=tw(p.yz-vec2(.845,.0)*pt,-1.9*smoothstep(.85,.79,position.y))+vec2(.845,.0)*pt;p.yz=tw(p.yz-vec2(1.15,0.)*pt,k*aS.w)+vec2(1.15,0.)*pt;p.xy=tw(p.xy-vec2(s*.2,1.425)*pt,s*o*aS.z)+vec2(s*.2,1.425)*pt;p.yz=tw(p.yz-vec2(1.425,0.)*pt,h*aS.z)+vec2(1.425,0.)*pt;}
    if(t>2.5)p.yz=tw(p.yz-vec2(1.51,.01)*pt,-aD.x*.8)+vec2(1.51,.01)*pt;
    p.yz=tw(p.yz-vec2(.95,0.)*pt,aD.x*w)+vec2(.95,0.)*pt;}}
bool bit(float v){return ((int(aK.z+.5)>>int(v+.5))&1)!=0;}
bool gone(){int f=int(aD.w+.5),g=int(aK.y+.5);if(g==0)return false;if(g==8)return !bit(aE.w);if(g==9)return !bit(aF.z);bool he=(f&4)!=0;if((f&32)!=0)return true;float hat=floor(aE.z/8.+.01),gl=mod(aE.z,8.);
  return g==5?false:g==6?!he:he?true:g==1?hat>.5||!bit(aF.x):g==2?!bit(aF.x):g==3?!bit(aF.y):g==4?hat<.5||!bit(hat):gl<.5||!bit(gl);}
`+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
bend(objectNormal,0.);{int k=int(aK.x+.5),f=int(aD.w+.5),tp=int(aE.w+.5),bt=int(aF.z+.5);float x=position.x,y=position.y;bool arm=aS.x>.5&&aS.x<1.5,lng=tp==1||tp==2||tp==3||tp==5,bare=bt==1||bt==5;vec3 sk=up(aC.x),tc=up(aC.y),pc=up(aC.z),hc=up(aC.w);
vec3 a=k==0?sk:k==1?(tp==4&&(arm||y>1.425&&abs(x)>.105)?sk:tp==3?(arm?tc*.93:up(aG.w)):tc):k==5?(lng?tc:sk):k==6?(bare?sk:pc):k==2?(bt==5&&aS.x>1.5&&aS.x<2.5?sk*.9:pc):k==3?hc:k==4?up(aG.x):k==7?vec3(.74):k==8?vec3(.012,.014,.018):k==9?vec3(.6,.63,.66):k==10?sk*mix(vec3(.72,.4,.38),vec3(.75,.3,.3),mod(aE.x,2.)):k==11?up(aG.y):k==12?tc*.93:k==13?mix(hc,sk,.45):k==14?up(aG.z):k==15?(mod(aF.w,2.)>.5?vec3(.03,.025,.02):vec3(.7)):k==16?vec3(.55):vec3(.012,.015,.02);
if(k==0&&aS.x>2.5&&aF.y>.5&&aF.y<1.5&&position.z<.0)a=mix(a,hc,.34*smoothstep(1.632,1.6,y)*smoothstep(1.5,1.54,y));
vP=a*(k==0||k==5||k==6||k==17?1.:.9+.1*smoothstep(-.6,.5,normal.y));float gr=floor(aE.x/2.)/50.;bool cloth=k==1&&!(tp==4&&arm)||k==2||k==4||k==12||k==5&&lng||k==6&&!bare;vP=cloth?mix(vP,vec3(dot(vP,vec3(.33)))+.06,gr*.35):vP;vQ=vec4(position,(tp==5&&(k==1||k==5||k==12)?10.:0.)+(cloth?gr:0.));}`).replace('#include <begin_vertex>','#include <begin_vertex>\nif(gone())transformed=vec3(0.,1.5,0.);else{form(transformed);bend(transformed,1.);}');
  /* flannel: two sets of stripes, the way it is woven */
  s.fragmentShader='varying vec3 vP;varying vec4 vQ;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vP;float gr=vQ.w>5.?vQ.w-10.:vQ.w;if(gr>.02){vec3 q=vQ.xyz*29.;float n=sin(q.x*1.3+sin(q.y*1.7))*sin(q.y*.9+q.z*1.1+sin(q.x*2.1))+.5*sin(q.x*3.1+q.z*2.3)*sin(q.y*2.7);diffuseColor.rgb*=1.-.72*smoothstep(1.02-gr*.95,1.2-gr*.7,n);}if(vQ.w>5.){vec2 q=fract(vec2(vQ.x+vQ.z*.6,vQ.y)*13.);float a=step(.55,q.x)+step(.55,q.y);diffuseColor.rgb*=1.-.36*a;diffuseColor.rgb+=.05*(step(.24,q.x)*step(q.x,.29)+step(.24,q.y)*step(q.y,.29));}')};m.customProgramCacheKey=()=>'cfppl3';return m}
/* ---------- colors and clothes ---------- */
const lin=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}),pk={},pack=h=>pk[h]||(pk[h]=lin(h).reduce((a,v)=>a*256+Math.round(Math.sqrt(v)*255),0));
const SKIN=['#f6d5ba','#f0c6a4','#e3b08a','#d9a37c','#c68c63','#a86f48','#8a5636','#6b4128','#4e2f1e'],HAIR=['#15110f','#2a1d15','#3b2a1e','#5a3d26','#7a5532','#b08a52','#dcc07e','#8d8781','#d6d1ca','#7d2f18'],DYE=['#3558b8','#7a3aa8','#c93f86','#2f8f62','#c22b2b','#e07b2a'],EYES=['#4a2f1b','#2a1a10','#7a5a2e','#4f7a4a','#3f78b0','#7d8c96'],TOP=['#c24634','#2f4a73','#e6e4df','#23272c','#6f7a83','#3e5f47','#8a3140','#c9a24a','#54707f','#b9bec2','#4a3a5c','#d8d2c4','#7a4b32','#3a6f8f','#d98aa0','#e07b2a'],BOT=['#2c3c57','#3b4a63','#6f86a3','#22262b','#55595e','#7c6d55','#a3916f','#4a5140','#8a3140','#d8d2c4'],SHOE=['#e9ecef','#23272c','#c24634','#2f4a73','#8d8f92','#6b4a2d','#b08a52'],HATC=['#23272c','#2f4a73','#c24634','#3e5f47','#c9a24a','#e6e4df','#6b4a2d','#6f7a83'];
const F={helmet:4,nohead:32,seat:128,grip:256};
/* every choice in the character maker */
const OPT={hair:['Shaved','Buzz cut','Short','Swept up','Curly','Afro','Mohawk','Bob','Long','Ponytail','Bun','Locs'],beard:['None','Stubble','Mustache','Goatee','Full beard','Long beard'],top:['T-shirt','Long sleeve','Hoodie','Jacket','Tank top','Flannel','Polo'],bot:['Jeans','Shorts','Sweatpants','Leggings','Work pants','Skirt'],shoe:['Sneakers','Work boots'],hat:['None','Cap','Cap backwards','Beanie','Cowboy hat'],gl:['None','Glasses','Sunglasses'],SKIN,HAIR,DYE,EYES,TOP,BOT,SHOE,HATC};
/* how long each haircut is: 0 skin, 1 short, 2 medium, 3 long */
const LONG=[0,0,1,1,2,2,1,2,3,3,3,3];
/* w: what is saved. b body 0 male 1 female, h height in inches, w build -1 to 1, the rest are picks and colors */
const BASE={n:'',b:0,h:70,w:0,mu:.15,gr:0,sk:'#d9a37c',ey:'#4a2f1b',hr:2,hc:'#3b2a1e',be:0,to:0,tc:'#c24634',bo:0,bc:'#2c3c57',sh:0,sc:'#e9ecef',ha:0,xc:'#23272c',gl:0};
const lookOf=w=>{w=Object.assign({},BASE,w);const s=cl(w.h,56,82)*.0254/1.785;return{c:[w.sk,w.tc,w.bc,w.hc].map(pack),k:[w.sc,w.xc,w.ey,/^#(e|d)/.test(w.tc)?'#33383e':'#e6e4df'].map(pack),e:[(w.b?1:0)+2*Math.round(cl(+w.gr||0,0,1)*50),cl(+w.w||0,-1,1),(w.ha|0)*8+(w.gl|0),w.to|0],h:[w.hr|0,w.b?0:w.be|0,w.bo|0,(w.sh|0)+2*Math.round(cl(+w.mu||0,0,1)*100)],f:0,s,w:s*(w.b?.97:1)}};
/* somebody at random. warm: 0 freezing .. 1 hot */
function roll(n,warm,young){const r=k=>hs(n*3.7+1,k*13+1),at=(a,x)=>a[Math.min(a.length-1,Math.floor(x*a.length))],b=r(1)<.5?1:0,cold=warm<.35,hot=warm>.7,sk=Math.floor(Math.pow(r(2),1.2)*9),old=!young&&r(12)<.16,hair=b?at([8,8,9,10,7,sk>4?11:8,sk>4?5:9,4],r(8)):at([2,2,2,1,3,4,0,sk>4?5:2,sk>4?11:3,r(20)<.1?6:2],r(8));
  return{b,h:(b?64.5:70)+(r(10)-.5)*9,w:(r(11)+r(13)-1)*1.1+.22,mu:Math.pow(r(22),2.2)*.9,sk:SKIN[sk],ey:sk>3?EYES[Math.floor(r(14)*2)]:at(EYES,r(14)),hr:hair,hc:old?HAIR[7+Math.floor(r(5)*2)]:HAIR[Math.floor(Math.pow(r(5),1.3)*(sk>4?3:7))],be:b?0:at([0,0,0,0,1,1,4,2,3,old?5:0],r(15)),to:cold?at([3,2,3,2,1],r(6)):hot?at([0,0,0,4,6,0],r(6)):at([0,1,2,5,6,0,3],r(6)),tc:at(TOP,r(3)),bo:cold?at(b?[0,3,0,2]:[0,0,4,2],r(7)):hot?at(b?[1,5,1,0,3]:[1,1,0,4],r(7)):at(b?[0,3,5,0]:[0,0,4,2],r(7)),bc:at(BOT,r(4)*.85),sh:cold&&r(9)<.4||r(9)<.1?1:0,sc:at(SHOE,r(16)),ha:cold&&r(17)<.4?3:r(17)<.17?at([1,1,2],r(18)):0,xc:at(HATC,r(19)),gl:r(21)<.2?1:hot&&r(21)<.42?2:0}}
const look=(n,warm)=>lookOf(roll(n,warm));
/* you */
let mk='',mL=null;const me=()=>{const w=window.CFWHO?window.CFWHO.now():BASE,k=JSON.stringify(w);if(k!==mk){mk=k;mL=lookOf(w)}return mL};
/* ---------- poses ---------- hips, knees, shoulders, elbows, lean, arms out */
/* two bones that have to reach a point. dir 1 = elbow, -1 = knee */
function reach(L1,L2,dx,dy,dz,dir){let d=cl(Math.hypot(dx,dy,dz),.12,L1+L2-.004);const e=Math.acos(cl((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1)),y1=-(L1+L2*Math.cos(e)),z1=-L2*Math.sin(e)*dir,o=Math.asin(cl(dx/Math.max(.05,-y1),-.95,.95)),yc=y1*Math.cos(o);return[Math.atan2(dz,dy)-Math.atan2(z1,yc),e*dir,o]}
const wrap=a=>a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a;
/* ph = where in the two steps, run 0..1 */
function walk(ph,run,amp){const k=(amp==null?1:amp),A=(.4+.32*run)*k,l=p=>[A*Math.sin(p)+.05*run,-(.07+(.85+.75*run)*k*Math.pow(Math.max(0,Math.cos(p+.4)),2))],a=l(ph),b=l(ph+Math.PI),s=(.34+.4*run)*k;return{A:[a[0],b[0],a[1],b[1]],B:[-s*Math.sin(ph),s*Math.sin(ph),.22+1.25*run+.12*k*Math.max(0,-Math.sin(ph)),.22+1.25*run+.12*k*Math.max(0,Math.sin(ph))],T:-.03-.13*run,o:[.07,.07],y:(Math.abs(Math.cos(ph))-1)*.024*k-.004}}
/* steps: at a walk the legs keep up with the ground. In a run each step gets longer instead of the legs spinning faster. Gives double steps a second */
const cad=v=>v<2?v/1.42:1.41+(v-2)*.1;
/* how fast you can run, in meters a second: strong legs help, and so does carrying less */
const runV=w=>{w=Object.assign({},BASE,w);const f=cl(+w.w||0,-1,1),m=cl(+w.mu||0,0,1);return cl(4.6+1.9*m-1.5*Math.max(0,f)-.4*Math.max(0,-f)+(w.h-70)*.02,2.9,6.8)};
const stand=(t,n)=>{/* arms down, breathing, weight a little to one side */const s=Math.sin(t*.9+n),r=(hs(n,3)-.5)*.05;return{A:[.02+r,-.02-r,-.05,-.04],B:[.02+s*.015,-.02-s*.01,.16,.18],T:-.01+s*.004,o:[.07,.07],y:0}};
/* sitting: hands and feet go to points measured from the hip, in the seat's own space */
function sit(back,hand,foot){const c=Math.cos(-back),s=Math.sin(-back),q={A:[0,0,0,0],B:[0,0,0,0],T:back,o:[0,0],y:0,seat:1};for(const i of[0,1]){const sd=i?-1:1,h=hand[i];if(h){/* into the frame of the leaning back, from the shoulder */const y=h[1]-.03,z=h[2],Y=y*c-z*s+.03,Z=y*s+z*c,r=reach(.275,.3,(h[0]-sd*.2)*sd,Y-.505,Z,1);q.B[i]=wrap(r[0]);q.B[i+2]=r[1];q.o[i]=r[2]}else{q.B[i]=.55;q.B[i+2]=.75;q.o[i]=.04}
    const f=foot[i],r=reach(.42,.415,0,f[1],f[2],-1);q.A[i]=wrap(r[0]);q.A[i+2]=r[1]}return q}
/* ---------- drawing ---------- */
function make(T,scene){const mat=material(T),CAP=[40,70],sets=[14,6].map((n,i)=>{const g=mesh(T,n),m=new T.InstancedMesh(g,mat,CAP[i]),at={};for(const k of['aA','aB','aD','aC','aE','aF','aG']){at[k]=new T.InstancedBufferAttribute(new Float32Array(CAP[i]*4),4);at[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,at[k])}m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;scene.add(m);return{m,at,n:0,cap:CAP[i]}}),M=new T.Matrix4(),K=new T.Matrix4(),E=new T.Euler(0,0,0,'YXZ');
  /* l: {x,y,z,r | m, look, pose, f, near} */
  return{draw(l,cam,low){for(const s of sets)s.n=0;for(const p of l){const D=p.m?0:Math.hypot(p.x-cam.x,p.z-cam.z,(p.y||0)-cam.y),s=sets[p.near||D<(low?14:24)?0:1];if(s.n>=s.cap)continue;const i=s.n++,q=p.pose,k=p.look,sc=k.s;
      if(p.m)M.copy(p.m);else{E.set(0,-p.r,0);M.makeRotationFromEuler(E);M.setPosition(p.x,p.y+q.y*sc,p.z)}K.makeScale(k.w*sc,sc,k.w*sc);M.multiply(K);s.m.setMatrixAt(i,M);
      s.at.aA.setXYZW(i,...q.A);s.at.aB.setXYZW(i,...q.B);s.at.aD.setXYZW(i,q.T,q.o[0],q.o[1],(k.f|(p.f||0)|(q.seat?128:0))&~(p.no||0));s.at.aC.setXYZW(i,...k.c);s.at.aE.setXYZW(i,...k.e);s.at.aF.setXYZW(i,...k.h);s.at.aG.setXYZW(i,...k.k)}
    for(const s of sets){s.m.count=s.n;s.m.visible=s.n>0;if(s.n){s.m.instanceMatrix.needsUpdate=true;for(const k in s.at)s.at[k].needsUpdate=true}}},mat}}
/* ---------- people on the street ----------
   They keep to the sidewalk, wait at the curb, look both ways, and cross at the corner or at the painted crosswalk.
   O is the 3D view's start point, so every distance here is in meters. */
const SC=()=>window.CFSCENE,WALKS=/^(residential|unclassified|tertiary|secondary|primary|living_street|pedestrian|trunk)$/;
/* the streets of one map square, with the crossings on each */
function net(d){if(d.pn)return d.pn;const M=d.M,out=[],fg={},cell=(x,y)=>Math.floor(x/40)+','+Math.floor(y/40);
  for(const f of d.road){if(f.p.k!=='foot'||f.p.c==='path'||f.p.c==='steps')continue;for(const g of f.g)for(let i=2;i<g.length;i+=2){const a=[g[i-2]*M,g[i-1]*M,g[i]*M,g[i+1]*M];for(let p=Math.floor(Math.min(a[0],a[2])/40);p<=Math.max(a[0],a[2])/40;p++)for(let q=Math.floor(Math.min(a[1],a[3])/40);q<=Math.max(a[1],a[3])/40;q++)(fg[p+','+q]=fg[p+','+q]||[]).push(a)}}
  const cw=d.road.filter(f=>f.p.k==='cross').map(f=>{const g=f.g[0],n=g.length;return{a:[g[0]*M,g[1]*M],b:[g[n-2]*M,g[n-1]*M]}}),lit=new Set(d.bar.filter(b=>b.k!=='s').map(b=>Math.round(b.X)+','+Math.round(b.Y)));
  /* how far out the sidewalk is, looking sideways from the middle of the street */
  const side=(x,y,nx,ny,w)=>{let b=1e9;for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++)for(const s of fg[(Math.floor(x/40)+p)+','+(Math.floor(y/40)+q)]||[]){const dx=s[2]-s[0],dy=s[3]-s[1],l=Math.hypot(dx,dy);if(!l||Math.abs(dx*nx+dy*ny)>.42*l)continue;const D=nx*dy-ny*dx;if(Math.abs(D)<1e-6)continue;const t=((s[0]-x)*dy-(s[1]-y)*dx)/D,k=((s[0]-x)*ny-(s[1]-y)*nx)/D;if(k<-.05||k>1.05||t<w+.2||t>w+10)continue;b=Math.min(b,t)}return b<1e8?b:0};
  d.sw=side;
  for(const f of d.road){const p=f.p;if(p.k!=='road'||p.dirt||p.br||!WALKS.test(p.c))continue;for(const g of f.g){const pts=[],c=[0];for(let i=0;i<g.length;i+=2){pts.push([g[i]*M,g[i+1]*M]);if(i)c.push(c[c.length-1]+Math.hypot(pts[i/2][0]-pts[i/2-1][0],pts[i/2][1]-pts[i/2-1][1]))}const len=c[c.length-1];if(len<18)continue;const e={d,f,pts,c,len,w:p.w,x:[],off:null,big:/primary|secondary|trunk/.test(p.c)};
      e.at=u=>{u=cl(u,0,len);let i=1;while(i<c.length-1&&c[i]<u)i++;const a=pts[i-1],b=pts[i],l=c[i]-c[i-1]||1,t=(u-c[i-1])/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l]};
      e.lat=(u,s)=>{if(!e.off)e.off={};const k=Math.round(u/7)+(s>0?'r':'l');let v=e.off[k];if(v==null){const q=e.at(Math.round(u/7)*7),o=side(q[0],q[1],-q[3]*s,q[2]*s,p.w);v=e.off[k]=o||p.w+1.15}return v};
      for(const j of d.node){if(j.r<3)continue;let b=.7,at=-1;for(let i=1;i<pts.length;i++){const a=pts[i-1],q=pts[i],dx=q[0]-a[0],dy=q[1]-a[1],l=dx*dx+dy*dy;if(!l)continue;const t=cl(((j.X-a[0])*dx+(j.Y-a[1])*dy)/l,0,1),D=Math.hypot(j.X-a[0]-dx*t,j.Y-a[1]-dy*t);if(D<b){b=D;at=c[i-1]+t*Math.sqrt(l)}}if(at<0)continue;
        const q=e.at(at),n=[-q[3],q[2]],X={at,X:j.X,Y:j.Y,lit:lit.has(Math.round(j.X)+','+Math.round(j.Y)),w:{},lt:{},own:{},u:q[2],v:q[3]};let mw=0;for(const a of j.a){if(a[5])continue;const s=a[0]*n[0]+a[1]*n[1];if(Math.abs(s)>.45){X.w[s>0?1:-1]=Math.max(X.w[s>0?1:-1]||0,a[2]);mw=Math.max(mw,a[2])}}
        for(const k of cw){const mx=(k.a[0]+k.b[0])/2-j.X,my=(k.a[1]+k.b[1])/2-j.Y;if(Math.hypot(mx,my)>26)continue;const al=mx*q[2]+my*q[3],la=mx*n[0]+my*n[1],kx=k.b[0]-k.a[0],ky=k.b[1]-k.a[1],kl=Math.hypot(kx,ky)||1,par=Math.abs((kx*q[2]+ky*q[3])/kl);if(par>.8&&Math.abs(al)<mw+3&&Math.abs(la)>p.w*.6&&Math.abs(la)<p.w+12)X.lt[la>0?1:-1]=Math.abs(la);else if(par<.55&&Math.abs(la)<p.w+2.5&&Math.abs(al)>1.5)X.own[al>0?1:-1]=at+al}
        X.mw=mw;e.x.push(X)}e.x.sort((a,b)=>a.at-b.at);out.push(e)}}
  return d.pn=out}
const HOUR=[.05,.04,.03,.03,.04,.1,.3,.7,.85,.85,.9,1,1,1,1,1,1,1,.85,.7,.5,.35,.2,.1];
let PP=[],PO=null,PT=0,want=0,nid=1;const SEE=108;
/* e: {O, x, z, dt, cars:[{x,z,r,v}], light(x,z,u,v)->[k, ms since it changed], cap, dull, hot} */
function step(e){const S=SC(),O=e.O;if(!S||!O)return PP;if(PO!==O){PO=O;PP=[];PT=0}const dt=Math.min(.1,e.dt),E=S.env();
  if((PT-=dt)<=0){PT=.7;const L=[];let town=0,W=0;for(let Y=Math.floor(O.y+(e.z-SEE)/O.M);Y<=Math.floor(O.y+(e.z+SEE)/O.M);Y++)for(let X=Math.floor(O.x+(e.x-SEE)/O.M);X<=Math.floor(O.x+(e.x+SEE)/O.M);X++){const q=S.get(X,Y),d=q&&q.d;if(!d)continue;const ox=(X-O.x)*O.M,oz=(Y-O.y)*O.M,s=O.M/d.M;
      for(const f of d.build){if(Math.hypot(ox+(f.B[0]+f.B[2])/2*s-e.x,oz+(f.B[1]+f.B[3])/2*s-e.z)<SEE)town+=f.p.k==='house'?.3:f.p.k==='shed'||f.p.k==='garage'?0:1.5}
      for(const r of net(d)){const b=r.f.B;if(ox+b[0]*s>e.x+SEE||ox+b[2]*s<e.x-SEE||oz+b[1]*s>e.z+SEE||oz+b[3]*s<e.z-SEE)continue;const w=r.len*(r.big?1.6:/tertiary/.test(r.f.p.c)?1.3:1);W+=w;L.push([W,r,ox,oz,s])}}
    want=Math.round(e.cap*Math.pow(cl(town/42,0,1),.85)*(HOUR[E.hour]||.5)*(e.wet?.4:1)*(E.snow?.7:1));if(town<2)want=0;PP=PP.filter(p=>p.D<SEE+30);const first=!PP.length;
    for(let n=0,g=0;PP.length<want&&n<(first?40:4)&&g<120&&L.length;g++){const t=Math.random()*W,q=L.find(l=>l[0]>=t);if(!q)break;const r=q[1],u=3+Math.random()*(r.len-6),a=r.at(u),D=Math.hypot(q[2]+a[0]*q[4]-e.x,q[3]+a[1]*q[4]-e.z);if(D>SEE||D<(first?9:62)||r.x.some(x=>Math.abs(x.at-u)<x.mw+3))continue;n++;const side=Math.random()<.5?1:-1,id=nid++,run=E.hour>4&&E.hour<21&&!e.wet&&Math.random()<.07?1:0,dir=Math.random()<.5?1:-1,v=run?2.7+Math.random()*.5:1.12+Math.random()*.42,two=!run&&Math.random()<.22?2:1;
      for(let k=0;k<two;k++)PP.push({id:id+k*.5,e:r,ox:q[2],oz:q[3],s:q[4],u:u,sd:side,dir,v,run,ph:Math.random()*6,j:k?.62:(Math.random()-.5)*.5,lat:side*(r.lat(u,side)+(k?.62:0)),mode:'walk',go:0,D,look:look(id*3+k,e.warm),t:0,done:null,am:1,ld:k?PP[PP.length-1]:null});nid++}}
  for(const p of PP)move(p,e,dt);return PP}
/* is it safe to walk from a to b? Looks at every car that could get there first */
function safe(e,ax,az,bx,bz,T,lit){const mx=(ax+bx)/2,mz=(az+bz)/2,h=Math.hypot(bx-ax,bz-az)/2;for(const c of e.cars){const dx=mx-c.x,dz=mz-c.z,D=Math.hypot(dx,dz);if(D>170)continue;const fx=Math.sin(c.r),fz=-Math.cos(c.r),al=dx*fx+dz*fz,la=Math.abs(dx*fz-dz*fx),v=c.v||0,cross=Math.abs((bx-ax)*fz-(bz-az)*fx)/(2*h||1);if(al<-h-3)continue;const wide=cross>.5?h+2:4;if(D<4.5)return false;if(la<wide&&v>.6&&al<v*(lit?3.2:T)+5)return false}return true}
function move(p,e,dt){const r=p.e,L=p.ld;p.t+=dt;let v=p.v,tl,stop=0;
  if(L&&L.e===r&&L.D<999){/* walking with somebody: next to them, step for step */p.u=L.u;p.sd=L.sd;p.dir=L.dir;p.lat=L.lat+(L.sd||1)*.62;p.am=L.am;p.ph=L.ph+.5;p.mode=L.mode}
  else{/* the person they walked with is gone */if((p.mode==='wait'||p.mode==='cross')&&!p.plan)p.mode='walk';
    if(p.mode==='walk'){/* the next corner */let n=null;for(const x of r.x){const a=(x.at-p.u)*p.dir;if(a>-.2&&a<34&&x!==p.done&&(!n||a<n.a))n={x,a}}
      if(n&&!p.plan){const x=n.x,own=x.own[-p.dir],end=x.at<8||x.at>r.len-8,k=Math.random(),q=own!=null?own:x.at-p.dir*(Math.max(x.mw,3)+2.4);if((q-p.u)*p.dir>.3&&(k<(own!=null||x.lit?.34:.1)||end&&k<.9))p.plan={x,k:'own',u:q,back:end};else p.plan={x,k:x.w[p.sd]?'side':'on',u:x.at-p.dir*((x.w[p.sd]||0)+1.3)}}
      if(p.plan){const a=(p.plan.u-p.u)*p.dir;if(a<=.12){if(p.plan.k==='on'){p.done=p.plan.x;p.plan=null}else{p.mode='wait';p.w=0;p.lk=0}}}
      else if(p.u<2.5&&p.dir<0||p.u>r.len-2.5&&p.dir>0){/* the street ends at the edge of the map square */p.dir=-p.dir;p.done=null}}
    if(p.mode==='wait'){stop=1;p.w=(p.w||0)+dt;const q=p.plan,x=q.x,a=r.at(q.u),nx=-a[3],ny=a[2],P=(u,l)=>{const g=r.at(u);return[p.ox+(g[0]-g[3]*l)*p.s,p.oz+(g[1]+g[2]*l)*p.s]},A=P(q.u,p.lat),B=q.k==='own'?P(q.u,-p.sd*r.lat(q.u,-p.sd)):P(2*x.at-q.u,p.lat),l=Math.hypot(B[0]-A[0],B[1]-A[1]),T=l/1.45+1.2;let ok=p.w>.5;
      if(ok&&x.lit&&e.light){/* walk when the cars going your way have a fresh green */const d=q.k==='own'?[nx,ny]:[a[2],a[3]],g=e.light(p.ox+x.X*p.s,p.oz+x.Y*p.s,d[0],d[1]);ok=!g||g[0]==='g'&&g[1]>(l/1.55+.6)*1000}
      if(ok&&(p.w-(p.lk||0)>.35||p.w<p.lk)&&(p.lk=p.w,1)&&safe(e,A[0],A[1],B[0],B[1],T,x.lit)&&!(e.future&&e.future(A[0],A[1],B[0],B[1],T))){p.mode='cross';stop=0;p.fr=p.sd;p.d0=0}else if(p.w>70&&!x.lit){/* too busy: turn around */p.dir=-p.dir;p.done=null;p.plan=null;p.mode='walk'}}
    /* a train is coming: wait before the tracks */if(p.mode==='walk'&&window.CFTRAIN&&p.x!=null){if((p.rt=(p.rt||0)-dt)<=0){p.rt=.3;p.rh=CFTRAIN.hold(p.x,p.z,p.r)}if(p.rh)stop=1}
    const c=p.mode==='cross',q=p.plan;if(c)v=Math.max(v,1.5)*(1+.06);
    if(c&&q.k==='own'){const to=-p.fr*r.lat(q.u,-p.fr);p.lat+=Math.sign(to-p.lat)*v*dt;p.u+=(q.u-p.u)*Math.min(1,dt*3);p.hx=-p.fr;if(Math.abs(to-p.lat)<v*dt*1.5){p.sd=-p.fr;p.mode='walk';p.plan=null;p.done=q.back?null:q.x;if(q.back)p.dir=-p.dir;p.done=q.x;p.hx=0}}
    else{p.hx=0;p.am+=((stop?0:1)-p.am)*Math.min(1,dt*7);if(!stop)p.u+=p.dir*v*dt;let t=r.lat(p.u,p.sd)+p.j*.5;const X=q&&q.x;if(X&&X.lt[p.sd]&&q.k==='side'&&Math.abs(X.at-p.u)<(X.w[p.sd]||0)+7)t=X.lt[p.sd];const g=p.sd*t-p.lat;p.lat+=cl(g,-1,1)*Math.min(1,dt*1.6)*(stop?.3:1);if(c&&(p.u-q.x.at)*p.dir>(q.x.w[p.sd]||0)+1.1){p.done=q.x;p.plan=null;p.mode='walk'}}}
  if(p.mode==='cross')p.am+=(1-p.am)*Math.min(1,dt*7);
  const a=r.at(p.u),x=p.ox+(a[0]-a[3]*p.lat)*p.s,z=p.oz+(a[1]+a[2]*p.lat)*p.s;if(p.x!=null){const dx=x-p.x,dz=z-p.z,m=Math.hypot(dx,dz);if(m>.002){const h=Math.atan2(dx,-dz),k=((h-p.r+Math.PI*3)%TAU+TAU)%TAU-Math.PI;p.r+=k*(1-Math.exp(-dt/.16))}else if(p.mode==='wait'&&p.plan){/* face the other side */const f=p.plan.k==='own'?-p.sd:0,h=f?Math.atan2(-a[3]*f,-a[2]*f):Math.atan2(a[2]*p.dir,-a[3]*p.dir),k=((h-p.r+Math.PI*3)%TAU+TAU)%TAU-Math.PI;p.r+=k*(1-Math.exp(-dt/.3))}if(!L)p.ph+=m*TAU/(p.run?2.3:1.42*p.look.s)}else p.r=Math.atan2(a[2]*p.dir,-a[3]*p.dir);
  p.x=x;p.z=z;p.D=Math.hypot(x-e.x,z-e.z)}
const poseOf=(p,t)=>{const m=p.am;if(m<.04)return stand(t,p.id);return walk(p.ph,p.run,m)};
/* ---------- your own walk ----------
   The same sidewalks as everybody else. A walk is planned down the middle of the street, so this moves it over to the sidewalk,
   around the corners, and across the street where only the other side has one. */
const sw=(d,x,y,nx,ny,w)=>{net(d);return d.sw(x,y,nx,ny,w)};
/* s: 1 is the right side of the way you are going, -1 the left. o: meters from this spot to the sidewalk */
function sideAt(lat,lng,deg,s){const S=SC();if(!S)return null;const X=(lng+180)/360*16384,Y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*16384,q=S.get(Math.floor(X),Math.floor(Y)),d=q&&q.d;if(!d)return null;const M=d.M,x=(X-Math.floor(X))*M,y=(Y-Math.floor(Y))*M,a=deg*Math.PI/180,r=S.roadNear(d,x,y,[Math.sin(a),-Math.cos(a)],13);if(!r)return{o:0,real:0,none:1};
  let nx=-r.uy,ny=r.ux;if((nx*Math.cos(a)+ny*Math.sin(a))*s<0){nx=-nx;ny=-ny}const w=r.f.p.w,b=sw(d,r.x,r.y,nx,ny,w);let e=b||w+1.5;if(!b){/* no sidewalk: the edge of an aisle or alley, or beside the road, but never through a wall */const c=r.f.p;if(c.k!=='road'||c.c==='service')e=w*.55;else{const u=r.x+nx*e,v=r.y+ny*e;if(d.build.some(g=>u>g.B[0]-.6&&u<g.B[2]+.6&&v>g.B[1]-.6&&v<g.B[3]+.6&&(CFTL.inPoly(g.g,u/M,v/M)||CFTL.inPoly(g.g,(u+nx*.6)/M,(v+ny*.6)/M))))e=w-.5}}return{o:e-((x-r.x)*nx+(y-r.y)*ny),real:b?1:0,one:r.f.p.one?1:0}}
let FT=null;
/* the street under this spot, and the light at its corner */
function under(lat,lng){const S=SC(),X=(lng+180)/360*16384,Y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*16384,q=S&&S.get(Math.floor(X),Math.floor(Y)),d=q&&q.d;if(!d)return null;const x=(X-Math.floor(X))*d.M,y=(Y-Math.floor(Y))*d.M,r=S.roadNear(d,x,y,null,12);/* the pavement flares out where two streets meet */const r2=r&&r.d<r.f.p.w+3.2&&S.roadNear(d,x,y,[-r.uy,r.ux],12);return{d,x,y,fl:!!r2&&r2.f.p.k==='road'&&r2.d<r2.f.p.w+3.2,on:!!r&&r.f.p.k==='road'&&WALKS.test(r.f.p.c)&&!r.f.p.br&&r.d<r.f.p.w-.2}}
/* may you step off the curb? A and B are the two curbs, in lat and lng. Returns 1 to go, 0 to wait, and T.why says for what */
function cross(T,A,B,mid,wait){const X=window.CF3D&&CF3D.on()&&CF3D.port&&CF3D.port.O()?CF3D.port:null,K=111319.5,kx=K*Math.cos(A[0]*Math.PI/180),dx=(B[1]-A[1])*kx,dz=-(B[0]-A[0])*K,l=Math.hypot(dx,dz)||1,u=dx/l,v=dz/l;T.face=Math.atan2(u,-v);let g=null,lit=0;
  const C=[(A[0]+B[0])/2,(A[1]+B[1])/2],q=mid?null:under(C[0],C[1]);if(q){let b=26,n=null;for(const k of q.d.bar){if(k.k==='s')continue;const D=Math.hypot(k.X-q.x,k.Y-q.y);if(D<b){b=D;n=k}}if(n){lit=1;if(X){const w=X.W(C[0],C[1]);g=X.ped(w[0]+n.X-q.x,w[1]+n.Y-q.y,u,v)}
      else{const o=SC().sigOf(q.d,n.X,n.Y);g=o?SC().phase(o,NOW(),u,v):null}if(!g)lit=0}}
  T.why=lit?'light':'cars';if(lit&&wait<140&&!(g[0]==='g'&&g[1]>Math.min(20,l/1.55+.6)*1000))return 0;if(!lit&&wait<1.5)return 0;if(!X||wait>(lit?140:75))return 1;
  const a=X.W(A[0],A[1]),b=X.W(B[0],B[1]),cars=window.CFPLAY&&CFPLAY.cars?CFPLAY.cars():[];return safe({cars},a[0],a[1],b[0],b[1],(l/1.45+1.2)*(wait>40?.55:1),lit)?1:0}
function foot(L,f,dt,left){const P=L.pts;if(P.length<2)return null;const c=cumOf(P),tot=c[c.length-1];if(!(tot>1))return null;const K=111319.5,kx=K*Math.cos(P[0][0]*Math.PI/180),xy=p=>[(p[1]-P[0][1])*kx,-(p[0]-P[0][0])*K],m=cl(f,0,1)*tot,home=left?1:-1;
  if(!FT||FT.L!==L){FT={L,s:home,c:new Map(),o:6.5,q:null,h:null,t:0,cs:cornersOf(P)};const l=S.loc;if(m<4&&l&&l.place==='road'){const q=xy([l.lat,l.lng]),a=xy(P[0]);if(Math.hypot(q[0]-a[0],q[1]-a[1])<30)FT.q=q}}
  const T=FT,at=u=>{u=cl(u,0,tot);const p=xy(atM(P,c,u)),a=xy(atM(P,c,Math.max(0,u-3))),b=xy(atM(P,c,Math.min(tot,u+3))),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0],p[1],(b[0]-a[0])/l,(b[1]-a[1])/l]};
  const raw=(k,s)=>{const id=k+(s>0?'r':'l');let v=T.c.get(id);if(v)return v;const u=cl(k*5,0,tot),p=atM(P,c,u),g=at(u);v=sideAt(p[0],p[1],Math.atan2(g[2],-g[3])*180/Math.PI,s);if(v)T.c.set(id,v);return v};
  const off=u=>{const k=u/5,i=Math.floor(k),a=raw(i,T.s),b=raw(i+1,T.s),A=a&&!a.none?a.o:null,B=b&&!b.none?b.o:null;if(A==null&&B==null)return T.o;return T.o=A==null?B:B==null?A:Math.abs(A-B)>2.5?(k-i<.5?A:B):A+(B-A)*(k-i)};
  /* the corner you are at, if any */
  let j=-1;for(let i=0;i<T.cs.length;i++)if(Math.abs(T.cs[i]-m)<35&&(j<0||Math.abs(T.cs[i]-m)<Math.abs(T.cs[j]-m)))j=i;
  if((T.t-=dt)<=0&&(j<0||Math.abs(T.cs[j]-m)>20)){T.t=.5;const L3=s=>[0,3,6].map(k=>raw(Math.round(m/5)+k,s)),A=L3(T.s),B=L3(-T.s);if(A.every(Boolean)&&B.every(Boolean)&&!A.some(v=>v.real)&&(B.every(v=>v.real)||T.s===home&&A.every(v=>v.one)&&!T.sw)){if(!T.x)T.x={a:m,b:m,mid:1}}}
  const line=m=>{let j=-1;for(let i=0;i<T.cs.length;i++)if(Math.abs(T.cs[i]-m)<35&&(j<0||Math.abs(T.cs[i]-m)<Math.abs(T.cs[j]-m)))j=i;
  let x,z;const mid=()=>{const g=at(m),o=off(m)*T.s;x=g[0]-g[3]*o;z=g[1]+g[2]*o};
  if(j<0)mid();else{const v=T.cs[j],R=Math.min(35,(j?(v-T.cs[j-1])/2:v),(j<T.cs.length-1?(T.cs[j+1]-v)/2:tot-v));if(R<4||Math.abs(m-v)>R)mid();else{
    const V=at(v),A=at(v-Math.min(12,R)),B=at(v+Math.min(12,R)),l1=Math.hypot(V[0]-A[0],V[1]-A[1])||1,l2=Math.hypot(B[0]-V[0],B[1]-V[1])||1,u1=[(V[0]-A[0])/l1,(V[1]-A[1])/l1],u2=[(B[0]-V[0])/l2,(B[1]-V[1])/l2],g=Math.min(16,R),o1=off(v-g)*T.s,o2=off(v+g)*T.s,cr=u1[0]*u2[1]-u1[1]*u2[0],dt2=u1[0]*u2[0]+u1[1]*u2[1];
    if(Math.abs(cr)<.45)mid();else{/* where the two sidewalks meet, measured along each street */const lim=R*.85,a1=cl((o1*dt2-o2)/cr,-lim,28),b1=cl((o1-o2*dt2)/cr,-28,lim),t=Math.abs(m-v)/R;let e,u,o;if(m<v){e=a1-t*(R+a1);u=u1;o=off(Math.min(m,v-g))*T.s}else{e=b1+t*(R-b1);u=u2;o=off(Math.max(m,v+g))*T.s}
      const k=(m<v?e<0:e>0),p=k?at(v+e):[V[0]+u[0]*e,V[1]+u[1]*e,u[0],u[1]],d=k&&Math.abs(e)>3.5?p:[p[0],p[1],u[0],u[1]];x=d[0]-d[3]*o;z=d[1]+d[2]*o}}}
  return[x,z]},ll=p=>[P[0][0]-p[1]/K,P[0][1]+p[0]/kx];
  /* the next street in your way. You stop at the curb, wait for the signal or a gap, and then go */
  if(!T.x&&(T.sc=(T.sc||0)-dt)<=0){T.sc=.5;const o0=T.o,N=Math.min(46,tot-m);let a=null,fa=null,off1=0,ok=1;for(let k=T.past?Math.max(0,T.past-m):0;k<=N;k+=1){const p=ll(line(m+k)),q=under(p[0],p[1]);if(!q){ok=0;break}if(!q.on){if(a!=null){if(k-a>=3){T.x={a:m+(fa!=null&&a-fa<=5?fa:a)-1,b:m+k+.5};break}a=null}if(q.fl){if(fa==null)fa=k}else fa=null;off1=1}else if(off1&&a==null)a=k}T.o=o0}
  let hold=0,lk=0;if(T.x&&m>=T.x.a){const X=T.x;if(!X.go&&(m>X.a+4||dt>=1))X.go=1;if(!X.go){X.w=(X.w||0)+dt;if((X.t=(X.t||0)-dt)<=0){X.t=.25;let A,B;if(X.mid){A=ll(line(m));T.s=-T.s;const o0=T.o;B=ll(line(m));T.s=-T.s;T.o=o0}else{A=ll(line(X.a));B=ll(line(X.b))}if(cross(T,A,B,X.mid,X.w)){X.go=1;if(X.mid){T.s=-T.s;T.sw=1}}}
      if(!X.go){hold=1;T.hs=(T.hs||0)+dt;/* look left, look right */if(T.why==='cars'&&X.w%4<1.8)lk=-(left?-1:1)*Math.sin(X.w%4/1.8*TAU)*.75}}if(X.go&&(X.mid||m>=X.b)){T.past=m;T.x=null}}
  /* a train: the whole walk waits for it, the way it does at a corner */
  if(!hold&&window.CFTRAIN&&T.h!=null&&T.q&&dt<1){const X=window.CF3D&&CF3D.on()&&CF3D.port.O()?CF3D.port:null;if(X){if((T.rt=(T.rt||0)-dt)<=0){T.rt=.3;const w=X.W(P[0][0]-T.q[1]/K,P[0][1]+T.q[0]/kx);T.rh=CFTRAIN.hold(w[0],w[1],T.h)}if(T.rh){hold=1;T.why='train';T.face=T.h;}}}
  T.hold=hold;const[x,z]=line(m);
  /* follow that line on foot: no jumps, no sliding sideways */
  const sp=L.t1>L.t0?tot/(L.t1-L.t0)*1000:1.34;if(!T.q||!isFinite(T.q[0]))T.q=[x,z];const dx=x-T.q[0],dz=z-T.q[1],D=Math.hypot(dx,dz);if(D>45||dt>=1)T.q=[x,z];else{const mv=hold&&T.why==='train'?0:Math.min(D*(1-Math.exp(-dt/.4)),Math.min(sp,1.7)*1.6*dt);if(D>1e-6){T.q[0]+=dx/D*mv;T.q[1]+=dz/D*mv}if(mv>dt*.15){const h=Math.atan2(dx,-dz);T.h=T.h==null?h:T.h+(((h-T.h+Math.PI*3)%TAU+TAU)%TAU-Math.PI)*(1-Math.exp(-dt/.22))}else if(hold&&T.face!=null&&T.h!=null)T.h+=(((T.face-T.h+Math.PI*3)%TAU+TAU)%TAU-Math.PI)*(1-Math.exp(-dt/.35))}
  if(T.h==null){const g=at(m);T.h=Math.atan2(g[2],-g[3])}
  return{lat:P[0][0]-T.q[1]/K,lng:P[0][1]+T.q[0]/kx,deg:T.h*180/Math.PI,hold,lk}}
const waiting=()=>FT&&FT.hold&&S.trip&&S.trip.legs.includes(FT.L)?FT.why==='train'?'waiting for a train':FT.why==='light'?'waiting for the walk signal':'waiting for a gap in traffic':'';
window.CFPPL={waiting,footState:()=>FT,foot,sideAt,sw,make,mesh,look,lookOf,roll,me,BASE,OPT,LONG,get ME(){return me()},pack,F,walk,cad,runV,stand,sit,reach,step,poseOf,net,all:()=>PP,clear:()=>{PP=[];PO=null},HUMAN:{hip:.92,sh:1.425,eye:1.665}};
})();
