/* Far Out • Drift Atlas. Browser renderer, 12 fps, time in seconds.
   Sprites are optional and load on demand.
   Squad Arcade edit: sheets are flat files next to this one (drift-<id>.png), and nothing drifts backwards. */
(function(){
'use strict';
const root = new URL('.',document.currentScript.src);
const manifest = {"width":176,"height":144,"columns":8,"rows":6,"frames":48,"fps":12,"seconds":4,"anchor":[0.5,0.5],"assets":[{"id":"blimp-postmaster","name":"Postmaster","family":"Airships","zone":"Low Orbit","category":"Vehicles","variant":1,"bounds":[5,9,173,139]},{"id":"blimp-ion-liner","name":"Ion Liner","family":"Airships","zone":"Low Orbit","category":"Vehicles","variant":2,"bounds":[5,9,173,139]},{"id":"blimp-seed-vault","name":"Seed Vault","family":"Airships","zone":"Low Orbit","category":"Vehicles","variant":3,"bounds":[5,9,173,139]},{"id":"bot-surveyor","name":"Surveyor","family":"Service bots","zone":"Low Orbit","category":"Vehicles","variant":1,"bounds":[17,13,156,136]},{"id":"bot-sprout","name":"Sprout","family":"Service bots","zone":"Low Orbit","category":"Vehicles","variant":2,"bounds":[17,13,156,136]},{"id":"bot-gift-run","name":"Gift Run","family":"Service bots","zone":"Low Orbit","category":"Vehicles","variant":3,"bounds":[17,13,156,136]},{"id":"clipper-northwind","name":"Northwind","family":"Solar clippers","zone":"Deep Space","category":"Vehicles","variant":1,"bounds":[8,9,172,137]},{"id":"clipper-jolly-orbit","name":"Jolly Orbit","family":"Solar clippers","zone":"Deep Space","category":"Vehicles","variant":2,"bounds":[8,9,172,137]},{"id":"clipper-moonweaver","name":"Moonweaver","family":"Solar clippers","zone":"Deep Space","category":"Vehicles","variant":3,"bounds":[8,9,172,137]},{"id":"shop-ramen-run","name":"Ramen Run","family":"Snack stops","zone":"Moon","category":"Landmarks","variant":1,"bounds":[14,10,162,133]},{"id":"shop-meteor-grill","name":"Meteor Grill","family":"Snack stops","zone":"Moon","category":"Landmarks","variant":2,"bounds":[14,10,162,133]},{"id":"shop-scoops","name":"Scoops","family":"Snack stops","zone":"Moon","category":"Landmarks","variant":3,"bounds":[14,10,162,133]},{"id":"island-prism-peak","name":"Prism Peak","family":"Sky isles","zone":"Mars","category":"Landmarks","variant":1,"bounds":[9,6,166,138]},{"id":"island-ember-shrine","name":"Ember Shrine","family":"Sky isles","zone":"Mars","category":"Landmarks","variant":2,"bounds":[9,6,166,138]},{"id":"island-spore-falls","name":"Spore Falls","family":"Sky isles","zone":"Mars","category":"Landmarks","variant":3,"bounds":[9,6,166,138]},{"id":"rings-honeyveil","name":"Honeyveil","family":"Ring worlds","zone":"Deep Space","category":"Worlds","variant":1,"bounds":[9,9,168,138]},{"id":"rings-tidal-blue","name":"Tidal Blue","family":"Ring worlds","zone":"Deep Space","category":"Worlds","variant":2,"bounds":[8,9,169,138]},{"id":"rings-flare-belt","name":"Flare Belt","family":"Ring worlds","zone":"Deep Space","category":"Worlds","variant":3,"bounds":[6,9,171,138]},{"id":"terra-blue-haven","name":"Blue Haven","family":"Planets","zone":"Mars","category":"Worlds","variant":1,"bounds":[8,7,169,139]},{"id":"terra-magma-rift","name":"Magma Rift","family":"Planets","zone":"Mars","category":"Worlds","variant":2,"bounds":[8,7,169,139]},{"id":"terra-ice-shelf","name":"Ice Shelf","family":"Planets","zone":"Mars","category":"Worlds","variant":3,"bounds":[8,7,169,139]},{"id":"gate-sun-key","name":"Sun Key","family":"Warp gates","zone":"Beyond","category":"Worlds","variant":1,"bounds":[13,4,163,140]},{"id":"gate-nightwatch","name":"Nightwatch","family":"Warp gates","zone":"Beyond","category":"Worlds","variant":2,"bounds":[13,4,163,140]},{"id":"gate-echo-well","name":"Echo Well","family":"Warp gates","zone":"Beyond","category":"Worlds","variant":3,"bounds":[13,4,163,140]},{"id":"meteor-cinder","name":"Cinder","family":"Comets","zone":"Moon","category":"Worlds","variant":1,"bounds":[21,4,167,118]},{"id":"meteor-orbit-pop","name":"Orbit Pop","family":"Comets","zone":"Moon","category":"Worlds","variant":2,"bounds":[21,4,167,118]},{"id":"meteor-wish","name":"Wish","family":"Comets","zone":"Moon","category":"Worlds","variant":3,"bounds":[16,4,167,122]},{"id":"jelly-sugarbell","name":"Sugarbell","family":"Star jellies","zone":"Deep Space","category":"Wildlife","variant":1,"bounds":[20,16,155,135]},{"id":"jelly-seafoam","name":"Seafoam","family":"Star jellies","zone":"Deep Space","category":"Wildlife","variant":2,"bounds":[20,13,155,135]},{"id":"jelly-lantern","name":"Lantern","family":"Star jellies","zone":"Deep Space","category":"Wildlife","variant":3,"bounds":[20,2,155,135]},{"id":"koi-saffron","name":"Saffron","family":"Ribbon koi","zone":"Moon","category":"Wildlife","variant":1,"bounds":[6,20,167,129]},{"id":"koi-glacier","name":"Glacier","family":"Ribbon koi","zone":"Moon","category":"Wildlife","variant":2,"bounds":[6,19,167,129]},{"id":"koi-lotus","name":"Lotus","family":"Ribbon koi","zone":"Moon","category":"Wildlife","variant":3,"bounds":[6,15,167,131]},{"id":"moth-midnight","name":"Midnight","family":"Luna moths","zone":"Low Orbit","category":"Wildlife","variant":1,"bounds":[9,11,166,135]},{"id":"moth-daybreak","name":"Daybreak","family":"Luna moths","zone":"Low Orbit","category":"Wildlife","variant":2,"bounds":[9,8,166,138]},{"id":"moth-lime-light","name":"Lime Light","family":"Luna moths","zone":"Low Orbit","category":"Wildlife","variant":3,"bounds":[9,5,166,141]},{"id":"wyrm-jade","name":"Jade","family":"Sky dragons","zone":"Beyond","category":"Wildlife","variant":1,"bounds":[9,7,169,138]},{"id":"wyrm-tempest","name":"Tempest","family":"Sky dragons","zone":"Beyond","category":"Wildlife","variant":2,"bounds":[9,7,169,138]},{"id":"wyrm-amethyst","name":"Amethyst","family":"Sky dragons","zone":"Beyond","category":"Wildlife","variant":3,"bounds":[9,7,169,138]},{"id":"turtle-orchard","name":"Orchard","family":"Atlas turtles","zone":"Far Out","category":"Wildlife","variant":1,"bounds":[7,12,166,135]},{"id":"turtle-toadstool","name":"Toadstool","family":"Atlas turtles","zone":"Far Out","category":"Wildlife","variant":2,"bounds":[7,12,166,135]},{"id":"turtle-quartz","name":"Quartz","family":"Atlas turtles","zone":"Far Out","category":"Wildlife","variant":3,"bounds":[7,12,166,135]},{"id":"crab-sundown","name":"Sundown","family":"Bubble crabs","zone":"Mars","category":"Wildlife","variant":1,"bounds":[9,13,166,130]},{"id":"crab-geode","name":"Geode","family":"Bubble crabs","zone":"Mars","category":"Wildlife","variant":2,"bounds":[9,13,166,130]},{"id":"crab-saturn","name":"Saturn","family":"Bubble crabs","zone":"Mars","category":"Wildlife","variant":3,"bounds":[9,13,166,130]},{"id":"manta-indigo","name":"Indigo","family":"Light rays","zone":"Far Out","category":"Wildlife","variant":1,"bounds":[8,5,168,137]},{"id":"manta-tangerine","name":"Tangerine","family":"Light rays","zone":"Far Out","category":"Wildlife","variant":2,"bounds":[8,5,168,137]},{"id":"manta-orchid","name":"Orchid","family":"Light rays","zone":"Far Out","category":"Wildlife","variant":3,"bounds":[8,5,168,137]}]};
const byId = new Map(manifest.assets.map(a=>[a.id,a]));
const cache = new Map();
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
function sheet(id){
 if(!byId.has(id)) return null;
 let img=cache.get(id);
 if(!img){
   img=new Image(); img.decoding='async';
   img.src=new URL('drift-'+id+'.png',root).href;
 }else cache.delete(id);
 cache.set(id,img);
 if(cache.size>12)cache.delete(cache.keys().next().value);
 return img;
}
function draw(ctx,id,x,y,width=176,time=0,options={}){
 const im=sheet(id);
 if(!im?.complete || !im.naturalWidth)return false;
 const f=options.frame??Math.floor(12*((reduced?.matches&&!options.forceMotion?0:time)*(options.speed??1)+(options.offset||0)));
 const frame=((Math.floor(f)%48)+48)%48;
 const w=Math.round(width),h=Math.round(w*144/176);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(Math.round(x),Math.round(y));
 if(options.flip)ctx.scale(-1,1);
 ctx.drawImage(im,176*(frame%8),144*Math.floor(frame/8),176,144,Math.round(-w/2),Math.round(-h/2),w,h);
 ctx.restore();return true;
}
// Altitudes are expressed in the same world units as farout-sky.js.
// Each row contains altitude, side, family number and design width.
const route=[
 [430,-1,0,144],[745,1,3,130],[975,-1,11,115],[1245,1,1,90],
 [1530,-1,2,149],[1920,1,11,110],[2320,-1,1,104],[2540,1,8,107],
 [2860,1,3,128],[3230,-1,10,151],[3450,1,6,147],[3740,-1,4,160],
 [3980,1,14,110],[4270,-1,14,143],[4590,1,9,120],[4820,-1,6,158],
 [5050,1,15,169],[5350,-1,10,115],[5610,1,13,165],[6020,-1,15,175],
 [6190,1,2,161],[6460,-1,9,112],[6810,1,5,185],[7090,-1,13,154],
 [7430,-1,4,156],[7640,1,11,126],[7960,1,12,181],[8330,-1,7,157],
 [8730,1,8,137],[9000,-1,12,161],[9340,1,7,176],[9630,-1,15,185],
 [9960,1,13,181],[10210,-1,5,195],[10550,1,10,163],[10810,-1,9,145],
 [11100,1,12,180],[11450,-1,7,165]
];
function map(ctx,base,time,seed=0){
 let t=reduced?.matches?0:time;
 const w=ctx.canvas.width,h=ctx.canvas.height,seen=new Map();
 for(const [alt,side,g,width] of route){
  const index=(seen.get(g)||0);seen.set(g,index+1);
  const it=manifest.assets[g*3+((Math.floor(seed)+index+g)%3+3)%3];
  let x=w/2+side*Math.min(354,w*.333);           // hover in place (no side-to-side sliding)
  let y=base-alt+Math.sin(t*.94+g)*8;            // gentle up-and-down float
  const size=Math.min(width,w*.273);
  let alpha=1;
  if(g===8){ // comets fly head-first along their tail line (down and toward the head), then fade out and come back
   const f=((t*.08+alt*.013)%1+1)%1,dir=side<0?1:-1;
   x+=dir*(f-.5)*size*2.4; y+=(f-.5)*size*1.4; alpha=Math.min(1,Math.sin(Math.PI*f)*2.5);
  }
  if(y<-size/2-155||y>h+size/2+155)continue;
  if(y<-size/2||y>h+size/2){sheet(it.id);continue}
  ctx.save();ctx.globalAlpha*=alpha;
  draw(ctx,it.id,x,y,size,t,{flip:side<0&&[0,2,8,10,12,13].includes(g),offset:alt%37/12});
  ctx.restore();
 }
}
window.FODrift=Object.freeze({manifest,draw,map,sheet});
})();
