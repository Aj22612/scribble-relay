// The sky crane descends to the grapple in the old quarry. Its suspended
// cable, the broken pulley, and the quartz dust on both ledges are in the
// same coordinates as the original sky rather than in screen coordinates.
const {sin,cos,min,max,abs,round,floor,PI}=Math
const sm=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
export function mist(c,n,lo,hi){
 const w=1672,im=c.getImageData(0,0,w,w),a=im.data
 c.drawImage(hi,0,0)
 const top=c.getImageData(0,0,w,942).data
 c.drawImage(lo,0,0)
 const bottom=c.getImageData(0,0,w,942).data
 const ix=(x,y)=>(x+y*w)*4
 function transfer(x,y,b,x0,y0,amount){
  const k=ix(x,y),j=ix(min(1671,max(0,round(x0))),min(940,max(0,round(y0))))
  if(amount<=0)return
  for(let p=0;p<3;p++)a[k+p]+=amount*(b[j+p]-a[k+p])
 }

 function h(x,y){
   let t=Math.imul(x,724561)^Math.imul(y,3911781)
   t=Math.imul(t^(t>>>16),0x632adb11)
   t=Math.imul(t^(t>>>13),0x2c1b3c6d)
   return ((t^(t>>>15))>>>0)/4294967296
 }
 function noise(x,y){
   let i=floor(x),j=floor(y),p=sm(x-i),r=sm(y-j)
   return (h(i,j)*(1-p)+h(i+1,j)*p)*(1-r)+(h(i,j+1)*(1-p)+h(i+1,j+1)*p)*r
 }
 function drift(x,y){
   let v=0
   for(let k=0,amp=.422;k<6;k++,amp*=.66){
     v+=amp*noise(x,y)
     let u=x*1.61+y*1.27
     y=y*1.61-x*1.27+31;x=u+7
   }
   return v
 }
 function haze(x,y,depth,center,width,power){
   const k=ix(x,y),centerline=x-center,rel=abs(centerline)/width
   if(rel>2)return
   const n=drift(x*.022-y*.037,y*.017+x*.008),j=noise(x*.024,y*.033)
   const glow=power*Math.exp(-2.95*(rel+.16*(n-.51))**2)*(.26+n*n*.97+j*.19)
   const spark=h(x,y)
   const point=(spark>.998?145*sm((spark-.998)/.0018):0)*power*sm(1.5-rel)
   const grain=(spark-.5)*15*glow
   let q=sm((x-165)/120)*sm((820-x)/147)
   if(depth<0)q*=sm((501+y)/120)
   const rgb=[5,171,182]
   for(let i=0;i<3;i++)a[k+i]+=q*(rgb[i]*glow+point+grain)
 }
 if(n===9){
   // The Caldera's fragments are silhouetted along irregular fractures.
   for(let x=172;x<1474;x++){
     const edge=107+36*sin(.007*x+1.2)+16*cos(.022*x)+5*sin(x*.073)+4*sin(x*.136)
     for(let y=0;y<520;y++){
       const t=sm((x-172)/94)*sm((1474-x)/140)
       const k=ix(x,y),h=sm((y-186)/310)
       let weight=sm((max(a[k+1],a[k+2])-19)/38)
       if(x<1365&&y<498){
        const b=sm((x-170)/248)*sm((1390-x)/289)*(1-h)*weight
        a[k+1]-=b*29;a[k+2]-=b*15
       }
       if(y>204&&y<280&&x>561&&x<1410){const q=y-204;const f=sm((x-561)/70)*sm((1410-x)/119)*sm((255-y+10*sin(x*.032)+3*sin(x*.119))/36)*sm((max(top[ix(x,939)]-6,top[ix(x,939)+1]-26,top[ix(x,939)+2]-49)+3)/16);transfer(x,y,top,x+q*.93,939-q*.6,f)}
       if(y<=204){
         const j=ix(x,736+y),relief=max(top[j]-7,top[j+1]-33,top[j+2]-55)
         const rock=sm((relief+5)/10)
         transfer(x,y,top,x,736+y,t*max(sm((edge+62-y)/53),rock*sm((226-y)/24)))
       }
     }
   }
   // A dark fold behind the loose boulders follows each silhouette.
   // Its footprint follows the flow of gas instead of the last film row.
   for(let x=90;x<1570;x++)for(let y=121;y<436;y++){
     const weight=sm((x-90)/205)*sm((1570-x)/174)*sm((y-121)/68)*sm((410-y+31*cos(.019*x))/162)
     const k=ix(x,y)
     let q=weight*(1-sm((max(a[k]-4,a[k+1]-47,a[k+2]-64))/14))
     for(let i=0;i<3;i++)a[k+i]+=q*([1,24+5*sin(.01*x+y*.013),42+5*sin(.009*x)][i]-a[k+i])
   }
   c.putImageData(im,0,0);return
 }
 for(let x=0;x<1672;x++){
  for(let y=0;y<530;y++){
   let u=y-204
   if(x>164&&x<842){
    const z=sm((x-216)/61)*sm((842-x)/140)
    if(u<=0)transfer(x,y,top,x,y+736,z)
    else{
      const q=sm((235-u)/213)
      haze(x,y,u,321+1.86*u,302+.46*u,.77*q)
      const w=sm((54-u)/55)*z
      const s=x-1.1*u,from=939-.87*u
      let amber=1-sm((abs(s-492)-2)/23)
      if(w>0)transfer(x,y,top,s,from,w*(1-amber*sm(u/18)))
    }
   }
   if(x>900&&x<1390&&y<211){
     let weight=sm((x-920)/137)*sm((1390-x)/46)*sm((207-y)/15)
     transfer(x,y,top,x,y+736,weight)
   }
  }
  if(x>163&&x<790){
   for(let y=1180;y<w;y++){
     const t=y-1467,w0=sm((x-175)/81)*sm((790-x)/140)
     if(t>=0)transfer(x,y,bottom,x,t,w0)
     else{
       const base=344+1.61*t
       haze(x,y,t,base,102-.44*t,1.29*sm((245+t)/178))
       const weight=w0*sm((38+t)/39)
       if(weight>0)transfer(x,y,bottom,x-1.69*t,-t*.91,weight)
     }
   }
  }
 }
 // Finish the basalt float cut by the old camera behind the rail.
 for(let x=1034;x<1205;x++){
   let level=35+13*sin(.05*x)+9*sin(.067*x)+3*sin(.29*x)
   for(let d=-153;d<=level;d++){
     let z=sm((x-1034)/48)*sm((1205-x)/40)*sm((level-d)/5)
     if(z>0)transfer(x,1467-d,bottom,x-max(0,d)*.32,d<0?-d:d*1.29,z)
   }
 }
 // Soften only the low frequency illumination behind the foreground rods.
 for(let x=222;x<936;x++)for(let y=168;y<379;y++){
    if(x>=468&&x<=517||x>=278&&x<=339)continue
    const q=sm((x-222)/80)*sm((931-x)/175)*sm((y-168)/47)*sm((379-y)/92)
    const k=ix(x,y)
    const v=sm((y-173)/82)
    const j0=ix(x,177),j1=ix(x,259)
    for(let i=0;i<3;i++){
      const goal=a[j0+i]*(1-v)+a[j1+i]*v
      a[k+i]+=(goal-a[k+i])*q*.58
    }
 }
 c.putImageData(im,0,0)
 c.save()
 function segment(x,y,u,v,w,col){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let [x,w,col] of [[487,8,'#0a091a'],[486,4,'#493a4a'],[484,1,'#8db1b1'],[489,1,'#c3885a']])segment(x,191,x,1478,w,col)
 for(let y=215;y<1464;y+=78){
  c.fillStyle='#0e0c20';c.fillRect(480,y,14,17)
  c.fillStyle='#5c4254';c.fillRect(481,y+1,12,13)
  c.fillStyle='#d49a62';c.fillRect(481,y+2,12,2);c.fillRect(481,y+10,12,1)
  c.fillStyle='#82e5ea';c.fillRect(481,y+2,2,8)
 }
 // Complete the lower arc, cut teeth and bearing of the damaged wheel.
 c.translate(1276,235);c.rotate(.009)
 function arc(r,w,col,a,b){
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,a,b);c.stroke()
 }
 for(let i=0;i<11;i++){
   const angle=PI*(1.032-i*.075)
   const x=cos(angle),y=sin(angle)
   segment(x*9,y*9,x*185,y*185,7,'#070b1c')
   segment(x*9-1,y*9,x*185-1,y*185,2,'#403552')
 }
 for(let [r,W,col] of [[189,31,'#09091d'],[196,11,'#493a54'],[179,5,'#53495c'],[201,2,'#837080'],[200,1,'#bb9577'],[182,1,'#718aa0']])arc(r,W,col,.838,3.347)
 for(let j=0;j<14;j++){
  let a=3.292-.18*j,x=cos(a),y=sin(a)
  segment(198*x,198*y,175*x,175*y,10,'#0d0b22')
  segment(197*x+1,197*y,176*x+1,176*y,3,'#755365')
  arc(188,3,'#3a435a',a-.093,a+.001)
 }
 for(let [r,w,col] of [[29,12,'#050817'],[25,8,'#765763'],[19,9,'#251836'],[12,9,'#302444'],[7,6,'#d99451']])arc(r,w,col,0,PI*2)
 segment(6,0,120,-43,15,'#100d22');segment(6,-4,120,-47,2.6,'#97664d')
 c.restore()
}
