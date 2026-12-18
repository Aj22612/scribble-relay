// Full-resolution linework sheets. Registration rectangles include a few pixels
// of clearance for the fine ink at the outside edge of each illustration.
const plates={
 balloon:[18,94,585,258],lens:[650,119,586,214],
 ferry:[22,465,590,294],cart:[680,468,530,312],
 winch:[42,840,550,357],boat:[629,878,599,294]
}
const drawings=new WeakMap()
export const mounted=c=>drawings.has(c)
export function mount(c,sheet){if(sheet)drawings.set(c,sheet);else drawings.delete(c)}
export function cel(c,name,x,y,w,h){
 const page=drawings.get(c)
 if(!page||!plates[name])return false
 c.save()
 c.imageSmoothingEnabled=true
 c.imageSmoothingQuality='high'
 c.drawImage(page,...plates[name],x,y,w,h)
 c.restore()
 return true
}
