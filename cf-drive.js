/* CARPG — Redline Digital. The person behind the wheel. Driving gets better only by driving, and a stick shift is its own skill.
   S.drv = {g: miles of driving experience, m: miles on a stick, calm: told to take it easy, n: stalls so far, pr: [day, practice rounds]} */
(function(){
const clampN=(x,a,b)=>Math.max(a,Math.min(b,x)),stick=c=>!!c&&!!c.spec&&!c.spec.trl&&(c.m&&c.m.sw&&c.m.sw.trans||c.spec.trans)==='M';
const d=()=>S&&S.drv;
/* an 18 year old who passed the test has roughly a year of driving with a parent */
const fresh=()=>({g:1500,m:0,calm:0,n:0,pr:[0,0]});
/* 0 to 1. It climbs fast at first and slows down, like it does for real people */
const gen=()=>d()?1-Math.exp(-d().g/14000):1,man=()=>d()?1-Math.exp(-d().m/700):1;
const WORD=[[.12,'brand new'],[.3,'learning'],[.55,'okay'],[.8,'good'],[2,'smooth']],word=x=>WORD.find(w=>x<w[0])[1];
/* crashes per mile against an experienced adult. New drivers are about 3 times as likely to crash, and most of that goes away with miles */
function risk(c){if(!d())return 1;const a=myAge(),k=1-gen();return(1+2.1*k*k)*(!a||a>=25?1:a>=21?1.1:1.2)*(stick(c)?1+.6*(1-man()):1)*(d().calm?.88:1)}
/* confidence runs ahead of skill. A brand new driver is careful, then a year in thinks nothing can happen */
function conf(){const g=gen(),a=myAge();return clampN((g-.05)/.25,.25,1)*(!a||a>=25?.6:a>=21?.8:1)*(d().calm?.25:1)}
/* miles an hour over what you asked for. A little different on every drive */
function habit(){if(!d())return 0;const m=LIFE&&LIFE.me(),late=m&&m.go&&m.go.ev&&m.go.ev.k==='work'&&NOW()>m.go.ev.t0-10*6e4;return Math.round(clampN(5*conf()*(.6+.8*Math.random())+(late?3:0),0,9))}
/* how hard turns get taken, and how well a stick car gets away from a stop */
const turn=()=>d()?1+.14*conf():1,launch=c=>stick(c)&&d()?.55+.45*man():1;
const stallP=()=>.34*Math.pow(1-man(),2.2);
/* stalls at the lights and stop signs on the way, as stops on the map */
function stalls(c,L){if(!d()||!stick(c))return[];const at=[[.0008]].concat((L.sigs||[]).filter(g=>g[2]>0)),out=[];for(const g of at){if(out.length>=14)break;if(Math.random()<stallP())out.push({type:'stall',stall:1,f:+(g[0]+1e-5).toFixed(6),ms:Math.round((7+Math.random()*(8+16*(1-man())))*1000),label:'You stalled it. Clutch in, start it, try again.'})}return out}
function stalled(c){d().n++;if(d().n===1||d().n===10)log(d().n===1?'You stalled the '+carName(c.spec)+' pulling away. Everyone does at first. Let the clutch out slower and give it a little gas.':'That is 10 stalls so far. It is getting better.')}
/* miles that were just driven */
function drove(c,mi){const x=d();if(!x||!(mi>0))return;const a=[gen(),man()],w=WX[weather()],hard=(w&&w.cr>1?1.5:1);x.g+=mi*hard;if(stick(c))x.m+=mi*(1+.6*(1-man()));
  const up=(n,p,q)=>{if(word(p)!==word(q))log('Your '+n+' is now '+word(q)+'.')};up('driving',a[0],gen());if(stick(c))up('stick shift driving',a[1],man())}
/* a bad left foot eats clutches, and a rough hand eats gears */
const clutchWear=()=>d()?1+4.5*Math.pow(1-man(),1.5):1,brakeWear=()=>d()?1+.5*conf():1;
/* ---------- practice in a parking lot: hold to let the clutch out, stop where it grabs ---------- */
let pr=null;
const left=()=>{const x=d(),day=new Date(NOW()).toDateString();if(x.pr[0]!==day)x.pr=[day,0];return 3-x.pr[1]};
function practice(id){const c=carById(id);if(!d()||!stick(c)||!c)return;if(S.trip||S.shift||S.race||!nearMe(c)||!runs(c)||c.job||c.lookT1){toast('You have to be with the car, and it has to run.');return}if(left()<1){toast('Your left leg is done for today. Practice again tomorrow.');return}
  d().pr[1]++;pr={id,i:0,ok:0,x:0,dn:0,bite:34+Math.random()*34,msg:'Every car grabs in a different place. Find it.',last:performance.now()};draw();loop()}
function draw(){const c=carById(pr.id);if(pr.i>=6){const g=6+pr.ok*7;d().m+=g;d().g+=2;const PT=window.CFPART;if(PT&&c)PT.abuse(c,'clutch',(6-pr.ok)*25);const w=word(man());modal('<h2>Practice done</h2><p>'+pr.ok+' of 6 clean starts. That is worth about '+g+' miles of stick driving.</p><p>Your stick shift driving is <b>'+w+'</b>.</p><p class="dim">Practice helps you start. Real traffic teaches the rest.</p>'+(left()>0?'<button class="b" onclick="G.stick('+pr.id+')">Go again</button>':'')+'<button class="b g" onclick="G.close()">Done</button>');pr=null;save();return}
  modal('<h2>Finding the bite point</h2><p>Start '+(pr.i+1)+' of 6. Hold the button to let the clutch out. Let go when the car starts to pull, then hold still.</p><div style="position:relative;height:40px;background:#333;border-radius:8px;overflow:hidden"><i id="prb" style="position:absolute;top:0;bottom:0;left:0;width:0;background:#4c8bf5"></i></div><div class="row"><span class="dim">Clutch in</span><span class="dim">Clutch out</span></div><div id="prr" style="font-size:20px;margin:8px 0">Engine: idling</div><button class="b" id="prh" style="width:100%;padding:18px;touch-action:none;user-select:none;-webkit-user-select:none">Hold to let it out</button><div class="dim" style="min-height:38px;margin-top:6px">'+esc(pr.msg)+'</div><button class="b g" onclick="G.close()">Stop</button>');
  const b=$('prh');b.onpointerdown=e=>{e.preventDefault();if(pr)pr.dn=1};b.oncontextmenu=()=>false;b.onpointerup=b.onpointercancel=()=>{if(pr&&pr.dn){pr.dn=0;judge()}}}
function loop(){if(!pr)return;if($('modal').style.display==='none'||!$('prb')){pr=null;save();return}const n=performance.now(),dt=Math.min(60,n-pr.last);pr.last=n;if(pr.dn){pr.x+=dt*.026;$('prb').style.width=Math.min(100,pr.x)+'%';const g=pr.x-pr.bite;$('prr').textContent='Engine: '+(g<-9?'idling':g<0?'the sound drops a little':g<11?'it dips and the nose lifts':'shaking');if(g>17){pr.dn=0;judge()}}requestAnimationFrame(loop)}
function judge(){const g=pr.x-pr.bite;if(g>=0&&g<=12){pr.ok++;snd('bolt');pr.msg='Clean. That is the bite point. Hold there, add gas, then let it all the way out.'}else if(g>12){snd('slip');d().n++;pr.msg='Stalled. You went past it too fast.'}else pr.msg='Nothing happened yet. You stopped before it grabbed.';pr.i++;pr.x=0;pr.dn=0;pr.last=performance.now();draw()}
/* ---------- on screen ---------- */
const bar=(n,x,t)=>'<div class="row"><span class="t">'+n+'</span><span>'+word(x)+'</span></div><div class="bar"><i style="width:'+Math.round(x*100)+'%"></i></div><div class="dim" style="margin:6px 0 10px">'+t+'</div>';
function html(){const x=d();if(!x)return'';const r=risk(null);return'<h3>Driving</h3><div class="card">'+bar('Driving',gen(),num(Math.round(x.g))+' miles of experience. Only real driving raises it, and bad weather teaches more. Right now you are about '+r.toFixed(1)+' times as likely to crash as an experienced adult.')+bar('Stick shift',man(),x.m<1?'You have never driven one. Expect to stall at lights, start slowly and wear out the clutch.':num(Math.round(x.m))+' miles on a stick. '+(man()<.55?'You still stall sometimes, and it is hard on the clutch.':'You get away from lights cleanly.'))
  +'<div class="dim">On your own you drift a few miles an hour over the limit and take turns a little fast. That is what people your age do.</div><button class="chip'+(x.calm?' on':'')+'" onclick="G.calm()">'+(x.calm?'✓ ':'')+'Take it easy</button></div>'}
const carHtml=c=>stick(c)&&d()&&man()<.8?'<div class="dim" style="margin-top:4px">Stick shift. You are <b>'+word(man())+'</b> at it.</div><button class="chip" onclick="G.stick('+c.id+')">🅿️ Practice in a parking lot</button>':'';
window.CFDRIVE={fresh,gen,man,risk,habit,turn,launch,stalls,stalled,stallP,drove,clutchWear,brakeWear,practice,html,carHtml,stick,word,calm(){if(d()){d().calm=d().calm?0:1;save();render()}}};
})();
