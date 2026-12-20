/* Directional focus for standard gamepads. Native text fields and number
   pickers remain usable via the keyboard or device accessibility tools. */
(() => {
 'use strict';
 function navigation(active,back){
  let last={},next=0,highlight=null,root=null;
  const axis=(value,hi=0.53)=>value>hi?1:(value<-hi?-1:0);
  function clear(){highlight?.classList.remove('controller-focus');highlight=null}
  function focus(el){
   if(!el)return;clear();highlight=el;el.focus({preventScroll:true});
   el.classList.add('controller-focus');el.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function adjust(target,direction){
   if(!target||!direction)return false;
   if(target.tagName==='SELECT'){
     let n=target.selectedIndex;
     do{n=(n+direction+target.options.length)%target.options.length}
     while(n!==target.selectedIndex&&target.options[n].disabled);
     target.selectedIndex=n;target.dispatchEvent(new Event('change',{bubbles:true}));return true
   }
   if(target.type==='range'){
     if(direction>0)target.stepUp();else target.stepDown();
     target.dispatchEvent(new Event('input',{bubbles:true}));return true
   }
   return false
  }
  function frame(now){
   requestAnimationFrame(frame);
   if(document.hidden)return;
   let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(k=>k?.connected)}catch{}
   if(!p){if(highlight)clear();last={};return}
   const key=n=>p.buttons[n]?.pressed;
   const x=key(14)?-1:key(15)?1:axis(p.axes[0]||0),y=key(12)?-1:key(13)?1:axis(p.axes[1]||0);
   const a=key(0),b=key(1),go=a&&!last.a,cancel=b&&!last.b;
   const step=(x||y)&&(x!==last.x||y!==last.y||now>=next);
   if(step)next=now+(x!==last.x||y!==last.y?320:125);
   last={x,y,a,b};
   const dialog=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
   if(!dialog&&active()){if(highlight)clear();return}
   if(!step&&!go&&!cancel)return;
   const panel=dialog||document.querySelector('#finish:not([hidden]), #pause-card:not([hidden])')||document.querySelector('#desk:not([hidden])')||document.getElementById('foyer');
   if(!panel)return;
   if(cancel){if(dialog)dialog.close();else back();return}
   const els=Array.from(panel.querySelectorAll('button, select, input, a[href], summary')).filter(el=>!el.disabled&&el.getClientRects().length>0);
   if(!els.length)return;
   const idx=els.indexOf(document.activeElement);
   if(idx===-1||root!==panel){
     root=panel;
     focus(els.find(el=>el.name==='solo'||el.dataset.cmd==='start'||el.classList.contains('cb-card')||el.id==='resume')||els[0]);
     return
   }
   const el=els[idx];
   if(step){
    if(!y&&adjust(el,x))return;
    const dir=y||x;
    focus(els[(idx+dir+els.length)%els.length]);
   }else if(go){
    if(!adjust(el,el.tagName==='SELECT'?1:0))el.click()
   }
  }
  addEventListener('pointerdown',clear);
  addEventListener('keydown',clear);
  requestAnimationFrame(frame)
 }
 Cabinet.navigation=navigation;
})();
