// The two views of Earth come from opposite sides of the terminator.
// Bake the old painted clouds onto a wider arc, keeping the foreground
// service tower and both hand-drawn endings of the observation deck.
const {abs,sin,cos,min,max,floor,round,sqrt,pow,exp}=Math
const sat=t=>max(0,min(1,t))
const ramp=t=>(t=sat(t),t*t*(3-2*t))
const mix=(a,b,p)=>a+(b-a)*p
const stride=1672,ix=(x,y)=>4*(x+y*stride)
function grain(x,y){
 let n=Math.imul(x,73856093)^Math.imul(y,19349663)
 n=Math.imul(n^(n>>>15),0x2c1b3c6d)
 n=Math.imul(n^(n>>>12),0x297a2d39)
 return ((n^(n>>>15))>>>0)/4294967296
}
function noise(x,y){
 let i=floor(x),j=floor(y),u=ramp(x-i),v=ramp(y-j)
 return mix(mix(grain(i,j),grain(i+1,j),u),mix(grain(i,j+1),grain(i+1,j+1),u),v)
}
function terrain(x,y){
 let a=0,u=x,v=y
 for(let i=0,p=.44;i<7;i++,p*=.59){
  a+=p*noise(u,v)
  const k=u*1.72-v*1.17
  v=v*1.72+u*1.17+43;u=k+62
 }
 return a
}
function upperBound(y){
 let d=y-205
 return 1079+1.742*d-.00123*d*d
}
function lowerBound(y){
 let d=y-1467
 return 747+1.28*d-.00152*d*d
}
// Source globe in sky4. Follow its cyan rim rather than scaling the
// adjacent cloud bank. The rotating tangent keeps the texture in focus.
function oldLimb(y){
 const v=y-765
 return 1531+v*v*(.000432+.000000000078*v*v)
}
export function earth(c,n,m,lo,hi){
 if(n!==4)return
 const data=c.getImageData(0,0,stride,stride),a=data.data,sky=new Uint8ClampedArray(a)
 c.drawImage(hi,0,0)
 const top=c.getImageData(0,0,stride,942).data
 c.drawImage(lo,0,0)
 const base=c.getImageData(0,0,stride,942).data
 for(let y=0;y<1672;y++){
  const upper=y<960,limb=upper?upperBound(y):lowerBound(y)
  const tangent=upper?1.742-.00246*(y-205):1.28-.00304*(y-1467)
  const denom=sqrt(1+tangent*tangent)
  const dt=upper?y-205:1467-y
  const film=upper?top:base
  const row=upper?y+736:y-1467
  const sample=min(938,max(1,row))
  for(let x=0;x<1672;x++){
   const h=ix(x,y),f=ix(x,sample)
   // A quiet background sampled from the adjoining sky. Remove the
   // old right limb before projecting those same cloud tops on the left.
   const right=ramp((x-1370)/100)
   const b=ix(x-483,y)
   const k=ramp((y-610)/760)
   const col=[0,0,0]
   for(let i=0;i<3;i++){
    const source=right?mix(sky[h+i],sky[b+i],right):sky[h+i]
    const night=[2,12,43][i]
    col[i]=mix(min(source,night+5),source,1-k*.87)
    if(y>1125)col[i]=mix(col[i], [1,12,45][i]+max(0,source-[75,42,160][i]),ramp((y-1125)/318))
   }
   const d=(limb-x)/denom
   let lit=upper?ramp((824-y-.075*x+65*cos(.006*x+.003*y))/501):ramp((y-1137+.084*x)/325)
   if(lit>0 && d>-125){
    const p=(x*.81+y*.53),q=(y*.84-x*.33)
    const u=noise(p/130,q/108),v=noise(p/99+43,q/90+4)
    const coast=terrain(p/128+u*.74,q/124+v*.64)
    const cloud=terrain(p/114+v*1.35+.045*noise(p*.08,q*.06),q/58-u*1.64+.061*noise(p*.07,q*.075))
    const halo=exp(-abs(d)/19),day=ramp((580-y)/355)
    const ocean=ramp((coast-.48)/.055)
    const gold=ramp((.078-abs(coast-.565))/.053)*ramp((u-.45)/.19)
    const speck=grain(x,y)
    const roads=ramp(1-abs(coast-.565)*151)*ramp((v-.37)/.16)
    const lamp=gold*(.7*pow(noise(x/3,y/3),5)*(.24+1.55*speck)+roads*.84+speck*speck*.14)
    const vapor=ramp((cloud-.51)/.225)*(.35+.9*cloud)*(.84+.25*noise(x*.5,y*.5))
    const sun=day*(.34+.66*ramp((d+50)/215))
    const tint=(.29+.71*sun)
    const depth=ramp((d+5)/8)
    const lights=lamp*tint*1.65
    const mist=tint*vapor
    const core=[
      4+5*sun+mist*171+lights*255+ocean*11,
      12+29*sun+mist*197+lights*142+ocean*8,
      44+51*sun+mist*216+lights*36+ocean*9
    ]
    // Sample the original paint at native density, curving its
    // perspective around the orbital horizon. Preserve the rim light.
    let sy=upper?431+(y-205)*1.47-d*.76:566-(y-1467)*1.45+d*.81
    sy=round(max(230,min(1130,sy)))
    const dl=(d>0?d*(.81+(upper?.19:.57)*ramp(d/35)):d)
    const sx=round(oldLimb(sy)+dl)
    const limbInk=ramp((1671-sx)/46)*ramp((sy-230)/100)*ramp((1130-sy)/100)*ramp((d+116)/68)
    const src=ix(sx,sy)
    for(let i=0;i<3;i++){
     let body=mix(col[i],core[i],depth)+halo*[15,121,185][i]
     if(limbInk)body=mix(body,sky[src+i]*(upper?1:.83),limbInk)
     col[i]=mix(col[i],body,lit)
    }
   }
   // Preserve spars and the opening in the docking ring. Use the original
   // color key only in this narrow strip. Transparent blue spaces show
   // the planet and the new landing lights beneath the structure.
   const rail=x<104||y<502&&x<208||y>1170&&x<190||y>639&&y<1012&&x<342
   let keep=0
   if(rail){
    const red=sky[h],green=sky[h+1],blue=sky[h+2]
    const near=ix(390,y),diff=abs(red-sky[near])+abs(green-sky[near+1])+abs(blue-sky[near+2])
    keep=ramp((diff-17)/48)
    if(x<82)keep=1
   }
   if(upper && x>244 && x<1060 && dt>=-28 && dt<156){
    // The eye stays in the original plate. Edge clouds underneath it
    // follow the shear of the storm around the far side of the eye.
    const p=max(0,dt+21),q=terrain(x*.012,y*.012)
    const r=noise(x*.017,y*.016),g=grain(x,y)
    const tx=round(max(295,x+p*(.31+.99*(q-.56)+.31*cos(x*.018))+r*r*6+g))
    const ty=round(min(938,921-p*(.37+.75*r)+p*.41*q+14*sin(x*.01)+r*5+g*2))
    const f=ix(tx,ty)
    const density=ramp((120-p+(q-.54)*101)/96)*ramp((x-253)/81)*ramp((1060-x)/183)*.90
    for(let i=0;i<3;i++){
     const film=top[f+i]
     col[i]=mix(col[i],film,density*(.83+.14*q))
    }
   }
   const irregular=4*sin(x*.016)+4*cos(x*.064)+2*sin(x*.145)+2*grain(x,y)
   let old=ramp((2-dt+irregular)/33)
   if(upper&&x>300&&x<980)old=ramp((6-dt+irregular*1.4)/42)
   if(dt<0&&(x<(upper?278:261)||x>(upper?1498:1550)))old=1
   if(dt>=0&&(x<(upper?278:261)||x>(upper?1498:1550)))old=0
   for(let i=0;i<3;i++)a[h+i]=mix(mix(col[i],sky[h+i],keep),film[f+i],old)
  }
 }
 c.putImageData(data,0,0)
 stars(c)
 fittings(c,lo,hi)
}

function stars(c){
 c.save()
 for(let j=0;j<197;j++){
  const x=round(114+grain(j,38)*1410),y=round(418+grain(j,42)*911)
  const power=ramp((y-573+.12*x)/217)*ramp((1330-y)/104)
  if(power<.02)continue
  const size=1+pow(grain(55,j),9)*3
  c.globalAlpha=power*(.28+.72*grain(j,39))
  c.fillStyle='#cae7ff'
  c.fillRect(x,y,size,size)
  if(size>2.65){
   let gradient=c.createRadialGradient(x+1,y+1,0,x+1,y+1,17)
   gradient.addColorStop(0,'#a8ddff');gradient.addColorStop(.28,'#379fea48');gradient.addColorStop(1,'#144ee000')
   c.fillStyle=gradient;c.fillRect(x-16,y-16,34,34)
   c.fillStyle='#ccf8ff';c.fillRect(x-6,y+1,15,1);c.fillRect(x+1,y-6,1,15)
  }
 }
 c.restore()
}
// Continue the right-hand service ladder between the two existing decks.
// Brass collars take the load at each panel change. Reuse painted metal,
// rivets and wear from the real observation deck for the end fittings.
function fittings(c,lo,hi){
 c.save()
 const ink='#0b0a1e'
 function line(color,w,...p){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.stroke()
 }
 function poly(color,...p){
  c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fillStyle=color;c.fill()
  c.strokeStyle=ink;c.lineWidth=3;c.stroke()
 }
 function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function light(x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function rivet(x,y){
  light(x,y,4.5,ink);light(x,y,3,'#99574d');light(x-1,y-1,1.7,'#fff4a6')
 }
 function bars(y,w){
  let x=0
  // Wide union covering the ends of the exhaust channels.
  poly('#29213b',-5,y-2,w-9,y-2,w,y+3,w,y+26,w-9,y+32,-5,y+32)
  c.drawImage(hi,1,541,75,28,0,y,75,28)
  while(x<w-9){
   const l=min(w-9-x,68)
   c.drawImage(hi,214,543,l,26,x,y,l,26)
   x+=l
  }
  rect(0,y,w-1,2,'#ffdf8d');rect(0,y+26,w-5,2,'#211326')
  line('#4adfff',2,w-8,y,w-2,y+4,w-2,y+22)
  for(let i=17;i<w-8;i+=67)rivet(i,y+17)
 }
 function angle(x,y,X,Y,k){
  line(ink,k+6,x,y,X,Y);line('#4f4260',k,x,y,X,Y)
  line('#a86b53',4,x,y-3,X,Y-3);line('#ffdb85',1.5,x,y-5,X,Y-5)
  let span=Math.hypot(X-x,Y-y)
  for(let i=20;i<span-15;i+=32)rivet(x+(X-x)*i/span,y+(Y-y)*i/span)
 }
 angle(66,306,236,216,24)
 light(68,304,12,ink);light(68,304,9,"#be7545");rivet(68,304)
 angle(68,1369,226,1460,22)
 light(68,1369,12,ink);light(68,1369,9,"#be7545");rivet(68,1369)
 bars(199,300);bars(1445,271)
 // A cross-braced platform suspended over the maintenance shaft.
 poly('#26233b',1524,202,1596,163,1680,163,1680,304,1610,294,1579,273)
 poly('#423450',1524,202,1596,163,1680,163,1680,180,1612,183,1534,219)
 line('#93f8ff',3,1524,202,1596,163,1674,163)
 angle(1543,202,1644,305,15)
 for(let j=0;j<10;j++){
  const y=224+j*125
  angle(1633,y,1680,y+57,12)
  angle(1680,y+57,1633,y+125,12)
 }
 for(let x of [1624,1661]){
  rect(x-15,181,31,1297,ink)
  rect(x-11,184,21,1295,'#734d60')
  rect(x-9,184,4,1295,'#f0aa53');rect(x-10,184,2,1295,'#ffeda3')
  rect(x-4,184,9,1295,'#4d3c5d');rect(x+4,184,2,1295,'#19142d')
  rect(x+9,184,1,1295,'#5798c7')
  for(let j=0;j<165;j++){
   const y=200+1235*grain(j,x),xx=x-8+grain(x+67,j)*15
   rect(xx,y,grain(j,4)*6,2,j%4?'#35233f':'#bc7566')
  }
  for(let j=0;j<10;j++){
   const y=220+j*127
   c.drawImage(lo,1624,47,28,45,x-14,y,28,45)
   rivet(x+2,y+19)
  }
 }
 for(let y=168;y<1420;y+=253){
  angle(1586,y+136,1629,y+194,14)
  angle(1586,y+136,1629,y+67,14)
 }
 for(let y=191;y<1464;y+=85)c.drawImage(hi,78,550,54,85,1571,y,54,85)
 for(let j=0;j<6;j++){
  let y=216+j*232
  rect(1565,y,108,32,ink)
  c.drawImage(hi,186,542,105,30,1568,y,105,30)
  rivet(1576,y+13);rivet(1655,y+13)
 }
 angle(1586,1467,1660,1444,15)
 angle(1583,1496,1660,1464,15)
 rect(1604,1490,58,6,ink)
 c.drawImage(lo,1510,0,162,83,1510,1467,162,83)
 c.restore()
}
