/** The same Blender camera path, for browsers without WebGL. Each sheet contains
 * six adjacent views. Keep only the current sheet and its neighbors decoded. */
import { toLegacy } from './chapters'

export async function createFilm(mount, getProgress, aborted) {
  const response=await fetch('/story/film/index.json')
  if(!response.ok||aborted())return null
  const {frames,width,height}=await response.json()
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  canvas.className='film-frame'
  const ctx=canvas.getContext('2d')
  if(!ctx||aborted())return null
  mount.appendChild(canvas)
  const sheets=new Map()
  let currentSheet=-1, target=0, lastPainted=-1, dead=false
  function paint() {
    const img=sheets.get(currentSheet)
    if(dead||aborted()||!img?.complete||!img.naturalWidth||target===lastPainted)return
    const cell=target%6
    ctx.clearRect(0,0,width,height)
    ctx.drawImage(img,(cell%3)*width,Math.floor(cell/3)*height,width,height,0,0,width,height)
    lastPainted=target;mount.parentElement.classList.add('has-world')
  }
  function request(i) {
    if(i<0||i>Math.floor(frames.at(-1)[1]/6)||sheets.has(i))return
    const img=new Image()
    sheets.set(i,img);img.onload=()=>{if(i===currentSheet)paint()}
    img.onerror=()=>{sheets.delete(i);if(i===currentSheet)mount.parentElement?.classList.remove('has-world')}
    img.src='/story/film/sheet-'+i+'.webp'
  }
  function draw(p) {
    const frame=toLegacy(p)*1000
    let lo=0,hi=frames.length-1
    while(lo<hi){const mid=(lo+hi+1)>>1;if(frames[mid][0]>frame)hi=mid-1;else lo=mid}
    if(lo+1<frames.length && frame-frames[lo][0]>frames[lo+1][0]-frame)lo++
    target=frames[lo][1]
    const next=Math.floor(target/6)
    if(next!==currentSheet){
      currentSheet=next
      for(const i of sheets.keys())if(Math.abs(i-next)>1)sheets.delete(i)
      request(next);request(next+1);request(next-1)
    }
    paint()
  }
  draw(getProgress())
  return {draw,dispose(){dead=true;sheets.clear();mount.parentElement?.classList.remove('has-world');canvas.remove()}}
}
