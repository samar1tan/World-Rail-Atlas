import {cellBounds} from './cell-bounds.js'
import {DB,intersect,decode,bnd,unpack} from './core.js'

const enabled=typeof location!=='undefined'&&location.protocol!=='file:'
const cache=new Map(),pending=new Map(),failed=new Map()
const cells=new Set()
let current=[],scheduled=0
const delay=ms=>new Promise(r=>setTimeout(r,ms))
export function localDrawReady(){return enabled}
function decodeCell([stations,groups]){
 const geometry=[]
 for(const [id,t] of stations)if(!DB.stops[id])DB.stops[id]=t
 for(const [tag,n,key,name,lines] of groups){
  if(n){DB.waynames??=[];DB.waynames[n]=name}
  for(const line of lines){
   const p=decode(line),b=bnd(p)
   geometry.push({tag,n,key,p,b})
  }
 }
 return {ids:stations.map(a=>a[0]),geometry}
}
async function fetchPart(index,map){
 try{
  const raw=await unpack('slices/g'+index)
  while(map.busy||map.orbit)await delay(86)
  if(!cells.has(index))return
  const data=decodeCell(raw)
  cache.set(index,data)
  for(const k of cache.keys())if(cache.size>14&&!cells.has(k))cache.delete(k)
  if(cells.has(index)){
   clearTimeout(scheduled)
   scheduled=setTimeout(()=>map.mark(),46)
  }
 }catch{
  failed.set(index,Date.now())
  if(cells.has(index))setTimeout(()=>map.mark(),12000)
 }finally{
  pending.delete(index)
  fetchWanted(map)
 }
}
function fetchWanted(map){
 if(map.busy||map.orbit)return
 for(const i of current){
  if(pending.size>=3)break
  if(cache.has(i)||pending.has(i)||Date.now()-(failed.get(i)||0)<11000)continue
  pending.set(i,true)
  fetchPart(i,map)
 }
}
export function visibleCells(map,show){
 if(!enabled)return null
 if(map.moving||!show||map.cam.s<99){
  cells.clear();current=[];return []
 }
 const box=map.view,order=[]
 for(const [i,b] of cellBounds.entries())if(intersect(b,box)){
  const dx=(b[0]+b[2])*.5-map.cam.x,dy=(b[1]+b[3])*.5-map.cam.y
  order.push([dx*dx+dy*dy,i])
 }
 cells.clear()
 current=order.length>13&&map.cam.s<170?[]:order.sort((a,b)=>a[0]-b[0]).map(r=>r[1])
 for(const i of current)cells.add(i)
 fetchWanted(map)
 return current.map(i=>cache.get(i)).filter(Boolean)
}
export function paintCells(map,loaded,mask,muted){
 if(!loaded?.length)return false
 const ctx=map.ctx,s=map.cam.s,view=map.view,lines=[new Path2D(),new Path2D(),new Path2D()]
 const ox=map.framebox.mx-map.cam.x*s,oy=map.framebox.my+map.cam.y*map.sy
 const interactive=s>230
 for(const cell of loaded){
  for(const part of cell.geometry){
   const {p,b,tag,n,key}=part
   if(!mask[tag]||!intersect(b,view))continue
   const path=lines[tag],hit=interactive&&n?[]:null
   for(let j=0;j<p.length;j++){
    const x=ox+p[j][0]*s,y=oy-p[j][1]*map.sy
    if(!j)path.moveTo(x,y)
    else path.lineTo(x,y)
    if(hit)hit.push([x,y])
   }
   if(hit)map.rails.push({key:'way',id:n,trackId:key,kind:tag,pix:hit,b:[ox+b[0]*s,oy-b[3]*map.sy,ox+b[2]*s,oy-b[1]*map.sy],geo:b,loc:p[p.length>>1]})
  }
 }
 const inks=[muted?'#49697d49':'#546d7f9e','#a150b9bb','#ab633dc9']
 for(let j=0;j<3;j++){
  ctx.strokeStyle=inks[j];ctx.lineWidth=(j?1.85:1)*Math.max(.74,Math.min(2.4,.81+s/1100))
  if(j===2)ctx.setLineDash([3.5,3])
  ctx.stroke(lines[j])
 }
 ctx.setLineDash([])
 return loaded.length===current.length
}
