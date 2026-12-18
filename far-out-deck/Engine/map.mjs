import {loadFilm,releaseFilm} from '../Engine/film.mjs'
// One design-resolution staging canvas is shared by both sides of a rise.
// The output canvas keeps its original camera transform for the entire frame.
import {height,mask,feather} from './joins.mjs'
import {fittings} from './couplings.mjs'
import {loadZone} from './placement.mjs'
export {height}
const W=1672, H=941, clamp=q=>Math.max(0,Math.min(1,q))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
function make(w=W,h=H){
  const out=document.createElement('canvas')
  out.width=w
  out.height=h
  return out
}
function release(canvas){
  if(canvas)canvas.width=0
}
function bytes(canvas){
  return canvas ? canvas.width * canvas.height * 4 : 0
}
// The nine early passes contain the cast. Every openSky video starts parked.
export async function openSky(z,options={}){
  if(!Number.isInteger(z)||z<1||z>13)throw RangeError('Expected zone 1 through 13')
  const {base=new URL('../',import.meta.url),signal}=options
  if(signal?.aborted)throw signal.reason ?? new DOMException('Cancelled','AbortError')
  if(z>9){
    const s=await loadZone(z,{...options,base,autoplay:false})
    s.video.pause()
    if(s.video.currentTime!==0)s.video.currentTime=0
    return Object.assign(s,{z})
  }
  const root=new URL(base,document.baseURI)
  if(!root.pathname.endsWith('/'))root.pathname+='/'
  const video=document.createElement('video')
  video.preload='auto'
  video.muted=video.playsInline=video.defaultMuted=true
  let disposed=false,fail
  function dispose(){
    if(disposed)return
    disposed=true
    signal?.removeEventListener('abort',dispose)
    video.onloadeddata=video.onerror=null
    video.pause()
    releaseFilm(video);video.removeAttribute('src')
    video.load()
    fail?.(signal?.reason ?? new DOMException('Cancelled','AbortError'))
    fail=null
  }
  signal?.addEventListener('abort',dispose,{once:true})
  try{
    await new Promise((resolve,reject)=>{
      fail=reject
      video.onloadeddata=resolve
      video.onerror=()=>reject(new Error('Missing flight plate '+z))
      loadFilm(video,new URL((z===6||z===7?'Above/limb':'Game/early/')+z+'.mp4',root),signal).catch(reject)
    })
    if(disposed)throw signal?.reason ?? new DOMException('Cancelled','AbortError')
  }catch(e){
    dispose()
    throw e
  }finally{
    fail=null
    video.onloadeddata=video.onerror=null
  }
  function back(c,x=0,y=0,w=W){
    if(!disposed&&video.readyState>=2)c.drawImage(video,0,0,W,H,x,y,w,w*H/W)
  }
  return {z,video,back,front(){},draw:back,dispose,flatVideo:true}
}

function drawable(s,gardenFrame){
  if(s.video.readyState<2)return false
  if(!s.ready)return true
  const ix=Math.max(0,Math.min(1439,Math.floor(s.video.currentTime*60)))
  return s.ready(ix,gardenFrame)
}

// The upper origin in lower world coordinates is [0, -height(i)].
// The back layers always cover the full 1,672 x 941 surface with opaque video.
function directVideo(c,low){
  if(!low.flatVideo||!c.getTransform)return false
  const t=c.getTransform()
  // Direct YUV sampling at the bottom crop can bleed the padded row.
  // Keep the native staging pass if that edge could be visible.
  return t.b===0&&t.c===0&&t.a>=1&&t.d>=1&&t.d*(H-2)+t.f>=c.canvas.height
}

export function compositor(){
  let working,ctx,edge,panel,zone=0
  function dispose(){
    release(working)
    release(edge)
    release(panel)
    working=ctx=edge=panel=null
    zone=0
  }
  function stats(){
    return {zone,stagingBytes:bytes(working),maskBytes:bytes(edge),
            panelBytes:bytes(panel),totalBytes:bytes(working)+bytes(edge)+bytes(panel)}
  }
  function rise(c,low,high,phase,paintShip,gardenFrame){
    if(high.z!==low.z+1)throw RangeError('Supply adjacent sections in ascending order')
    const i=low.z
    const passing=i===11&&Number.isInteger(gardenFrame)&&gardenFrame>=0&&gardenFrame<=240
    const lowerReady=drawable(low,passing?gardenFrame:undefined)
    const upperReady=drawable(high)
    if(!lowerReady||!upperReady)return false
    if(!working){
      working=make()
      ctx=working.getContext('2d')
    }
    if(zone!==i){
      release(edge)
      edge=mask(i,make)
      if(i!==4&&i!==5&&panel){release(panel);panel=null}
      zone=i
    }
    const k=clamp(phase)
    c.save()
    try{
      // Composite at native size before applying any fractional lens offset.
      // Painting the next opaque sky replaces every pixel of the previous one.
      if(directVideo(c,low)){
        low.back(c)
      }else{
        if(passing)low.gardenBack(ctx)
        else low.back(ctx)
        c.drawImage(working,0,0)
      }
      high.back(ctx)
      feather(ctx,k,edge)
      c.drawImage(working,0,-height(i))
      // The narrow station details need their own transparent edge to
      // preserve full-canvas alpha blending, even at fractional camera offsets.
      if(i===4||i===5){
        if(!panel)panel=make(W,195)
        fittings(c,i,k,panel)
      }
      if(passing)low.crossing(c,gardenFrame)
      if(paintShip)paintShip(c)
      c.save()
      try{
        c.globalAlpha*=1-smooth((k-.78)/.22)
        low.front(c)
      }finally{c.restore()}
      c.save()
      try{
        c.globalAlpha*=smooth(k/.22)
        high.front(c,0,-height(i))
      }finally{c.restore()}
      return true
    }finally{c.restore()}
  }
  function single(c,sky,paintShip){
    if(!drawable(sky))return false
    if(working)dispose()
    c.save()
    try{
      sky.back(c)
      if(paintShip)paintShip(c)
      sky.front(c)
      return true
    }finally{c.restore()}
  }
  return {rise,single,stats,dispose}
}
