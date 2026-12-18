// A 180-sample rolling window. This stays independent of the animation rate.
// No full-frame reads, debug textures, observers on every node or remote telemetry.
const MiB=1048576
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
export function instruments({adaptive=true,compact}={}){
  let times=new Float32Array(180),costs=new Float32Array(180)
  let then=0,head=0,size=0,late=0,latePrevious=0,steps=0,next=0,pressure=0,stable=0
  const small=compact??(navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4)
  let level=adaptive&&small?1:0,ahead=level?4:5
  let report={fps:0,p95:0,draw95:0,worst:0}
  const q=(a,x)=>a[Math.floor((a.length-1)*x)]||0
  function record(now,cost,complete){
    if(!complete)late++
    steps++
    const delta=now-then
    if(then && delta>0){
      times[head]=delta;costs[head]=cost
      head=(head+1)%times.length; size=Math.min(size+1,times.length)
    }
    then=now
    if(next>now||size<8)return
    next=now+900
    const d=times.slice(0,size).sort(),c=costs.slice(0,size).sort()
    report={fps:Math.round(1000*size*10/d.reduce((a,b)=>a+b,0))/10,p95:q(d,.95),worst:q(d,1),draw95:q(c,.95)}
    const newLate=late-latePrevious
    latePrevious=late
    if(!adaptive)return
    const mem=performance.memory
    const crowded=mem?.jsHeapSizeLimit>0&&mem.usedJSHeapSize>mem.jsHeapSizeLimit*.72
    const busy=crowded||report.p95>34||report.draw95>14
    pressure=busy?pressure+1:0
    stable=busy?0:stable+1
    if(crowded||pressure>=3){level=2;stable=0}
    else if(stable>10){level=Math.max(small?1:0,level-1);stable=0}
    // Repeated missed sheet deadlines get more time even in a small budget.
    if(newLate>0)ahead=Math.min(10,ahead+2)
    else if(ahead>[5,4,3][level])ahead--
    else ahead=[5,4,3][level]
  }
  function values(){
    return {...report,steps,late,ahead,level,profile:['Standard','Compact','Lean'][level],
      keep:[25,23,21][level],lead:[7,5,3][level],prime:[2.5,1.65,1.1][level],disk:[56,32,22][level]}
  }
  return {record,values,reset(){then=0;size=0;head=0;next=0;pressure=stable=0}}
}
export function dashboard(host,visible=false){
  let last=-Infinity,writing=false,paint,prevDrop=0,prevZone=0
  const box=document.createElement('section')
  box.setAttribute('aria-label','Flight performance')
  box.style.cssText='position:absolute;top:64px;right:3%;z-index:12;max-width:90%;max-height:calc(100% - 76px);overflow:auto;width:264px;box-sizing:border-box;pointer-events:auto;background:#061623f0;color:#cff6ff;box-shadow:0 8px 35px #05112380;border:1px solid #6295a09c;border-radius:9px;padding:13px 14px;font:12px/1.65 monospace;font-variant-numeric:tabular-nums;white-space:pre;'
  const graph=document.createElement('canvas'),text=document.createElement('div')
  graph.width=234;graph.height=36;graph.style='display:block;width:100%;margin:6px 0'
  const label=document.createElement('div');label.textContent='FLIGHT MONITOR      [ ` ]'
  label.style='color:#62f7d4;font-weight:bold;letter-spacing:1px'
  box.append(label,graph,text)
  function toggle(v=!visible){
    visible=v
    if(!v)box.remove()
    else {host.append(box);paint=graph.getContext('2d');last=-Infinity}
    return visible
  }
  if(visible)toggle(true)
  const pair=(label,v)=>label.padEnd(16)+v
  function tick(now,get){
    if(!visible||last+300>now||writing)return
    last=now;writing=true
    try{
      const d=get(),c=paint,f=d.fps,red=d.dropped>prevDrop&&prevZone===d.z
      prevDrop=d.dropped;prevZone=d.z
      c.drawImage(graph,-4,0);c.clearRect(230,0,4,36)
      c.fillStyle=red?'#f78f83':f>55?'#57f7c6':'#ffcf77'
      c.fillRect(231,36,3,-Math.min(f*.53,36))
      const next=d.zones.filter(z=>z!==d.z).join(', ')
      text.textContent=[
        pair('Draw callbacks',f.toFixed(1)+'/s'),
        pair('Draw p95',d.draw95.toFixed(1)+' ms'),
        pair('Frame p95',d.p95.toFixed(1)+' ms'),
        pair('Video drops',d.dropped+' / '+d.frames),
        pair('Overlay waits',d.late),pair('Renderer',d.renderer),
        pair('Active sky',String(d.z).padStart(2,'0')),
        pair('Neighbour',next||'—'),
        pair('Memory plan',d.profile),pair('Decode ahead',d.ahead+' ticks'),
        pair('Sprite window',(d.spriteBytes/MiB).toFixed(1)+' MiB'),
        pair('GL textures',((d.gpu?.textureBytes||0)/MiB).toFixed(1)+' MiB'),
        pair('Join buffers',(d.stagingBytes/MiB).toFixed(1)+' MiB'),
        pair('Disk cache',((d.cache.bytes||0)/MiB).toFixed(1)+' MiB'),
        pair('Cache hits',d.cache.hits||0)
      ].join('\n')
    }finally{writing=false}
  }
  return {toggle,tick,dispose(){box.remove();paint=null;graph.width=0}}
}
