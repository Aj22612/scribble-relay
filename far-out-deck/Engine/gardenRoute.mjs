// Same exit curves as the film. Coordinates stay in Drift Gardens space.
// Use from local frame 1200 of the lower zone, with the two plates live.
const sm=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
const mix=(a,b,t)=>a+(b-a)*t
export function gardenRoute(track){
 const actors=f=>(typeof track==="function"?track(1200+f):track[1200+f]).actors.filter(d=>d[0]===6||d[0]===7)
 const continuation=[
  // Last frame on original path, remaining frames, control point, endpoint, final size.
  [164,245,[1028,-691],[1195,-923],73],
  [36,152,[1652,-237],[1830,-297],92],
  [149,215,[1338,-590],[1233,-933],74]
 ]
 const launch=continuation.map(([k,len,B,C,newW],j)=>{
   const [id,first,x0,y0,w,angle,flip,alpha]=actors(k)[j]
   let prev=actors(k-1)[j]
   let p1=[x0+(x0-prev[2])*len/3,y0+(y0-prev[3])*len/3]
   const at=(a,b,u,last,t,v)=>v*v*v*a+3*v*v*t*b+3*v*t*t*u+t*t*t*last
   return f=>{
    if(f<=k)return actors(f)[j]
    if(f>=k+len)return null
    const t=(f-k)/len,v=1-t
    const x=at(x0,p1[0],B[0],C[0],t,v),y=at(y0,p1[1],B[1],C[1],t,v)
    const dx=v*v*(p1[0]-x0)+2*v*t*(B[0]-p1[0])+t*t*(C[0]-B[0])
    const dy=v*v*(p1[1]-y0)+2*v*t*(B[1]-p1[1])+t*t*(C[1]-B[1])
    const phase=(first+f-k)%180,delta=(f-k)*Math.PI*2/180
    let base=j===0?.024*Math.sin(delta*2)-.12*Math.sin(Math.PI*t):Math.atan2(dy,dx)
    const a=mix(Math.atan2(Math.sin(angle),Math.cos(angle)),base,sm((f-k)/34))
    const size=mix(w,newW,t*.45+sm(t)*.55)
    return [id,phase,x,y,size,a,flip,alpha]
   }
 })
 return f=>({actors:launch.map(step=>step(f)).filter(Boolean)})
}
