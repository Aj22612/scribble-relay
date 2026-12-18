// World-space joins, numbered for the lower of the two plates.
// Each entry holds the overlap in painted pixels, the centre line of
// the material edge and its local feathering. Full frames never dissolve.
const {sin,cos,PI,min,max,round,abs}=Math,cl=x=>min(1,max(0,x)),sm=x=>cl(x)**2*(3-2*cl(x))
const overlaps=[0,172,135,106,202,161,77,102,97,104,118,138,130]
const table=[
 [],
 [[0,.51,.17],[301,.51,.27],[445,.17,.13],[555,.34,.28],[644,.41,.79],[846,.47,.90],[1119,.48,.94],[1230,.6,.30],[1473,.53,.13],[1672,.74,.2]],
 [[0,.62,.1],[154,.56,.1],[362,.65,.12],[439,.75,.14],[575,.55,.52],[739,.48,.84],[1310,.4,.94],[1448,.55,.44],[1542,.4,.12],[1672,.38,.1]],
 [[0,.58,.09],[110,.46,.10],[175,.59,.45],[361,.6,.84],[1152,.47,.96],[1440,.47,.6],[1522,.64,.32],[1672,.38,.11]],
 [[0,.7,.061],[176,.61,.053],[260,.65,.08],[465,.51,.48],[622,.48,.64],[721,.29,.41],[760,.09,.165],[803,.085,.15],[929,.13,.25],[1111,.48,.84],[1391,.41,.82],[1471,.44,.14],[1600,.51,.08]],
 [[0,.33,.06],[130,.4,.11],[211,.18,.1],[312,.21,.21],[401,.57,.67],[469,.41,.15],[508,.41,.05],[554,.42,.17],[739,.48,.66],[836,.37,.43],[905,.34,.10],[982,.19,.064],[1035,.36,.07],[1148,.29,.08],[1221,.23,.055],[1425,.32,.074],[1672,.36,.054]],
 [[0,.45,.22],[330,.44,.72],[493,.52,.62],[601,.51,.65],[823,.5,.92],[1402,.5,.77],[1556,.6,.08],[1672,.53,.05]],
 [[0,.31,.11],[156,.19,.24],[227,.34,.80],[1089,.51,.92],[1309,.73,.21],[1460,.38,.12],[1672,.58,.16]],
 [[0,.68,.1],[108,.43,.06],[210,.33,.2],[370,.58,.31],[579,.53,.77],[945,.41,.8],[1147,.49,.87],[1313,.62,.16],[1431,.5,.24],[1612,.66,.09]],
 [[0,.62,.078],[133,.48,.072],[215,.76,.086],[336,.52,.4],[495,.24,.09],[588,.19,.074],[632,.44,.22],[700,.83,.06],[809,.87,.09],[1013,.64,.36],[1185,.35,.42],[1430,.72,.09],[1562,.46,.18],[1672,.57,.081]],
 [[0,.52,.12],[154,.61,.12],[313,.43,.098],[407,.63,.14],[523,.49,.84],[865,.57,.58],[952,.138,.08],[1001,.053,.065],[1033,.026,.043],[1066,.014,.026],[1088,.085,.08],[1111,.21,.112],[1147,.118,.089],[1170,.312,.14],[1352,.19,.13],[1499,.52,.21],[1640,.69,.11]],
 [[0,.53,.09],[114,.56,.22],[241,.14,.12],[478,.35,.64],[731,.58,.8],[1354,.49,.94],[1456,.43,.44],[1616,.48,.12]],
 [[0,.49,.12],[176,.37,.16],[363,.45,.14],[506,.4,.44],[741,.45,.87],[1256,.49,.82],[1451,.44,.2],[1574,.54,.15],[1672,.41,.06]]
]
// Original section origins are preserved in Game/. Here every ascent
// has a hand-illustrated stretch. The last crossing contains both the
// upper cavern and the approach to Last Light, below the final camera stop.
export const apron=205, reach=1672
export function height(i){return 941-apron+(i===12?2:1)*(reach-apron)}
export function mask(i,make){
 const H=overlaps[i],m=make(1672,H),c=m.getContext('2d'),img=c.createImageData(1672,H),a=table[i]
 for(let x=0;x<1672;x++){
  let j=0;while(j<a.length-2&&x>a[j+1][0])j++
  let [x0,y0,w0]=a[j],[x1,y1,w1]=a[j+1],p=sm((x-x0)/(x1-x0))
  let h=y0+(y1-y0)*p,blur=w0+(w1-w0)*p
  let noise=.088*sin(.027*x+i)+.05*sin(.067*x)+.024*sin(x*.185+i)+.009*cos(.61*x)
  if(i===10)noise*=sm((abs(x-1052)-97)/61)
  let mid=min(1-blur*.5,max(blur*.5,h+(1-blur)*noise))
  for(let y=0;y<H;y++){
    let d=sm(((y+.5)/H-mid)/blur+.5)
    img.data[4*(y*1672+x)+3]=round(255*d)
  }
 }
 c.putImageData(img,0,0)
 return m
}
// The upper scene has already been drawn at native resolution. Apply
// the same edge treatment to the canvas in place, before the lens scales it.
export function feather(u,k,m){
 const H=m.height
 u.save()
 u.globalCompositeOperation='destination-out';u.globalAlpha=1-sm((k-.78)/.22)
 u.drawImage(m,0,941-H)
 // Only erase pixels backed by the outgoing sky. A growing feather keeps
 // the first visible strip opaque when the lens rises above the old plate.
 if(k<.22){
   const w=sm(k/.22)
   let g=u.createLinearGradient(0,941-H,0,941-H+max(.1,H*.50*w))
   g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000')
   u.globalAlpha=1-w;u.fillStyle=g;u.fillRect(0,941-H,1672,H)
 }
 u.restore()
}
// Preserve the existing film and multi-canvas utility for external callers.
export function joint(c,i,k,a,b,m,scratch){
 const u=scratch.getContext('2d'),H=m.height
 u.globalCompositeOperation='source-over'
 u.drawImage(b,0,0)
 feather(u,k,m)
 c.drawImage(a,0,0)
 c.save()
 c.drawImage(scratch,0,H-941)
 c.restore()
}
