// Native-size poses, no video upload. The DOM video, this transparent canvas
// and the foreground canvas share one 1672 × 941 design rectangle.
// Only current poses enter the GPU. The original sheet loader owns the images.
import {clip, wingTrails, salt} from './stage.mjs'

const W=1672,H=941,CELL=256,STRIDE=16,MAX=21
const mesh=`#version 300 es
precision highp float;
layout(location=0) in vec4 geometry;  // center, width, height
layout(location=1) in vec4 basis;     // cos, sin, facing sign, alpha
layout(location=2) in vec4 region;    // normalized texture rectangle
layout(location=3) in vec4 style;     // occlusion, shadow or halo, opacity, LOD
out vec2 uv;
out vec2 local;
flat out vec4 ink;
flat out float opacity;
void main(){
  vec2 corner=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
  local=corner-0.5;
  vec2 offset=local*geometry.zw*vec2(basis.z,1.);
  vec2 pos=geometry.xy+mat2(basis.x,basis.y,-basis.y,basis.x)*offset;
  gl_Position=vec4(pos*vec2(2./1672.,-2./941.)+vec2(-1.,1.),0.,1.);
  uv=region.xy+corner*region.zw;
  ink=style;
  opacity=basis.w;
}`
const pixels=`#version 300 es
precision highp float;
uniform sampler2D poses;
uniform sampler2D edge;
in vec2 uv;
in vec2 local;
flat in vec4 ink;
flat in float opacity;
out vec4 color;
void main(){
  float a=opacity;
  if(ink.x>0.5){
    a*=texelFetch(edge,ivec2(int(gl_FragCoord.x),940-int(gl_FragCoord.y)),0).r;
  }
  if(ink.y>0.5){
    float r=length(local)*2.;
    float strength=r<.4 ? 1.-r*(2./3.)/.4 : max(0.,1.-r)*(1./3.)/.6;
    vec3 rgb=ink.y>1.5 ? vec3(8.,214.,218.) : vec3(4.,1.,17.);
    color=vec4(rgb/255.,1.)*(a*ink.z*strength);
  }else{
    color=textureLod(poses,uv,ink.w)*a;
  }
}`

function surface(w,h,smooth=false){
  // A DOM 2D context keeps anti-aliased clip coverage on Chromium even
  // when a software OffscreenCanvas silently snaps the same path to bits.
  const c=(!smooth||typeof document==='undefined')&&typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
  if(c.width!==w)c.width=w
  if(c.height!==h)c.height=h
  const ctx=c.getContext('2d',{alpha:true,willReadFrequently:true})
  if(!ctx)throw Error('No staging context')
  ctx.imageSmoothingEnabled=smooth
  return ctx
}
// Bake the original curved bank and station silhouettes to one R8 channel.
// Left/right masks have disjoint support. Only the exact affected actors opt in.
function silhouette(z){
  const ctx=surface(W,H,true)
  if(z===12)clip(ctx,8,0,0,0)
  else{
    const id=z===10?2:z===11?6:12
    clip(ctx,id,0,0,1)
    clip(ctx,id,W,0,1)
  }
  ctx.fillRect(0,0,W,H)
  const rgba=ctx.getImageData(0,0,W,H).data
  ctx.canvas.width=0
  const mask=new Uint8Array(rgba.buffer,rgba.byteOffset,W*H)
  for(let i=0;i<mask.length;i++)mask[i]=rgba[i*4+3]
  return mask
}
function program(gl){
  const p=gl.createProgram()
  if(!p)throw Error('WebGL program allocation failed')
  function add(type,source){
    const s=gl.createShader(type)
    if(!s)throw Error('WebGL shader allocation failed')
    gl.shaderSource(s,source)
    gl.compileShader(s)
    gl.attachShader(p,s)
    gl.deleteShader(s)
  }
  try{
    add(gl.VERTEX_SHADER,mesh)
    add(gl.FRAGMENT_SHADER,pixels)
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'Shader linking failed')
    return p
  }catch(e){gl.deleteProgram(p);throw e}
}
// A six-level chain terminates at 8 × 8 per full 256 × 256 cell. Gutters
// remain outside the original artwork. Smaller scenes end the chain earlier.
function texture(gl,w,h,levels=1,mono=false){
  const n=gl.createTexture()
  if(!n)throw Error('Texture allocation failed')
  const T=gl.TEXTURE_2D
  gl.bindTexture(T,n)
  gl.texStorage2D(T,levels,mono?gl.R8:gl.RGBA8,w,h)
  gl.texParameteri(T,gl.TEXTURE_MAX_LEVEL,levels-1)
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,levels>1?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST)
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,levels>1?gl.LINEAR:gl.NEAREST)
  let bytes=0
  for(let i=0;i<levels;i++)bytes+=(w>>i)*(h>>i)*(mono?1:4)
  return {n,w,h,levels,bytes}
}
function stash(gl,w,h,levels){
  const c=surface(w,h,levels===1)
  return {...texture(gl,w,h,levels),c}
}
const layouts={
  10:[512,256,2],11:[1024,512,3],12:[1152,704,4],13:[768,256,6]
}
function wakeRect(frame,wing){
  let l=W,t=H,r=0,b=0
  function include(x,y,dx,dy){
    l=Math.min(x-dx,l);t=Math.min(y-dy,t)
    r=Math.max(x+dx,r);b=Math.max(y+dy,b)
  }
  if(wing){
    for(const line of frame.trails||[])for(const [x,y] of line)include(x,y,6,6)
  }else{
    if(!frame.wake)return null
    for(const row of frame.wake)for(const [x,y] of row)include(x-26.5,y+4.3,34,51)
    for(const [x,y,k] of frame.ripples){
      const u=k/163,d=23+302*u
      include(x+48*u,y-167*u,d+6,d*(.23+.35*u)+22)
    }
  }
  l=Math.max(0,Math.floor(l));t=Math.max(0,Math.floor(t))
  r=Math.min(W,Math.ceil(r));b=Math.min(H,Math.ceil(b))
  return l>=r||t>=b?null:[l,t,r-l,b-t]
}

export function gpuPass(canvas){
  let gl
  try{
    if(!canvas||canvas.width!==W||canvas.height!==H)return null
    gl=canvas.getContext('webgl2',{alpha:true,depth:false,stencil:false,antialias:false,
      premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'default'})
  }catch{return null}
  if(!gl||gl.isContextLost()||gl.getParameter(gl.MAX_TEXTURE_SIZE)<W)return null
  let software=false
  try{
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    if(ext)software=/swiftshader|llvmpipe|softpipe|software|lavapipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  }catch{}
  let p=null,buffer=null,vao=null,mask=null,sheet=null,wake=null,section=0
  let lost=false,closed=false,disabled=false,frames=0,lastDraws=0,lastPoses=0,peakBytes=0
  let losses=0,error='',instances=0
  const data=new Float32Array(STRIDE*(MAX+8))
  const T=gl.TEXTURE_2D,B=gl.ARRAY_BUFFER
  function setup(){
    p=program(gl)
    buffer=gl.createBuffer()
    vao=gl.createVertexArray()
    if(!vao||!buffer)throw Error('Instance buffer allocation failed')
    gl.useProgram(p)
    gl.uniform1i(gl.getUniformLocation(p,'poses'),0)
    gl.uniform1i(gl.getUniformLocation(p,'edge'),1)
    gl.bindVertexArray(vao)
    gl.bindBuffer(B,buffer)
    gl.bufferData(B,data.byteLength,gl.DYNAMIC_DRAW)
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,STRIDE*4,16*i)
      gl.vertexAttribDivisor(i,1)
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0,0,0,0)
    gl.viewport(0,0,W,H)
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL setup failed')
  }
  function textureBytes(){return (sheet?.bytes||0)+(wake?.bytes||0)+(mask?.bytes||0)}
  function prepare(z){
    if(section===z)return
    trim()
    gl.activeTexture(gl.TEXTURE1)
    mask=texture(gl,W,H,1,true)
    gl.texSubImage2D(T,0,0,0,W,H,gl.RED,gl.UNSIGNED_BYTE,silhouette(z))
    gl.activeTexture(gl.TEXTURE0)
    sheet=stash(gl,...layouts[z])
    if(z===13)wake=stash(gl,1024,768,1)
    peakBytes=Math.max(peakBytes,textureBytes())
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL sprite surfaces unavailable')
    section=z
  }
  function trim(){
    for(const m of [sheet,wake,mask]){
      if(!m)continue
      if(m.c)m.c.canvas.width=0
      if(!lost)gl.deleteTexture(m.n)
    }
    sheet=mask=wake=null
    section=instances=lastDraws=lastPoses=0
    if(!lost&&!closed)gl.clear(gl.COLOR_BUFFER_BIT)
  }
  function release(){
    trim()
    if(!lost){
      gl.useProgram(null);gl.bindVertexArray(null);gl.bindBuffer(B,null)
      if(vao)gl.deleteVertexArray(vao)
      if(buffer)gl.deleteBuffer(buffer)
      if(p)gl.deleteProgram(p)
    }
    p=vao=buffer=null
  }
  function failed(e){
    error=e?.message||String(e)
    disabled=true
    release()
    return false
  }
  function contextLost(event){
    event.preventDefault()
    lost=true;losses++
    release()
  }
  function contextRestored(){
    if(closed)return
    lost=false
    try{setup();disabled=false;error=''}catch(e){failed(e)}
  }
  function dispose(){
    if(closed)return
    canvas.removeEventListener('webglcontextlost',contextLost)
    canvas.removeEventListener('webglcontextrestored',contextRestored)
    release()
    closed=true
  }
  function healthy(){return !closed&&!disabled&&!lost&&!gl.isContextLost()}
  function stats(){
    return {healthy:healthy(),software,section,frames,poses:lastPoses,draws:lastDraws,
      textureBytes:textureBytes(),peakBytes,
      stagingBytes:4*((sheet?sheet.w*sheet.h:0)+(wake?wake.w*wake.h:0)),
      losses,error,disposed:closed}
  }
  function sprite(x,y,w,h,cs,sn,flip,a,u,v,du,dv,cut,kind,glow,lod){
    let i=instances++*STRIDE
    data[i++]=x;data[i++]=y;data[i++]=w;data[i++]=h
    data[i++]=cs;data[i++]=sn;data[i++]=flip;data[i++]=a
    data[i++]=u;data[i++]=v;data[i++]=du;data[i++]=dv
    data[i++]=cut;data[i++]=kind;data[i++]=glow;data[i]=lod
  }
  function flush(tex,w,h){
    if(!instances)return
    gl.bindTexture(T,tex.n)
    gl.texSubImage2D(T,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,tex.c.canvas)
    if(tex.levels>1)gl.generateMipmap(T)
    gl.bufferSubData(B,0,data,0,instances*STRIDE)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,instances)
    instances=0
    lastDraws++
  }
  // Preserve the exact ordering of the tiny trails, whale droplets and rings
  // below the animal bodies. Upload only their visible, integer-aligned crops.
  function underlay(frame,wing){
    const rect=wakeRect(frame,wing)
    if(!rect)return
    const [x,y,w,h]=rect
    if(w>wake.w||h>wake.h)throw Error('Wake bounds changed')
    const c=wake.c
    c.clearRect(0,0,w,h)
    c.save()
    c.translate(-x,-y)
    try{(wing?wingTrails:salt)(c,frame)}finally{c.restore()}
    sprite(x+w/2,y+h/2,w,h,1,0,1,1,0,0,w/wake.w,h/wake.h,0,0,0,0)
    flush(wake,w,h)
  }
  function draw(rearCtx,frame,pages,clips,z,state){
    if(!healthy())return false
    try{
      if(!frame||!pages||!clips||!layouts[z]||gl.drawingBufferWidth!==W||gl.drawingBufferHeight!==H){
        trim();return false
      }
      prepare(z)
      gl.clear(gl.COLOR_BUFFER_BIT)
      instances=lastDraws=lastPoses=0
      if(wake){underlay(frame,true);underlay(frame,false)}
      const c=sheet.c
      c.clearRect(0,0,sheet.w,sheet.h)
      let fish=0,wisps=0
      for(const [id,k,x,y,w,a,flip,alpha] of frame.actors){
        if(id===3||id===4||alpha<=0||x+w*.71<0||x-w*.71>W||y+w*.71<0||y-w*.71>H)continue
        const s=clips[id],src=pages[id][Math.floor(k/s.count)]
        if(!src){gl.clear(gl.COLOR_BUFFER_BIT);return false}
        if(s.w!==CELL||s.h!==CELL||s.z!==z)throw Error('Unexpected pose geometry')
        let dx=0,dy=0,sw=CELL,sh=CELL,ox=0,oy=0,cut=false
        if(z===12){
          // Exactly the verified transparent margins of the 9 cleaner fish
          // and 12 wisps. The compact sheet keeps all original alpha samples.
          if(id===8){
            dx=fish%5*224;dy=448+Math.floor(fish/5)*128;cut=fish++<5
            sw=224;sh=128;ox=16;oy=64
          }else{
            dx=wisps%6*192;dy=Math.floor(wisps++/6)*224
            sw=192;sh=224;ox=32;oy=16
          }
          const [l,t,r,b]=s.bounds
          if(l<ox||t<oy||r>=ox+sw||b>=oy+sh)throw Error('Atlas margins changed')
        }else{
          const cols=sheet.w/CELL
          dx=(lastPoses%cols)*CELL;dy=Math.floor(lastPoses/cols)*CELL
          cut=(id===2&&(x<500||x>1060))||((id===5||id===6)&&(x<400||x>1150))||
              ((id===12||id===13||id===15||id===16)&&(x<541||x>1000))
        }
        if(dx+sw>sheet.w||dy+sh>sheet.h)throw Error('Pose budget exceeded')
        c.drawImage(src,(k%s.count)*CELL+ox,oy,sw,sh,dx,dy,sw,sh)
        const cs=Math.cos(a),sn=Math.sin(a)
        if(id===0||id===1||id===5){
          const jelly=id===5,off=(jelly?-.17:.302)*w
          sprite(x-sn*off,y+cs*off,w*.76,w*.76*(jelly?1:.19),cs,sn,flip,alpha,0,0,0,0,
            cut,jelly?2:1,jelly?.18-.07*Math.cos(Math.PI*2*k/120):.83,0)
        }
        // The reference selects a lower mip once the projected cell rounds
        // down to that level's size. Use its half-pixel switch point.
        // Rounding to the next mip prematurely softens small fish and wisps.
        sprite(x,y,w*sw/CELL,w*sh/CELL,cs,sn,flip,alpha,
          dx/sheet.w,dy/sheet.h,sw/sheet.w,sh/sheet.h,cut,0,0,Math.max(0,Math.floor(Math.log2(CELL/Math.max(1,w-.5)))))
        lastPoses++
      }
      flush(sheet,sheet.w,sheet.h)
      frames++
      return !gl.isContextLost()
    }catch(e){return failed(e)}
  }
  try{setup()}catch{dispose();return null}
  canvas.addEventListener('webglcontextlost',contextLost)
  canvas.addEventListener('webglcontextrestored',contextRestored)
  return {draw,stats,trim,dispose,healthy}
}
