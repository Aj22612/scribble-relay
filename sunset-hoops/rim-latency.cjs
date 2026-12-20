// Run with node sunset-hoops/rim-latency.cjs. No network or mocked timers.
'use strict';
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {setTimeout:sleep}=require('node:timers/promises');
const H=require('./rooms.js');
const RTT=200;

// Consume the same serialized meter and displayed tick as a remote player.
class Frames extends EventEmitter {
  rows=[];
  writeHead(status) {assert.equal(status,200)}
  write(line) {
    const snap=JSON.parse(line);
    if(snap.s) {
      const {tick,s}=snap, {act,meter,green,charging,contest,grade,stats}=s.p[0];
      this.rows.push({tick,act,meter,green,charging,contest,grade,stats,
        points:s.score[0],ball:s.ball.kind,guard:s.p[1].guard});
    }
    return true;
  }
  end() {this.writableEnded=true;this.emit('finish')}
  get last() {return this.rows.at(-1)}
}
async function until(predicate,label) {
  const end=performance.now()+3500;
  while(!predicate()) {
    assert(performance.now()<end,'Timeout: '+label);
    await sleep(2);
  }
}
let serial=0;
const report=[];
async function test(type,mode) {
  const dunk=type==='dunk', button=dunk?'b':'a', name=type+' '+mode;
  const open=mode.startsWith('open'), held=mode.endsWith('held'), early=mode.endsWith('early');
  const shouldScore=!early && !held;
  const change=type==='jelly'?'k':type==='clutch'?'l':null;
  const code='RI'+String.fromCharCode(65+Math.floor(serial/26),65+serial++%26);
  const seat=(t,name,animal)=>H.action({t,name,game:'hoops',code,mode:0,build:{animal}},null,()=>code);
  const host=seat('create','Sun',change || type==='reverse'?'jaguar':'gorilla');
  const guest=seat('join','Tide','panther');
  assert.equal(host.code,code,host.error);
  assert.equal(guest.code,code,guest.error);
  const call=(t,fields={},user=host,res)=>H.action({...user,t,...fields},null,null,res);
  const r=H.rooms.get(code), stream=new Frames();
  try {
    assert(call('start').ok);
    // These are the only fixture changes. All subsequent motion, defense,
    // grading and scoring come from the room pump and client inputs.
    const [p,q]=r.state.p, x=dunk?86:type==='reverse'?91:84;
    r.state.ball.x+=x-p.x;
    Object.assign(p,{x,z:0,yaw:0});
    [q.x,q.z]=open?[30,15]:[88.75,2.8];
    assert(p.r.dunk>=85);
    call('watch',{},host,stream);
    const {probe}=call('ping');
    assert(probe);
    await sleep(RTT);
    const {rtt,ticks}=call('ping',{echo:probe});
    assert(Math.abs(rtt-RTT)<35 && ticks>=6 && ticks<=8,name+' RTT '+rtt);
    const keys=(user,event)=>assert.equal(call('keys',{round:r.round,events:[event]},user).ack,event.seq);
    keys(guest,{seq:1,i:!open});
    keys(host,{seq:1,[button]:true,press:{[button]:true},displayTick:r.tick});
    if(change) {
      await until(()=>stream.last?.act==='layup' && stream.last.meter>=.25,name+' gather');
      keys(host,{seq:2,a:true,[change]:true,press:{[change]:true},displayTick:stream.last.tick});
    }
    await until(()=>{
      const f=stream.last;
      if(!f?.charging || f.act!==type) return false;
      if(early) return f.meter>=.5 && f.meter<f.green;
      // Wait for the last legal green sample, even when wide open.
      return f.meter===1 && f.green<1;
    },name+' visible release');
    const shown=stream.last;
    assert.equal(shown.guard,!open,name+' defender');
    if(open) assert.equal(shown.contest,0,name);
    else assert(shown.contest>0 && shown.green>0,name+' missing contest');
    if(mode.endsWith('limit')) await until(()=>r.tick>=shown.tick+ticks,name+' last allowed tick');
    else if(!held) await sleep(RTT);
    const age=r.tick-shown.tick, before=stream.last;
    if(!held) {
      assert(age>=5 && age<=ticks,name+' delay '+age+' outside measured allowance '+ticks);
      keys(host,{seq:change?3:2,[button]:false,displayTick:shown.tick});
    }
    await until(()=>stream.rows.some(f=>f.grade),name+' grade');
    const release=stream.rows.find(f=>f.grade);
    await until(()=>!stream.last.charging && stream.last.act!=='dunk' && stream.last.ball!=='shot',name+' rim result');
    const result=stream.last;
    report.push({type,mode,rtt,ticks,shown:shown.tick,age:held?'-':age,gradeAt:release.tick,
      meter:+shown.meter.toFixed(3),green:shown.green,contest:shown.contest,
      grade:release.grade,points:result.points});
    const active=stream.rows.filter(f=>f.charging && f.green!==1);
    assert(active.length>1 && active.every(f=>f.green>=.80 && f.green<1),name+' exceeded 20% green');
    if(open) assert(active.every(f=>f.contest===0),name+' unexpected pressure');
    if(!early) assert(shown.meter===1 && shown.green<1,name+' peak not reachable');
    if(!held) {
      assert(!before.grade && before.charging,name+' already graded '+before.grade+' on tick '+release.tick+
        ' before tick '+shown.tick+' arrived at '+before.tick+' (allowance '+ticks+')');
      assert.equal(release.meter,shown.meter,name+' visible release meter changed');
      assert.equal(release.green,shown.green,name+' visible green window changed');
      assert.equal(release.contest,shown.contest,name+' visible contest changed');
    }
    assert.equal(release.grade==='Perfect',shouldScore,name+' '+release.grade);
    if(early) assert.match(release.grade,/early/i,name);
    if(held) {
      assert.match(release.grade,/late/i,name);
      assert(release.tick>shown.tick,name+' held attempt graded at peak');
    }
    assert.equal(result.points,shouldScore?2:0,name+' score');
    assert.equal(result.stats.pts,result.points,name+' points');
    assert.equal(result.stats.fga,1,name+' attempts');
    assert.equal(result.stats.fgm,+shouldScore,name+' makes');
  } finally {
    call('leave',{},guest);
    call('leave');
  }
}
(async()=>{
  const cases=['dunk','layup','reverse','jelly','clutch'].flatMap(type=>
    ['cap','limit','early','held','open-cap','open-early','open-held'].map(mode=>test(type,mode)));
  const runs=await Promise.allSettled(cases);
  console.table(report.sort((a,b)=>(a.type+a.mode).localeCompare(b.type+b.mode)));
  assert.equal(H.rooms.size,0);
  const failures=runs.filter(r=>r.status==='rejected').map(r=>r.reason);
  if(failures.length) throw new AggregateError(failures,'Rim timing failures');
  console.log('Passed all '+runs.length+' rim cases at '+RTT+' ms.');
})().catch(error=>{console.error(error);process.exitCode=1});
