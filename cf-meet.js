/* CARPG — Redline Digital. Meeting a seller in 3D: they stand by the car they are selling. Walk up, ask what you want to know, look at it, make an offer and pay on the spot.
   What a car is worth and what a seller agrees to is worked out in carpg.html, so it is the same deal as on the listing page. The game runs without this file. */
(function(){
const V=()=>window.CF3D,P=()=>window.CFPLAY,VO=()=>window.CFVOICE,Y=()=>window.CFPPL;let met={},last={},at={};
const there=l=>l&&l.addr&&l.meet&&!l.deliv&&!l.done&&!(l.meetFrom&&NOW()<l.meetFrom)&&!(S.trip&&S.trip.mode==='test'&&S.trip.carL===l.id)&&!(S.ctl&&S.ctl.td===l.id);
const idOf=l=>Y().match(l.id*7+3,l.seller.name);
/* who stands around there. t: seconds */
function folk(t){const o=[];if(!V()||!Y())return o;const X=V().port,me=P()&&P().pos()||V().world().me;for(const c of X.parked()){if(!c.mineId||c.mineId[0]!=='l')continue;const l=listingById(+c.mineId.slice(1));if(!there(l))continue;const fx=Math.sin(c.r),fz=-Math.cos(c.r),rx=Math.cos(c.r),rz=Math.sin(c.r);/* by the front fender, on the side away from the street */const s=l.id%2?1:-1,x=c.x+rx*1.62*s+fx*.95,z=c.z+rz*1.62*s+fz*.95,D=me&&me.x!=null?Math.hypot(me.x-x,me.z-z):99;at[l.id]={x,z};
    const want=D<14?Math.atan2(me.x-x,-(me.z-z)):c.r+Math.PI/2*s+Math.sin(t*.2+l.id)*.3,q=last[l.id]==null?want:last[l.id],k=((want-q+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;last[l.id]=q+k*.09;const id=idOf(l);o.push({x,z,r:last[l.id],id,l,D,pose:Y().stand(t,id,1)});
    /* they see you coming */if(D<6.5&&S.ctl&&S.ctl.k==='walk'&&!met[l.id]&&VO()){met[l.id]=1;setTimeout(()=>VO().sell(l,'hey',at[l.id]),200)}else if(D<25&&VO())VO().ready(VO().seller(l,at[l.id]))}return o}
/* the one within reach */
const near=me=>{let b=null,d=3.4;for(const i in at){const l=listingById(+i);if(!there(l))continue;const D=Math.hypot(at[i].x-me.x,at[i].z-me.z);if(D<d){d=D;b=l}}return b};
const offer=me=>{const l=near(me);return l?'<button class="b" onclick="G.mt(\'talk\','+l.id+')">💬 Talk to '+esc(l.seller.name)+' · '+esc(carName(l.spec))+'</button>':byCar(me)};
/* you are where the car is, but the seller is not within reach, or not there yet */
const by=()=>{if(!S.loc||S.trip)return null;let b=null,d=45;for(const l of S.listings){if(!l.addr||!l.meet||l.deliv||l.done||S.ctl&&S.ctl.td===l.id)continue;const w=window.CFSCENE&&CFSCENE.where?CFSCENE.where('l'+l.id):null,p=S.ctl&&P()&&P().where?P().where():S.loc,D=Math.min(hav(p,l.meet),w?hav(p,{lat:w[0],lng:w[1]}):1e9);if(D<d){d=D;b=l}}return b};
const byCar=()=>{const l=by();return!l?'':l.meetFrom&&NOW()<l.meetFrom?'<div class="dim">'+esc(l.seller.name)+' comes at '+clock(l.meetFrom)+'.</div>':'<button class="b" onclick="G.mt(\'talk\','+l.id+')">🔎 Check out the '+esc(carName(l.spec))+'</button>'};
let said='';
const story=l=>{const t=l.seller.type;return l.dead?'dead':t==='clueless'?'dunno':t==='shady'?'good':bandOf(l.hp)>=3?'good':'fair'};
const TXT={hey:'Hey, you here about the car?',good:'Runs great. Nothing wrong with it.',fair:'It is not perfect. I am not going to lie to you.',dunno:'I do not really know cars. It was fine last time I drove it.',dead:'It does not run right now.'};
/* the words on the page are the words you hear. Without the voices they still answer */
const ask=(c,gap)=>VO()&&VO().me?VO().me(c,gap||0,{now:1,still:1}):Promise.resolve(0),speak=(l,cat,alt,q)=>{const v=VO()&&VO().sell(l,cat,at[l.id],{still:1,after:q&&ask(q)});said='"'+(v||alt||TXT[cat]||'...')+'"'};
function talk(id){const l=listingById(id);if(!l)return;if(!l.ask3){meetStart(l);l.ask3=1}if(!said)speak(l,'hey','','hi');const p=l.deal||0,n=checksDone(l);
  let h='<div class="row"><h2>'+esc(l.seller.name)+'</h2><span class="dim">wants '+fmt(l.ask)+'</span></div><div style="text-align:center">'+carArt(l,190,l.did.look?null:lotLook(l))+'</div><p class="t">'+esc(carName(l.spec))+'</p><p class="say" id="mtS" aria-live="polite">'+esc(said)+'</p>';
  if(!l.done){h+='<div>'+[['how','How does it run?'],['why','Why are you selling it?'],['paper','Any service records?']].map(q=>'<button class="b g" onclick="G.mt(\'ask\','+id+',\''+q[0]+'\')">'+q[1]+'</button>').join('')+'</div>';
    h+='<h3>The car</h3><div>'+(l.did.look?'<div class="dim">You walked around it.'+(n<3&&!l.spec.trl?' Turning the key and driving it tells you a lot more.':'')+'</div>':'<button class="b g" onclick="G.mt(\'look\','+id+')">Walk around it</button>')+(!l.spec.trl&&l.did.start&&!l.did.drive&&!l.dead?'<button class="b" onclick="G.mt(\'drive\','+id+')">🚗 Test drive it</button>':'')+(l.spec.trl||!window.CFDASH?'':'<button class="b'+(l.did.start?' g':'')+'" onclick="G.mt(\'key\','+id+')">🔑 '+(l.spec.bike?'Get on it':'Get in it')+(l.did.start?' again':' and start it')+'</button>')+'<button class="b g" onclick="G.mt(\'page\','+id+')">The whole ad</button></div><h3>Make a deal</h3>';
    if(p)h+=costLine(p,'Agreed price')+'<button class="b" onclick="G.mt(\'pay\','+id+','+p+')">Pay '+fmt(buyTotal(p))+' and take it</button>';
    if(!l.final){if(l.counter&&!p)h+=costLine(l.counter,'Their price')+'<button class="b" onclick="G.mt(\'pay\','+id+','+l.counter+')">Take it for '+fmt(l.counter)+'</button>';h+='<div style="margin-top:8px"><input id="offer" type="number" inputmode="numeric" aria-label="Your offer" placeholder="Your offer" style="width:130px"> <button class="b g" onclick="G.mt(\'offer\','+id+')">Offer</button></div>';if(!p&&!l.counter)h+='<button class="b g" onclick="G.mt(\'pay\','+id+','+l.ask+')">Pay the asking price, '+fmt(buyTotal(l.ask))+' with tax and title</button>'}
    h+='<div class="dim" style="margin-top:6px">You have '+fmt(S.cash)+'.</div>'}
  modal(h+'<button class="b g" onclick="G.mt(\'bye\')">Walk away</button>')}
function cmd(a,id,b){const l=listingById(id);if(a==='bye'){if(said)ask('bye');said='';G.close();return}if(!l)return;if(a==='talk'){said='';talk(id);return}
  if(a==='ask'){if(b==='how')speak(l,story(l),'','how');else if(b==='why')speak(l,'why',l.seller.reason,'why');else{ask('paper');said='"'+svAnswer(l)+'"'}}
  else if(a==='look'){if(!l.did.look){ask('look');markCheck(l,'look');const s=window.CFEYE&&CFEYE.verdict&&!l.spec.trl?'':'';said='You walk around it slowly. '+adLook2(l)+s}}
  else if(a==='key'){said='';CFDASH.cmd('key',id);return}
  else if(a==='drive'){said='';G.close();G.inspect(id,'drive');return}
  else if(a==='page'){said='';G.close();if(S.ctl)G.sp('sale',id);return}
  else if(a==='offer'){offer1(l);return}
  else if(a==='pay'){pay(l,b);return}talk(id)}
/* what you see from outside at your skill, in the words the listing page uses */
const adLook2=l=>{try{const b=document.createElement('div');b.innerHTML=(window.CFEYE&&CFEYE.verdict&&!l.spec.trl&&CFEYE.verdict(l))||'<li>'+(l.spec.trl?TLOOKS:LOOKS)[bandOf(seenHp(hpEstimate(l,1)))]+'</li>';return[...b.querySelectorAll('li')].slice(0,3).map(x=>x.textContent.trim()).join(' ')||b.textContent.trim().slice(0,200)}catch(e){return''}};
function offer1(l){window.CFMEET.after=document.getElementById('offer')&&document.getElementById('offer').value?ask('offer'):null;OFFER(l.id);window.CFMEET.after=null;if(l.say)said=l.say;talk(l.id)}
function pay(l,p){if(S.cash>=buyTotal(p))window.CFMEET.after=ask('deal');try{pay1(l,p)}finally{window.CFMEET.after=null}}
function pay1(l,p){if(l.mk&&!l.got&&window.CFMARK&&CFMARK.on()){if(S.cash<buyTotal(p)){BUY(l.id,p);return}CFMARK.take(l,p,()=>pay1(l,p),()=>{said='';delete at[l.id];if(S.ctl)ui.tab='map';G.close();save();render()});return}const n=S.cars.length,k=S.ctl,m=k&&P().pos(),w=at[l.id];if(k&&k.k==='walk'&&!(l.deliv&&l.deliv.paid)){BUY(l.id,p);if(S.cars.length===n)return;/* you keep standing there, and it is yours now */said='';delete at[l.id];ui.tab='map';G.close();save();render();return}BUY(l.id,p)}
const OFFER=id=>G.offer(id),BUY=(id,p)=>G.buy(id,p);
window.CFMEET={by,folk,offer,cmd,at,near}})();
