// Shared inventory and drop tables. Account purchases use server-side randomness.
(function build(root){
  'use strict';
  const prices = [16,20,24,28,32,36,24];
  const oldPrices = [0,65,95,120,150,200];
  const tiers = ['Common','Uncommon','Rare','Epic','Legendary'];
  const weights = [540,285,120,50,5]; // out of a thousand
  const slots=['hat','specs','neck'];
  const names=[
    ['Varsity cap','Beret','Top hat','Tricorn','Flight helmet','Crown',
     'Sweatband','Batting helmet','Victory wings','Paper hat','Pencil beanie','Splatter bucket',
     'Usher cap','Show feathers','Starlight top hat','Deckhand bandana','Sailor cap','Admiral hat',
     'Postal cap','Flight headset','Celestial pilot','Jester cap','Knight helm','Jeweled tiara'],
    ['Shades','Readers','Star specs','Eye patch','Goggles','Monocle',
     'Game stripes','Lightning visor','Paint freckles','Prism crystals','Violet rounds','Stage mask',
     'Wire frames','Deep-sea goggles','Aviators','Sky visor','Half-moons','Ruby wings'],
    ['Team scarf','Paint rag','Bow tie','Doubloon','Pilot wings','Royal collar',
     'Whistle','Gold medal','Studio tie','Brush pin','Velvet cravat','Golden lapels',
     'Sailor knot','Kraken jewel','Sky scarf','Airplane badge','Satin ribbon','Ermine cape']
  ];
  // Each row orders the three original pieces, three extra hats, two glasses and two collars.
  const tables=[
    [1,0,1,0,2,4,0,3,1,2],
    [1,0,0,0,2,3,1,4,1,2],
    [1,1,0,0,2,4,0,2,1,3],
    [1,0,1,0,2,3,0,2,1,4],
    [2,1,0,0,1,4,0,2,1,3],
    [2,0,1,0,1,3,0,4,1,2]
  ];
  const packs=['Varsity','Paint Club','Showtime','High Seas','Air Mail','Royal Court'].map((name,p)=>{
    const id=p+1,h=7+3*p,f=7+2*p;
    const pieces=[[0,id],[1,id],[2,id],[0,h],[0,h+1],[0,h+2],[1,f],[1,f+1],[2,f],[2,f+1]];
    return {id,name,price:prices[p],items:pieces.map(([s,n],j)=>({
      key:slots[s]+'-'+n,pack:id,slot:slots[s],index:s+1,id:n,name:names[s][n-1],tier:tables[p][j]
    }))};
  });
  // New items are appended so previously saved item numbers keep their meaning.
  // Eastern Standard Time, midnight immediately following December 31, 2026.
  const christmasEnd=Date.parse('2027-01-01T00:00:00-05:00');
  const holiday=[
    [0,25,'Santa hat',0], [0,26,'Workshop elf',0], [0,27,'Reindeer antlers',2], [0,28,'North Star crown',4],
    [1,19,'Candy cane frames',1], [1,20,'Holly glasses',1], [1,21,'Frost mask',3],
    [2,19,'Winter scarf',0], [2,20,'Gift bow',1], [2,21,'Sleigh bell',2]
  ];
  packs.push({id:7,name:'Christmas',price:prices[6],endsAt:christmasEnd,
    items:holiday.map(([s,id,name,tier])=>({key:slots[s]+'-'+id,pack:7,slot:slots[s],index:s+1,id,name,tier}))});
  const available=(p,now=Date.now())=>!!p && (!p.endsAt || now<p.endsAt);
  const items=packs.flatMap(p=>p.items);
  const byKey=Object.fromEntries(items.map(i=>[i.key,i]));
  const valid=v=>typeof v==='string'&&/^sa[0-9a-f][0-9a-s][0-9a-l]{2}$/.test(v);
  const canWear=(v,owned)=>valid(v)&&[...v.slice(3)].every((char,i)=>char==='0'||owned.includes(slots[i]+'-'+parseInt(char,36)));
  function legacy(ids=[]){
    const packsOwned=packs.filter(p=>p.id<=oldPrices.length && ids.includes(p.id));
    return {owned:packsOwned.flatMap(p=>p.items.slice(0,3).map(i=>i.key)),spent:packsOwned.reduce((n,p)=>n+oldPrices[p.id-1],0),free:!ids.includes(1)};
  }
  function roll({owned,free,tickets},packId,randomInt){
    if(!Number.isInteger(packId)||packId<1||packId>packs.length)return {error:'Unknown pack.'};
    if(!available(packs[packId-1]))return {error:'The Christmas pack has ended. You can still wear your collected items.'};
    const list=packs[packId-1].items;
    if(list.every(i=>owned.includes(i.key)))return {error:'You collected every item in this pack.'};
    const cost=free&&packId===1?0:prices[packId-1];
    if(!Number.isSafeInteger(tickets)||tickets<cost)return {error:'You need '+(cost-tickets)+' more '+(cost-tickets===1?'Ticket':'Tickets')+' to open this pack.'};
    let r=randomInt(1000),tier=0;
    while(tier<4 && r>=weights[tier]){r-=weights[tier];tier++}
    const pool=list.filter(i=>i.tier===tier), fresh=pool.filter(i=>!owned.includes(i.key));
    const duplicate=!fresh.length, choices=duplicate?pool:fresh;
    const key=choices[randomInt(choices.length)].key;
    return {owned:duplicate?[...owned]:[...owned,key],free:!!free&&packId!==1,
      drop:{key,pack:packId,duplicate,refund:duplicate?Math.floor(cost/2):0,cost}};
  }
  const api={prices,tiers,weights,slots,packs,items,byKey,valid,canWear,legacy,roll,available};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.ArcadeCatalog=api;
})(typeof window==='undefined'?null:window);
