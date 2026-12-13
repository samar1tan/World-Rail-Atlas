import {DB,S,A,pull,loadStops,bnd,decode,normal,areaFor,cn,intersect,esc,act,icon,small,fmt} from './core.js'
export const hub={
 key:'ganzhou',name:'赣州铁路枢纽',code:'CN',alias:'赣州 赣州市 赣南 贛州 江西赣州 Ganzhou Ganzhouxi 赣州站 赣州西站 赣州铁路 赣州高铁 京九铁路 赣龙铁路 昌赣高铁 赣深高铁 长赣高铁',
 core:[15365,15282,15366,15408,15281,15437,15315],stops:[15365,15282,15366,15408,15281,15437,15315,15504,15313,15472,15473,15123,15789,15856,15653,15314,15308],
 tracks:[2544,2581,3525,3514,3390,3520],trips:[1538,1539],plan:13,
 info:'https://www.ganzhou.gov.cn/zfxxgk/c144058/202512/c8ab90509c9747e8a7029ad9b7db763e/files/9ffbd9b528304077bb245d9964a4c75b.pdf#page=62'
}
const historic={15316:'长赣高铁建设相关站点，客运开通以公告为准。',15366:'技术作业站。请区分赣州站、赣州西站与赣州东站。',15281:'货运相关站点。'}
export const stationTip=i=>historic[i]||''
export const kindName=['铁路','窄轨','停用线路']
export const alias={
 2544:['京港高铁','京港高速铁路 京港高铁 京九高铁 京港客专 京九客专 昌赣高铁 赣深高铁 昌赣客专 赣深客专'],
 2581:['京九铁路','京九线 北京九江九龙'],3525:['赣龙铁路','赣州 龙岩'],3514:['赣瑞龙铁路','赣州 瑞金 龙岩'],3390:['赣韶铁路','赣州 韶关'],3520:['兴泉铁路','兴国 泉州 宁都']
}
const colors=['#ef3e39','#206cc1','#008968','#863dc2','#d46814','#007f9d']
export const trackColor=t=>colors[hub.tracks.indexOf(t.id)]||['#206cc1','#834fbd','#a85b23'][t.tag]
export const track=()=>DB.tracks?.[S.track]
export const trainKey=k=>normal(k).replaceAll('贛','赣').replaceAll('臺','台').replaceAll('鐵','铁').replaceAll('線','线').replaceAll('廣','广').replaceAll('滬','沪')
export const stationTerm=q=>trainKey(q).replace(/(火车站|铁路车站|高铁站|铁路枢纽|车站|站|駅|市|station)$/u,'')||trainKey(q)
const canon=(n)=>n.replace('高速线','高铁').replace(/^(.*?)线$/,'$1铁路')
export const regionTracks=()=>hub.tracks.map(i=>DB.quickHub?.[i]||DB.tracks?.[i]).filter(Boolean)
export const inHub=s=>hub.stops.includes(s)||s===15316
export const span=s=>bnd(s.map(i=>DB.stops[i].slice(2,4)))
const add=(m,k,v)=>{if(m.has(k))m.get(k).push(v);else m.set(k,[v])}
export async function loadTracks(){
 if(DB.tracks)return DB.tracks
 if(!DB.networkIndex)DB.networkIndex=Promise.all([pull('trackindex'),pull('waynames'),pull('routestops'),loadStops()]).then(async ([rows,names,runs])=>{
  DB.waynames=names;DB.nearRail=new Map();DB.nearRoute=new Map();DB.byName=new Map()
  const built=new Array(rows.length)
  for(let id=0;id<rows.length;id++){
   const [n,tag,address,st]=rows[id]
   const name=alias[id]?.[0]||names[n],alt=alias[id]?.[1]||canon(name)
   const item={id,name,n,tag,address,st,index:trainKey([name,names[n],alt,kindName[tag]].join(' '))}
   for(const i of st)add(DB.nearRail,i,id)
   add(DB.byName,n,id);built[id]=item
   if(id%1200===1199)await(globalThis.scheduler?.yield?.()||new Promise(r=>setTimeout(r,0)))
  }
  DB.tracks=built
  runs.forEach((ids,i)=>{for(const id of ids)add(DB.nearRoute,id,i)})
  return DB.tracks
 }).catch(e=>{DB.networkIndex=null;throw e})
 return DB.networkIndex
}
async function loadShape(v){
 if(v.parts)return
 const parts=[]
 await Promise.all(v.address.map(async([pack,num])=>{
  const rows=await pull('rails'+pack),row=rows[num]
  if(!row||row[1]!==v.n||row[0]!==v.tag)throw Error('铁路区段索引不一致')
  DB.maps[pack]=rows
  if(!row.parts)row.parts=row[3].map(g=>{const p=decode(g);return {p,b:bnd(p)}})
  parts.push(...row.parts)
 }))
 v.parts=parts;v.b=bnd(parts.map(o=>o.b))
 const dx=v.b[2]-v.b[0],dy=v.b[3]-v.b[1],h=dx>dy
 v.sorted=[...v.st].sort((a,b)=>h?DB.stops[a][2]-DB.stops[b][2]:DB.stops[b][3]-DB.stops[a][3])
}
async function localHub(){
 if(DB.quickHub)return
 const [rows,local]=await pull('slices/hub')
 for(const [i,p] of local)if(!DB.stops[i])DB.stops[i]=p
 const list={}
 for(const [key,[n,tag,address,st,raw,lines]] of Object.entries(rows)){
  DB.waynames??=[];DB.waynames[n]=raw
  const id=+key,parts=lines.map(g=>{const p=decode(g);return {p,b:bnd(p)}})
  const name=alias[id]?.[0]||raw
  list[id]={id,n,tag,address,st,name,parts,b:bnd(parts.map(o=>o.b))}
 }
 DB.quickHub=list
}
export async function prepareTracks(next){
 if(next.hub&&location.protocol!=='file:'){
  Object.assign(next,areaFor(hub.code))
  try{await localHub();return}catch{}
 }
 await loadTracks()
 if(next.hub){
  Object.assign(next,areaFor(hub.code))
  await Promise.all(regionTracks().map(loadShape))
  return
 }
 if(next.track>=0){
  const t=DB.tracks[next.track]
  if(!t){next.track=-1;return}
  await loadShape(t)
  const cc=[...new Set(t.st.map(i=>DB.stops[i][1]))]
  if(cc.length===1)Object.assign(next,areaFor(cc[0]))
  if(!t.st.includes(next.origin))next.origin=-1
 }
}
export function associated(s,q){
 const routes=new Map(),tracks=new Map(),term=stationTerm(q)
 if(!DB.tracks||!DB.stopIndex||!term||term.length<2)return {routes,tracks}
 const exact=new Set(),specific=/(?:站|駅|station)$/.test(q)
 const focal=DB.cities.find(z=>trainKey(z.n)===term||trainKey(z.en)===term)
 for(let i=0;i<DB.stopIndex.length;i++){
  const n=DB.stops[i],v=DB.stopIndex[i]
  if(!v.includes(term))continue
  const a=trainKey(n[0]),b=trainKey(n[4]||'')
  const direct=term===a||term===b||stationTerm(n[0])===term
  if(specific&&!direct)continue
  if(!direct&&!a.startsWith(term)&&!b.startsWith(term))continue
  if(focal&&!specific&&n[1]!==focal.c)continue
  if(!direct&&/[\u4e00-\u9fff]/.test(term)&&!/[东西南北東西南北新站駅机场港城]/.test(a.slice(term.length,term.length+1)))continue
  if(s.code&&s.code!==n[1])continue
  if(direct)exact.add(i)
  for(const id of DB.nearRail.get(i)||[])if(!tracks.has(id)||direct)tracks.set(id,i)
  for(const id of DB.nearRoute.get(i)||[])if(!routes.has(id)||direct)routes.set(id,i)
 }
 if(!specific&&['赣州','江西赣州','赣南','ganzhou','赣州铁路','赣州高铁','赣州铁路枢纽'].includes(term)){
  for(const i of hub.tracks)if(!tracks.has(i))tracks.set(i,-1)
  for(const i of hub.trips)routes.set(i,15282)
 }
 return {routes,tracks,exact}
}
export const hubRow=()=>`<button class="directory hubEntry" ${act('hub')}><i class="routechip" style="--c:#155eb4">${icon('git-branch',20)}</i><span><b>赣州铁路枢纽</b><small>赣州站 · 赣州西 · 周边铁路与在建项目</small></span>${icon('chevron-right',17)}</button>`
export function railRow(t,i=-1){
 if(!t)return ''
 const p=DB.stops[i],n=DB.waynames[t.n],alt=t.name!==n?n:''
 const desc=p?p[0]+' 附近':alt||(t.st.length?cn(DB.stops[t.st[0]][1]):'线路底网')
 return `<button class="directory railitem" ${act('track',t.id,p?i:'')}><i class="routechip" style="--c:${trackColor(t)}">${icon('route',19)}</i><span><b>${esc(t.name)}</b><small>${esc(desc)} · ${kindName[t.tag]}区段</small></span>${icon('chevron-right',15)}</button>`
}
export async function warmStation(i,atlas){
 if(!DB.tracks||i<0)return
 await Promise.all((DB.nearRail.get(i)||[]).slice(0,10).map(id=>loadShape(DB.tracks[id])))
 if(S.stop===i)atlas.mark()
}
export function drawStationLines(atlas){
 const ids=DB.nearRail?.get(S.stop)||[]
 if(!ids.length)return false
 let count=0
 for(const id of ids){
  const t=DB.tracks[id]
  for(const o of t.parts||[])if(intersect(o.b,atlas.view)){
   atlas.drawPath(o.p,trackColor(t),3.4,'track',{id},t.tag===2?[7,5]:[],['#ffffffcc',2]);count++
  }
 }
 return !!count
}
export function drawTracks(atlas){
 const views=S.hub?regionTracks():[track()],ctx=atlas.ctx
 const chosen=S.hub?hub.stops:track().st
 const visible=views.map(t=>[t,t.parts.filter(z=>intersect(z.b,atlas.view))])
 ctx.save()
 const w=S.hub?small()?3.2:4:4.6
 for(const [t,list]of visible){
  const col=trackColor(t)
  const path=new Path2D()
  for(const o of list){
   for(let i=0;i<o.p.length;i++){
    const p=atlas.project(...o.p[i])
    if(!i)path.moveTo(...p);else path.lineTo(...p)
   }
  }
  ctx.strokeStyle='#ffffffea';ctx.lineWidth=w+2.7;ctx.stroke(path)
  ctx.strokeStyle=col;ctx.lineWidth=w
  if(t.tag===2)ctx.setLineDash([8,6])
  ctx.stroke(path);ctx.setLineDash([])
  if(S.hub)for(const o of list){
   const pix=o.p.map(p=>atlas.project(...p))
   atlas.paths.push({key:'track',id:t.id,pix,b:bnd(pix),path,w,style:col})
  }
 }
 ctx.restore()
 const used=[]
 for(const i of [...new Set([S.origin,...chosen])]){
  if(i<0)continue
  const a=DB.stops[i],p=atlas.project(a[2],a[3])
  const main=S.hub?[15365,15282].includes(i):i===S.origin
  if(!atlas.valid(p,2)||!main&&used.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<(small()?7:5)))continue
  const item={key:'stop',id:i}
  const ink=main?'#db3a36':S.hub?'#24415f':trackColor(track())
  atlas.dot(p,item,ink,main?6.3:S.hub?4.8:3.4,'white',main?3:1.7,main)
  used.push(p)
  if(A.settings.names||main)atlas.label(a[0],p,{item,size:main?15:small()?11.6:12.5,bold:main?780:650,ink:main?'#972620':'#24415f',gap:main?11:7,dir:i===15282?['l','t','b','r']:['r','l','t','b']})
 }
}
