// Optional disk cache for this deployment's immutable sheets, clocks and hull.
// Use one store per game. Pass store.fetch as a fetch function, or await it for
// a prefetch. Bump version when any of these assets change. Videos always use
// the browser's native range cache. No service worker, decoded pixels or game
// state. The byte budget covers encoded asset bodies, excluding browser metadata.
// await store.setBudget(mib) trims oldest entries. Zero empties and disables.
// await store.clear() forgets this version. dispose() releases in-flight work
// and references while keeping disk entries for the next visit.
const MiB=1048576, maxFile=3*MiB, slots=8
const eligible=/\/(?:Game\/(?:clips\.json|1[0-3]\/(?:flight\.json|FO-[\w-]+\.webp))|Art\/(?:Pioneer|FO-F03-0-common)\.png)$/
const scope='far-out-assets:'+encodeURIComponent(new URL('../',import.meta.url).pathname)+':'
const limit=n=>Number.isFinite(n)?Math.floor(Math.min(128,Math.max(0,n))*MiB):0
const cancelled=()=>new DOMException('Asset store released','AbortError')
export function assetStore({budgetMiB=56, version='pulse-1'}={}){
  let maxBytes=limit(budgetMiB),bytes=0,hits=0,misses=0,evictions=0,writes=0,errors=0
  let closed=false,failed=false,generation=0,cache,job=Promise.resolve()
  const name=scope+encodeURIComponent(String(version))
  const entries=new Map(),pending=new Map(),life=new AbortController()
  const enabled=()=>!closed&&!failed&&maxBytes>0
  const stats=()=>({enabled:enabled(),hits,misses,bytes,residentBytes:bytes,maxBytes,
    entries:entries.size,evictions,writes,errors,pending:pending.size})
  // Only metadata is held here. Store lengths in private cache keys, so a
  // repeat visit needs one keys() call and never reads hundreds of bodies.
  function remember(url,key,size){
    entries.set(url,{key,size})
    bytes+=size
  }
  function forget(url){
    bytes-=entries.get(url)?.size||0
    entries.delete(url)
  }
  async function trim(extra=0){
    while(bytes+extra>maxBytes && entries.size){
      const [url,{key}]=entries.entries().next().value
      await cache.delete(key)
      forget(url)
      evictions++
    }
  }
  async function open(){
    if(cache)return
    const storage=globalThis.caches
    if(!storage)throw Error('Cache Storage unavailable')
    for(const k of await storage.keys()){
      if(k.startsWith(scope)&&k!==name)await storage.delete(k)
    }
    cache=await storage.open(name)
    const keys=await cache.keys()
    if(closed)return
    for(const request of keys){
      const url=new URL(request.url), size=Number(url.searchParams.get('__fo_size'))
      url.search=''
      if(url.origin!==location.origin || !eligible.test(url.pathname) ||
         !Number.isSafeInteger(size)||size<=0||size>maxFile||entries.has(url.href)){
        await cache.delete(request)
        continue
      }
      remember(url.href,request.url,size)
    }
    await trim()
  }
  // Serialize writes and evictions. Cache failures must never reject an
  // otherwise valid game request. The next session can try storage again.
  function queue(work){
    job=job.then(async()=>{
      if(closed||failed)return
      await open()
      if(!closed)await work?.()
    }).catch(()=>{errors++;failed=true})
    return job
  }
  let ready=maxBytes?queue():Promise.resolve()
  function check(s){
    if(closed)throw cancelled()
    if(s?.aborted)throw s.reason??cancelled()
  }
  async function fetchAsset(input,init){
    const request=new Request(input,init), url=new URL(request.url)
    const s=request.signal
    check(s)
    // Never intercept range requests, anonymous cross-origin content,
    // access tokens, customized fetch policies or application API calls.
    if(!enabled()||request.method!=='GET'||url.origin!==location.origin||
       url.search||url.hash||!eligible.test(url.pathname)||request.integrity||
       request.cache!=='default'||request.mode==='no-cors'||[...request.headers].length)
      return globalThis.fetch(request)
    const id=url.href, epoch=generation
    const signal=typeof AbortSignal.any==='function'?AbortSignal.any([s,life.signal]):s
    await ready
    if(pending.has(id))await pending.get(id)
    check(s)
    const item=entries.get(id)
    if(enabled()&&item){
      let hit
      try{hit=await cache.match(item.key)}
      catch{errors++;failed=true}
      check(s)
      if(hit&&epoch===generation&&entries.get(id)===item){
        hits++
        entries.delete(id)
        entries.set(id,item)
        return hit
      }
      if(entries.get(id)===item)forget(id)
    }
    misses++
    const response=await globalThis.fetch(request,{signal})
    check(s)
    const h=response.headers, length=Number(h.get('Content-Length'))
    const mime=(h.get('Content-Type')||'').split(';')[0].trim().toLowerCase()
    const wanted=id.endsWith('.json')?'application/json':id.endsWith('.webp')?'image/webp':'image/png'
    if(!enabled()||epoch!==generation||response.status!==200||response.redirected||
       mime!==wanted||length>maxFile||length>maxBytes||h.has('Content-Range')||
       /private|no-store|no-cache/i.test(h.get('Cache-Control')||'')||
       (h.get('Vary')||'').split(',').some(v=>v.trim()&&!/^(accept-encoding|origin)$/i.test(v.trim())))
      return response
    // Native delivery continues while the clone writes. Cap outstanding
    // work so a fast network and a slow drive cannot build an unbounded tee.
    while(pending.size>=slots)await Promise.race(pending.values())
    check(s)
    if(!enabled()||epoch!==generation||pending.has(id)||entries.has(id))return response
    const copy=response.clone()
    const task=queue(async()=>{
      if(epoch!==generation||s.aborted||entries.has(id))return
      let stored=copy, size=length
      if(!size||h.has('Content-Encoding')){
        // Hosts can transfer JSON compressed or omit its length.
        let data
        try{data=await copy.blob()}catch{return}
        size=data.size
        stored=new Response(data,{headers:{'Content-Type':mime,'Content-Length':String(size)}})
      }
      if(closed||epoch!==generation||s.aborted||!size||size>maxBytes||size>maxFile)return
      await trim(size)
      if(closed||epoch!==generation||s.aborted||size>maxBytes)return
      const key=id+'?__fo_size='+size
      try{await cache.put(key,stored)}
      catch(error){if(!signal.aborted)throw error;return}
      if(!closed){remember(id,key,size);writes++}
    }).finally(()=>pending.delete(id))
    pending.set(id,task)
    return response
  }
  function setBudget(mib){
    if(closed)return Promise.resolve()
    maxBytes=limit(mib)
    if(!maxBytes)generation++
    return ready=queue(()=>trim())
  }
  async function clear(){
    generation++
    if(closed)return
    // Deleting our exact cache also works after a quota error.
    ready=job=job.then(async()=>{
      if(!closed)await globalThis.caches?.delete(name)
      cache=null;entries.clear();bytes=0
    }).catch(()=>{errors++;failed=true})
    await ready
  }
  function dispose(){
    if(closed)return
    closed=true;generation++
    life.abort()
    entries.clear();pending.clear();bytes=0
    job.finally(()=>{cache=null;entries.clear();bytes=0})
  }
  return {fetch:fetchAsset,stats,setBudget,clear,dispose,flush:()=>job}
}
