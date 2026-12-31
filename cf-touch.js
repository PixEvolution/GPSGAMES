/* CARPG — Redline Digital. Fingers on the game are for playing. A phone treats every picture like a web page: a long press brings up its magnifying glass and marks text.
   On the 3D world, the wheel, the pedals and the buttons over it that is switched off here. Text on the pages you read can still be marked and copied. */
(function(){
const s=document.createElement('style');s.textContent='#v3,#gh,#ply,#cfdo,#mpt,#cfrad,#radb,#radv,#top,#tabs,button,canvas,svg,body.ctl,body.ctl #map{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#modal,#ghm,#panel{-webkit-user-select:text;user-select:text}#modal button,#ghm button,#panel button,#modal svg,#modal canvas,#panel svg,#panel canvas{-webkit-user-select:none;user-select:none}';document.head.appendChild(s);
const down=new Map(),far=(a,t)=>Math.hypot(t.clientX-a.x,t.clientY-a.y)>16,own='input,select,textarea,a[href],summary,label';
/* does a finger here belong to the game? */
function game(e){const t=e.target;if(!t||!t.closest||t.closest(own))return false;if(t.closest('#v3,#gh,#ply,#cfdo'))return true;return document.body.classList.contains('ctl')&&!!t.closest('#map')&&!t.closest('.leaflet-control,.leaflet-interactive,.leaflet-marker-icon,.leaflet-popup')}
document.addEventListener('touchstart',e=>{if(!e.cancelable||!game(e))return;/* this is what stops the magnifying glass. It stops the click too, so a short tap makes its own below */e.preventDefault();const g=window.getSelection&&getSelection();if(g&&!g.isCollapsed)g.removeAllRanges();for(const t of e.changedTouches)down.set(t.identifier,{x:t.clientX,y:t.clientY,e:e.target})},{capture:true,passive:false});
document.addEventListener('touchmove',e=>{for(const t of e.changedTouches){const a=down.get(t.identifier);if(a&&far(a,t))a.off=1}},{capture:true,passive:true});
document.addEventListener('touchend',e=>{for(const t of e.changedTouches){const a=down.get(t.identifier);if(!a)continue;down.delete(t.identifier);if(a.off||!a.e.isConnected||!a.e.closest('button,[onclick],[role=button]'))continue;setTimeout(()=>{if(a.e.isConnected)a.e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,clientX:t.clientX,clientY:t.clientY,detail:1}))},0)}},{capture:true,passive:true});
document.addEventListener('touchcancel',e=>{for(const t of e.changedTouches)down.delete(t.identifier)},{capture:true,passive:true});
/* Android asks for a menu after a long press */
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#v3,#gh,#ply,#cfdo'))e.preventDefault()});
window.CFTOUCH={down}})();
