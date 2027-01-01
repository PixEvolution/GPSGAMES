/* CARPG — Redline Digital. Body parts you can swap: hood, doors, front end and back end, from a salvage yard, new, or from another car of yours;
   and the parts that change how a car looks: spoilers, scoops, flares, a roof rack, wheels. The side view, the view from above and the 3D car all show them.
   o.bp = {h,d,f,r}: the color of a panel that is not the color of the car. spec.bf = the parts it did not come with, spec.bx = the ones taken off. The game runs without this file. */
(()=>{'use strict';
const P={h:['Hood','the hood',2.2,2,1,.8],d:['Doors','the doors',5,3,1.7,1],f:['Front bumper and fenders','the front end',6,3,1.6,1.1],r:['Trunk and rear bumper','the back end',4,3,1.4,.9]};
const ST={sp1:['Lip spoiler',160,2,2],sp2:['Spoiler on posts',260,3,2],wing:['Big wing',480,4,3],sc:['Hood scoop',210,4,3],rk:['Roof rack',240,1.5,1],fl:['Fender flares',320,6,3],w0:['Plain steel wheels',240,1.2,1],w1:['Five-spoke wheels',620,1.2,1],w2:['Many-spoke wheels',760,1.2,1]},WH=()=>window.CFWH;
const kindOf=s=>window.CFA.shape(window.CFA.designOf(s),window.CFA.eraOf(s.y)).kind;
const fits=(s,k)=>{const K=kindOf(s),open=['sedan','large','coupe','muscle','sports','convert'].includes(K);return k==='sp1'||k==='sp2'||k==='wing'?open||K==='hatch'||K==='micro':k==='rk'?['wagon','suv','cross','minivan','hatch','jeep','box'].includes(K):k==='sc'?!/van|micro|box/.test(K):true};
const has=(s,k)=>window.CFA.shape(window.CFA.designOf(s),window.CFA.eraOf(s.y)).f[k];
/* the same body: a part from one bolts onto the other */
const same=(a,b)=>{if(a.make!==b.make)return false;const f=s=>window.CFA.designOf(s).split('/').slice(0,4).join('/'),L=window.CFLINE,l=s=>{const q=L&&L.line(s);return q?q.join('|'):s.model};return l(a)===l(b)&&f(a)===f(b)};
const sale=c=>c.sale&&c.sale.buyer;
function donors(c,all){return all.filter(d=>d.id!==c.id&&!d.trailer&&!d.spec.bike&&d.at==='garage'&&c.at==='garage'&&d.prop===c.prop&&!d.job&&!d.lookT1&&!d.onTrl&&!sale(d)&&same(c.spec,d.spec))}
const colorOf=(o,k)=>o.bp&&o.bp[k]||window.CFA.paint(o)[1];
/* what can be done to this car now. k: how much parts cost for a car of its price. all: your cars */
function options(c,k,all){const out=[],ds=donors(c,all);
  for(const p in P){const q=P[p];
    out.push({g:'panel',t:'b_'+p+'_y',n:q[0]+' from a salvage yard',parts:130*q[4]*k,hrs:q[2]*.8,skill:q[3],inside:false,gain:'Cheap and straight, in whatever color the yard has.'+(p==='d'?' Gets rid of dented doors.':'')});
    out.push({g:'panel',t:'b_'+p+'_n',n:q[0]+', new and painted to match',parts:430*q[4]*k,hrs:q[2]*1.6,skill:q[3]+1,inside:true,gain:'Looks like it came with the car.'});
    for(const d of ds)if(colorOf(d,p)!==colorOf(c,p))out.push({g:'panel',t:'b_'+p+'_c'+d.id,n:q[0]+' from your '+d.spec.y+' '+d.spec.model,parts:12*k,hrs:q[2],skill:q[3],inside:false,gain:'The two cars trade parts. Only clips and bolts to buy.'})}
  if(c.bp&&Object.keys(c.bp).length)out.push({g:'panel',t:'b_paint',n:'Paint the odd panels to match',parts:140*Object.keys(c.bp).length*k,hrs:5*Object.keys(c.bp).length,skill:3,inside:true,gain:'One color again.'});
  for(const s in ST){const q=ST[s];if(!fits(c.spec,s))continue;const on=has(c.spec,s);if(s[0]==='w'&&s!=='wing'){if(!on&&!WH())out.push({g:'look',t:'b_+_'+s,n:q[0],parts:q[1]*k,hrs:q[2],skill:q[3],inside:false,gain:'A set of four. Your tires move over.'});continue}
    out.push(on?{g:'look',t:'b_-_'+s,n:'Take off: '+q[0].toLowerCase(),parts:0,hrs:q[2]*.4,skill:q[3]>1?q[3]-1:0,inside:false,gain:'Leaves a clean panel.'}:{g:'look',t:'b_+_'+s,n:q[0],parts:q[1]*k,hrs:q[2],skill:q[3],inside:s==='fl'||s==='sc',gain:'Looks only. It does not make the car faster.'})}
  if(WH())out.push(...WH().options(c,k,all));return out}
const put=(s,k,on)=>{const ex=/^w\d$/.test(k)?/^w\d$/:/^(sp1|sp2|wing)$/.test(k)?/^(sp1|sp2|wing)$/:null,bf=(s.bf?s.bf.split('.'):[]).filter(q=>q!==k&&!(ex&&ex.test(q))),bx=(s.bx?s.bx.split('.'):[]).filter(q=>q!==k);if(on){if(ex&&!/^w\d/.test(k))for(const q of['sp1','sp2','wing'])if(q!==k&&!bx.includes(q))bx.push(q);bf.push(k)}else bx.push(k);if(bf.length)s.bf=bf.join('.');else delete s.bf;if(bx.length)s.bx=bx.join('.');else delete s.bx};
/* the job is done. api: byId, undent */
function apply(c,t,api){const[,a,b]=t.split('_');if(a==='W')return WH()?WH().apply(c,t.split('_').slice(2),api,api.kind):'';if(a==='paint'){delete c.bp;return'Every panel is the same color again.'}
  if(a==='+'||a==='-'){put(c.spec,b,a==='+');return a==='+'?ST[b][0]+' on.':ST[b][0]+' off.'}
  const set=(o,k,v)=>{const own=window.CFA.paint(o)[1];o.bp=Object.assign({},o.bp);if(v===own)delete o.bp[k];else o.bp[k]=v;if(!Object.keys(o.bp).length)delete o.bp};let x=P[a][0]+' on.';
  if(b==='n')set(c,a,window.CFA.paint(c)[1]);else if(b==='y'){const q=window.CFA.paint({spec:c.spec,eoff:'yard'+Math.random()});set(c,a,q[1]);x=P[a][0]+' on, in '+q[0].toLowerCase()+'.'}
  else{const d=api.byId(+b.slice(1));if(!d)return'The other car is gone, so nothing was swapped.';const m=colorOf(c,a);set(c,a,colorOf(d,a));set(d,a,m);x=P[a][0]+' swapped with the '+d.spec.y+' '+d.spec.model+'.'}
  if(a==='d'&&b[0]!=='c')api.undent(c);return x}
/* in words, for the page of a car */
const NM=h=>{const l=window.CFA.paints;const q=l&&l.find(p=>p[1]===h);return q?q[0].toLowerCase():'another color'};
function line(o){const l=[];for(const k in o.bp||{})l.push(P[k][1]+' '+(k==='d'?'are ':'is ')+NM(o.bp[k]));if(WH()&&WH().line(o.spec))l.push(WH().line(o.spec));for(const k of(o.spec.bf||'').split('.'))if(ST[k]&&!(WH()&&/^w\d$/.test(k)))l.push(ST[k][0].toLowerCase());return l.join(', ')}
/* buyers pay less for a car in three colors, and not everybody wants a big wing */
const worth=o=>Math.max(.86,1-.035*Object.keys(o.bp||{}).length-(/wing/.test(o.spec.bf||'')?.02:0))*(WH()?WH().worth(o.spec):1)*(window.CFWRENCH&&o.tr?CFWRENCH.worth(o):1);
/* four numbers for the 3D car: hood, doors, front, back. 0 is its own color */
const pack=o=>['h','d','f','r'].map(k=>o.bp&&o.bp[k]?1+parseInt(o.bp[k].slice(1),16):0);
window.CFBODY={P,ST,options,apply,line,worth,pack,donors,same};
})();
