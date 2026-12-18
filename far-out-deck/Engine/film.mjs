// Large hosted films are transported in pieces. The data handed to the
// browser decoder is the same MP4 byte sequence as the local edition.
import {parts} from './volumes.mjs'
const slots=new WeakMap()
export function releaseFilm(video){
  const old=slots.get(video)
  if(!old)return
  slots.delete(video)
  old.controller.abort()
  if(old.src)URL.revokeObjectURL(old.src)
}
export async function loadFilm(video,href,signal){
  releaseFilm(video)
  if(signal?.aborted)throw signal.reason
  const cut=Object.keys(parts).find(k=>href.pathname.endsWith('/'+k))
  if(!cut){video.src=href.href;return}
  const token={controller:new AbortController()}
  slots.set(video,token)
  const abort=()=>{if(slots.get(video)===token)releaseFilm(video)}
  signal?.addEventListener('abort',abort,{once:true})
  try{
    const groups=await Promise.all(parts[cut].map(async (size,i)=>{
      const part=await fetch(href.href+'.part'+i,{signal:token.controller.signal})
      if(!part.ok)throw new Error('Could not open '+cut+' ('+part.status+')')
      const bytes=await part.blob()
      if(bytes.size!==size)throw new Error('Incomplete media • '+cut)
      return bytes
    }))
    if(token.controller.signal.aborted||slots.get(video)!==token)throw new DOMException('Cancelled','AbortError')
    video.src=token.src=URL.createObjectURL(new Blob(groups,{type:'video/mp4'}))
  }finally{signal?.removeEventListener('abort',abort)}
}
