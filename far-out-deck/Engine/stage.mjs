// Reference layering for the final four zones. All clips use world pixels.
const {cos,sin,PI,max,min}=Math,T=PI*2
const frac=x=>x-Math.floor(x),rnd=i=>frac(sin(83.114*i+.21)*7724.3),cl=x=>min(1,max(0,x)),sm=x=>cl(x)**2*(3-2*cl(x))
function hole(c,xy){
 c.beginPath();c.rect(-1280,-1250,4220,3400);c.moveTo(xy[0],xy[1])
 for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
 c.closePath();c.clip('evenodd');c.beginPath()
}
function clip(c,id,x,y,depth){
 if(id===3||id===4||id===2){
  if(x<500)hole(c,[-245,-252,134,-252,143,94,80,240,254,307,240,337,179,382,110,526,78,613,44,563,13,721,40,926,108,1001,-245,1000])
  if(id===2&&x>1060)hole(c,[1680,245,1511,319,1382,427,1298,518,1208,642,1193,707,1132,806,1092,992,1911,991,1922,274])
 }
 if(id===6||id===5){
  if(x<400)hole(c,[-290,-160,101,-133,147,125,214,218,83,280,76,373,118,401,30,461,145,591,88,646,237,709,156,773,66,936,-290,1080])
  if(x>1150)hole(c,[1701,94,1492,140,1519,261,1578,315,1465,483,1527,515,1565,640,1359,732,1440,776,1524,958,1985,984])
 }
 if(id===8&&depth<.60){
  // The far bank of the school grazes the brow and disappears behind it.
  hole(c,[0,0,406,0,471,56,545,133,599,224,660,324,683,413,673,521,598,640,-92,820,-272,0])
 }
 if(id===12||id===13||id===15||id===16){
  if(x<541)hole(c,[-777,-352,99,-143,139,0,242,101,142,158,56,282,56,420,30,460,29,487,42,488,77,502,106,533,111,547,109,564,52,602,54,630,0,633,199,835,405,958,-644,1061])
  if(x>1000)hole(c,[1767,240,1607,481,1524,561,1605,591,1612,737,1682,833,1947,756])
 }
}
function bloom(c,x,y,r,col,a){
 if(a<=.001)return
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(.4,col+'55');g.addColorStop(1,col+'00')
 c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function wingTrails(c,frame){
 for(let [i,trail] of (frame.trails||[]).entries()){
  let opacity=frame.actors.filter(a=>a[0]===14)[i][7]
  c.save();c.lineCap='round'
  for(let j=1;j<trail.length;j++){
    let [x,y]=trail[j],[a,b]=trail[j-1],g=(1-j/trail.length)**1.6
    c.globalAlpha=g*opacity*.43;c.strokeStyle='#ff9a3d';c.lineWidth=g*7+.3
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
    c.lineWidth=g*2+.1;c.strokeStyle='#fffed6';c.globalAlpha=g*opacity;c.stroke()
  }c.restore()
 }
}
function salt(c,frame){
 let f=frame.f
 if(!frame.wake)return
 for(let j=0;j<94;j++){
    const i=j%2,t=frac(f/88+rnd(j)*2),u=17.95*t,k=u|0,v=u-k
    let [a,b]=frame.wake[k][i],[d,e]=frame.wake[k+1][i],x=a+(d-a)*v-53*t,y=b+(e-b)*v+85*t*(rnd(j+647)-.45)
    let alpha=sm((1370-f)/57)*sin(PI*t)**.7*(.44+.49*sin(f*.044+j)**2)
    let r=.43+1.3*rnd(j+124)
    c.save();c.fillStyle=j%3?'#ffda85':'#c4edff';c.globalAlpha=alpha
    c.fillRect(x-r,y-r,r*2,r*2)
    if(j%11===0){c.fillRect(x-.5*r,y-3*r,r,6*r);c.fillRect(x-3*r,y-.5*r,6*r,r)}
    c.restore()
 }
 for(let [x,y,k] of frame.ripples){
   const t=k/163,a=sm(t*12)*(1-sm((t-.3)/.7)),d=23+t*302
   c.save();c.translate(x+48*t,y-167*t);c.rotate(.106-.245*t)
   for(let j=0;j<4;j++){
    let r=d-j*(5+9*t)
    if(r<=0)continue
    c.globalAlpha=a*[.72,.21,.089,.13][j]
    c.lineWidth=[1.66,6.7,2.1,.91][j]
    let g=c.createLinearGradient(-d,0,d,0)
    g.addColorStop(0,'#73cdff');g.addColorStop(.32,'#fff4cb');g.addColorStop(.71,'#ffda76');g.addColorStop(1,'#93d7ff')
    c.strokeStyle=g;c.beginPath();c.ellipse(0,0,r,r*(.23+.35*t),0,0,T);c.stroke()
   }
   c.restore()
 }
}
export function paintActors(c,frame,pages,meta,front=false){
 if(!front){wingTrails(c,frame);salt(c,frame)}
 let fish=0
 for(let [id,k,x,y,w,a,flip,alpha] of frame.actors){
   if((id===3||id===4)!==front)continue
   if(alpha<=0||x+w*.71<0||x-w*.71>1672||y+w*.71<0||y-w*.71>941)continue
   let spec=meta[id],n=spec.count,b=spec.w,d=spec.h
   c.save();clip(c,id,x,y,id===8?(fish++/8):alpha)
   c.globalAlpha*=alpha
   c.translate(x,y);c.rotate(a);c.scale(flip,1)
   if(id===5)bloom(c,0,-w*.17,w*.38,'#08d6da',.18-.07*cos(T*k/120))
   if(id===4)bloom(c,.28*w,-.05*w,.19*w,'#58ffbd',.39*sm((k-83)/75)*sm((300-k)/70))
   if(id===0||id===1){
    c.save();c.scale(1,.19);bloom(c,0,.302*w/.19,.38*w,'#040111',.83);c.restore()
   }
   c.drawImage(pages[id][Math.floor(k/n)],b*(k%n),0,b,d,-w/2,-w/2,w,w)
   c.restore()
 }
}
export function paintPioneer(c,rec,hull,jet){
 const [x,y,k,a]=rec.pioneer
 if(y>1118||y< -155)return
 c.save();c.translate(x,y);c.rotate(a);c.scale(.82,.82)
 c.save();c.rotate(-.22*a);c.drawImage(jet,k*128,0,128,256,-46,-15,92,184);c.restore()
 c.drawImage(hull,0,41,856,1655,-39,-151,78,151)
 c.restore()
}
export {clip,wingTrails,salt}
