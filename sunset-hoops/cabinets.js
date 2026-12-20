/* Squad Arcade • the same collection manifest drives routes, room discovery and gallery order. */
(() => {
'use strict';
const shelves = { stadium:['Sports Club','Basketball at Sunset Pier',['hoops']] };
const collection = Object.create(null), games = Object.create(null);
for(const [id,[title,about,ids]] of Object.entries(shelves)) {
  for(const slug of ids) collection[slug]=id;
}
const artCache = new Map();
const api={
  shelves,games,collection,
  add(id,g){
    if(!collection[id]||games[id])throw Error('Invalid cabinet '+id);
    games[id]={buttons:[],guide:[],modes:[],...g,id,section:collection[id]};
  },
  text(c,str,x,y,size=24,color='#fff5da',align='center',maxWidth=950){
    c.save();c.textAlign=align;c.textBaseline='middle';c.font='800 '+size+'px Nunito, "DejaVu Sans", sans-serif';
    c.lineJoin='round';c.lineWidth=Math.max(2,size*.14);c.strokeStyle='#101730';c.fillStyle=color;
    c.strokeText(String(str),x,y,maxWidth);c.fillText(String(str),x,y,maxWidth);c.restore();
  },
  box(c,x,y,w,h,fill='#152043',stroke='#fff1cb',radius=10){
    c.save();c.beginPath();
    if(c.roundRect)c.roundRect(x,y,w,h,Math.max(0,radius));else c.rect(x,y,w,h);
    if(fill){c.fillStyle=fill;c.fill()} if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}c.restore();
  },
  image(id){
    if(typeof Image==='undefined')return null;
    if(id==='cover')id='box-'+api.current;
    if(!artCache.has(id)){
      const img=new Image();img.src=(id.startsWith('ink-')?'/arcade/':'/play/hoops/assets/')+id+'.webp';artCache.set(id,img);
    }
    const img=artCache.get(id);return img.complete&&img.naturalWidth?img:null;
  },
  art(c,id,x,y,w,h){
    const img=api.image(id);if(!img)return false;
    c.drawImage(img,x,y,w,h);return true;
  }
};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.Cabinet=api;
})();
