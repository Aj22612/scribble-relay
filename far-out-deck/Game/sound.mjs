// Far Out • an instrumental world for each altitude. The same voices continue
// through a rise. The bed is voiced in D so adjacent atmospheres share tones.
// Columns: airflow centre / air level / ground rumble / tide period / voicing.
// Eight strings: D2 A2 D3 E3 G3 B3 D4 E4. Zero rests that string.
const worlds = [null,
  [ 840,.086,.118, 6.8,'50300100'], // Dawn Pier         rolling water, harbour horn
  [1420,.067,.054,10.1,'32400210'], // Cloud Sea         high mist and whale breath
  [2120,.049,.028, 5.9,'01230102'], // High Blue         thermals and distant eagle
  [ 530,.044,.083, 4.3,'03200410'], // Relay Nine        ventilation and two-way radio
  [3020,.017,.018,14.2,'31202302'], // Earthrise         shifting glass harmonics
  [1100,.026,.038, 3.7,'04120020'], // The Tether        plucked wires
  [ 720,.061,.085, 8.4,'41200301'], // Red Limb          swiftly passing embers
  [ 370,.038,.116, 5.3,'43001000'], // The Quarry        stone against hollow metal
  [1550,.037,.031,10.8,'01230310'], // The Crossing      long-range navigation beacon
  [ 660,.075,.152, 7.9,'60201010'], // The Caldera       deep pressure and hot vents
  [1820,.028,.042, 6.3,'20303202'], // Drift Gardens     bell tree
  [ 380,.054,.088, 6.0,'53120000'], // The Sleeper       chest rising every six seconds
  [2560,.025,.022,12.6,'42300122']  // Last Light        whale over a fading halo
]
const strings = [73.416,110,146.832,164.814,196,246.942,293.665,329.628]
const TAU = 2*Math.PI
const clamp = (x,lo=0,hi=1) => Math.max(lo,Math.min(hi,Number.isFinite(x)?x:0))
const smooth = x => x*x*(3-2*x)
const lerp = (a,b,u) => a+(b-a)*u
const zone = z => Number.isInteger(z)&&z>=1&&z<=13?z:1
const destination = globalThis.AudioContext || globalThis.webkitAudioContext

// No context, graph, timers or samples until a user gesture calls unlock().
export function soundscape(){
  let ctx=null, dead=false, muted=false, paused=false, started=false
  let master, sky, events, wind, surf, jet, fire, whistle, wash, motor
  let sample, standby, voices=[], next=0, last=-1, active=0, phrase=0
  let rare=false, near=false, hot=false, nextRare=0, nextCall=0, nextJet=0
  let priorLocal=-1, seed=0x651c22bd, notes=0
  const transient=new Set(), sources=[]
  const random=()=>{
    seed ^= seed<<13; seed ^= seed>>>17; seed ^= seed<<5
    return (seed>>>0)/4294967296
  }
  function gain(to,level=0){
    const g=ctx.createGain()
    g.gain.value=level
    g.connect(to)
    return g
  }
  function pan(to,x){
    if(!ctx.createStereoPanner)return gain(to,1)
    const p=ctx.createStereoPanner()
    p.pan.value=clamp(x,-1,1)
    p.connect(to)
    return p
  }
  function filter(to,type,hz,q=.7){
    const b=ctx.createBiquadFilter()
    b.type=type;b.frequency.value=hz;b.Q.value=q
    b.connect(to)
    return b
  }
  function noise(to,hz,rate,side){
    const amp=gain(pan(to,side)), shape=filter(amp,'lowpass',hz,.78)
    const n=ctx.createBufferSource()
    n.buffer=sample;n.loop=true;n.playbackRate.value=rate
    n.connect(shape);n.start(0,random()*sample.duration)
    sources.push(n)
    return {freq:shape.frequency,level:amp.gain}
  }
  function string(hz,side,to=sky){
    const amp=gain(pan(to,side)), osc=ctx.createOscillator()
    osc.frequency.value=hz
    osc.connect(amp);osc.start()
    sources.push(osc)
    return {level:amp.gain,hz:osc.frequency,bend:osc.detune}
  }
  function build(){
    // Exactly one 256 KiB mono sample, shared by all filters and bursts.
    sample=ctx.createBuffer(1,65536,16000)
    const data=sample.getChannelData(0)
    for(let j=0;j<data.length;j++)data[j]=random()*2-1
    master=gain(ctx.destination)
    const limit=ctx.createDynamicsCompressor()
    limit.threshold.value=-12;limit.ratio.value=8;limit.knee.value=8
    limit.attack.value=.005;limit.release.value=.24;limit.connect(master)
    const bus=filter(limit,'highpass',38)
    sky=gain(bus,1);events=gain(bus,1)
    // Short, dark stereo reflections. No impulse responses or backing tracks.
    for(const [side,lag] of [[-.69,.197],[.69,.317]]){
      const d=ctx.createDelay(.36)
      d.delayTime.value=lag
      events.connect(d)
      const shade=filter(pan(bus,side),'lowpass',1740)
      d.connect(gain(shade,.16))
      shade.connect(gain(d,1.12)) // loop gain .1792 before filtering
    }
    voices=strings.map((hz,i)=>string(hz,[0,-.18,.27,-.42,.39,-.48,.62,-.57][i]))
    wash=pan(bus,0);motor=string(61,0,wash);whistle=string(178,0,wash)
    wind=noise(sky,900,1,-.32);surf=noise(sky,120,.767,.18)
    jet=noise(wash,250,.677,0);fire=noise(wash,1600,1.117,.07)
  }

  // Gliding partials and noise envelopes are scheduled on the audio clock.
  // A gesture can ring out after the ship has left the source behind.
  function note(delay,duration,tone,level,side,attack=.018,type='sine',travel=0){
    if(transient.size>=18||level<=0)return
    const start=ctx.currentTime+.009+delay,end=start+duration
    const p=pan(events,side), a=gain(p)
    let src, pitch, bp
    if(type==='air'){
      src=ctx.createBufferSource();src.buffer=sample;src.loop=true
      bp=filter(a,'bandpass',tone[0],1.7);pitch=bp.frequency;src.connect(bp)
    }else{
      src=ctx.createOscillator();src.type=type
      pitch=src.frequency;src.connect(a)
    }
    pitch.setValueAtTime(tone[0],start)
    for(let i=1;i<tone.length;i++)
      pitch.exponentialRampToValueAtTime(tone[i],start+duration*i/(tone.length-1))
    if(travel&&p.pan){
      p.pan.setValueAtTime(clamp(side,-1,1),start)
      p.pan.linearRampToValueAtTime(clamp(side+travel,-1,1),end)
    }
    a.gain.setValueAtTime(0,start)
    a.gain.linearRampToValueAtTime(level,start+Math.min(duration*.45,attack))
    a.gain.exponentialRampToValueAtTime(.00004,end)
    transient.add(src);notes++
    src.onended=()=>{
      src.disconnect();bp?.disconnect();a.disconnect();p.disconnect()
      transient.delete(src)
    }
    if(bp)src.start(start,random()*sample.duration)
    else src.start(start)
    src.stop(end)
  }
  function bell(d,f,g,p,len=2){
    note(d,len,[f*1.003,f],g,p)
    note(d,len*.44,[f*2.012,f*2],g*.28,p+.09,.007)
    note(d,len*.22,[f*3.84],g*.11,p-.08,.004)
  }
  function animal(z,p,k){
    if(z===2||z===12||z===13){
      const f=z===2?164:z===12?92:220
      const travel=-p*.67
      note(0,3.6,[.86*f,f,1.22*f,1.08*f,.77*f],.051*k,p,.84,'sine',travel)
      note(.085,2.7,[1.71*f,2.03*f,2.44*f,2.01*f],.019*k,p,.49,'sine',travel)
      note(.23,1.85,[620,1390,480,240],.065*k,p,.31,'air',travel)
    }else if(z===1||z===3||z===7){
      const pitch=z===3?1620:z===7?1220:940
      note(0,.71,[pitch*.64,pitch,pitch*.89,pitch*.47],.017*k,p,.12,'sine',-.47*p)
      note(.31,.42,[pitch*.91,pitch*.98,pitch*.71],.011*k,p*.81,.04)
      note(.06,1.15,[610,2300,180],.033*k,p,.32,'air',-p)
    }else if(z===10||z===11){
      for(let j=0;j<4;j++){
        const f=(z===10?160:450)*(1+.32*j)
        note(j*.109,.24,[f,f*1.86,f*1.9],.022*k,p-j*.12,.012)
      }
    }else{
      note(0,1.4,[162,226,154,91],.033*k,p,.46,'triangle',-p*.82)
      note(.06,1.6,[350,1650,310],.045*k,p,.53,'air',-p*1.25)
    }
  }
  function scene(z,p){
    switch(z){
      case 1:
        if(phrase%2)bell(0,587,.028,p,2.3)
        else{
          note(0,3.7,[105,110,109],.048,p,.7,'triangle')
          note(.1,3.3,[160,165,163],.022,p,.54)
        }
        break
      case 2:case 3:case 12: animal(z,p,.83);break
      case 4:
        note(0,.44,[1990,1420],.043,p,.018,'air')
        for(const [d,f] of [[0,880],[.16,659.3],[.59,1174.6]])
          note(d,.24,[f],.024,d>.5?-p:p,.009)
        break
      case 5:
        for(const [i,f] of [293.66,493.88,659.25,880].entries())
          note(i*.29,4.6,[f*.996,f,f*1.003],.017,p*(i%2?-1:1),1.28)
        break
      case 6:
        for(let j=0;j<4;j++){
          const f=[220,329.63,440,293.66][(j+phrase)%4]
          note(j*.18,1.13,[f*1.08,f,f*.998],.029,p-j*.19,.009,'triangle')
          note(j*.18,.096,[3270,530],.039,p,.011,'air')
        }
        break
      case 7:
        note(0,2.4,[250,520,2290,1100,290],.11,p,.95,'air',-1.84*p)
        note(.32,1.7,[368,332,185],.028,p,.52,'triangle',-1.6*p)
        break
      case 8:
        for(const [i,d] of [0,.102,.264,.573,.719].entries()){
          const f=360+random()*950,q=p*(1-.32*i)
          note(d,.105,[f*3,f],.105/(1+i*.44),q,.003,'air')
          note(d,.41,[f*.53,f*.24],.036/(1+i*.35),q,.006,'triangle')
        }
        break
      case 9:
        bell(0,329.63,.03,p,2.8);bell(.66,493.88,.022,-p,2.8)
        note(.21,1.98,[168,196,147],.026,0,.75)
        break
      case 10:
        note(0,1.88,[95,340,121],.14,p,.41,'air')
        for(let i=0;i<4;i++)note(i*.19,.39,[55+30*random(),132,63],.042,p,.021)
        break
      case 11:
        for(const [i,f] of [587.33,739.99,880,1318.51].entries())
          bell([0,.227,.53,.82][i],f,.019-i*.002,p*(1-i*.64),1.8)
        break
      case 13:
        if(phrase%2)animal(z,p,.84)
        else [0,.25,.76].forEach((d,i)=>note(d,.74,[880,880*.998],.017-i*.003,p,.024))
    }
    phrase++
  }
  function update(s={}){
    if(dead||!started||muted||paused||ctx.state!=='running')return
    const now=ctx.currentTime,z=zone(s.z), power=clamp(s.power)
    const local=Number.isFinite(s.local)?s.local:now
    const az=clamp(s.pan,-1,1), distance=clamp(s.proximity), sight=clamp(s.rare)
    if(z!==active){
      active=z;priorLocal=-1;phrase=0
      next=now+(s.previous?4.2:1.52)+random()*.54
      near=false;rare=false
    }
    if(!hot&&power>.24&&now>=nextJet){
      nextJet=now+1.6
      note(0,1.16,[62,91,53],.062*power,0,.072,'triangle')
      note(0,1.5,[165,1190,470,205],.152*power,0,.12,'air')
    }
    hot=power>.24||hot&&power>.08
    if(!rare&&sight>.12&&now>=nextRare){
      nextRare=now+4.2;next=Math.max(next,now+3.75)
      const tones=z<5?[440,659.25,880]:z<10?[329.63,493.88,739.99]:[293.66,440,659.25]
      tones.forEach((f,i)=>bell([0,.146,.468][i],f,.032-i*.004,az*(1-i*.31),2.83))
    }
    rare=sight>.12||rare&&sight>.025
    if(!near&&distance>.54&&!rare&&now>=nextCall){
      animal(z,az,.6+.38*distance)
      nextCall=now+4.9;next=Math.max(next,now+3.45)
    }
    near=distance>.54||near&&distance>.24
    if(s.win&&z===13&&priorLocal>=0&&local-priorLocal<.32){
      for(const [i,t] of [10.53,11.67,12.85].entries())
        if(priorLocal<t&&local>=t)bell(0,[293.66,440,587.33][i],.045,az,3.58)
    }
    priorLocal=local
    if(now>=next){
      scene(z,(random()>.5?1:-1)*(.33+.43*random()))
      next=now+5.92+random()*4.6
    }
    // Smooth continuous controls on the audio thread at a bounded rate.
    if(now-last<.031)return
    last=now
    const t=Number.isFinite(s.t)?s.t:now
    const from=s.previous?worlds[zone(s.previous)]:worlds[z],to=worlds[z]
    const u=s.previous?smooth(clamp(s.mix??1)):1
    // Blend the waves, not their periods. Changing the divisor of a long
    // running clock can otherwise turn a slow tide into a fast tremolo.
    const outgoing=TAU*(s.previous===12?20+local:t)/from[3]
    const incoming=TAU*(z===12?local:t)/to[3]
    const tide=.5-.5*lerp(Math.cos(outgoing),Math.cos(incoming),u)
    const speed=clamp(s.velocity), x=clamp((s.x??836)/836-1,-1,1)
    const level=(p,v,r=.08)=>p?.setTargetAtTime(v,now,r)
    for(let i=0;i<voices.length;i++){
      const v=voices[i], shimmer=Math.sin((.37+i*.087)*t+i*1.84)
      const g=lerp(+from[4][i],+to[4][i],u)
      level(v.level,g*(i<3?.0097:.0059)*(.81+.19*shimmer)*(1-.21*power))
      level(v.bend,2.9*shimmer,.4)
    }
    level(wind.freq,lerp(from[0],to[0],u)*(.68+.59*tide))
    level(wind.level,lerp(from[1],to[1],u)*(.62+.51*tide)+.011*speed)
    level(surf.freq,120+82*tide+12*Math.sin(t*2.13))
    level(surf.level,lerp(from[2],to[2],u)*(.63+.56*tide))
    level(wash.pan,.52*x)
    level(jet.freq,166+130*power+speed*131)
    level(jet.level,power*(.171+.038*speed+.009*Math.sin(10.7*t)),.043)
    level(fire.freq,690+1470*speed+305*power)
    level(fire.level,power*(.038+.019*speed),.061)
    level(motor.hz,54+power*10+speed*13)
    level(motor.level,.032*power,.034)
    level(whistle.hz,165+42*speed+18*power)
    level(whistle.level,.008*power)
  }
  function levelOn(){
    clearTimeout(standby)
    if(!ctx||dead||paused||muted)return Promise.resolve(false)
    master.gain.setTargetAtTime(.93,ctx.currentTime,.075)
    last=-1
    return ctx.resume().then(()=>!dead&&ctx.state==='running').catch(()=>false)
  }
  function fade(){
    clearTimeout(standby)
    if(!ctx||dead)return
    master.gain.setTargetAtTime(0,ctx.currentTime,.012)
    standby=setTimeout(()=>{
      if(!dead&&(paused||muted))ctx.suspend().catch(()=>{})
    },100)
  }
  async function unlock(){
    if(dead||!destination)return false
    if(!ctx){
      try{ctx=new destination();build();started=true}
      catch{dispose();return false}
    }
    return levelOn()
  }
  function mute(value=true){
    muted=Boolean(value)
    if(muted)fade()
    else return levelOn()
  }
  function suspend(){paused=true;fade()}
  function resume(){paused=false;return levelOn()}
  function dispose(){
    if(dead)return
    dead=true
    clearTimeout(standby)
    for(const n of [...sources,...transient]){
      n.onended=null
      try{n.stop()}catch{}
      n.disconnect()
    }
    sources.length=0;transient.clear()
    master?.disconnect()
    if(ctx)ctx.close().catch(()=>{})
    ctx=sample=master=sky=events=wind=surf=jet=fire=whistle=wash=motor=null
    voices=[]
  }
  function stats(){
    return {available:!!destination,unlocked:started&&!dead,muted,suspended:paused,
      state:dead?'closed':ctx?.state??'idle',running:ctx?.state==='running',
      zone:active,voices:sources.length+transient.size,notes,bufferBytes:sample?sample.length*4:0}
  }
  return {unlock,update,mute,suspend,resume,dispose,stats}
}
