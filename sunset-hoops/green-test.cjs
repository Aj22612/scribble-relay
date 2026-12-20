// Run with node sunset-hoops/green-test.cjs. No browser, game patches or external dependencies.
'use strict';
const assert = require('node:assert/strict');
const G = require('./run-game.js');
const B = require('./run-build.js');
const M = require('./run-motion.js');
const players = B.presets.map(({animal}) => animal);
assert.equal(players.length, 25);
assert.equal(new Set(players).size, 25);

// Position the two human-controlled players once. No changes to the simulation
// after the opening mark, including no edits to the meter, grade or outcome.
function setup(animal, test, seed) {
  const names = test.free ? Array.from({length:10}, (_,i) => 'Seat '+i) : ['Shooter','Defender'];
  const s = G.init(names, test.free ? 6 : 0, [{hoops:{animal}},{hoops:{animal:'panther'}}]);
  const [p,q] = s.p;
  assert.equal(p.build.animal, animal);
  s.seed = seed;
  if (test.free) s.ft = {id:0,left:1,total:1,clock:7};
  s.ball.x += test.x - p.x;
  s.ball.z += (test.z || 0) - p.z;
  Object.assign(p, {x:test.x,z:test.z || 0,energy:test.tired ? 8 : 100});
  p.yaw = Math.atan2(-p.z, 88.75-p.x);
  // Keep a contest in range without causing body contact or a block.
  [q.x,q.z] = test.guard || [30, 15];
  return s;
}

const inside = [88.75, 2.8];
const scenarios = {
  mid: {x:74}, tired: {x:74,tired:true}, guarded: {x:74,guard:[77.75,0]},
  three: {x:63,worth:3}, deep: {x:56,worth:3},
  outOfRange: {x:26,out:true,worth:3},
  close: {x:83},
  fade: {x:74,keys:{down:true},type:'fade'},
  pullup: {x:74,keys:{right:true},type:'pullup'},
  glass: {x:77,z:6},
  hook: {x:81,keys:{i:true},type:'hook'},
  stripe: {x:74.35,free:true,worth:1},
  floater: {x:80,keys:{up:true,d:true},type:'floater'},
  layup: {x:84,type:'layup',open:true},
  reverse: {x:91,type:'reverse',open:true},
  jelly: {x:84,before:'k',open:true},
  clutch: {x:84,before:'l',open:true},
  contestedLayup: {x:84,guard:inside,type:'layup'},
  contestedJelly: {x:84,guard:inside,before:'k'},
  contestedClutch: {x:84,guard:inside,before:'l'},
  airborneJelly: {x:84,guard:inside,after:'k'},
  airborneClutch: {x:84,guard:inside,after:'l'}
};
const totals = {attempts:0,perfect:0,misses:0,afterRelease:0,dunks:0,errors:0};
const examples = new Map();
const adjusted = new Set();
const widths = [];
const maxima = {three:0,free:0,two:0,rim:0};
const caps = {three:5,free:5,two:8,rim:20};
const timings = new Set();
function check(ok, reason, context) {
  if (ok) return;
  totals.errors++;
  if (!examples.has(reason)) examples.set(reason,context);
}
const seeds = [0,1,1972,0x73313f4a,0xa5124e9b,0x42,39,203,8812,944,18,24,136,2831,77,132];

// Read the live threshold, not a precomputed release time. A second run can
// then let go one tick earlier on that very same shot and random seed.
function attempt(animal, label, test, seed, target, firstGreen) {
  const s = setup(animal,test,seed), p = s.p[0];
  const button = test.dunk || test.space ? 'b' : 'a';
  const tick = input => G.step(s,[input,{i:!!test.guard}],1/30);
  const id = animal+' / '+label+' / '+target+' / seed '+seed;
  let adjustedBefore=false, sample, greenFrame, held=0;
  for (; held < 65; held++) {
    if (p.charging) {
      assert(p.meter >= 0 && p.meter <= 1 && p.green >= 0 && p.green <= 1,id+' invalid meter');
      const f=p.form;
      const category=p.slam?'rim':f.free?'free':f.worth===3?'three':f.finish&&f.kind!=='floater'?'rim':'two';
      const percent=Math.round(100*(1-p.green));
      maxima[category]=Math.max(maxima[category],percent);
      assert(percent<=(caps[category]) && p.green===(100-percent)/100,id+' '+category+' exceeded cap: '+percent);
      if (!sample && p.meter >= .45) sample = {width:1-p.green,span:p.span,contest:p.contest};
      if (!greenFrame && p.meter >= p.green && p.green < 1) greenFrame=held;
      if ((target==='green' && p.green<1 && p.meter>=p.green && p.meter >= .59) ||
          (target==='short' && p.meter >= .46) ||
          (target==='tap' && held===1) ||
          (target==='cap' && p.meter===1) ||
          (target==='edge' && held===firstGreen-1) ||
          (target==='long' && p.meter >= .89)) break;
    }
    const input = {...test.keys,[button]:true,press:held ? {} : {[button]:true}};
    if (test.before && !adjustedBefore && p.charging && p.meter >= .3) {
      input.press[test.before]=input[test.before]=true;
      adjustedBefore=true;
    }
    tick(input);
    if (p.grade || s.ball.kind==='shot' || s.score[0]) {held++; break;}
  }
  assert(held<65,id+' never released');
  const shown = p.charging ? {meter:p.meter,green:p.green} : null;
  // On a quick finish the release is locked immediately and the gather
  // can continue for a few more frames before the ball leaves the hand.
  for (let i=0; p.charging && i<18; i++) tick({});
  const grade = p.grade;
  const detail = id+' ('+grade+', '+p.meter.toFixed(3)+' / '+p.green.toFixed(3)+', '+p.contest+'% contest)';
  totals.attempts++;
  const want = !test.out && (target==='green' || target==='cap');
  const perfect = grade==='Perfect';
  if (perfect) totals.perfect++; else totals.misses++;
  check(!!grade,'missing release grade',detail);
  check(perfect===!!want,'unexpected timing grade',detail);
  if (shown) {
    check(shown.green===p.green && shown.meter===p.meter,'release changed displayed timing',detail);
    check(perfect===(shown.green<1 && shown.meter>=shown.green),'grade differs from displayed timing',detail);
  }
  if (test.guard) check(p.contest>0,'uncontested fixture',detail);
  if (test.out) check(p.green===1 && grade==='Out of range','out-of-range shot had a green window',detail);
  else if (test.dunk && test.open) check(p.green===.8,'open power dunk should have 20% green',detail);
  else check(p.green>0 && p.green<1,'invalid timed window',detail);
  if (test.dunk) {
    totals.dunks++;
    check(p.stats.fga===1,'dunk did not start',detail);
  } else {
    assert.equal(s.ball.kind,'shot',detail);
    if (test.type) check(s.ball.type===test.type,'wrong shot type '+test.type+' -> '+s.ball.type,detail);
    check(s.ball.perfect===perfect,'ball grade differs from shooter',detail);
    check(s.ball.made===perfect,'shot outcome differs from grade',detail);
    if (test.before) assert(adjustedBefore,detail+' missed pre-release input');
    if (test.after) {
      const original=s.ball.made;
      tick({[test.after]:true,press:{[test.after]:true}});
      totals.afterRelease++;
      check(s.ball.made===original && s.ball.perfect===perfect,'late adjustment changed outcome',detail);
    }
    if (test.before || test.after) {
      const key=test.before || test.after;
      check(s.ball.type===test.adjustedType,'wrong finish after '+key+' -> '+s.ball.type,detail);
      if (s.ball.type===(key==='k'?'jelly':'clutch')) adjusted.add((test.before?'before ':'after ')+key);
    }
  }
  // Follow the ball all the way through glass redirects and rim contact.
  for (let i=0; i<80 && (s.ball.kind==='shot' || s.ball.who===0 && p.act==='dunk'); i++) tick({});
  assert.notEqual(s.ball.kind,'shot',detail+' flight did not resolve');
  assert.notEqual(p.act,'dunk',detail+' dunk did not resolve');
  check(s.score[0]===(perfect ? test.worth || 2 : 0),'score differs from grade',detail);
  check(p.stats.pts===s.score[0] && p.stats.fgm+p.stats.ftm===Number(perfect),'incorrect box score',detail);
  return {...sample,greenFrame};
}

for (const animal of players) {
  const rating=B.ratings({animal}).dunk;
  const kit=M.kit(animal);
  const finishes = rating>=60 ? {
    dunk:{x:86,dunk:true,open:rating>=85},
    guardedDunk:{x:86,dunk:true,guard:inside}
  } : {
    spaceLayup:{x:84,type:'layup',space:true,open:true},
    spaceFloater:{x:80,type:'floater',space:true}
  };
  const samples={};
  for (const [label,scenario] of Object.entries({...scenarios,...finishes})) {
    const test={...scenario};
    // Expected substitutions come from the published move list. Exercise the
    // same inputs on the whole roster, including players without the move.
    if (test.type==='hook' && !kit.post.includes('hook')) test.type='shot';
    if (['floater','reverse'].includes(test.type) && !kit.finish.includes(test.type)) {
      test.type='layup';
      test.open=true;
    }
    const change=test.before || test.after;
    if (change) {
      test.adjustedType=change==='k' && kit.finish.includes('jelly') ? 'jelly' :
        kit.finish.includes('clutch') ? 'clutch' : 'layup';
    }
    for (const seed of seeds.slice(0,test.after ? seeds.length : 4)) {
      const ref=attempt(animal,label,test,seed,test.out?'long':'green');
      if (!samples[label]) samples[label]=ref;
      attempt(animal,label,test,seed,'short');

      if (test.dunk || test.space) attempt(animal,label,test,seed,'tap');
      if (!test.out) {
        assert(ref.greenFrame>1,animal+' / '+label+' never displayed a green sample');
        attempt(animal,label,test,seed,'edge',ref.greenFrame);
      }
      attempt(animal,label,test,seed,'cap');
      attempt(animal,label,test,seed,'late');
    }
  }
  const {mid,tired,guarded,three,deep,floater}=samples;
  widths.push(three.width);
  timings.add(Math.round(mid.span*100));
  check(tired.width<mid.width,'fatigue did not narrow window',animal);
  check(guarded.width<mid.width && guarded.contest>mid.contest,'contest did not narrow window',animal);
  check(deep.width<=three.width+1e-6,'deep shot easier than three',animal);
  check(Math.abs(floater.span-mid.span)>.001 || Math.abs(floater.width-mid.width)>.001,'same timing and window for floater and jumper',animal);
}
check(Math.max(...widths)-Math.min(...widths)>.01,'three-point windows indistinguishable',widths);
check(timings.size>1,'identical shooting times across roster',[...timings]);
check(adjusted.size===4,'missing jelly or clutch coverage',[...adjusted]);
console.log({players:players.length,scenariosPerPlayer:Object.keys(scenarios).length+2,maxima,...totals});
assert.deepEqual(maxima,caps);
for (const [reason,example] of examples) console.error(reason,example);
assert.equal(totals.errors,0,'Green-shot simulation failed. First example of each failure shown above.');
