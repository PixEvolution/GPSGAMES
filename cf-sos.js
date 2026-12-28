/* CARPG — Redline Digital. The state office where you get a title and plates: you have to go there, take a number and wait.
   Offices, their names and their opening hours are read from the map (OpenStreetMap). Who does this job is different in every state,
   so the name follows the state. How long the line is, is worked out here: long on Mondays, Fridays, at lunch and around the first of the month.
   After the first time you can renew by phone, like in real life. c.tg: this car got its plates in your name. c.dlr: a dealer did the paperwork */
(function(){
const M=6e4,D=864e5,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const X={DMV:['DMV','motor vehicle|DMV|license plate'],BMV:['BMV','motor vehicle|BMV|license agency'],MVD:['MVD','motor vehicle|MVD'],SOS:['Secretary of State','secretary of state'],
  TR:['county treasurer','treasurer|motor vehicle'],CL:['county clerk','county clerk|motor vehicle'],TAX:['county tax office','tax office|tax assessor|tax collector']};
const ST={IL:X.SOS,MI:X.SOS,IN:X.BMV,OH:X.BMV,ME:X.BMV,AZ:X.MVD,NM:X.MVD,MT:X.MVD,TX:X.TAX,MS:X.TAX,FL:['tax collector','tax collector|motor vehicle|tag agency'],GA:['county tag office','tag office|tax commissioner'],AL:['county license office','license commission|probate|revenue commission|license office'],
  TN:X.CL,KY:X.CL,WY:X.CL,KS:X.TR,IA:X.TR,SD:X.TR,NE:X.TR,AR:['revenue office','revenue office|finance and admin'],LA:['OMV','motor vehicle|OMV|public tag'],MD:['MVA','motor vehicle|MVA'],MA:['RMV','motor vehicle|RMV'],NJ:['MVC','motor vehicle|MVC'],
  WA:['vehicle licensing office','licensing|vehicle licens'],MO:['license office','license office|motor vehicle'],MN:['deputy registrar','registrar|license center|license bureau|motor vehicle|service center'],OK:['tag agency','tag agen|service oklahoma|tag office'],PA:['tag and title office','penndot|driver license|tag and title|auto tag'],CO:['county motor vehicle office','motor vehicle'],HI:['county motor vehicle office','motor vehicle|satellite city hall']};
const row=()=>ST[S&&S.st&&S.st.code]||(S&&S.st&&S.st.code&&S.st.code!=='--'?X.DMV:['vehicle registration office','vehicle licens|vehicle registration|driver and vehicle']),nm=()=>row()[0],the=()=>'the '+nm();
const NOT=/CDL|commercial driver|driving school|driver'?s? ed|test track|circuit clerk|court/i;
/* ---------- where it is ---------- */
let busy=false;const list=()=>S.sosl&&S.sosl.list||[],put=()=>{if(S.pois&&S.pois.list){const l=S.pois.list.filter(p=>p.k!=='sos');if(l.length!==S.pois.list.length||list().length)S.pois=Object.assign({},S.pois,{list:l.concat(list())})}};
async function find(){const h=S&&S.garage,L=S&&S.sosl,now=Date['now']();if(!h||busy||!(S.st&&S.st.code))return;if(L&&L.st===S.st.code&&hav(L,h)<15000&&(L.t&&NOW()-L.t<30*D||now-L.tried<5*M))return;busy=true;const r=row()[1],a='(around:60000,'+h.lat+','+h.lng+')["name"~"'+r+'",i]',st=S.st.code;
  try{const j=await overpass('[out:json][timeout:30];(nwr'+a+'["office"="government"];nwr'+a+'["government"];nwr'+a+'["amenity"="public_building"];);out center tags 60;',34000),l=[];
    for(const e of j.elements){const t=e.tags||{},la=e.lat!=null?e.lat:e.center&&e.center.lat,lo=e.lon!=null?e.lon:e.center&&e.center.lon;if(la==null||!t.name||NOT.test(t.name)||!new RegExp(r,'i').test(t.name))continue;if(l.some(o=>Math.abs(o.lat-la)<.002&&Math.abs(o.lng-lo)<.002))continue;const o={k:'sos',n:String(t.name).slice(0,70),lat:+la.toFixed(5),lng:+lo.toFixed(5)};if(t.opening_hours&&t.opening_hours.length<140)o.h=t.opening_hours;l.push(o)}
    S.sosl={t:NOW(),tried:now,st,lat:h.lat,lng:h.lng,list:l};put();save();render()}catch(e){S.sosl=Object.assign({lat:h.lat,lng:h.lng,list:[]},L&&hav(L,h)<15000?L:{},{tried:now,st})}busy=false}
const nearest=p=>list().map(q=>({p:q,d:hav(p||S.loc||S.garage,q)})).sort((a,b)=>a.d-b.d)[0]||null,here=()=>{const n=S.loc&&!S.trip?nearest(S.loc):null;return n&&n.d<200?n.p:null};
/* ---------- what you need ---------- */
const first=c=>!!c&&!licOK()&&!c.tg&&!c.dlr&&!(c.reg&&c.reg-(c.t||0)>20*D);
const cost=c=>regFee(c)+(inspState()&&!c.trailer?inspFee():0);
/* why it can not be done yet */
function no(c){if(window.CFCITY&&CFCITY.hold())return'Pay your overdue tickets and toll bills first.';if(c.titleT)return'The seller still owed on it. Wait for the title to come in the mail.';if(c.title==='none')return'There is no title. You need a bonded title first.';if(inspState()&&!passInsp(c)){const w=inspFails(c);return'It would not pass the state inspection. '+(c.dead?'It has to run.':w.length?'Fix this first: '+w.join(', ')+'.':'It has to run and be in fair shape.')}if(S.cash<cost(c))return'You need '+fmt(cost(c))+'.';return''}
const todo=()=>S.cars.filter(first);
const HOL=t=>{const d=new Date(t),m=d.getMonth(),n=d.getDate(),w=d.getDay(),k=Math.ceil(n/7);return m===0&&n===1||m===0&&w===1&&k===3||m===4&&w===1&&n>24||m===5&&n===19||m===6&&n===4||m===8&&w===1&&k===1||m===10&&n===11||m===10&&w===4&&k===4||m===11&&n===25};
const rule=p=>p&&window.CFREAL&&CFREAL.rule(p),open=(p,t)=>{t=t||NOW();if(HOL(t))return false;if(rule(p))return!!CFREAL.at(p,t).o;const d=new Date(t),h=d.getHours()+d.getMinutes()/60;return d.getDay()>0&&d.getDay()<6&&h>=8&&h<16.5},hours=p=>HOL(NOW())?'Closed today for the holiday.':rule(p)?CFREAL.say(p,NOW()):'Usually Monday to Friday, 8 AM to 4:30 PM.';
/* minutes until they call your number */
function line(t){const d=new Date(t||NOW()),h=d.getHours()+d.getMinutes()/60,w=d.getDay(),n=d.getDate();let x=14+22*srand('sos'+d.toDateString()+Math.floor(h))();if(w===1||w===5)x*=1.5;if(h>=11&&h<14)x*=1.4;if(h<9)x*=.7;if(n<=2||n>=29)x*=1.35;if(w===6)x*=1.6;return Math.round(cl(x,6,95))}
const minutes=(t,n)=>line(t)+9+4*Math.max(0,(n||1)-1);
/* ---------- the plates are yours ---------- */
function plate(c,t,by){const f=cost(c);if(!pay(f,'Title, registration and plates, '+carName(c.spec)))return false;c.reg=Math.max(t,c.reg||0)+365*D;c.tg=1;c.spent=(c.spent||0)+f;log(by||'New title and plates for the '+carName(c.spec)+'. You screwed them on in the parking lot. Good until '+new Date(c.reg).toLocaleDateString()+'.');return true}
/* you waited your turn. x: one car, or nothing for all of them */
function done(x,t){const l=x?[carById(x)].filter(c=>c&&first(c)):todo();if(!l.length){log('There was nothing left to do at '+the()+'.');return}for(const c of l){const w=no(c);if(w)log('They could not do the '+carName(c.spec)+'. '+w);else plate(c,t)}}
/* by mail only where the map has no office near you */
const mail=()=>{const L=S.sosl;return!!L&&!list().length&&(!!L.t||Date['now']()-L.tried<5*M)};
function byMail(c){const w=no(c);if(w){toast(w);return}if(c.mail)return;const f=cost(c);if(!pay(f,'Title, registration and plates by mail, '+carName(c.spec)))return;c.spent=(c.spent||0)+f;c.mail=NOW()+(9+8*Math.random())*D;c.reg=Math.max(c.reg||0,c.mail+3*D);log('You mailed the title, the form and a check for the '+carName(c.spec)+'. The plates come in one to three weeks. Your receipt counts until then.');save();render()}
let next=0;function tick(now){if(!S||!S.garage)return;const r=Date['now']();if(r>next){next=r+20000;find();if(list().length&&S.pois&&S.pois.list&&!S.pois.list.some(p=>p.k==='sos'))put()}for(const c of S.cars)if(c.mail&&now>=c.mail){c.reg=c.mail+365*D;c.mail=0;c.tg=1;log('The plates for the '+carName(c.spec)+' came in the mail.')}}
/* ---------- buttons ---------- */
const go=(t,c,g)=>'<button class="b'+(g?' g':'')+'" onclick="G.sos('+c+')">'+t+'</button>';
/* on the card of a car. Nothing when this car only needs a renewal */
function carHtml(c){if(!first(c))return null;if(c.mail)return'<div class="dim">The plates are in the mail.</div>';const n=nearest(c.loc&&c.at!=='garage'?S.loc:S.garage),w=no(c),d=c.reg?Math.ceil((c.reg-NOW())/D):0;let h='<div class="dim" style="margin-top:6px">'+(d>0?'You can drive it on the bill of sale for '+d+' more day'+(d===1?'':'s')+'. ':'')+'It needs a title and plates in your name: '+fmt(cost(c))+(inspState()&&!c.trailer?' with the inspection':'')+'.'+(w?' <span class="bad">'+w+'</span>':'')+'</div>';
  if(here())return h+go('Take a number',"'line',"+c.id);if(n)return h+'<div class="dim">You do that in person: '+esc(n.p.n)+', '+miTxt(n.d)+' away. '+esc(hours(n.p))+'</div>'+go('Show '+the(),"'map'",1);if(mail())return h+'<div class="dim">The map has no '+nm()+' near you, so it goes by mail.</div>'+go('Mail the papers',"'mail',"+c.id,1);return h+'<div class="dim">Looking for '+the()+' near you.</div>'}
/* when you stand in the office */
function card(p){const l=todo().filter(c=>!c.mail);let h='<div class="t">🏛️ '+esc(p.n)+'</div>';if(!open(p))return h+'<div class="dim">Closed. '+esc(hours(p))+'</div>';if(!l.length)return h+'<div class="dim">All your cars have plates. Nothing to do here.</div>';const w=line();h+='<div class="dim">About '+Math.round(w/5)*5+' minutes in line right now. You have the signed title, the bill of sale and your license with you.</div>';const ok=l.filter(c=>!no(c));if(ok.length>1&&ok.reduce((a,c)=>a+cost(c),0)<=S.cash)h+=go('Take a number for all '+ok.length,"'line',0");for(const c of l){const b=no(c);h+=b?'<div class="dim" style="margin-top:6px">'+esc(carName(c.spec))+': <span class="bad">'+b+'</span></div>':go('Title and plates, '+esc(carName(c.spec))+', '+fmt(cost(c)),"'line',"+c.id,ok.length>1)}return h}
function cmd(a,b){if(a==='map'){const n=nearest(S.loc);if(n){ui.pt={lat:n.p.lat,lng:n.p.lng,label:n.p.n};G.tab('map')}}else if(a==='mail'){const c=carById(b);if(c&&first(c)&&mail())byMail(c)}else if(a==='line'){const p=here();if(!p)return;if(!open(p)){toast(hours(p));return}const c=b?carById(b):null,l=c?[c]:todo().filter(c=>!no(c));if(!l.length)return;if(c&&no(c)){toast(no(c));return}const d=CFOWN.DO.sos;d.m=minutes(0,l.length);CFOWN.cmd('go','sos',0,b||0)}}
/* right after you buy one */
const bought=c=>{if(!first(c))return;const n=nearest(S.garage);log(n?'You have 15 days to get a title and plates for it. That is in person, at '+n.p.n+'.':'You have 15 days to get a title and plates for it.')};
window.CFSOS={find,tick,first,done,list,here,open,hours,line,minutes,card,carHtml,cmd,bought,nm,the,todo,no,nearest,mail};
if(window.CFLIFE&&window.CFOWN){CFOWN.EVS.sos=CFLIFE.EV.sos=['Get title and plates','🏛️',60,'In person, at the state office. For every car that needs it.']}
})();
