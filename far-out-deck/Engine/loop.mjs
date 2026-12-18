// Baked early passes use single-take choreography. Sample small clean areas
// during normal playback, then carry the outgoing characters across the rim.
// All positions below refer to the original 1672 × 941 sky, before the ship.
// [x,y,w,h, sample time, before/after wrap in s, optional exit dx,dy]
// Positive sample times are quiet intervals. Zero uses the opening pose.
const zones = {
  1:[
    [0,86,462,194,23.8,0,0.74],             // incoming gulls
    [1440,60,232,218,0,0.77,0],         // departing gulls
    [735,697,210,210,23.8,0,1.12],        // incoming tug and steam
    [1206,679,279,236,0,1.15,0]        // outgoing tug and wake
  ],
  2:[
    [916,0,280,273,0,1.72,0,0,-199],  // upper balloon climbs free
    [1412,697,260,244,23.8,0,.92]  // lower balloon rises into view
  ],
  3:[[0,42,475,305,0,1.58,0,-257,0]], // eagle completes the last wingbeats
  4:[[280,218,279,287,0,.32,0]]         // tether and astronaut settle
}
const smooth = q => q*q*(3-2*q)
function canvas(w,h,read=false){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d',{willReadFrequently:read})
}
function feather(c,x,y,w,h){
  c.save()
  c.globalCompositeOperation='destination-in'
  for (const [a,b,start,end,limit] of [[w,0,x,x+w,1672],[0,h,y,y+h,941]]) {
    const g=c.createLinearGradient(0,0,a,b)
    const d=24/(a+b)
    g.addColorStop(0,start===0?'#fff':'#0000')
    g.addColorStop(d,'#fff')
    g.addColorStop(1-d,'#fff')
    g.addColorStop(1,end===limit?'#fff':'#0000')
    c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  c.restore()
}
function patch([x,y,w,h,at,before,after,dx,dy]) {
  let clean=null,pixels=null,ink=null,unreadable=false
  const paint=(c,v)=>c.drawImage(v,x,y,w,h,0,0,w,h)
  function capture(v){
    clean=canvas(w,h,dx!==undefined)
    paint(clean,v)
    // Some engines issue loadeddata before the film is drawable. Retry an
    // empty first capture rather than caching a transparent donor.
    if(!at && v.currentTime<.05){
      try{
        if(!clean.getImageData(2,2,1,1).data[3]){
          clean.canvas.width=0
          clean=null
          return
        }
      }catch{unreadable=true}
    }
    if(dx!==undefined&&!unreadable){
      try{pixels=clean.getImageData(0,0,w,h).data}
      catch{unreadable=true}
    }
    feather(clean,x,y,w,h)
  }
  function draw(c,v,t,wrap){
    if(!clean && t>=at && t<at+(at===0 ? .42 : .7))capture(v)
    if(!clean||!c)return
    const remain = before && t>24-before ? (24-t)/before :
                   after && wrap && t<after ? t/after : 1
    if(remain>=1)return
    const strength=smooth(1-Math.max(0,remain))
    if(!pixels||unreadable){
      c.save();c.globalAlpha*=strength;c.drawImage(clean.canvas,x,y);c.restore()
      return
    }
    // Difference matte isolates the native frame, so wings still articulate
    // as their centre of mass changes course. No sprite warp or extra film.
    if(!ink)ink=canvas(w,h,true)
    paint(ink,v)
    let cel
    try{cel=ink.getImageData(0,0,w,h)}
    catch{unreadable=true;return}
    const p=cel.data,r=pixels
    for(let i=0;i<p.length;i+=4){
      const delta=Math.max(Math.abs(p[i]-r[i]),Math.abs(p[i+1]-r[i+1]),Math.abs(p[i+2]-r[i+2]))
      p[i+3]=(delta-13)*14
    }
    ink.putImageData(cel,0,0)
    const offset=(1-remain)*(1-remain)*(1.36-.36*(1-remain))
    c.drawImage(clean.canvas,x,y)
    c.drawImage(ink.canvas,x+Math.round(dx*offset),y+Math.round(dy*offset))
  }
  return {
    draw,bytes:()=>w*h*4*((clean?1:0)+(pixels?1:0)+(ink?1:0)),
    dispose(){if(clean)clean.canvas.width=0;if(ink)ink.canvas.width=0;clean=ink=pixels=null}
  }
}
export function seam(z){
  const parts=(zones[z]||[]).map(patch)
  let last=-1,wrap=false,closed=false
  return {
    draw(ctx,video){
      if(closed||!parts.length||video.readyState<2||video.seeking||!video.videoWidth)return
      const t=video.currentTime
      if(t<2&&last>22)wrap=true
      if(t>=2)wrap=false
      last=t
      for(const p of parts)p.draw(ctx,video,t,wrap)
    },
    stats(){return {zone:z,bytes:parts.reduce((s,p)=>s+p.bytes(),0),patches:parts.length}},
    dispose(){if(closed)return;closed=true;for(const p of parts)p.dispose()}
  }
}
