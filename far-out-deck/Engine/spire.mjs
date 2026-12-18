// Offline relief mapping for the Sleeper / Last Light crossing. All units
// here are world pixels in the film's 1672-wide coordinate system.
const {max,min,abs,sin,cos,round}=Math
const W=1672,H=942,R=W-205
function sm(v){v=min(1,max(0,v));return v*v*(3-2*v)}
function ridge(x,y){
 return 1.7*sin(.101*x+.229*y)+1.2*cos(.233*x+.18*y)+.86*cos(.546*x-.29*y)+.64*sin(1.71*x+.955*y)
}
function surface(c,m){
 c.drawImage(m,0,0,W,H)
 return c.getImageData(0,0,W,H).data
}
function painter(out){
 let p
 function at(x,y){p=(y*W+x)*4}
 function dab(tex,x,y,a=1,lum=1,r=0,g=0,b=0){
   if(a<=0)return
   const i=4*(max(0,min(tex.length/W/4-1,round(y)))*W+max(0,min(W-1,round(x))))
   out[p]=out[p]*(1-a)+a*(tex[i]*lum+r)
   out[p+1]=out[p+1]*(1-a)+a*(tex[i+1]*lum+g)
   out[p+2]=out[p+2]*(1-a)+a*(tex[i+2]*lum+b)
 }
 return {at,dab}
}

// A single green fold rounds the shoulder of the pass, sampled from
// the bright rift behind the Sleeper. Both halves share one world origin.
function curl(dab,lo,x,y){
 if(x<753||y>242||y<-562)return
 const X=x-1430,Y=y+15
 const u=1190+.75*X+.53*Y
 const v=375-.62*X+.67*Y-.00074*X*X
 const w=sm((u-910)/136)*sm((1510-u)/130)*sm((627-v)/152)*sm((v-65)/158)*sm((225-y)/140)
 if(!w)return
 const d=(round(v)*W+round(u))*4
 const fog=max(0,lo[d+1]-lo[d+2]*.69-6)
 dab(lo,u,v,w*sm(fog/24)*.56)
}
// Common deep sky under the aurora. A swath of the quiet southern sky
// spans both plates at exactly the same coordinates inside the overlap.
function pass(dab,lo,x,y,w){
 dab(lo,786+abs((x*.9)%754-377),648+.34*y+8*sin(.009*x),w,1,1,-9,-6)
 curl(dab,lo,x,y)
}
function arch(brush,sky,lo){
 const {at,dab}=brush
 for(let y=0;y<250;y++)for(let x=0;x<W;x++){
    at(x,y)
    if(x>1420&&y<184){
      // Carry the fold forward into the bright end of the lower rift.
      dab(sky,x-470,y,sm((x-1430)/137)*sm((182-y)/119),1)
    }
    pass(dab,lo,x,y,sm((136-y)/16))
 }
}
function voidBelow(brush,sky,lo){
 const {at,dab}=brush
 for(let y=887;y<W;y++)for(let x=0;x<W;x++){
   at(x,y)
   // The accretion disc belongs to the film above the stairs. Here the
   // outer sky and the narrow taper of the stair buttress are exposed.
   const w=sm((y-1570+.56*(x-440)+28*sin(x*.009))/102)
   if(w>0)dab(sky,2120-x,.86*y-568,w)
   if(x<383&&y>1385){
     const slide=91*sm((y-1385)/170)*sm((383-x)/205)
     dab(sky,x+slide,min(1570,y),1)
   }
   pass(dab,lo,x,y-R,sm((y-1550)/(79-24*cos(.008*x))+1))
 }
}

// Continue the illuminated creases at the edge of the film along their
// own tangents. The large open crystals sit in front of the crown.
function crown(brush,sky,lo){
 const {at,dab}=brush
 for(let y=1250;y<W;y++)for(let x=0;x<W;x++){
    at(x,y)
    const v=y-R,d=max(-v,0),j=ridge(x,y)
    if(v>=0){
      dab(lo,x,v)
      continue
    }
    // Follow the slope of the vein behind the rim into the empty sky.
    const dx=.16+.81*sm((x-490)/182)-.91*sm((x-1080)/300)
    const fog=sm(1-d/(101+17*sin(x*.03)+2*j))
    dab(lo,min(1468,max(454+d*1.03,x-d*dx)),d*.81,fog)
    if(x<640){
      const u=x+d*(2.33+d*.0034)+.5*j*sm(d/25)
      const inside=sm((451+d*1.05+38+j-u)/36)
      dab(lo,u,d,inside)
    }
    if(x>1370){
      const u=x-d*(1.27+.004*d)+j*.48*sm(d/12)
      dab(lo,u,d,sm((u-1476)/26)*sm((149-d)/48))
    }
 }
 // The dark scales of the upper talon occlude the bright lower ridge.
 for(let y=1250;y<1513;y++)for(let x=0;x<310;x++){
    at(x,y)
    const j=ridge(x,y)
    const z=y+68*sm((y-1324)/178)*sm((323-x)/82)
    const i=4*(W*round(z)+x)
    const on=sky[i]>3||sky[i+1]>32
    const cliff=sm((1432+.39*x+5*sin(x*.061)+j-y)/6)
    const hook=sm((1441-.99*(x-174)+j-y)/6)*sm((x-140)/34)
    const crystal=sm((sky[i+1]-max(54,sky[i+2]*.77,sky[i]*.85))/24)
    let alpha=max(cliff*sm((182-x)/17),hook*sm((290-x)/21),crystal*sm((1509-y)/12))
    if(z<1432&&x>143){
      const tooth=z<1350?258:z<1392?256-.52*(z-1350):220-.66*(z-1392)
      const gap=z<1345?194+(z-1250)*.88:273
      if(x<tooth&&x>160)alpha=1
      if(x>=tooth&&x<gap)alpha=0
      if(!on&&x>=gap)alpha=0
    }else if(x>164&&!on)alpha=0
    dab(sky,x,z,alpha*sm((1506-y)/5))
 }
}
function crownOfSteps(brush,sky,hi){
 const {at,dab}=brush
 for(let y=0;y<469;y++)for(let x=0;x<W;x++){
    at(x,y)
    const v=y+736,d=max(0,v-938),j=ridge(x,y)
    if(v<=938)dab(hi,x,v)
    else{
       const fade=sm((81+17*sin(.018*x)+j-d)/64)
       const u=min(1215,max(500,x+.53*d))
       dab(hi,u,938-.64*d,fade)
    }
    if(x<580){
       // The outer spur thins as it curves behind the carved stair.
       const amount=1+.007*d+.00015*d*d
       const u=439+(x-439-.95*d+.003*d*d)*amount-.61*d+j*.63*sm(d/11)
       const tip=sm((491-u)/22)
       const bottom=sm((232+.51*(x-375)+.0014*(x-375)**2-y+.47*j)/3.8)
       const expose=x<385?max(bottom,sm((234-y)/7)):bottom
       dab(hi,u,938-abs(v-938)+.24*d,tip*expose*sm((125-d)/12))
       if(x<399){
          const edge=min(212,171+.242*x+7*sin(.036*x))+j
          const top=y>207&&x>168?sm((max(sky[4*(W*y+x)],sky[4*(W*y+x)+1]-15)-9)/12):1
          const stair=x<213?sm((y-edge)/5):sm((y-208)/2)*top
          const shelf=sm((y-249)/34)
          dab(sky,x,y,max(shelf,stair))
       }
    }
    if(x>1340&&d>0){
       const u=x+.45*d-.022*d*d-.54*j*sm(d/17)
       dab(hi,u,938-.81*d,sm((u-1463-.83*d)/35)*sm((94-d)/20))
    }
    if(x>400&&x<1100&&d>0){
       const u=x+.47*d+.0012*d*d
       const w=sm((x-530+j)/115)*sm((1060-u)/206)*sm((211-d)/137)
       dab(hi,u,938-d,w)
    }
 }
}
export function spire(c,n,m,lo,hi){
 const printed=c.getImageData(0,0,W,W)
 const sky=printed.data.slice()
 const brush=painter(printed.data)
 const lower=surface(c,lo)
 if(n===12){
    arch(brush,sky,lower)
    crown(brush,sky,lower)
 }else if(n===13){
    voidBelow(brush,sky,lower)
    crownOfSteps(brush,sky,surface(c,hi))
 }
 c.putImageData(printed,0,0)
}
