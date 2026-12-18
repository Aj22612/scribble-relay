import {loadFilm,releaseFilm} from '../Engine/film.mjs'
// Frame-accurate upper skies. No resize, resampling or alternate artwork.
import {paintActors,paintPioneer} from './stage.mjs'
import {gardenRoute} from './gardenRoute.mjs'
import {pager,timeline} from './window.mjs'

export async function loadZone(z,{
  base=new URL('../',import.meta.url),win=false,traffic=true,rocket=false,
  autoplay=true,signal,onError,lookAhead=5,assetFetch=null,parked=false
}={}){
  if(![10,11,12,13].includes(z))throw RangeError('Expected zone 10–13')
  if(!Number.isInteger(lookAhead)||lookAhead<1||lookAhead>24)
    throw RangeError('lookAhead should be an integer from 1 to 24')
  const root=new URL(base,document.baseURI)
  if(!root.pathname.endsWith('/'))root.pathname+='/'
  const asset=file=>new URL(file,root)
  const folder='Game/'+z+'/', plate=folder+(win&&z>=12?'700':'sky')+'.mp4'
  const video=document.createElement('video')
  const abort=new AbortController(), art=new Set()
  video.muted=video.defaultMuted=video.playsInline=true
  video.loop=!(win&&z>=12)
  video.preload='auto'
  let disposed=false,bank,clips,track,route,hull,jet,rejectVideo
  let current=-1,garden=-1, carry=null
  const stopError=()=>signal?.reason??new DOMException('Scene released','AbortError')
  const now=()=>Math.max(0,Math.min(1439,Math.floor(video.currentTime*60)))
  function dispose(){
    if(disposed)return
    disposed=true
    signal?.removeEventListener('abort',dispose)
    abort.abort()
    video.onerror=video.onloadeddata=null
    video.pause();releaseFilm(video);video.removeAttribute('src');video.load()
    rejectVideo?.(stopError());rejectVideo=null
    bank?.dispose()
    for(const im of art)im.removeAttribute('src')
    art.clear()
    track=route=carry=clips=hull=jet=null
  }
  if(signal?.aborted)throw stopError()
  signal?.addEventListener('abort',dispose,{once:true})
  async function get(file,type){
    const response=await (assetFetch||fetch)(asset(file),{signal:abort.signal})
    if(!response.ok)throw Error(file+' returned HTTP '+response.status)
    return response[type]()
  }
  async function image(file){
    const im=new Image()
    art.add(im);im.decoding='async';im.src=asset(file)
    await im.decode()
    return im
  }
  // Exactly the same visibility test as the drawing function. Crossing
  // swimmers use unwrapped coordinates and must never be culled at y=0.
  function select(a,add){
    const g=garden<0?-1:garden+a
    if(g<=240){
      const f=current+a
      const i=f<1440?f:video.loop?f%1440:1439
      for(const [id,k,x,y,w,,,alpha] of track(i).actors){
        if(g>=0&&(id===6||id===7))continue
        if(alpha<=0||x+w*.71<0||x-w*.71>1672||y+w*.71<0||y-w*.71>941)continue
        add(id,k,a)
      }
    }
    if(g>=0&&g<409){
      for(const [id,k] of route(g).actors)add(id,k,a)
    }
  }
  function plan(f,g){
    if(!bank||disposed)return
    f=Math.max(0,Math.min(1439,Math.floor(f)))
    g=route&&Number.isInteger(g)&&g>=0&&g<=409?g:-1
    if(current===f&&garden===g)return
    current=f;garden=g
    carry=g>=0&&g<409?route(g):null
    bank.update(select)
  }
  function ready(f=now(),g){
    if(disposed)return false
    plan(f,g)
    return !bank||bank.available()
  }
  async function prepare(f=now(),g){
    if(disposed)throw stopError()
    plan(f,g)
    return bank?bank.warm():true
  }
  // Release live sprite references while preserving compressed data for resume.
  function trim(){
    video.pause()
    bank?.trim()
    current=garden=-1;carry=null
  }
  function stats(){
    return bank?bank.stats():{zone:z,decodedBytes:0,peakBytes:0,peakPages:0,compressedBytes:0,livePages:0,disposed}
  }
  try{
    const playable=new Promise((ok,bad)=>{
      rejectVideo=bad
      video.onloadeddata=ok
      video.onerror=()=>bad(Error('Cannot play '+plate))
      loadFilm(video,asset(plate),signal).catch(bad)
    })
    const [meta,timing,,body,fire]=await Promise.all([
      traffic?get('Game/clips.json','json'):null,
      traffic||rocket?get(folder+'flight.json','text'):null,playable,
      rocket?image('Art/Pioneer.png'):null,rocket?image('Art/FO-F03-0-common.png'):null
    ])
    if(disposed)throw stopError()
    video.onloadeddata=video.onerror=rejectVideo=null
    clips=meta;hull=body;jet=fire
    if(timing)track=timeline(timing)
    if(traffic){
      if(z===11)route=gardenRoute(track)
      bank=pager(z,clips,lookAhead,onError)
      await bank.preload(file=>get(file,'blob'))
      if(!parked)await prepare(0)
    }
    if(disposed)throw stopError()
    if(autoplay)await video.play()
    if(disposed)throw stopError()
  }catch(e){
    dispose()
    throw signal?.aborted?stopError():e
  }

  function layer(c,x=0,y=0,width=1672,pass=0,overlay=false){
    if(disposed||video.readyState<2||width<=0)return false
    if(pass===1&&z!==10)return true
    const f=now()
    if(!ready(f,pass===-2?garden:undefined))return false
    const frame=track?.(f)
    c.save()
    try{
      c.translate(x,y);c.scale(width/1672,width/1672)
      c.beginPath();c.rect(0,0,1672,941);c.clip()
      if(pass!==1){
        if(!overlay)c.drawImage(video,0,0,1672,941,0,0,1672,941)
        if(traffic){
          const rear=route&&pass===-2?{...frame,actors:frame.actors.filter(a=>a[0]!==6&&a[0]!==7)}:frame
          paintActors(c,rear,bank.pages,clips,false)
        }
      }
      if(pass===0&&rocket)paintPioneer(c,frame,hull,jet)
      if(pass!==-1&&traffic&&z===10)paintActors(c,frame,bank.pages,clips,true)
      return true
    }finally{c.restore()}
  }
  function crossing(c,index){
    if(!route||disposed||!Number.isFinite(index)||index<0||index>=409)return false
    const g=Math.floor(index)
    if(!ready(g>=240?1439:now(),g))return false
    for(const [id,k,x,y,w,a,flip,alpha] of carry.actors){
      const s=clips[id]
      c.save()
      try{
        c.translate(x,y);c.rotate(a);c.scale(flip,1);c.globalAlpha*=alpha
        c.drawImage(bank.pages[id][Math.floor(k/s.count)],s.w*(k%s.count),0,s.w,s.h,-w/2,-w/2,w,w)
      }finally{c.restore()}
    }
    return true
  }
  const draw=(c,x,y,w)=>layer(c,x,y,w)
  const back=(c,x,y,w)=>layer(c,x,y,w,-1)
  const front=(c,x,y,w)=>layer(c,x,y,w,1)
  const gardenBack=c=>layer(c,0,0,1672,-2)
  const actors=(c,x,y,w)=>layer(c,x,y,w,-1,true)
  // Read the active window only within one draw, without cloning RGBA sheets.
  function spriteFrame(f=now()){
    if(!bank || !ready(f))return null
    return {frame:track(current),pages:bank.pages,clips}
  }
  function tune(n,retention){
    if(!Number.isInteger(n)||n<1||n>24)throw RangeError('Decode distance must be 1–24')
    bank?.tune(n,retention)
  }
  return {z,video,actors,spriteFrame,tune,draw,back,front,gardenBack,crossing,dispose,trim,ready,prepare,stats}
}
