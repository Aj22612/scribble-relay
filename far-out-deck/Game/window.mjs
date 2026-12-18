// Two queues share the original compressed sources per active scene.
// Header fetches run farther ahead than the native-resolution decode window.
// Use native HTML image sampling to preserve the old renderer at every scale.
const cancelled=()=>new DOMException('Scene released','AbortError')
export function pager(z,clips,distance,onError){
  const pages=clips.map(()=>[]),lookup=clips.map(()=>[]),catalog=[]
  const live=new Set(), hot=new Set(), order=[]
  let stopped=false,error=null,number=0,miss=0,hits=0,opened=0,closed=0
  let peakPages=0,peakHeaders=0,compressedBytes=0,total=0
  for(const [id,s] of clips.entries()){
    if(s.z!==z)continue
    for(const [j,file] of s.files.entries()){
      const d={id,j,file,bytes:s.w*s.count*s.h*4,stamp:0,url:null,img:null}
      lookup[id][j]=d
      catalog.push(d)
    }
  }
  function release(d){
    if(!d.img)return
    d.img.onload=d.img.onerror=null
    d.finish?.()
    d.finish=null
    d.img.removeAttribute('src')
    d.img=null;d.loaded=null;d.decoded=null
    pages[d.id][d.j]=null
    live.delete(d)
    hot.delete(d)
    closed++
  }
  function dispose(){
    if(stopped)return
    stopped=true
    for(const d of live)release(d)
    for(const d of catalog){
      if(d.url)URL.revokeObjectURL(d.url)
      d.url=null
    }
    compressedBytes=0
  }
  function fail(d,img,e){
    if(stopped||img!==d.img||error)return
    error=new Error('Cannot load '+d.file,{cause:e})
    if(onError)onError(error)
  }
  function open(d){
    const img=d.img=new Image()
    live.add(d);opened++
    // An image with a complete compressed source can also be drawn when the
    // browser's speculative decode queue runs late. Never skip a character.
    img.decoding='sync'
    d.loaded=new Promise(ok=>{
      d.finish=ok
      img.onload=()=>{
        if(img!==d.img||stopped)return ok()
        const s=clips[d.id]
        if(img.naturalWidth!==s.w*s.count||img.naturalHeight!==s.h)
          fail(d,img,Error('Invalid native sprite dimensions'))
        img.onload=img.onerror=null;d.finish=null
        pages[d.id][d.j]=img
        ok()
      }
      img.onerror=()=>{fail(d,img,Error('Image load failed'));ok()}
      img.src=d.url
    })
  }
  function add(d,dt){
    if(d.stamp===number)return
    d.stamp=number
    d.urgent=dt===0
    if(!d.img)open(d)
    if(dt<=distance){
      hot.add(d)
      if(!d.decoded){
        const img=d.img
        d.decoded=d.loaded.then(async()=>{
          if(stopped||img!==d.img||error)return
          try{await img.decode()}catch(e){fail(d,img,e)}
        })
      }
    }
  }
  // Queue encoded data well ahead of the decode deadline. Reuse short
  // returns in the dense school to avoid decoding the same fish twice.
  let slots=0,lead=Math.max(distance,z===12?48:20)
  function tune(n,limit=0){slots=z===12?Math.max(0,Math.min(30,limit|0)):0;distance=n;lead=Math.max(distance,z===12?48:20)}
  function update(visit){
    if(stopped)return
    if(error)throw error
    number++
    // Stamp the play window before opening new sources, so an arbitrary
    // seek drops all old pages before the next batch starts decoding.
    order.length=0
    for(let a=0;a<=lead;a++)visit(a,mark)
    if(slots){
      // The first-use order already runs nearest to farthest. Mandatory poses
      // win, then the nearest returning decoded sheets fill the spare slots.
      let left=slots
      for(const d of order){
        if(d.next<=distance)left--
        else if(hot.has(d)&&--left<0)release(d)
      }
      for(const d of live)if(d.target!==number)release(d)
    }else for(const d of live)if(d.target!==number || (hot.has(d)&&d.next>Math.max(10,distance)))release(d)
    for(const d of order)add(d,d.next)
    peakHeaders=Math.max(peakHeaders,live.size)
    peakPages=Math.max(peakPages,hot.size)
  }
  function mark(id,k,dt){
    const d=lookup[id][Math.floor(k/clips[id].count)]
    if(d.target!==number){d.next=dt;d.target=number;order.push(d)}
  }
  function trim(){
    if(stopped)return
    number++
    for(const d of live)release(d)
    order.length=0
  }
  function available(){
    if(stopped)return false
    if(error)throw error
    for(const d of hot)if(d.urgent&&!pages[d.id][d.j]){
      if(d.img.complete&&d.img.naturalWidth)pages[d.id][d.j]=d.img
      else{miss++;return false}
    }
    hits++
    return true
  }
  async function warm(){
    if(stopped||error)throw error||cancelled()
    const ticket=number
    await Promise.all(Array.from(live,d=>d.decoded||d.loaded))
    if(stopped||error)throw error||cancelled()
    return ticket===number
  }
  async function preload(fetchBlob){
    let i=0
    async function worker(){
      while(i<catalog.length&&!stopped){
        const d=catalog[i++],blob=await fetchBlob(d.file)
        if(stopped)throw cancelled()
        d.url=URL.createObjectURL(blob)
        compressedBytes+=blob.size;total+=d.bytes
      }
    }
    await Promise.all(Array.from({length:6},worker))
  }
  function stats(){
    const bytes=catalog[0].bytes
    return {zone:z,lookAhead:distance,decodedBytes:hot.size*bytes,peakBytes:peakPages*bytes,
      peakPages,peakSources:peakHeaders,encodedLead:lead,pageBudget:slots,allSheetsBytes:total,
      compressedBytes,livePages:live.size,opened,closed,hits,waits:miss,disposed:stopped}
  }
  return {pages,tune,trim,dispose,update,available,preload,warm,stats}
}
// Offsets let the engine parse individual records from the original 60 Hz
// JSON. Cache a small number of hot frames, release all other object trees.
export function timeline(text){
  const index=new Uint32Array(1441)
  const head=text.indexOf('"frames":[')
  let packed=head>0&&text.includes('"fps":60,')&&text.endsWith(']}')
  let pos=head
  if(packed){
    for(let i=0;i<1440;i++){
      pos=text.indexOf('{"f":'+i+',',pos)
      if(pos<0){packed=false;break}
      index[i]=pos
    }
    index[1440]=text.length-1
  }
  if(!packed){
    const data=JSON.parse(text)
    if(data.fps!==60||data.frames?.length!==1440)throw Error('Expected 1440 scene frames')
    return f=>data.frames[f]
  }
  const hot=new Array(64)
  return f=>{
    const slot=f%64
    if(hot[slot]?.f===f)return hot[slot]
    return hot[slot]=JSON.parse(text.slice(index[f],index[f+1]-1))
  }
}
