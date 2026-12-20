// Sunset Hoops. The animal is the only client choice. Resolve it against
// this shared roster for both local play and authoritative room simulation.
(function (host) {
'use strict';
const M=typeof module!=='undefined'&&module.exports ? require('./run-motion') : host.RunMotion;
const PER_POSITION=5;
const positions = [
  ['PG','Point guard',   69,81,160,220,[1,2,3]],
  ['SG','Shooting guard',75,80,180,225,[1,2,3]],
  ['SF','Small forward', 77,83,200,260,[4,5]],
  ['PF','Power forward', 78,84,230,290,[4,5]],
  ['C', 'Center',        81,88,230,325,[4,5,6]]
];
const physique = ['Lean','Athletic','Broad'];
const categories = [
  ['Finishing',  'close layup dunk post'],
  ['Shooting',   'mid three moving ft'],
  ['Playmaking', 'handle pass dribble'],
  ['Defense',    'steal defense interior block rebound'],
  ['Athletics',  'speed accel lateral vert strength stam']
];
const keys = categories.flatMap(c => c[1].split(' '));
const labels = ['Close shot','Driving layup','Driving dunk','Post control','Mid-range','Three-point','Moving shot','Free throw','Ball handle','Pass accuracy','Ball speed','Steal','Perimeter D','Interior D','Block','Rebound','Speed','Acceleration','Lateral speed','Vertical','Strength','Stamina'];
const styles=[
  ['Set shot','A steady release at the top of the jump.','',1],
  ['Snap release','A short, quick shooting motion.','',.92],
  ['Hang time','A slower, deliberate release.','',1.08]
];
// The simulation indexes its takeover effects by these stable IDs.
const powers=[
  ['Hot hand','mid three moving ft','Jumpers and free throws'],
  ['Sky hook','dunk close layup post','Finishing and post control'],
  ['Playcaller','pass handle dribble','Handling and passing'],
  ['Blackout','defense interior block steal rebound lateral','Defense and rebounding'],
  ['Breakaway','speed accel vert strength stam','Athleticism'],
  ['Breaker','handle accel speed','Handle, acceleration and speed'],
  ['Sky rake','rebound vert strength','Rebounds, vertical and strength'],
  ['High post','post pass close','Post control, passing and close shots'],
  ['Acrobat','layup vert moving','Layups, vertical and moving shots'],
  ['Ironclad','dunk strength post','Dunks, strength and post control'],
  ['Heat check','mid moving three','Mid-range, moving shots and threes'],
  ['Glue','defense rebound pass','Perimeter defense, rebounds and passes'],
  ['Showstopper','dunk vert speed','Dunks, vertical and speed'],
  ['Sniffer','steal defense lateral','Steals, perimeter defense and lateral speed'],
  ['Lighthouse','interior block strength','Interior defense, blocks and strength'],
  ['Field general','pass','Pass accuracy'],
  ['Composure','close mid three moving ft stam','Shooting, close shots and stamina'],
  ['Jetstream','dribble speed dunk layup','Ball speed, speed, dunks and layups'],
];
const boostKeys=powers.map(row=>row[1]);
const takeovers=powers.map(([name,stats,effect])=>[name,stats.split(' '),effect,stats.split(' ')]);
const moveKeys=['stand','escape','lay','clutch','float','drive','dunk','two','three','finish2','finish3','emote','park','league'];

// All measurements are in inches and pounds. Attribute rows follow categories
// above, separated into finishing, shooting, playmaking, defense and athletics.
// Traits are fixed coefficients for the simulation. They never come from a save.
const presets=[];
const roster=new Map();
function add(animal,number,title,move,tip,top,
  [height,weight,wingspan,muscle,physique,hand],skills,
  [base,a,b,blend,speed,cue],motion,takeover,traits){
  const role=Math.floor(presets.length/PER_POSITION);
  const name=animal==='bear'?'Polar Bear':animal[0].toUpperCase()+animal.slice(1);
  const moves=M.cleanMoves(Object.fromEntries(moveKeys.map((k,i)=>[k,motion[i]])));
  const jumper=M.cleanJumper({custom:true,base,a,b,blend,speed,cue});
  const build={v:3,animal,role,number,height,weight,wingspan,muscle,physique,hand,
    skills,moves,jumper,style:speed>2?1:speed<2?2:0,takeover};
  const card={name,animal,role,title,move,tip,top:top.split(' ').map(k=>keys.indexOf(k)),build};
  presets.push(card);
  roster.set(animal,{card,traits});
}

// Point guards
add('cheetah',30,'Deep shooter','Quick pull-up',
  'Step back for a three. If the defender crowds you, drive for a floater or layup.','three accel moving',
  [74,178,76,36,0,1],
  [81,86,25,39, 90,99,96,98, 94,88,92, 76,74,35,26,49, 94,98,89,68,44,99],
  [2,4,2,18,3,2], [1,2,3,2,1,0,0, 1,3,2,3,3,1,2],0,
  {deep:5,spotup:3,catch:3,space:2,corner:2,energy:1});
add('fox',11,'Handle artist','Scoop finish',
  'Chain a crossover into a low scoop under the shot blocker.','handle layup accel',
  [75,189,79,42,1,1],
  [89,98,55,51, 89,86,91,92, 99,81,98, 78,73,36,31,42, 93,97,93,76,48,89],
  [7,2,7,43,3,2], [5,5,2,1,2,3,1, 1,2,3,1,2,3,1],5,
  {cross:3,ankles:5,twists:3,lay:2,grip:2,handle:1});
add('unicorn',32,'Tall playmaker','Breakaway lob',
  'Lead the break, draw the last defender and lob to the cutter.','pass handle layup',
  [81,220,85,61,1,1],
  [91,92,80,86, 82,69,77,85, 95,99,89, 83,72,65,54,82, 84,81,75,72,79,93],
  [0,0,5,55,2,2], [3,0,1,0,1,0,5, 3,1,2,1,3,3,1],2,
  {passer:5,dime:4,bailout:3,pace:2,grip:1,fakes:1});
add('bulldog',3,'Floor general','Elbow pull-up',
  'Slip past a screen and stop at the elbow to shoot or feed the roller.','pass steal mid',
  [72,182,76,60,2,1],
  [84,86,36,46, 95,86,91,95, 95,98,88, 97,92,40,28,53, 82,91,94,59,62,94],
  [0,4,7,34,3,1], [1,5,3,2,3,0,1, 1,1,2,3,1,1,1],13,
  {steal:4,midrange:3,dime:3,slip:2,grip:2,intercept:2});
add('rabbit',1,'Burst guard','Split drive',
  'Split the gap with a sprint crossover and finish above the rim.','accel vert dunk',
  [74,195,80,68,1,1],
  [82,96,95,44, 78,70,79,83, 94,85,99, 75,77,46,45,52, 99,99,93,98,62,87],
  [1,2,4,31,4,1], [1,1,2,2,2,2,3, 2,3,2,1,2,3,2],4,
  {fast:5,cross:3,reach:2,pace:2,twists:2,lay:2});

// Shooting guards
add('goat',23,'Air specialist','Windmill',
  'Sprint across the lane and take off sideways for a windmill.','vert dunk steal',
  [78,202,84,79,1,1],
  [89,94,96,78, 95,68,88,84, 84,75,87, 96,95,54,64,64, 92,95,91,99,67,93],
  [1,1,7,31,2,3], [3,1,1,3,0,2,5, 2,1,3,2,2,2,1],8,
  {reach:3,twists:3,steal:3,clamps:2,lob:2,intercept:1,fast:2});
add('tiger',24,'Fade specialist','Baseline fade',
  'Drive toward the baseline, then fade away from the contest.','moving mid defense',
  [78,215,82,72,1,1],
  [82,87,86,86, 97,81,99,89, 90,71,85, 84,94,54,51,54, 84,88,92,88,71,96],
  [6,7,1,46,2,2], [2,3,0,1,1,3,2, 2,3,1,2,1,2,3],10,
  {fade:5,offhand:3,space:2,focus:2,slip:2,stopper:1,fakes:1});
add('jaguar',3,'Rim slasher','Reverse finish',
  'Drive the baseline and finish on the far side with a reverse.','layup speed dunk',
  [76,217,83,86,1,1],
  [94,98,94,78, 88,64,85,79, 87,83,92, 90,89,63,82,59, 96,96,89,93,78,86],
  [7,1,6,38,3,1], [1,3,2,1,0,1,3, 2,1,2,1,3,1,2],8,
  {traffic:4,twists:3,lay:3,whistle:2,fast:2,rim:2});
add('bison',13,'Isolation guard','Stepback three',
  'Sell the drive, snatch back behind the arc and shoot.','handle moving three',
  [77,225,83,67,2,-1],
  [88,94,81,77, 81,94,96,92, 98,93,91, 79,64,68,51,71, 81,90,70,77,85,95],
  [6,4,6,32,3,2], [5,2,3,1,1,3,0, 1,3,2,3,1,3,3],10,
  {space:5,whistle:4,fade:2,handle:2,deep:1,grip:2});
add('hawk',11,'Two-way shooter','Corner catch',
  'Sprint to the corner and shoot immediately off the catch.','three defense stam',
  [78,212,81,54,1,1],
  [75,78,67,62, 94,98,85,89, 72,73,71, 82,95,65,55,63, 82,81,92,77,71,96],
  [2,7,4,45,4,2], [0,0,0,2,0,0,4, 3,1,1,3,2,1,1],0,
  {catch:5,corner:4,spotup:3,clamps:2,slip:2});

// Small forwards
add('lion',6,'Power creator','Driving hammer',
  'Attack the rim and pass to the open wing if help rotates.','dunk pass strength',
  [81,254,85,95,2,1],
  [89,94,97,82, 77,72,75,70, 83,96,88, 71,82,78,81,82, 91,87,78,91,95,91],
  [4,0,6,42,2,2], [5,1,0,2,2,1,4, 2,1,2,3,2,1,3],17,
  {contact:3,pace:3,bailout:3,dime:2,passer:2,whistle:1,rim:2});
add('flamingo',35,'High shooter','High release',
  'Rise over a shorter defender at the elbow or pull up from three.','mid three moving',
  [83,227,90,50,0,1],
  [84,84,78,72, 99,94,93,94, 86,73,79, 59,78,65,81,73, 80,78,74,79,57,88],
  [5,3,1,22,3,2], [2,2,1,3,1,5,1, 3,1,1,3,1,3,2],16,
  {midrange:4,focus:3,offhand:2,corner:2,calm:2,stripe:2,rim:1});
add('eagle',33,'Precision wing','Skip pass',
  'Draw a second defender and skip the ball to the opposite wing.','three pass mid',
  [81,220,83,48,1,1],
  [89,82,62,89, 97,97,88,98, 83,96,75, 84,77,68,62,89, 71,68,71,63,77,96],
  [0,3,6,27,2,3], [0,4,3,0,1,0,3, 1,1,3,1,1,2,1],16,
  {calm:4,passer:3,catch:3,intercept:2,stripe:2,bailout:2});
add('panther',2,'Wing stopper','Strip and pull',
  'Strip a loose dribble, then pull up inside the arc.','defense steal mid',
  [79,225,87,90,1,1],
  [83,88,89,83, 94,86,87,89, 84,74,81, 98,99,77,76,79, 84,86,94,85,87,83],
  [3,0,1,48,3,2], [1,0,0,0,2,1,1, 1,1,2,2,1,1,3],13,
  {clamps:4,steal:4,midrange:3,grip:2,presence:2,balance:1});
add('lynx',33,'Point forward','Lane interception',
  'Jump a passing lane and race ahead to set up a teammate.','defense steal pass',
  [80,214,87,70,0,1],
  [79,86,89,67, 74,71,70,72, 86,91,87, 95,98,78,83,85, 92,90,97,91,77,97],
  [4,4,0,41,2,1], [3,3,1,2,0,2,1, 3,2,1,2,3,1,2],11,
  {intercept:5,stopper:3,clamps:3,passer:2,motor:2,pace:1});

// Power forwards
add('stag',34,'Transition finisher','Long takeoff',
  'Grab the rebound and sprint straight into a long takeoff dunk.','dunk layup vert',
  [83,247,88,93,1,1],
  [94,97,98,73, 61,49,53,59, 80,76,88, 72,83,93,95,93, 95,88,83,96,89,95],
  [4,6,0,24,1,2], [3,4,1,3,2,5,2, 2,3,3,2,3,2,1],12,
  {reach:4,pace:3,rim:3,motor:2,traffic:2,reb:2});
add('bear',41,'Stretch big','Stepback fade',
  'Back down a smaller defender, then fade from the post.','mid post three',
  [84,251,86,54,2,1],
  [91,77,72,95, 98,93,91,96, 72,78,63, 51,64,81,76,88, 67,63,62,69,86,89],
  [6,3,7,29,1,3], [0,2,3,0,3,4,1, 1,3,1,2,3,1,1],7,
  {fade:4,midrange:3,spotup:2,catch:2,space:2,lowpost:1,screen:2});
add('elephant',21,'Post anchor','Bank shot',
  'Work either side of the lane and bank a jumper off the glass.','interior post block',
  [83,261,89,68,2,1],
  [98,87,88,98, 88,43,67,73, 68,82,62, 57,71,99,96,96, 68,66,70,78,94,94],
  [3,1,0,37,1,2], [4,2,3,0,0,4,5, 1,2,1,1,1,1,2],14,
  {wall:4,lowpost:4,rim:3,screen:2,reb:2,midrange:1});
add('wolf',21,'Switch defender','Pick and pop',
  'Set a screen, then pop out and shoot a mid-range jumper on the catch.','interior rebound block',
  [83,239,89,77,0,1],
  [90,81,89,87, 94,56,74,81, 74,84,71, 79,90,98,95,97, 82,78,88,89,86,99],
  [1,3,0,24,2,2], [2,0,1,1,1,2,4, 2,2,3,2,2,3,2],3,
  {screen:4,midrange:3,presence:3,motor:2,rim:2,stopper:2});
add('boar',34,'Rebound hunter','Power putback',
  'Crash the offensive glass and go right back up for two.','rebound strength dunk',
  [78,258,83,70,2,1],
  [97,93,95,93, 80,65,69,77, 79,78,83, 72,68,84,77,99, 85,83,72,94,97,88],
  [0,6,2,60,2,1], [4,1,0,2,3,4,2, 2,1,2,3,3,2,2],6,
  {reb:5,putback:5,contact:2,lowpost:2,motor:2});

// Centers
add('gorilla',34,'Paint enforcer','Two-hand jam',
  'Back your defender under the basket and finish with both hands.','strength dunk close',
  [85,325,91,100,2,1],
  [99,82,99,98, 53,27,41,48, 56,68,57, 50,52,99,97,97, 67,69,53,89,99,85],
  [3,5,0,25,0,2], [4,0,0,0,3,4,4, 2,2,2,1,2,2,2],9,
  {lowpost:4,contact:4,wall:3,putback:2,reb:2,rim:1});
add('panda',15,'Post playmaker','High-post feed',
  'Find a cutter from the high post or turn for a soft floater.','pass post rebound',
  [83,285,87,33,2,1],
  [98,86,66,98, 92,83,78,87, 81,99,68, 73,62,85,68,97, 60,58,57,54,92,95],
  [3,7,5,40,1,1], [4,4,3,1,3,4,0, 1,1,3,2,1,1,3],15,
  {dime:4,passer:4,float:2,reb:2,fakes:2,screen:2});
add('crane',33,'Hook specialist','High hook',
  'Post up just outside the restricted area and hook over the defender.','close post block',
  [86,230,89,58,0,1],
  [99,95,88,99, 86,33,70,76, 70,77,65, 59,62,95,96,94, 73,70,65,84,83,98],
  [5,1,3,53,1,2], [2,4,1,0,3,5,4, 3,1,3,2,1,3,1],1,
  {lowpost:4,traffic:3,lay:3,rim:3,focus:1,reb:2});
add('leopard',34,'Footwork center','Post spin',
  'Fake toward the lane and spin back along the baseline.','post block interior',
  [82,255,88,80,1,1],
  [96,91,92,99, 87,46,79,77, 80,73,78, 88,81,96,98,94, 78,80,85,91,88,90],
  [7,7,1,53,2,3], [5,3,2,1,1,3,4, 1,2,2,3,2,1,2],3,
  {fakes:5,rim:4,steal:2,lowpost:2,wall:2,balance:1});
add('giraffe',1,'Stretch protector','Sky catch',
  'Block the drive, then run to the opposite rim for a lob.','block interior three',
  [88,239,96,47,0,1],
  [91,88,95,76, 84,86,80,82, 79,72,74, 76,76,97,99,94, 77,74,75,87,68,83],
  [5,3,7,17,2,3], [3,2,1,3,3,5,5, 3,3,2,3,3,3,2],14,
  {rim:5,lob:4,reach:2,catch:2,presence:2,putback:1});

function freeze(value){
  if(value&&typeof value==='object'){
    for(const child of Object.values(value))freeze(child);
    Object.freeze(value);
  }
  return value;
}
freeze(presets);
function defaults(role=0){
  return presets[Number.isInteger(role)&&role>=0&&role<positions.length?PER_POSITION*role:0].build;
}
function sanitizeBuild(raw){
  if(raw?.animal==null)return defaults(raw?.role); // Older saves had only a position.
  return roster.get(raw.animal)?.card.build||defaults();
}
function ratings(raw){
  const b=sanitizeBuild(raw),{card,traits}=roster.get(b.animal);
  // Keep the wire format compact. Each rating gets a name in the simulation.
  const {skills,...frame}=b;
  const r={...frame,position:positions[b.role][0],name:card.name,
    ovr:Math.round(card.top.reduce((n,i)=>n+skills[i],0)/card.top.length),badges:{...traits}};
  keys.forEach((key,i)=>r[key]=skills[i]);
  return r;
}
function inches(n){return Math.floor(n/12)+'′ '+(n%12)+'″'}
function measurements(raw){
  const b=sanitizeBuild(raw);
  return [inches(b.height),b.weight+' lb',inches(b.wingspan)];
}
for(const table of [boostKeys,labels,keys,categories,positions,physique,takeovers,styles])freeze(table);
// The simulation and the court controls share the same finish zones.
const dunkIndex=keys.indexOf('dunk');
function touchOnly(buildOrRatings){
  const b=buildOrRatings;
  const rating=roster.get(b?.animal)?.card.build.skills[dunkIndex]??b?.skills?.[dunkIndex]??b?.dunk;
  return rating<60;
}
function touchFinish(p){
  if(!touchOnly(p?.build??p?.r))return '';
  const distance=Math.hypot((p.team===0?88.75:5.25)-p.x,p.z);
  return distance<=6.6?'layup':distance<=10.5?'floater':'';
}
const api=Object.freeze({sanitizeBuild,ratings,measurements,presets,defaults,boostKeys,touchFinish,touchOnly,
  labels,keys,categories,positions,physique,takeovers,styles,animations:M.animations});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(host)host.RunBuild=api;
})(typeof window==='undefined'?globalThis:window);

