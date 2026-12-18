// A small owner for one sky and at most one neighbour. Await set() at the
// boundary or when preloading, not on every animation tick.
import {traverse,rim} from './traverse.mjs'
import {openSky,compositor} from './map.mjs'

export function skyStream(options={}){
  const records=new Map(),sections=Object.create(null),map=traverse(options.base)
  let disposed=false,version=0
  const cancelled=()=>new DOMException('Sky selection superseded','AbortError')
  function drop(z){
    const r=records.get(z)
    if(!r)return
    r.cancel.abort()
    sections[z]?.dispose()
    delete sections[z]
    records.delete(z)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    options.signal?.removeEventListener('abort',dispose)
    for(const z of records.keys())drop(z)
    map.dispose()
  }
  if(options.signal?.aborted)throw cancelled()
  options.signal?.addEventListener('abort',dispose,{once:true})
  async function set(...zones){
    if(disposed)throw cancelled()
    if(!zones.every(z=>Number.isInteger(z)&&z>=1&&z<=13)||zones.length>2||
        (zones.length===2&&Math.abs(zones[0]-zones[1])!==1))
      throw RangeError('Choose one section or two adjacent sections')
    const revision=++version
    const span=map.prepare(zones.length===2?Math.min(...zones):0)
    span.catch(()=>{})
    for(const z of records.keys())if(!zones.includes(z))drop(z)
    if(zones.length<2)map.dispose()
    for(const z of zones){
      if(records.has(z))continue
      const r={cancel:new AbortController()}
      records.set(z,r)
      const opening=openSky(z,{...options,...options.forZone?.(z),signal:r.cancel.signal})
      r.pending=Promise.all([opening,rim(options.base||new URL('../',import.meta.url),z)]).then(([s,edge])=>{
        s.rim=edge
        if(records.get(z)!==r){s.dispose();throw cancelled()}
        sections[z]=s
      }).catch(e=>{
        if(records.get(z)===r)drop(z)
        opening.then(s=>s.dispose(),()=>{})
        throw e
      })
    }
    await Promise.all([span,...zones.map(z=>records.get(z).pending)])
    if(disposed||revision!==version)throw cancelled()
    return sections
  }
  function trim(){
    for(const s of Object.values(sections)){
      if(s.trim)s.trim()
      else s.video.pause()
    }
  }
  function stats(){
    return {zones:Array.from(records.keys()),staging:map.stats(),
      sprites:Object.values(sections).map(s=>s.stats?.()).filter(Boolean)}
  }
  return {sections,map,set,trim,stats,dispose}
}

// Single-zone game background. Let the browser present the actual MP4.
// Only allocate the transparent canvas for an actor layer or a ship.
// The caller controls playback and may move the wrapper as a single layer.
export function mountSky(host,sky,paintShip,{lowLatency=false}={}){
  if(!host||!sky?.video)throw TypeError('Expected a host and an open sky')
  const v=sky.video,wrap=document.createElement('div')
  const saveStyle=v.getAttribute('style')
  const oldParent=v.parentNode,oldNext=v.nextSibling
  const layerStyle='position:absolute;top:0;left:0;display:block;width:100%;height:auto;pointer-events:none;'
  wrap.style.cssText='position:relative;width:100%;aspect-ratio:1672/941;overflow:hidden;pointer-events:none;'
  v.style.cssText=layerStyle+'height:'+100*942/941+'%;object-fit:fill;'
  wrap.append(v)
  let c=null,canvas=null,closed=false
  if(sky.actors||paintShip){
    canvas=document.createElement('canvas')
    canvas.width=1672;canvas.height=941
    canvas.style.cssText=layerStyle
    c=canvas.getContext('2d',{desynchronized:lowLatency})
    wrap.append(canvas)
  }
  host.append(wrap)
  function draw(){
    if(closed||v.readyState<2||sky.ready?.()===false)return false
    if(!c)return true
    c.clearRect(0,0,1672,941)
    sky.actors?.(c)
    if(paintShip){
      c.save()
      try{paintShip(c,sky)}finally{c.restore()}
    }
    sky.front(c)
    return true
  }
  function detach(){
    if(closed)return
    closed=true
    wrap.remove();v.remove()
    if(saveStyle==null)v.removeAttribute('style')
    else v.setAttribute('style',saveStyle)
    if(oldParent)oldParent.insertBefore(v,oldNext?.parentNode===oldParent?oldNext:null)
    if(canvas)canvas.width=0
    canvas=c=null
  }
  return {element:wrap,draw,detach}
}
