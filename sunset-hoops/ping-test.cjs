// node sunset-hoops/ping-test.cjs
// The real 30 Hz room pump, local NDJSON stream and game engine run in one
// process. Fixtures set opening spots only. Releases use timed client input.
'use strict';
const assert = require('node:assert/strict');
const {EventEmitter} = require('node:events');
const {setTimeout:sleep} = require('node:timers/promises');
const H = require('./rooms.js');
let serial=0;
function room(animal='cheetah') {
  const code='NE'+String.fromCharCode(65+Math.floor(serial/26),65+serial++%26);
  const host=H.action({t:'create',name:'Sun',game:'hoops',mode:2,build:{animal}},null,()=>code);
  assert.equal(host.code,code,host.error);
  const r=H.rooms.get(code), seats=[host];
  function call(t,body={},i=0,res) {
    const response=H.action({t,...seats[i],...body},null,null,res);
    assert(!response?.error,t+': '+response?.error);
    return response;
  }
  return {r,call,
    join() {
      const other=H.action({t:'join',game:'hoops',code,name:'Tide'},null);
      assert.equal(other.code,code,other.error);
      seats.push(other);
    },
    close() {
      for(let i=seats.length-1;i>=0;i--) call('leave',{},i);
      assert(!H.rooms.has(code));
    }
  };
}
function numbers(net) {
  return {rtt:net.rtt,jitter:net.jitter,ticks:net.ticks};
}
function checkNet(net) {
  assert(Number.isInteger(net.ticks) && net.ticks>=2 && net.ticks<=8);
  assert(Number.isFinite(net.rtt) && net.rtt>=0);
  assert(Number.isFinite(net.jitter) && net.jitter>=0);
}
async function ping(call,ms) {
  const ask=call('ping');
  assert(ask.ok && ask.probe!=null,'ping did not issue a probe');
  if(ms) await sleep(ms);
  const reply=call('ping',{echo:ask.probe,rtt:9999,ticks:99});
  assert(reply.ok && reply.probe==null,'an echo must not create another probe');
  return reply;
}
async function protocol() {
  const {r,call,join,close}=room();
  try {
    join();
    const net=()=>numbers(r.players[0].net);
    const initial=net();
    assert.equal(initial.ticks,4);
    const request=call('ping',{rtt:1700,ticks:8});
    assert(request.probe!=null);
    assert.deepEqual(net(),initial,'client RTT claims changed the estimate');
    const other=numbers(r.players[1].net);
    call('ping',{echo:request.probe},1);
    assert.deepEqual(numbers(r.players[1].net),other,'echo accepted from another seat');
    call('ping',{echo:'invalid',rtt:1400,jitter:888,ticks:8});
    assert.deepEqual(net(),initial,'unissued probe changed the estimate');
    await sleep(85);
    call('ping',{echo:request.probe});
    const first=net();
    checkNet(first);
    assert(first.rtt>=70 && first.rtt<=170,'server time not reflected in RTT');
    await sleep(40);
    call('ping',{echo:request.probe});
    assert.deepEqual(net(),first,'one probe counted twice');
    await ping(call,175);
    const second=net();
    checkNet(second);
    assert(second.jitter>0,'a changing RTT produced no jitter');
    assert(second.rtt>=first.rtt && second.rtt<175,'RTT was not smoothed');
    const stale=call('ping').probe;
    await sleep(2075);
    call('ping',{echo:stale});
    assert.deepEqual(net(),second,'expired echo changed the estimate');
    assert.deepEqual(numbers(r.players[1].net),other,'host latency leaked into another seat');
    console.log('Probe isolation, expiry, replay and smoothing passed', {first,second});
  } finally {close()}
}
async function bounds() {
  const {r,call,join,close}=room();
  try {
    join();
    assert(call('start').ok);
    // Production clients learn their nonce from either a streamed frame or
    // a polling fallback, then piggyback the echo on the next input packet.
    const wire=new Stream();
    call('watch',{},0,wire);
    const low=wire.last.probe, high=call('sync',{},1).probe;
    assert(low!=null && high!=null);
    assert.notEqual(low,high);
    const echo=(token,i)=>call('keys',{round:r.round,echo:token,events:[]},i);
    echo(low,0);
    await sleep(415);
    echo(high,1);
    const nets=r.players.map(p=>numbers(p.net));
    nets.forEach(checkNet);
    assert.deepEqual(nets.map(n=>n.ticks),[2,8],'keys echoes did not establish distinct per-seat limits');
    assert(nets[0].rtt<nets[1].rtt);
    const snap=call('sync');
    assert.equal(snap.tick,r.tick);
    assert.equal(snap.idx,0);
    assert.equal(snap.rtt,Math.round(nets[0].rtt));
    assert.equal(call('sync',{},1).rtt,Math.round(nets[1].rtt));
    console.log('Two seats on the same court',nets);
  } finally {close()}
}
class Stream extends EventEmitter {
  samples=[];
  writeHead(code,headers) {
    assert.equal(code,200);
    assert.match(headers['content-type'],/ndjson/);
    this.headersSent=true;
  }
  write(line) {
    this.last=JSON.parse(line);
    const p=this.last.s?.p[0];
    if(p?.charging && p.green<1) this.samples.push({tick:this.last.tick,meter:p.meter,green:p.green});
    return true;
  }
  end() {this.writableEnded=true;this.emit('finish')}
}
async function until(ok,why) {
  const end=performance.now()+4000;
  while(!ok()) {
    if(performance.now()>end) assert.fail('Timeout waiting for '+why);
    await sleep(2);
  }
}
const shots={
  three:{points:3,cutoff:.95},
  mid:{x:74,points:2,cutoff:.92},
  hook:{x:81,points:2,cutoff:.92,animal:'crane',keys:{i:true}},
  floater:{x:80,points:2,cutoff:.92,keys:{up:true,d:true}},
  free:{x:74.35,points:1,cutoff:.95}
};
async function shot(ms,kind,type='three') {
  // Eagle has a visible pre-peak green tick on this three. Cheetah has
  // only the peak itself. The earlier tick lets the stale case expire
  // while the same shot is still pending, before the automatic late miss.
  const spec=shots[type];
  const animal=spec.animal || (type==='three' && ['green','stale'].includes(kind)?'eagle':'cheetah');
  const {r,call,close}=room(animal);
  const name=ms+' ms '+type+' '+kind;
  try {
    assert(call('start').ok);
    if(spec.x) {
      r.state.ball.x+=spec.x-r.state.p[0].x;
      r.state.p[0].x=spec.x;
    }
    if(type==='free') r.state.ft={id:0,left:1,total:1,clock:7};
    const stream=new Stream();
    call('watch',{},0,stream);
    const probe=await ping(call,ms);
    const net=numbers(r.players[0].net);
    checkNet(net);
    assert.equal(probe.ticks,net.ticks,name);
    assert(Math.abs(net.rtt-ms)<35,name+' RTT '+net.rtt);
    assert(net.ticks>=ms*30/1000,name+' compensation too short');
    if(ms===0) assert.equal(net.ticks,2,name+' expected the minimum window');
    const keys=event=>call('keys',{round:r.round,events:[event]});
    assert.equal(keys({seq:1,displayTick:0,...spec.keys,a:true,press:{a:true}}).ack,1);
    const player=()=>stream.last.s.p[0];
    const visible=()=>{
      const p=player();
      if(!p.charging) return false;
      if(kind==='early') return p.meter>=p.green-.12 && p.meter<p.green;
      if(kind==='cap' || kind==='limit') return p.meter===1 && p.green<1;
      if(kind==='future' || kind==='late') return p.green===1;
      return p.green<1 && p.meter>=p.green;
    };
    await until(visible,name+' displayed sample');
    const {tick}=stream.last, {meter,green}=player();
    if(type==='hook'||type==='floater') assert.equal(player().act,type,name);
    if(kind==='stale') assert(meter>=green && meter<1,name+' missing a pre-peak green');
    if(kind==='cap'||kind==='limit') assert(meter===1 && green<1,name+' missing a legal peak');
    const valid=['green','cap','early','limit'].includes(kind);
    const shouldScore=kind==='green'||kind==='cap'||kind==='limit';
    if(kind==='stale') {
      // Keep the press held past green. The old green tick must fall outside
      // the measured history even if a client asks to rewind to it.
      await until(()=>r.tick>tick+net.ticks && (player().green===1 || !!player().grade),name+' stale sample');
    } else if(kind==='limit') {
      await until(()=>r.tick===tick+net.ticks,name+' last compensable tick');
    } else if((valid || kind==='late') && ms) await sleep(ms);
    const age=r.tick-tick;
    if (kind==='stale') assert(age>net.ticks && player().charging,name+' did not challenge a live attempt');
    if(kind!=='held') {
      const displayTick=kind==='future' ? r.tick+50 : tick;
      const up={seq:2,displayTick,a:false,press:{},
        // These browser-supplied values must never override the server.
        meter:shouldScore ? 0 : 1,green:shouldScore ? 1 : 0,perfect:!shouldScore,
        release:{late:false,meter:1,green:0},rtt:9999,ticks:999};
      if(kind==='green') {
        // A neutral follow-up in the same batch must not replace the first
        // release's displayed tick during server-side input coalescing.
        const next={seq:3,a:false,press:{},displayTick:r.tick};
        assert.equal(call('keys',{round:r.round,events:[up,next]}).ack,3);
      } else assert.equal(keys(up).ack,2);
    }
    await until(()=>!!player().grade,name+' release grade');
    const p=player(), grade=p.grade;
    assert(stream.samples.length>1 && stream.samples.every(f=>f.green>=spec.cutoff),name+' green band too wide');
    if(valid) {
      assert(age<=net.ticks,name+' valid input arrived too late for this run');
      assert.equal(p.meter,meter,name+' release did not use the visible meter');
      assert.equal(p.green,green,name+' release did not use the visible threshold');
    }
    assert.equal(grade==='Perfect',shouldScore,name+' graded '+grade+' at age '+age);
    if(kind==='early') assert.match(grade,/early/i,name);
    if(['held','late','future','stale'].includes(kind)) assert.match(grade,/late/i,name);
    const ball=stream.last.s.ball;
    assert.equal(ball.kind,'shot',name);
    assert.equal(ball.made,shouldScore,name);
    assert.equal(ball.worth,spec.points,name);
    await until(()=>stream.last.s.ball.kind!=='shot',name+' final score');
    assert.equal(stream.last.s.score[0],shouldScore ? spec.points : 0,name);
    assert.equal(player().stats[type==='free'?'fta':'fga'],1,name);
    assert.equal(player().stats[type==='free'?'ftm':'fgm'],Number(shouldScore),name);
    return {ms,type,kind,window:net.ticks,age:kind==='held' ? '-' : age,grade,points:stream.last.s.score[0]};
  } finally {close()}
}
(async()=>{
  const cases=[0,100,200].flatMap(ms=>['green','cap','limit','early','late','held','stale','future'].map(kind=>shot(ms,kind)));
  for(const type of ['mid','hook','floater','free']) for(const mode of ['cap','early','held']) cases.push(shot(200,mode,type));
  const outcomes=await Promise.allSettled([...cases,protocol(),bounds()]);
  const failures=outcomes.filter(x=>x.status==='rejected').map(x=>x.reason);
  console.table(outcomes.filter(x=>x.status==='fulfilled' && x.value).map(x=>x.value));
  assert.equal(H.rooms.size,0,'rooms leaked');
  if(failures.length) throw new AggregateError(failures,'Ping integration failures');
  console.log('Passed all '+cases.length+' timing cases and probe checks.');
})().catch(error=>{console.error(error);process.exitCode=1});
