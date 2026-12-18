// Red Limb. Use the same world-space radius as Tools/horizon.cjs.
// The middle 1,262 rows are painted once. The two animated films
// already include the northern and southern caps at native scale.
const {max,min,abs,sin,round}=Math
function fade(x){
  x=min(1,max(0,x))
  return x*x*(3-2*x)
}
export function red(c,n,m,lo,hi,meridian){
  if(c.getContext)c=c.getContext('2d')
  const W=1672,H=1672
  if(n===7){
    const B=620
    const base=c.getImageData(0,0,B,H)
    c.drawImage(m,628*m.width/H,0,B*m.width/H,m.height,0,0,B,H)
    const clean=c.getImageData(0,0,B,H).data
    c.drawImage(lo,0,0)
    const bottom=c.getImageData(0,0,B,942).data
    c.drawImage(m,0,0,H,H)
    const p=base.data
    for(let y=410;y<H;y++)for(let x=0;x<B;x++){
      const j=(y*B+x)*4
      const air=fade((615-x)/85)*fade((y-410)/130)
      const sep=13*sin(x*.039)+8*sin(x*.018)+2*sin(.16*x)
      const row=max(0,y-1467)
      const z=(row*B+x)*4
      const w=fade((y-1467)/7)*fade((620-x)/55)
      const mist=fade((y-1240+sep)/228)*fade((620-x)/67)*(1-w)
      for(let q=0;q<3;q++){
        const bg=p[j+q]+(clean[j+q]-p[j+q])*air
        p[j+q]=bg+(bottom[z+q]-bg)*w+([1,13,39][q]-bg)*mist
      }
    }
    c.putImageData(base,0,0)
    // Cap the tiny section of hanging gantry that already crosses the limb.
    c.save()
    c.beginPath()
    c.moveTo(0,1431);c.lineTo(44,1431);c.lineTo(44,1424);c.lineTo(81,1424)
    c.lineTo(81,1431);c.lineTo(128,1439);c.lineTo(129,1462)
    c.lineTo(92,1462);c.lineTo(92,1468);c.lineTo(0,1479);c.closePath();c.clip()
    c.drawImage(lo,0,237,111,57,0,1423,130,57)
    c.restore()
    c.save()
    // Expand the faint arc of illuminated dust above the sun.
    let seed=716
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let i=0;i<370;i++){
      const u=rand(),x=154-u*154+(rand()-.5)*190*rand(),y=1520-u*180
      const sz=.35+2.05*rand()**3
      c.globalAlpha=(1-u)*.86*fade((1520-y)/44)
      c.fillStyle=i%4?'#ff783e':'#ffb462'
      c.fillRect(round(x),round(y),sz,sz)
    }
    c.restore()
  }
  if(n===6){
    const B=984
    const plain=c.getImageData(0,0,B,H)
    c.drawImage(hi,0,736,B,205,0,0,B,205)
    c.drawImage(meridian,0,205)
    c.drawImage(lo,0,0,B,205,0,1467,B,205)
    const cap=c.getImageData(0,0,B,H),a=cap.data
    for(let y=0;y<H;y++){
      const r=Math.sqrt(1792**2-(y+736-1540)**2)-946
      for(let x=0;x<B;x++){
        const j=4*(x+y*B),t=fade((x-r-26)/93)
        for(let i=j;i<j+3;i++)a[i]+=(plain.data[i]-a[i])*t
      }
    }
    c.putImageData(cap,0,0)
    // Continue the station downpipe into its cap across the last joint.
    c.save()
    c.beginPath();c.moveTo(0,1446);c.lineTo(19,1446);c.lineTo(37,1452)
    c.lineTo(37,1472);c.lineTo(0,1472);c.closePath();c.clip()
    c.drawImage(lo,0,0,37,26,0,1446,37,26)
    c.restore()
    // Terminate the cable in an arched iron guide above the lift.
    c.save()
    for(let y=1490;y>460;y-=35) c.drawImage(lo,497,370,18,35,497,y-35,18,35)
    c.beginPath()
    c.moveTo(-20,248)
    c.bezierCurveTo(176,278,506,228,506,455)
    for(let [w,ink] of [[16,'#090e23'],[12,'#37263b'],[9,'#b56942'],[7,'#1b1934'],[3,'#36546a'],[1,'#8cd3d5']]){
      c.lineWidth=w;c.strokeStyle=ink;c.stroke()
    }
    // Couplings seat the guide at the top and transition onto the plumb line.
    for(const [px,py,theta] of [[45,256,-1.49],[171,263,-1.49],[294,273,-1.42],[401,294,-1.26],[506,444,0]]){
      c.save();c.translate(px,py);c.rotate(theta)
      c.drawImage(lo,497,370,18,26,-9,-13,18,26)
      c.drawImage(lo,497,390,18,13,-12,-6,24,13)
      c.restore()
    }
    c.restore()
  }
}
