// Run with node sunset-hoops/kit-test.cjs. Only the initial spot and hand are
// set directly. All subsequent changes go through the shared 30 Hz simulation.
'use strict';
const assert=require('node:assert/strict');
const B=require('./run-build');
const G=require('./run-game');
const M=require('./run-motion');
const fields=['handles','gathers','finish','post','dunks'];
const controls={X:'e',C:'f',Z:'g',V:'h',H:'m'};
const strokes=['+','-','++','--','V','VV','V+','V-','X','XX','+X','X-','+X-','H'];
const axes=[{},{up:true},{down:true},{left:true},{right:true}];
const runs=[{},{d:true},{d:true,up:true},{d:true,down:true},{d:true,right:true},{d:true,left:true}];
const count={handles:0,gathers:0,post:0,finish:0,dunks:0,late:0,lobs:0};
const kits=new Set();
assert.equal(B.presets.length,25);
assert.deepEqual(B.presets.filter(c=>!M.kit(c.animal).dunks.length).map(c=>c.animal),['cheetah','fox','bulldog']);
for(const {animal,build} of B.presets){
  const kit=M.kit(animal),seen=Object.fromEntries(fields.map(k=>[k,new Set()]));
  assert.equal(kit.animal,animal);
  assert(!kits.has(kit.name),kit.name);
  kits.add(kit.name);
  assert(Object.isFrozen(kit));
  assert.equal(!kit.dunks.length,B.touchOnly(build));
  assert(kit.finish.includes('layup'));
  for(const key of fields){
    assert(Object.isFrozen(kit[key]));
    for(const id of kit[key])assert.notEqual(M.moveTitle(key,id),id,animal+' missing label for '+id);
  }
  function spot(x=68,hand=build.hand){
    const s=G.init(['Kit test'],2,[{hoops:{animal}}]),p=s.p[0];
    s.ball.x+=x-p.x;s.ball.z-=p.z;
    Object.assign(p,{x,z:0,hand,oldHand:hand});
    function step(u={},key=''){
      const input=key?{...u,[key]:true,press:{[key]:true}}:{...u,press:{}};
      G.step(s,[input],1/30);
      assert(Number.isFinite(p.x+p.y+p.z+p.energy+s.ball.x+s.ball.y+s.ball.z),animal+' nonfinite motion');
      if(!kit.dunks.length)assert(!p.slam&&!['alley','dunk','hang'].includes(p.act),animal+' dunked');
    }
    return {s,p,step}
  }
  function check(group,id,context){
    assert(kit[group].includes(id),[animal,group,id,JSON.stringify(context)].join(' '));
    seen[group].add(id);count[group]++
  }
  // Mirror each sequence relative to its opening hand, including its first
  // live stroke. An unsupported combo must never leak a forbidden move.
  for(const hand of [-1,1])for(const seq of strokes)for(const u of [{},...runs.slice(2)]){
    const {p,step}=spot(68,hand);
    for(const char of seq){
      const k=char==='+'?(hand>0?'C':'Z'):char==='-'?(hand>0?'Z':'C'):char;
      step(u,controls[k]);
      assert(kit.handles.includes(p.act),[animal,seq,p.act].join(' '));
      step(u);step(u)
    }
    const double={cross:'doubleCross',behind:'doubleWrap',tween:'doubleTween'};
    const id=p.double?double[p.act]:p.move==='Misdirection'?'misdirection':p.act;
    check('handles',id,[seq,hand,u]);
    if(seq==='VV'&&animal==='gorilla')assert.equal(p.move,'Power pivot');
    if(seq==='VV'&&animal==='fox')assert.equal(p.act,'sham');
    for(let i=0;i<20;i++)step()
  }
  // A quick release gathers. The second tap requests a spin, Euro step, or
  // drop step depending on stance. Stationary pump fakes are universal.
  for(const axis of axes)for(const d of [false,true])for(const i of [false,true])for(const dbl of [false,true]){
    const {p,step}=spot(),u={...axis,d,i};
    step(u,'a');step(u);if(dbl)step(u,'a');
    if(p.act!=='fake')check(i?'post':'gathers',p.act,[u,dbl])
  }
  // From the lane, under the rim and behind the glass. Confirm both the
  // original shot and the result of a mid-gather jelly, clutch or spin.
  for(const x of [79.9,86,90])for(const d of [false,true])for(const i of [false,true])for(const key of ['','k','l','b']){
    const {p,step}=spot(x),u={up:true,d,i},group=i?'post':'finish';
    step(u,'a');
    check(group,p.form.kind,[x,u]);
    for(let n=0;n<3;n++)step({...u,a:true});
    step({...u,a:true},key);
    check(group,p.form.kind,[x,u,key]);
    if(p.form.name==='Spin layup')assert(kit.gathers.includes('spin'))
  }
  for(const d of [false,true]){
    const {p,step}=spot(81);
    step({i:true,d},'a');
    check('post',p.form.kind,{d});
    const desired=d?'fade':'hook';
    assert.equal(p.form.kind,kit.post.includes(desired)?desired:'shot')
  }
  for(const x of [86.5,90])for(const u of runs){
    const {p,step}=spot(x);
    step(u,'b');
    if(kit.dunks.length){
      assert(p.slam);
      check('dunks',p.dunkStyle,[x,u]);
      assert.notEqual(p.dunkStyle,'lob')
    }else check('finish',p.form.kind,[x,u])
  }
  // Check the receiver, including the three players whose catch must be a layup.
  {
    const {p,s,step}=spot(86.25);
    let jumped=false,caught=false;
    step({},'l');
    for(let n=0;n<60;n++){
      const leap=!jumped&&s.ball.kind==='lob'&&s.ball.dur-s.ball.t<.29;
      if(leap)jumped=true;
      step({},leap?'b':'');
      if(caught||!p.slam&&!p.form?.lobCatch)continue;
      caught=true;
      if(kit.dunks.length){
        assert.equal(p.dunkStyle,'lob',animal);
        check('dunks',p.dunkStyle,'self lob')
      }else assert.equal(p.form.kind,'layup',animal);
    }
    assert(jumped&&caught,animal+' missed lob test');
    count.lobs++
  }
  for(const key of ['k','l'])for(const slam of [false,true]){
    if(slam&&!kit.dunks.length)continue;
    const {p,s,step}=spot(86.3);
    const expected=key==='k'&&kit.finish.includes('jelly')?'jelly':kit.finish.includes('clutch')?'clutch':null;
    step({},slam?'b':'a');
    if(!slam){
      for(let i=0;i<10;i++)step({a:true});
      step();assert.equal(s.ball.kind,'shot')
    }
    const hand=p.hand;
    step({b:slam},key);
    if(slam)assert.equal(!!p.slam.evade,!!expected,animal);
    else assert.equal(s.ball.type,expected||'layup',animal);
    assert.equal(p.hand!==hand,expected==='jelly',animal);
    count.late++
  }
  for(const key of fields)for(const id of kit[key]){
    assert(seen[key].has(id),[animal,'advertises unreachable',key,id].join(' '))
  }
}
console.log('All 25 move kits reachable. No off-kit actions.',count);
