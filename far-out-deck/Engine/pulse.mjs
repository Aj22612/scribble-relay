import {banks,halyard} from './traverse.mjs'
import {loadFilm} from '../Engine/film.mjs'
// Far Out • live map. One media owner, one animation loop, one persistent world.
// For the game, set the target only when the score changes. For a tour use auto.
import {skyStream} from './stream.mjs'
import {height} from './map.mjs'
import {offset,names} from './camera.mjs'
import {assetStore} from './storage.mjs'
import {soundscape} from './sound.mjs'
import {seam} from './loop.mjs'
import {wildlife} from './life.mjs'
import {gpuPass} from './gpu.mjs'
import {clamp,smooth,instruments,dashboard} from './instruments.mjs'
import {atmosphere,pioneer} from './atmosphere.mjs'
export {names}
const W=1672,H=941,plain='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;'
const valid=z=>Number.isInteger(z)&&z>=1&&z<=13
const abortError=()=>new DOMException('Flight superseded','AbortError')
const isAbort=e=>e?.name==='AbortError'
const DURATION=4, frame=v=>clamp(Math.floor(v.currentTime*60),0,1439)
function canvas(parent){
 const c=document.createElement('canvas')
 c.width=W;c.height=H;c.style.cssText=plain;parent.append(c)
 return c
}
async function loadImage(src,cache,signal){
 const item=await cache.fetch(src,{signal})
 if(!item.ok)throw Error('Could not load '+src)
 const url=URL.createObjectURL(await item.blob()),pic=new Image()
 try{pic.src=url;await pic.decode();if(signal.aborted)throw abortError();return pic}
 finally{URL.revokeObjectURL(url)}
}
export function flight(host,opts={}){
 const {zone=1,renderer='auto',seed=Math.floor(Math.random()*1e7),version='pulse-1',
   cacheMiB=56,adaptive=true,compact,auto=false,win=false,monitor=false,keyboard=true,
   paintShip=pioneer,onEvent=()=>{},base=new URL('../',import.meta.url)}=opts
 if(!host?.append||!valid(zone))throw TypeError('Expected host element and zone 1–13')
 if(!['webgl','auto','canvas'].includes(renderer))throw TypeError('Unknown render mode')
 const budget=instruments({adaptive,compact})
 let policy=budget.values()
 const root=new URL(base,document.baseURI)
 if(!root.pathname.endsWith('/'))root.pathname+='/'
 const kill=new AbortController(),signal=kill.signal
 const cache=assetStore({budgetMiB:Math.min(cacheMiB,policy.disk),version})
 const world=wildlife(seed),air=atmosphere(seed),audio=soundscape()
 const consumed=new Set(),joins=new Map()
 const skies=skyStream({base:root,parked:true,assetFetch:cache.fetch,
   forZone:id=>({lookAhead:policy.ahead,win:win&&id>=12&&!consumed.has(id)})})
 const {map,sections}=skies
 const stage=document.createElement('div')
 stage.style.cssText='position:relative;isolation:isolate;aspect-ratio:1672/941;width:100%;overflow:hidden;background:#040b1a;'
 const inner=document.createElement('div'),plates=document.createElement('div')
 inner.style.cssText=plain+'overflow:hidden;transform-origin:center;'
 plates.style.cssText=plain+'overflow:hidden;'
 inner.append(plates);stage.append(inner);host.append(stage)
 const glass=canvas(inner),overlay=canvas(inner),ctx=overlay.getContext('2d',{desynchronized:opts.lowLatency===true})
 glass.style.display='none';glass.width=0
 const panel=dashboard(opts.monitorHost||stage,monitor)
 let z=zone,target=z,rolling=auto,manual=false,hidden=document.hidden,suspended=false
 let loaded=false,dead=false,failed=null,busy=false,pending=null,pass=null,carry=false
 let serial=0,clock=0,previousTime=0,started=0,autoAt=0,rAF=0,lastPolicy=-1
 let hover=false,anticip=null,warming=null,waitUntil=0,gl=null,attempted=false,glActive=false
 let aimX=0,aimY=0,hull,jet,dx=0,dy=0,launch=zone===1?-1:-10,landed=zone===1
 let dur=0,prevDraw=0,latest=0
 let s={z,previous:null,mix:1,t:0,dt:0,local:0,x:836,y:546,angle:0,drift:0,
    scale:.87,power:landed?0:.55,velocity:0,scroll:offset[z],rare:0,proximity:0,pan:0,win:false}
 const emit=(type,data={})=>{if(!dead)onEvent({type,z,...data})}
 const frozen=()=>manual||hidden||dead||!!failed
 function fail(e){
   if(dead||isAbort(e))return
   failed=e;sync();emit('error',{message:String(e?.message||e)})
 }
 function attach(id){
   const a=sections[id]
   if(!a)return
   if(a.video.parentNode!==plates){
     const v=a.video
     a.tune?.(policy.ahead,policy.keep)
     v.loop=!(win&&id>=12&&!consumed.has(id))
     v.style.cssText=plain+'height:'+100*942/941+'%;object-fit:fill;visibility:hidden;'
     plates.append(v)
     v.addEventListener('error',()=>{if(v.hasAttribute('src')&&sections[id]?.video===v)fail(Error('Cannot decode sky '+id))},{once:true})
     if(!joins.has(id))joins.set(id,seam(id))
   }
 }
 function select(...ids){
   for(const [k,j] of joins)if(!ids.includes(k)){
     joins.delete(k);j.dispose();sections[k]?.video.remove()
   }
   return skies.set(...ids).then(()=>{for(const id of ids)attach(id)})
 }
 function display(active){
   for(const node of plates.children){
     const wanted=node===active?'visible':'hidden'
     if(node.style.visibility!==wanted)node.style.visibility=wanted
   }
 }
 function hideGL(){
   if(glActive){glass.style.display='none';glActive=false;gl?.trim()}
 }
 function ensureGL(){
   if(renderer==='canvas'||attempted)return
   attempted=true;glass.width=W
   try{
     gl=gpuPass(glass)
     if(!gl?.healthy()){gl?.dispose();gl=null;glass.width=0;return}
     // Software GL competes with the video decoder. Keep it opt-in for tests.
     if(renderer==='auto'){
       const raw=glass.getContext('webgl2'),info=raw?.getExtension('WEBGL_debug_renderer_info')
       const name=info?raw.getParameter(info.UNMASKED_RENDERER_WEBGL):''
       if(gl.stats().software||/swiftshader|llvmpipe|software rasterizer|lavapipe/i.test(name)){
          gl.dispose();gl=null;glass.width=0
       }
     }
   }catch(e){gl?.dispose();gl=null;emit('fallback',{message:String(e)})}
 }
 function drawActors(a){
   if(!a.actors)return
   ensureGL()
   if(gl?.healthy()){
     const data=a.spriteFrame()
     if(data){
       ctx.save()
       let success=false
       try{success=gl.draw(ctx,data.frame,data.pages,data.clips,a.z,s)!==false}
       catch(err){emit('fallback',{message:err.message});gl.dispose();gl=null}
       finally{ctx.restore()}
       if(success){glass.style.display='block';glActive=true;return}
     }
   }
   hideGL();a.actors(ctx)
 }
 function dress(front){
   air.draw(ctx,s,front)
   const info=world.draw(ctx,s,front)
   if(!front){
     if(info)Object.assign(s,{proximity:info.proximity||0,rare:info.rare||0,pan:info.pan||0})
     ctx.save()
     try{paintShip?.(ctx,s,hull,jet)}finally{ctx.restore()}
   }
 }
 function render(){
   const active=sections[z]
   if(!active||active.video.readyState<2)return false
   if(pass){
      // Reuse one full-size temporary surface during the four-second crossing.
      const up=pass.to>pass.from,low=sections[Math.min(pass.to,pass.from)],high=sections[low.z+1]
      const phase=up?s.mix:1-s.mix,shift=offset[low.z]-s.scroll
      ctx.save()
      let done
      try{
        ctx.translate(0,shift)
        done=map.rise(ctx,low,high,phase,c=>{
          c.save();c.translate(0,-shift);dress(false);c.restore()
        },pass.garden?frame(active.video):undefined,s)
      }finally{ctx.restore()}
      if(!done)return false
      hideGL();display(null)
   }else{
      const g=carry?frame(active.video):0
      if(active.ready?.()===false||carry&&!sections[11].ready(1439,g))return false
      display(active.video)
      ctx.clearRect(0,0,W,H)
      joins.get(z)?.draw(ctx,active.video)
      drawActors(active)
      banks(ctx,active);halyard(ctx,active,0,s.t,s.drift)
      if(carry){ctx.save();ctx.translate(0,height(11));sections[11].crossing(ctx,g);ctx.restore()}
      dress(false)
      active.front(ctx)
   }
   dress(true)
   audio.update(s)
   return true
 }
 function state(dt){
    const a=sections[z],v=a.video
    s.dt=dt;s.z=z;s.t=clock;s.local=v.currentTime;s.win=!v.loop
    s.mix=pass?pass.mix:1
    s.previous=pass?.from??null
    const p=pass&&pass.manual?s.mix:smooth(s.mix),rise=pass?Math.sin(Math.PI*s.mix):0
    s.scroll=pass?offset[pass.from]*(1-p)+offset[z]*p:offset[z]
    const u=clock-launch
    const up=landed?0:smooth((u-.24)/1.64)
    const landing=z===1&&pass
    const drive=landing?1-smooth((s.mix-.54)/.46):up
    dx+=(aimX-dx)*(1-Math.exp(-dt*4.9));dy+=(aimY-dy)*(1-Math.exp(-dt*4.9))
    s.drift=(dx*.86+.12*Math.sin(clock*.42))*drive
    s.velocity=clamp(.84*rise+.5*Math.abs(dx-aimX)+.11*drive+(u<2&&!landed?.65:0))
    s.power=landed?0:landing?drive*.79:clamp(smooth(u/.21)*(.64+.3*rise+.07*Math.cos(4*clock)+.33*(1-up)))
    s.angle=(Math.sin(.93*clock)*.019+(aimX-dx)*.21+dx*.06)*drive
    s.x=836+drive*(493*dx+Math.sin(.65*clock)*27)
    s.y=546+drive*(dy*251+Math.sin(.84*clock)*9-47*rise-13)
    s.scale=.93-.16*drive
    opts.pilot?.(s,dt,pass)
    inner.style.transform='translate3d('+(-s.drift*.76)+'%,'+(-dy*drive*.51)+'%,0) scale('+(1+.017*drive)+')'
 }
 function schedule(){
   if(!rAF&&loaded&&!frozen())rAF=requestAnimationFrame(tick)
 }
 function sync(){
    const parked=frozen()
    if(parked){
      cancelAnimationFrame(rAF);rAF=0
      for(const a of Object.values(sections))a.video.pause()
      audio.suspend()
      if(hidden&&!suspended){
         suspended=true;skies.trim();gl?.trim();hideGL()
         // Drop a speculative neighbour, never a sky still crossing the lens.
         if(!pass&&!carry&&!busy&&(pending||anticip))discard()
      }
    }else if(loaded){
      previousTime=0;budget.reset()
      audio.resume()
      const foreground=[sections[z],pass?sections[pass.from]:null].filter(Boolean)
      if(suspended&&carry)foreground.push(sections[11])
      const resume=async()=>{
        if(suspended){
          await Promise.all(foreground.map(a=>a.prepare?.(carry&&a.z===11?1439:frame(a.video),
            (carry||pass?.garden)&&a.z===11?frame(sections[12].video):undefined)))
          if(frozen())return
          suspended=false
        }
        await Promise.all(foreground.map(a=>a===sections[11]&&carry?null:a.video.play()))
        schedule()
      }
      resume().catch(fail)
    }
 }
 function pause(value=true){manual=!!value;sync();emit('pause',{paused:manual})}
 function visible(){hidden=document.hidden;sync()}
 function release(){
   const id=z
   select(id).catch(fail)
   emit('settle',{zone:id})
 }
 function finish(){
   carry=false
   if(carry)sections[11].video.pause()
   if(z===1){landed=true;launch=-1}
   pass=null;map.dispose()
   if(!carry)release()
 }
 function cancelIgnition(){
   if(hover)return
   if(z===1&&!pass&&!landed){
     landed=true;launch=-1
     emit('landed')
   }
 }
 function discard(){
   if(pass||carry||busy)return
   cancelIgnition()
   serial++;pending=null;anticip=null;warming=null
   select(z).catch(fail)
 }
 function predict(id,eta=4){
   if(!valid(id)||Math.abs(id-z)!==1||pass||carry||busy||dead)return false
   if(!Number.isFinite(eta)||eta<0)return false
   if(anticip?.id!==id)anticip={id,when:clock+eta}
   else anticip.when=clock+eta
   return true
 }
 function loadNext(id){
   const ticket=++serial
   const item=pending={id,ticket,primed:false,loaded:false}
   const start=performance.now()
   select(z,id).then(()=>{
     if(dead||ticket!==serial)return
     item.loaded=true
     dur=clamp((performance.now()-start)*.001,0,20)
     emit('parked',{zone:id,seconds:dur})
     if(hidden&&!pass&&!busy)discard()
   }).catch(e=>{
     if(ticket===serial&&!isAbort(e)){
       pending=null;waitUntil=clock+5
       emit('retry',{zone:id,message:e.message})
     }
   })
 }
 function prime(item){
    if(warming||frozen()||!item.loaded||item.primed)return
    warming=item
    const a=sections[item.id]
    Promise.resolve(a.prepare?.(0)).then(()=>{
      if(item===pending&&!hidden)item.primed=true
    }).catch(e=>{
      if(!isAbort(e)&&pending===item){discard();waitUntil=clock+4;emit('retry',{zone:item.id,message:e.message})}
    }).finally(()=>{if(warming===item)warming=null})
 }
 function ignition(){
    if(!landed)return
    launch=clock;landed=false
    emit('launch')
 }
 async function enter(item){
    const id=item.id,a=sections[id]
    busy=true
    try{
      if(a.video.currentTime>.045)a.video.currentTime=0
      await a.video.play()
      if(dead||item!==pending)return
      if(frozen()||target===z||Math.sign(target-z)!==Math.sign(id-z)){
        a.video.pause();item.primed=false;cancelIgnition()
        return
      }
      const garden=!opts.scrollInput&&z===11&&id===12&&Math.abs(sections[z].video.currentTime-20)<.16
      if(garden)sections[z].video.loop=false
      pass={from:z,to:id,garden,mix:0,duration:(Math.min(z,id)===12?12.4:8)*(opts.durationScale||1),manual:!!opts.scrollInput}
      z=id;started=clock
      pending=anticip=warming=null
      emit('enter',{zone:z,previous:pass.from})
    }catch(e){
      if(!isAbort(e))fail(e)
    }finally{busy=false}
 }
 function plan(){
    if(pass||carry||busy||!loaded||waitUntil>clock)return
    const local=clock-started
    const span=z===1?8:z===12?24:z===11?20:z<10?22:24
    const to=target!==z?z+Math.sign(target-z):rolling&&z<13?z+1:0
    if(!to&&anticip&&clock>anticip.when+5){discard();return}
    const next=to||anticip?.id
    if(!next){cancelIgnition();if(pending)discard();return}
    const eta=to?target!==z?0:span-local:anticip.when-clock
    if(pending?.id!==next){
      if(pending)discard()
      if(eta<=Math.max(policy.lead,dur*1.3+1.4))loadNext(next)
      return
    }
    if(eta<policy.prime||target!==z)prime(pending)
    if(!to||!pending?.primed)return
    if(landed&&eta<=1.3)ignition()
    if(eta<=0&&(!landed&&clock-launch>=(opts.pilot?0:1.15))){
      if(target===z)target=to
      enter(pending)
    }
 }
 function reconfigure(now){
    if(lastPolicy>now)return
    lastPolicy=now+900
    const prior=policy
    policy=budget.values()
    if(prior.ahead!==policy.ahead||prior.keep!==policy.keep)for(const a of Object.values(sections))a.tune?.(policy.ahead,policy.keep)
    if(prior.disk!==policy.disk)cache.setBudget(Math.min(cacheMiB,policy.disk))
 }
 function tick(now){
   rAF=0
   if(frozen()||!loaded)return
   try{
     const delta=previousTime?(now-previousTime)*.001:0
     previousTime=now
     clock+=Math.max(0,delta)
     const st=performance.now()
     if(pass){
       const input=opts.scrollInput?.()
       const velocity=input==null?1:Math.sign(pass.to-pass.from)*input
       pass.mix=clamp(pass.mix+clamp(delta,0,.14)*velocity/pass.duration)
       if(pass.mix>=1)finish()
       else if(pass.mix<=0&&velocity<0){
         z=target=pass.from
         if(z===1){landed=true;launch=-1}
         pass=null;started=clock
         emit('enter',{zone:z});release()
       }
     }
     const a=sections[z]
     if(carry&&a.video.currentTime>=409/60){carry=false;release()}
     if(pass&&z<10)joins.get(z)?.draw(null,a.video)
     state(clamp(delta,0,.10))
     const ok=render()
     if(ok){prevDraw=latest;latest=now}
     budget.record(now,performance.now()-st,ok)
     panel.tick(now,stats);reconfigure(now)
     // Win films are one-shots. Reopen the original matching sky once.
     if(a.video.ended&&!a.video.loop&&!carry&&!pass&&!busy&&target===z){
        consumed.add(z)
        const v=a.video
        if(!glActive){
          ctx.save();ctx.globalCompositeOperation='destination-over'
          ctx.drawImage(v,0,0,W,H,0,0,W,H);ctx.restore()
        }
        v.loop=true
        busy=true
        loadFilm(v,new URL('Game/'+z+'/sky.mp4',root),signal).then(()=>{
          if(dead||sections[z]!==a)return
          a.prepare(0).catch(fail)
          if(!frozen())v.play().catch(fail)
        }).catch(fail).finally(()=>{busy=false})
     }
     plan();schedule()
   }catch(e){fail(e)}
 }
 function stats(){
   const v=sections[z]?.video,q=v?.getVideoPlaybackQuality?.(),m=skies.stats()
   return {...budget.values(),z,target,auto:rolling,paused:manual,hidden,loaded,dead,
      error:failed?.message??null,readyNext:pending?.primed??false,preparing:pending?.id||null,
      zones:m.zones,transition:pass?{from:pass.from,to:z,mix:s.mix}:null,carry,landed,
      time:clock,local:v?.currentTime||0,renderer:glActive?'WebGL 2':pass?'Join 2D':z>9?'Canvas 2D':'Video',
      gpu:gl?.stats(),cache:cache.stats(),audio:audio.stats(),life:world.stats(),stagingBytes:m.staging.totalBytes,
      spriteBytes:m.sprites.reduce((n,p)=>n+p.decodedBytes,0),frameInterval:latest-prevDraw,
      sprites:m.sprites,dropped:q?.droppedVideoFrames||0,frames:q?.totalVideoFrames||0,
      motion:{x:s.x,y:s.y,power:s.power,velocity:s.velocity,proximity:s.proximity,rare:s.rare}}
 }
 function go(id){
   if(!valid(id))throw RangeError('Zone 1–13')
   if(dead)return
   rolling=false;target=id;anticip=null
   if(!pass&&id===z){cancelIgnition();if(!busy&&pending)discard()}
   return id
 }
 // Debug warp and direct resume only. Scoring should call go() to keep all joins.
 async function jump(id,continuing=false){
   if(!valid(id))throw RangeError('Zone 1–13')
   if(dead)throw abortError()
   const ticket=++serial
   if(!continuing)rolling=false
   if(loaded&&sections[z]?.video.readyState>=2){
     ctx.save();ctx.globalCompositeOperation='destination-over'
     ctx.drawImage(sections[z].video,0,0,W,H,0,0,W,H);ctx.restore()
   }
   if(!continuing)target=id
   if(ticket!==serial||dead)throw abortError()
   cancelAnimationFrame(rAF);rAF=0;loaded=false;failed=null
   busy=false;pending=pass=anticip=warming=null;carry=false
   hideGL();display(null);map.dispose()
   waitUntil=0
   emit('loading',{zone:id})
   try{
     await Promise.all([select(id),art])
     if(ticket!==serial||dead)throw abortError()
     const a=sections[id]
     await a.prepare?.()
     if(ticket!==serial||dead)throw abortError()
     z=id;landed=id===1;launch=clock-5;started=clock
     loaded=true;dx=dy=0
     state(0);render()
     if(hidden){suspended=false;sync()}
     else sync()
     emit('enter',{zone:id})
   }catch(e){
     if(ticket===serial)fail(e)
     throw e
   }
 }
 function toggleSound(enabled=true){
   audio.mute(!enabled)
   if(!enabled)return Promise.resolve(false)
   return audio.unlock()
 }
 function lift(on=true){hover=!!on;if(hover&&z===1&&landed&&!pass&&loaded)ignition()}
 function steer(x=0,y=0){aimX=clamp(Number(x)||0,-1,1);aimY=clamp(Number(y)||0,-1,1)}
 function summon(){return world.summon(z)}
 function tour(value=true){rolling=!!value;target=z;anticip=null;if(!rolling)cancelIgnition()}
 function key(e){
   if(e.code!=='Backquote'||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
   if(e.target?.matches?.('input,textarea,select,[contenteditable]'))return
   panel.toggle()
 }
 function dispose(){
   if(dead)return
   dead=true;loaded=false;serial++
   cancelAnimationFrame(rAF);kill.abort()
   panel.dispose();world.dispose();audio.dispose()
   for(const j of joins.values())j.dispose()
   joins.clear();gl?.dispose();glActive=false
   skies.dispose();cache.dispose();stage.remove()
   glass.width=overlay.width=0
   hull?.removeAttribute('src');jet?.removeAttribute('src');hull=jet=null
 }
 document.addEventListener('visibilitychange',visible,{signal})
 window.addEventListener('pagehide',()=>{hidden=true;sync()},{signal})
 window.addEventListener('pageshow',visible,{signal})
 if(keyboard)window.addEventListener('keydown',key,{signal})
 const art=paintShip===pioneer?Promise.all(['Pioneer.png','FO-F03-0-common.png'].map(n=>loadImage(new URL('Art/'+n,root),cache,signal))).then(a=>{[hull,jet]=a}):Promise.resolve()
 art.catch(()=>{}) // also observed by jump, including early disposal
 const ready=jump(z,true)
 return {ready,element:stage,go,jump,predict,steer,lift,tour,pause,summon,sound:toggleSound,
   monitor:panel.toggle,clearCache:cache.clear,dispose,stats,get zone(){return z}}
}
