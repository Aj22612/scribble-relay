import {proof,lightPass,hasRelief} from "../Above/Relief.mjs"
import {mount} from "./cels.mjs"
import {bunting} from './billow.mjs'
// The two visible films keep their contours even at rest. The terrain between
// them uses one integer world grid, regardless of direction or camera speed.
import {height,reach,apron} from './joins.mjs'
import {offset} from './camera.mjs'
import {atelier} from './life.mjs'
import {details as air} from '../Above/Air.mjs'
import {details as orbit} from '../Above/Orbit.mjs'
import {details as mines} from '../Above/Mine.mjs'
import {details as dark} from '../Above/Deep.mjs'
const W=1672,H=941,stride=reach-apron,ratio=1254/W
const {min,max,abs,cos,sin,PI}=Math
const sat=u=>min(1,max(0,u)),ease=t=>(t=sat(t),t*t*(3-2*t))
const encounters=[null,['tern',2.86,425,115],['marlin',.98,738,107],['swift',4.32,445,131],
 ['courier',4.84,544,82],['luna',2.05,717,124],['scout',.55,483,128],
 ['ember',4.57,775,86],['miner',.89,542,69],['nautilus',.51,681,109],
 ['krill',1.22,461,163],['bud',2.11,470,95],['angler',.48,621,138],['veil',.52,561,123]]
function visitor(art,c,n,t,s){
 const [kind,hz,band,arc]=encounters[n]
 const period=[0,16,24,14,21,21,22,15,23,26,22,25,29,31][n]
 const dir=[0,1,1,-1,-1,1,-1,1,-1,1,1,-1,-1,1][n]
 const phase=((t/period+n*.37)%1)*1.65-.18
 if(phase<0||phase>1)return
 const x=627+dir*(phase-.5)*1600
 const a=phase*2*PI+n
 const h=band+arc*sin(a)+19*cos(a*2.8)
 const close=ease(1-Math.hypot(x-s.x,h-s.y)/243)
 const up=sin(phase*PI)
 const y=h+close*(n%2?-89:79)*up
 const look=max(-1,min(1,(s.y-y)/180))
 const angle=Math.atan2(arc*2*PI*cos(a)-335*sin(a*2.8),1600)*.63
 art.paint(c,{kind,scale:([2,9,12,13].includes(n)?1.25:.94),beat:2*PI*t*hz+n+close*.73,
   phase:n,rare:[2,9,12,13].includes(n),x,y,dir,time:t,angle,look,opacity:.98,alert:close,react:close})
}
function read(src){
 const m=new Image()
 m.src=src.href
 return m.decode().then(()=>m)
}
function layer(w,h){
 const b=document.createElement('canvas');b.width=w;b.height=h;return b.getContext('2d')
}
// Bake only tight rectangles of static ink. The full sheet can be freed
// immediately. A second small transparent cutout masks the mine entrance.
function exposed(i,plate,sample){
 if(!plate)return null
 const [x,y,w,h]={
    4:[1280,960,392,432],5:[0,776,336,694],8:[1340,356,332,304],
    10:[0,1040,394,360],11:[0,992,374,360],13:[0,1090,376,352]
 }[i]
 function print(front){
  const c=layer(w,h)
  c.translate(-x,-y);c.scale(1/ratio,1/ratio)
  if(front)lightPass(c,i,0,null,true,plate)
  else{
   // Remove the empty wagon from the stationary rail before inking
   // the mouth of the pit. Its moving body uses the original sample.
   if(i===8){
     c.save()
     c.clip(new Path2D('M1021 327L1112 309L1158 319L1159 397L1020 397Z'))
     c.drawImage(sample,826,309,144,89,1018,309,144,89)
     c.restore()
   }
   proof(c,i,plate)
  }
  return c.canvas
 }
 return {x,y,back:print(false),front:i===8?print(true):null}
}
function memory(i){return i?(i.naturalWidth||i.width)*(i.naturalHeight||i.height):0}
// Each short film owns two strips of the surrounding landscape. They stay
// fixed to world coordinates while the live animation plays behind them.
export function rim(base,n){return read(new URL('Above/rim'+n+'.webp',base))}
export function halyard(c,film,y=0,t=0,wind=0){if(film.z===1&&y<1190)bunting(c,y-stride,t,wind)}
export function banks(c,film,y=0){
 const edge=film.rim
 if(!edge)return
 if(y<H&&y+apron>0)c.drawImage(edge,0,0,W,apron,0,y,W,apron)
 if(y+H-apron<H&&y+H>0)c.drawImage(edge,0,apron,W,apron,0,y+H-apron,W,apron)
}
export function traverse(base){
 let z=0,imgs=[],task,art=atelier(),rev=0
 function dispose(){
   ++rev;z=0;task=null
   for(const {sample,relief} of imgs)for(const layer of [sample,relief?.front,relief?.back])if(layer)layer.width=0
   imgs=[];art.clear()
 }
 function prepare(n){
   if(n===z)return task||Promise.resolve()
   dispose()
   if(!n)return Promise.resolve()
   z=n;const ticket=rev
   const indices=n===12?[12,13]:[n]
   task=Promise.all(indices.map(async i=>{
    const [field,sheet,plate]=await Promise.all([read(new URL("Above/ridge"+i+".webp",base)),[1,3,5,6,7,8].includes(i)?read(new URL("Above/Workshop.png",base)):null,hasRelief(i)?read(new URL("Above/Ledges.png",base)):null])
    const top=i===12?0:apron
    // Animated props sample the original coordinate system of the artwork.
    let sample=null
    if(i<10&&i!==4&&i!==7){
      const p=layer(1254,1254)
      p.drawImage(field,0,top*ratio,1254,field.naturalHeight*ratio)
      sample=p.canvas
    }
    return {field,sample,top,sheet,relief:exposed(i,plate,sample)}
   })).then(a=>{
    if(ticket===rev)imgs=a
   }).catch(e=>{if(ticket===rev){dispose();throw e}})
   return task
 }
 function stats(){
   const pixels=imgs.reduce((sum,m)=>sum+memory(m.sheet)+memory(m.field)+memory(m.sample)+memory(m.relief?.front)+memory(m.relief?.back),0)
   return {zone:z,totalBytes:4*pixels}
 }
 function rise(c,low,high,phase,paintShip,gardenFrame,s){
   if(z!==low.z||!imgs.length)return false
   const h=height(z),shift=offset[z]-s.scroll,scroll=Math.round(shift)
   const passing=z===11&&gardenFrame>=0&&gardenFrame<409
   if((scroll<H||passing)&&low.ready&&!low.ready(undefined,passing?gardenFrame:undefined))return false
   if(scroll>h-H&&high.ready&&!high.ready())return false
   c.save()
   c.translate(0,-shift)
   if(scroll<H){
     if(passing){c.save();c.translate(0,scroll);low.gardenBack(c);c.restore()}
     else low.back(c,0,scroll)
     banks(c,low,scroll)
   }
   if(scroll>h-H){
     high.back(c,0,scroll-h)
     banks(c,high,scroll-h)
   }
   for(let j=0;j<imgs.length;j++){
     const {field,sample,top,sheet,relief}=imgs[j],n=z+j,y=scroll-(j+1)*stride
     if(y+top>=H||y+reach<=0)continue
     c.drawImage(field,0,y+top)
     if(relief)c.drawImage(relief.back,relief.x,y+relief.y)
     const state={reveal:ease(scroll/137),x:s.x*ratio,y:(s.y-y)*ratio,power:s.power,lamp:s.lamp,drift:s.drift}
     c.save();c.translate(0,y);c.scale(1/ratio,1/ratio)
     const detail=n<4?air:n<7?orbit:n<10?mines:dark
     if(relief)lightPass(c,n,s.t,state,false,null)
     mount(c,sheet);c.save();detail(c,sample,n,s.t,state);c.restore();mount(c,null)
     if(relief?.front)c.drawImage(relief.front,relief.x*ratio,relief.y*ratio,relief.front.width*ratio,relief.front.height*ratio)
     visitor(art,c,n,s.t,state)
     c.restore()
   }
   halyard(c,low,scroll,s.t,s.drift)
   if(passing){c.save();c.translate(0,scroll);low.crossing(c,gardenFrame);c.restore()}
   c.restore()
   paintShip(c)
   if(scroll<H)low.front(c)
   if(scroll>h-H)high.front(c,0,-h)
   return true
 }
 return {dispose,prepare,stats,rise}
}
