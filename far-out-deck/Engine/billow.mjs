// Place the actual two drifts from Cloud Sea at the edges of its updraft.
// The outlines are in the 1672-wide film, traced where the foreground
// thermal curls in front of the second bank.
const {min,max,abs,sin,cos,round}=Math
const clamp=x=>max(0,min(x,1)),sm=x=>clamp(x)**2*(3-2*clamp(x))
function cut(c,pic,d,anchor,x,y,sx,sy){
 c.save();c.translate(x,y);c.scale(sx,sy);c.translate(-anchor[0],-anchor[1])
 const p=new Path2D(d);c.save();c.clip(p);c.drawImage(pic,d===base?-8:0,d===base?10:0);c.restore()
 c.strokeStyle='#19133d';c.lineJoin='round';c.lineWidth=1.65;c.stroke(p)
 c.restore()
}
const base='M-12 141 Q7 134 17 143 Q42 121 50 126 Q57 111 76 114 Q83 93 112 103 Q126 96 151 112 Q167 101 182 117 Q195 116 203 129 Q208 124 220 148 Q249 155 231 194 L222 206 Q233 209 233 215 Q244 201 265 216 Q284 212 294 229 L295 247 Q321 249 317 283 Q314 304 293 313 L274 316 Q273 342 243 342 L237 351 Q217 345 204 357 Q182 369 151 354 Q133 349 116 370 Q126 373 105 386 Q87 405 53 400 L29 391 L-12 405Z'
// Smaller undercut filament at the left of the aqueduct.
const fringe='M1684 441 Q1665 446 1658 473 Q1632 467 1620 483 Q1594 479 1580 496 Q1556 480 1546 500 Q1534 504 1522 519 Q1498 542 1516 569 Q1470 570 1467 596 Q1444 601 1444 622 Q1407 618 1380 638 L1312 652 L1414 658 Q1459 664 1480 660 Q1519 683 1534 675 Q1574 701 1611 682 Q1626 701 1684 698Z'
function curl(c,pic,x,y,sx,sy){
 cut(c,pic,base,[0,100],x,y,sx,sy)
}
function tendril(c,pic,x,y,sx,sy){
 cut(c,pic,fringe,[1672,450],x,y,sx,sy)
}
export function billow(c,n,m,lo,hi,clear){
 const W=1672,source=c.getImageData(0,0,W,W),d=source.data
 // The dawn fan has one vanishing point below the launch tower. Bend the
 // atmospheric ramp upward while retaining warm texture on the cloud faces.
 if(n===1){
  for(let y=870;y<W;y++)for(let x=0;x<W;x++){
    if(x<128&&y>1264)continue
    let k=4*(x+y*W),u=sm((y-912)/563)
    let q=sm((d[k+2]-d[k]+96)/70)*sm((d[k+1]-60)/43)
    let b=sm((x-140)/250)*sm((1540-x)/340),f=u*(b+(1-b)*q)
    let angle=(x-834)/(1912-y),shine=.6*sin(24*angle)+.4*cos(38*angle)
    let ray=(sm((shine+.15)*10)*8-3)*sm((y-1020)/210)
    let l=clamp(1.1-.9*abs(angle))
    let target=[112+14*l+ray,95+6*l+ray,151+7*l+ray]
    let v=sm((y-1190)/323)
    for(let i=0;i<3;i++)d[k+i]=d[k+i]*(1-f*.965)+f*.965*(target[i]+(1-v)*[4,13,38][i])
  }
  c.putImageData(source,0,0)
  // Re-seat the anemometer ring on the weather mast, then the cloth
  // is drawn over the hoop dynamically in Air.mjs.
  c.save();c.scale(4/3,4/3)
  c.beginPath();c.moveTo(89,983);c.lineTo(108,985);c.lineTo(116,1010);c.lineTo(166,1008)
  c.lineTo(178,997);c.lineTo(181,1035);c.lineTo(163,1025);c.lineTo(119,1024)
  c.lineTo(111,1047);c.lineTo(89,1045);c.closePath();c.clip();c.drawImage(m,0,0);c.restore()
  const patch=c.getImageData(226,1310,152,100)
  let clean=patch.data
  for(let x=0;x<152;x++){
    const t=sm((x+1)/8)*sm((134-x)/27)
    for(let y=0;y<100;y++){
      const g=t*sm((y-10)/18)*sm((84-y)/19)
      let idx=4*(x+y*152)
      for(let i=0;i<3;i++){
        let line=(clean[(x+7*152)*4+i]*(1-y/100)+clean[(x+93*152)*4+i]*y/100)
        clean[idx+i]=round(clean[idx+i]*(1-g)+line*g)
      }
    }
  }
  c.putImageData(patch,226,1310)
 }
}
export function overhang(c,n,m,lo,hi,clear){
 if(n===1){
  // Two slopes form the underside. The right balloon passes behind the
  // nearer lip and clears it on the way to the higher lookout.
  curl(c,clear,0,9,1.89,1.15)

  curl(c,clear,1672,6,-2.06,.905)
  tendril(c,hi,1672,73,1.42,.937)
  // The weather mast is fixed to the near pier with a cantilever shoe.
  c.save();c.translate(0,1610);c.lineJoin='round'
  const line=(x,y,x1,y1,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()}
  const deck=c.createLinearGradient(0,0,0,19)
  ;['#ffeacc','#ffb331','#bd5719','#773438','#482139','#231628'].forEach((col,j)=>deck.addColorStop(j/5,col))
  for(let x of [32,72,112]){
    line(x,10,x-33,43,12,'#251631');line(x,10,x-33,43,6,'#983535')
    line(x,8,x-33,41,1.6,'#ffbd59')
  }
  for(let y of [0,31]){
    let w=y===0?139:106
    c.fillStyle='#190e25';c.fillRect(-2,y-3,w+4,24);c.fillStyle=deck;c.fillRect(-2,y,w,17)
    c.fillStyle='#f6a54d';c.fillRect(0,y,w,2)
    for(let i=6;i<w-2;i+=14){c.fillStyle='#34172d';c.fillRect(i,y+6,6,6);c.fillStyle='#ffca62';c.fillRect(i+1,y+6,3,3)}
  }
  c.restore()

 }else if(n===2){
  // A single crest on the windward side continues the original left bank.
  const cap='M-12 487 Q24 468 60 526 Q78 535 79 523 Q62 501 109 482 Q79 462 132 431 Q149 417 176 427 Q170 407 191 399 Q222 370 265 402 Q281 388 301 406 Q326 389 345 398 Q377 407 376 435 Q407 435 409 455 Q430 466 420 494 Q416 511 391 513 L410 526 Q420 547 419 565 Q401 585 366 594 Q354 637 319 628 Q285 645 268 634 Q241 651 211 642 Q173 661 159 653 Q94 680 66 641 L-12 665Z'
  cut(c,lo,cap,[0,386],0,1295,.981,1.105)
  // Eddies below the main bank. Terminate these with the authentic cool
  // undersides instead of a translucent wash into empty sky.
  tendril(c,lo,1672,1323,2.03,1.24)
  // Dawn turns to blue behind the bridge. Its canopy belongs to High Blue.
  tendril(c,lo,1672,14,1.15,1.12)
 }
}
// The telegraph wire leaves the old launch tower and carries the weather
// flags all the way to the elevated wind gauge.
export function bunting(c,y,t,wind){
 c.save();c.translate(0,y)
 const point=u=>[117+357*u,1316+205*u+78*4*u*(1-u)]
 function wire(dx,dy,col,w){
  c.beginPath()
  for(let j=0;j<=64;j++){let [x,y]=point(j/64);c.lineTo(x+dx,y+dy)}
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 wire(0,0,'#22162e',3.3);wire(0,-.7,'#f7b374',.9)
 for(let j=0;j<8;j++){
   let u=.1+.1005*j,[x,y]=point(u),drift=sin(t*3.4-7*u)
   c.save();c.translate(x,y);c.rotate(.4-.35*u+.19*drift+wind*.04)
   const q=.8+.2*cos(t*5-j*.9),h=19+drift*2
   c.beginPath();c.moveTo(0,0);c.lineTo(15*q,5-8*u);c.lineTo(13+6*drift,h);c.closePath()
   c.fillStyle=['#f85e32','#fce5a2','#397f98','#ffb03e'][j%4];c.fill()
   c.lineWidth=1.3;c.strokeStyle='#441e36';c.stroke()
   c.fillStyle='#ffe9ac';c.fillRect(-1,-2.5,3,4);c.restore()
 }
 c.restore()
}
