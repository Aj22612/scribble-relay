/* Sunset Hoops. A replay holds only the local player's received views.
   The five-second lead and one winning clip stay in memory for one round. */
(() => {
'use strict';
const moves=new Set(['cross','behind','tween','spin','hesi','stepback','snatch','sham','switch','jab','euro','hop','dropstep']);
const finishes=new Set(['dunk','alley','hang']);
const blocks={snatch:'Snatch block',stuff:'Dunk stuffed',chase:'Chase-down block',left:'Left-hand swat',right:'Right-hand swat',low:'Low block',pin:'Pinned to the glass',high:'High block'};
const clean=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=v=>Number.isFinite(v)?Math.max(0,Math.round(v)):0;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const playerName=(p,s)=>p.name||s.names?.[p.id]||('Player '+(p.id+1));
const style=`<style>
#finish:has(#replay:not([hidden])){align-items:safe center;grid-template-columns:minmax(0,1fr)}
#finish:has(#replay:not([hidden])) .cb-paper{width:min(740px,100%);min-width:0}
#replay{font-variant-numeric:tabular-nums;text-align:left}
#replay .cb-reel-head{flex-wrap:wrap;gap:8px}
#replay .cb-reel-head span{display:block;color:#8e3025;font:900 12px/1.5 var(--body);letter-spacing:.08em;text-transform:uppercase}
#replay .cb-reel-head small{display:block;font:800 14px/1.4 var(--body);overflow-wrap:anywhere}
#replay .cb-reel-head div{flex:1;min-width:128px}
#replay .cb-reel-head b{font-size:clamp(22px,3vw,29px);letter-spacing:.01em}
#replay .cb-reel-head button{color:#071f44;text-shadow:0 1px #ffffff94}
#replay .sh-cuts{display:flex;gap:9px;align-items:center;margin-top:6px}
#replay .sh-cuts select{width:auto;padding:3px 5px;min-height:40px;max-width:43%;font-size:15px}
#replay .sh-cuts input{border:0;box-shadow:none;background:transparent;padding:0;accent-color:#1c4384;cursor:pointer;flex:1;min-height:40px}
#replay .sh-cuts output{font-weight:900;font-size:14px;min-width:3ch}
#replay .sh-board{display:flex;align-items:center;gap:5px;justify-content:space-between}
#replay .sh-board b{font:900 23px/1 var(--display);text-transform:uppercase}
#replay .sh-board button{font-size:16px;min-height:43px;padding:8px 18px 12px}
#replay .sh-book{margin-top:9px;border-top:1px dashed #17213b6b;padding-top:6px}
#replay .sh-table{margin-top:7px;overflow-x:auto;border-radius:8px;overscroll-behavior-inline:contain}
#replay table{width:100%;border-spacing:0;color:#182442;background:#fff9e8;font-size:14px;font-weight:800}
#replay th,#replay td{padding:5px 6px;white-space:nowrap;text-align:center;line-height:1.25;border-bottom:1px dotted #18244244}
#replay th:first-child{position:sticky;left:0;text-align:left;padding-left:9px;background:inherit}
#replay thead tr{background:#172442;color:#ffe4a2;font:900 15px/1 var(--display);letter-spacing:.02em;text-transform:uppercase}
#replay tbody tr{background:#fff9e8}
#replay tbody tr:nth-child(odd){background:#f5ecd5}
#replay tr.sh-you{background:#ffe291!important}
#replay .sh-total{font-weight:900;color:#fff}
#replay .sh-total.sh-coral{background:#a2382c}
#replay .sh-total.sh-blue{background:#21458a}
#replay th i{font:900 11px/1.15 var(--body);margin-left:5px;opacity:.84}
#replay canvas.sh-face{display:inline-block;width:31px;height:31px;margin:-4px 5px -3px 0;vertical-align:middle;border:0;border-radius:0;cursor:default;aspect-ratio:1}
#replay .sh-key{font-size:13px;font-weight:700;color:#444e63;line-height:1.35;margin-top:5px}
#replay [hidden]{display:none!important}
@media(max-width:570px){
 #finish:has(#replay:not([hidden])){padding:8px}
 #finish:has(#replay:not([hidden])) .cb-paper{padding:13px}
 #replay td,#replay th{font-size:13px;padding:6px 4px}
 #replay th:first-child{padding-inline:5px;max-width:120px;white-space:normal;overflow-wrap:anywhere}
 #replay .cb-reel-head button{padding-inline:13px}
 #replay canvas.sh-face{display:none}
}
</style>`;
const lines=[
 [['pts','PTS','Points'],['reb','REB','Rebounds'],['ast','AST','Assists'],['stl','STL','Steals'],['blk','BLK','Blocks'],['to','TO','Turnovers'],['pf','PF','Personal fouls']],
 [['fg','FG','Field goals'],['tp','3PT','Three-pointers'],['ft','FT','Free throws'],['pct','FG%','Field goal percentage'],['posters','POST','Poster dunks']]
];
function value(row,k){
 if(k==='pct')return row.fga?Math.round(100*row.fgm/row.fga)+'%':'–';
 if(k==='fg'||k==='tp'||k==='ft')return num(row[k+'m'])+'⁄'+num(row[k+'a']);
 return num(row[k])
}
function board(s,idx){
 const teams=[0,1].map(team=>s.p.filter(p=>p.team===team&&p.stats));
 function table(cols,i){
  const ankles=i&&s.p.some(p=>Number.isFinite(p.stats?.ankles));
  if(ankles)cols=[...cols,['ankles','BRK','Ankle breakers']];
  const cells=stats=>cols.map(([k])=>'<td>'+value(stats,k)+'</td>').join('');
  const rows=teams.map((pals,team)=>{
   if(!pals.length)return '';
   const sum={};
   const entries=pals.map(p=>{
    for(const [key,n] of Object.entries(p.stats))sum[key]=(sum[key]||0)+num(n);
    const you=p.id===idx,tag=you?'You':p.id>=s.n?'CPU':'';
    const portrait=p.look&&globalThis.RunLooks?.draw?`<canvas class="sh-face" aria-hidden="true" data-seat="${num(p.id)}" width="96" height="96"></canvas>`:'';
    return `<tr${you?' class="sh-you"':''}><th scope="row">${portrait}${clean(playerName(p,s))}${tag?'<i>'+tag+'</i>':''}</th>${cells(p.stats)}</tr>`;
   }).join('');
   return `<tbody><tr class="sh-total sh-${team?'blue':'coral'}"><th scope="row">${team?'TIDE':'SUN'} · ${num(s.score?.[team])}</th>${cells(sum)}</tr>${entries}</tbody>`;
  }).join('');
  return `<section data-line="${i}"${i?' hidden':''}><div class="sh-table" tabindex="0" role="region" aria-label="${i?'Shooting':'Box score'} by team and player"><table><thead><tr><th scope="col">Player</th>${cols.map(([,title,long])=>`<th scope="col" title="${long}" aria-label="${long}">${title}</th>`).join('')}</tr></thead>${rows}</table></div>${i?'<p class="sh-key">Shots made / attempted · POST counts poster dunks.'+(ankles?' BRK counts ankle breakers.':'')+'</p>':''}</section>`;
 }
 return `<section class="sh-book"><div class="sh-board"><b>Box score</b><button type="button" class="paint" data-line-toggle>See shooting</button></div>${lines.map(table).join('')}</section>`;
}
// Keep a possession's setup in the clip. Only the finisher's actual ball-handling
// actions contribute to the ranking. A turnover or dead ball breaks the chain.
function leadIn(tape,who){
 const sequence=[];
 let slam=false,oop=false,fade=false,three=false;
 for(let i=tape.length-2;i>=0;i--){
  const s=tape[i].s,p=s.p[who],b=s.ball;
  if(!p||s.dead>0||b.who>=0&&b.who!==who)break;
  if(s.ball.last===who&&b.kind==='shot'&&b.worth===3)three=true;
  if(!slam&&!fade&&tape.at(-1).s.age-s.age<2.1){
   slam=finishes.has(p.act);fade=p.act==='fade';
  }
  if(p.act==='alley')oop=true;
  if(b.who===who&&moves.has(p.act)&&p.act!==tape[i-1]?.s.p[who]?.act){
   const next=sequence[0];
   // CX and XX both have a live first tap. Describe each finished combo once.
   if(next&&next.age-s.age<=.34&&['behind','snatch','spin','sham','tween'].includes(next.act))continue;
   sequence.unshift({age:s.age,act:p.act,name:p.move});
  }
 }
 const chain=sequence.length;
 const breakdown=chain>0&&chain<=3&&sequence.every(m=>m.name)?sequence.map(m=>m.name).join(' → '):'';
 return {chain,breakdown,slam,oop,fade,three};
}
function moment(s,old,tape){
 const rise=k=>s.p.find(p=>num(p.stats?.[k])>num(old.p[p.id]?.stats?.[k]));
 const poster=rise('posters'), scorer=poster||rise('pts'),block=rise('blk'),steal=rise('stl'),ankle=rise('ankles');
 const delta=s.score?.reduce((n,v,i)=>n+v-old.score[i],0)||0;
 if(scorer||delta>0){
  const p=scorer||s.p[s.scorer]||s.p[s.ball.last];
  if(!p)return;
  const {chain,breakdown,slam,oop,fade,three}=leadIn(tape,p.id);
  const dunk=slam||finishes.has(p.act),triple=delta===3||three;
  const [label,points]=poster?['Poster dunk',100]:oop?['Alley-oop',85]:dunk?['Rim rocker',76]:
    fade&&triple?['Fadeaway three',65]:triple?['Deep three',53]:fade?['Fadeaway',48]:
    delta===1?['Free throw',12]:['Bucket',35];
  return {label,points,who:p,chain,breakdown,cue:poster||oop||dunk?'rimRock':'swish',special:poster?'poster':''};
 }
 if(block)return {label:blocks[s.impact?.style||block.blockStyle]||'Big denial',points:89,who:block,cue:'rimStop',special:'block'};
 if(ankle)return {label:'Ankle breaker',points:91,who:ankle,cue:'squeak',breakdown:s.impact?.style||ankle.move,special:'ankle'};
 if(steal)return {label:'Pickpocket',points:31,who:steal,cue:'squeak'};
}
function courtSound(s,old){
 const b=s.ball,u=old.ball,p=s.p[b.who];
 const hit=s.impact,prior=old.impact;
 if(hit){
  if(hit.id!==prior?.id&&hit.kind==='poster')return 'thud';
  // Time the landing sound against the simulation, including during a replay.
  const landing=hit.kind==='ankle'?.24:hit.kind==='block'?.31:null;
  if(landing&&hit.id===prior?.id&&hit.t>=landing&&prior.t<landing)return 'thud';
 }
 if(b.kind==='shot'&&u.kind!=='shot')return b.perfect?'greenRelease':'release';
 if(b.kind==='lob'&&u.kind!=='lob')return 'whoosh';
 if(!p||s.dead>0)return '';
 const a=old.p[p.id];
 if(finishes.has(p.act)&&!finishes.has(a?.act))return 'whoosh';
 if(moves.has(p.act)&&p.act!==a?.act)return 'squeak';
 if(p.charging||p.act==='fake'||finishes.has(p.act)||b.who!==u.who)return '';
 if(b.phase<u.phase-1||b.y<1.1&&u.y>=1.1)return 'dribble';
 return '';
}
function create(sound=()=>{}){
 let tape=[],clip=[],rank=0,title='',by='',impact=0,until=0,focus=-1,root=null,play=null,last=null,latest=null,bounce=-1;
 function reset(){
  tape=[];clip=[];rank=0;title=by='';impact=until=0;focus=-1;last=latest=play=null;bounce=-1;
  if(root){root.replaceChildren();root.hidden=true;root=null}
 }
 function remember(data,before){
  if(!before||before.round!==data.round)reset();
  const s=data.s;
  if(!s||!s.ball||!s.p||!Number.isFinite(s.age))return;
  latest=data;
  if(s.setup>0||last===data.tick||s.age===tape.at(-1)?.s.age)return;
  last=data.tick;
  const dt=s.age-tape.at(-1)?.s.age;
  if(dt<=0||dt>.4||s.p.length!==tape.at(-1)?.s.p.length)tape=[];
  const old=tape.at(-1)?.s,frame={s,cue:''};
  tape.push(frame);
  while(tape.length>1&&(tape[0].s.age<s.age-5-.001||tape.length>181))tape.shift();
  if(!old)return;
  if(clip.length&&clip.at(-1)===tape.at(-2)&&s.age<=until)clip.push(frame);
  const m=moment(s,old,tape);
  let cue=m?.cue||courtSound(s,old);
  if(cue==='dribble'){if(s.age-bounce<.155)cue='';else bounce=s.age}
  if(cue){frame.cue=cue;sound(cue)}
  if(!m)return;
  const score=m.points+Math.min(6,m.chain||0)+(m.who.id===data.idx?2:0)+(s.result?1:0);
  if(score<rank||tape.length<2)return;
  rank=score;clip=tape.slice();title=m.label;focus=m.who.id;
  const hit=m.special&&s.impact?.kind===m.special&&s.impact.actor===focus?s.impact:null;
  // On defense the camera looks through the near glass. Follow the attacker's
  // sightline for a block so the ball and swatting hand remain in front of it.
  if(hit?.kind==='block'&&s.p[hit.victim])focus=hit.victim;
  impact=s.age-(hit?.t||0);
  // Keep the breaker's follow-up shot, or the entire fall and recovery after contact.
  until=hit?impact+(m.special==='ankle'?2.65:hit.duration+.18):s.age+.46;
  const subtitle=m.breakdown||(m.chain>=2?m.chain+' moves':'');
  by=playerName(m.who,s)+(subtitle?' · '+subtitle:'');
 }
 function attach(parent){
  if(!latest||root)return;
  const stats=latest.s.p.some(p=>p.stats),ready=clip.length>=2;
  if(!stats&&!ready)return;
  root=parent;root.hidden=false;
  const length=ready?clip.at(-1).s.age-clip[0].s.age:0;
  root.innerHTML=style+(ready?`<div class="cb-reel-head"><div><span>Play of the game</span><b>${clean(title)}</b><small>${clean(by)}</small></div>
    <button type="button" class="paint blue">Watch replay</button></div>
    <div class="sh-video" hidden><canvas tabindex="0" aria-label="Instant replay. Space to pause, arrow keys to seek." width="1344" height="756"></canvas>
    <div class="sh-cuts"><input type="range" aria-label="Replay position in seconds" min="0" max="${length}" step="0.05" value="0"><output>0.0s</output>
    <select aria-label="Playback speed"><option value="auto">Auto speed</option><option value="1">1× normal</option><option value=".5">½× slow</option><option value=".25">¼× slow</option></select></div></div>`:'')+(stats?board(latest.s,latest.idx):'');
  const elem=q=>root.querySelector(q);
  for(const face of root.querySelectorAll?.('.sh-face')||[]){
   const p=latest.s.p[Number(face.dataset.seat)];
   if(p)globalThis.RunLooks.draw(face.getContext('2d'),globalThis.RunLooks.forPlayer?.(p.build?.animal,p.look)||p.look,48,53,76,0,0);
  }
  const statsButton=elem('[data-line-toggle]');
  if(stats&&statsButton)statsButton.onclick=()=>{
   const show=elem('[data-line="1"]').hidden;
   elem('[data-line="0"]').hidden=show;elem('[data-line="1"]').hidden=!show;
   statsButton.textContent=show?'See box score':'See shooting';
   elem('.sh-board b').textContent=show?'Shooting':'Box score';
  };
  if(!ready)return;
  const button=elem('button'),canvas=elem('canvas'),video=elem('.sh-video'),scrub=elem('input'),rate=elem('select'),clock=elem('output');
  if(!button||!canvas)return;
  play={button,canvas,rate,scrub,clock,length,t:0,running:false,dirty:false,last:0,cut:true,k:0};
  function seek(elapsed){
   play.t=clamp(elapsed,0,length);play.last=performance.now();play.cut=play.dirty=true;
   if(!play.running)button.textContent=play.t===length?'Watch again':'Resume replay';
  }
  button.onclick=()=>{
   if(play.running){play.running=false;button.textContent='Resume replay';return}
   if(play.t===length)seek(0);
   play.last=performance.now();play.running=true;button.textContent='Pause replay';
   if(video)video.hidden=false;
   (video||canvas).scrollIntoView?.({block:'nearest',behavior:'instant'});
  };
  if(scrub)scrub.oninput=()=>seek(Number(scrub.value));
  canvas.onclick=button.onclick;
  canvas.onkeydown=e=>{
   if(e.code==='Space'||e.code==='Enter'){e.preventDefault();button.click()}
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();seek(play.t+(e.code==='ArrowLeft'?-.25:.25))}
  };
 }
 function render(now,g,idx,blend,reduce){
  if(!play?.running&&!play?.dirty)return;
  const v=play,base=clip[0].s.age;
  const offset=base+v.t-impact;
  const weight=clamp((offset+.55)/.21)*clamp((.88-offset)/.39);
  const speed=Number(v.rate?.value)||(reduce?1:1-.55*weight*weight*(3-2*weight));
  if(v.running)v.t=clamp(v.t+clamp((now-v.last)/1000,0,.12)*speed,0,v.length);
  v.last=now;
  const age=base+v.t;
  let k=1;
  while(k<clip.length-1&&clip[k].s.age<age)k++;
  const a=clip[k-1].s,b=clip[k].s,u=clamp((age-a.age)/(b.age-a.age));
  const s=u===0?a:u===1?b:blend(a,b,u);
  const c=v.canvas.getContext('2d');
  c.save();
  try{
   c.setTransform((v.canvas.width||1344)/960,0,0,(v.canvas.height||756)/540,0,0);
   // Follow the featured player even when the viewer is at the other end of the court.
   g.draw(c,{...s,age,result:null,replay:true,cinema:true,replayStart:v.cut},s.p[focus]?focus:idx,age);
  }finally{c.restore()}
  const next=u===1?k:k-1;
  if(!v.cut&&v.running)for(let i=v.k+1;i<=next;i++)if(clip[i].cue)sound(clip[i].cue);
  v.k=next;v.dirty=v.cut=false;
  if(v.scrub)v.scrub.value=v.t;
  const label=v.t.toFixed(1)+'s';
  if(v.clock&&v.clock.textContent!==label)v.clock.textContent=label;
  if(v.t>=v.length){v.running=false;v.button.textContent='Watch again'}
 }
 return {reset,remember,attach,render,get ready(){return clip.length>=2},get caption(){return title}};
}
Cabinet.reel={create};
})();
