import {pull,decode,bnd,intersect,clamp} from './core.js'
import {visibleCells,paintCells} from './stream.js'
import {colors,tint} from './catalog.js'

// Coordinates are deliberately kept separate from the topology used by the stop diagrams.
const overview=new Map(), images=new Map(), pending=new Set(), failed=new Map()
function use(name,m,reader=v=>v){
 if(overview.has(name))return overview.get(name)
 if(pending.has(name)||Date.now()-(failed.get(name)||0)<14000)return
 pending.add(name)
 pull(name).then(reader).then(v=>{overview.set(name,v);m.request()})
 .catch(()=>{failed.set(name,Date.now());setTimeout(()=>m.request(),15000)})
 .finally(()=>pending.delete(name))
}
function texture(name,m){
 if(!images.has(name)){
  images.set(name,null)
  const src='./world/'+name+'.webp'
  const fallback=()=>{
   const p=new Image();p.decoding='async'
   p.onload=()=>{images.set(name,p);m.request()}
   p.addEventListener('error',()=>setTimeout(()=>{images.delete(name);m.request()},16000))
   p.src=src
  }
  if(location.protocol==='file:'||!globalThis.createImageBitmap)fallback()
  else fetch(src).then(response=>response.blob()).then(blob=>createImageBitmap(blob)).then(image=>{
   images.set(name,image);m.request()
  }).catch(fallback)
 }
 const p=images.get(name)
 return p||null
}
const yieldFrame=()=>globalThis.scheduler?.yield?.()||new Promise(res=>setTimeout(res,0))
async function vectors(raw){
 const fields=[Object.values(raw.p).flat(),raw.l,raw.w],data=[]
 let budget=0
 for(let k=0;k<3;k++){
  const paths=[]
  for(const code of fields[k]){
   const p=decode(code),line=new Path2D()
   if(!p.length)continue
   line.moveTo(p[0][0],-p[0][1])
   for(let j=1;j<p.length;j++)line.lineTo(p[j][0],-p[j][1])
   if(k!==2)line.closePath()
   paths.push({b:bnd(p),line})
   budget+=code.length
   if(budget>91000){await yieldFrame();budget=0}
  }
  data.push(paths)
 }
 return data
}
export function prepareBase(map,code,train=false){
 use('land',map,vectors);texture('vista',map)
 if(code==='CN'){
  use('cr-lines',map)
  if(train)use('cr-rides',map)
 }
}
export function paintBase(m){
 const {g,w,h,k,x,y,aspect}=m
 const s=k*aspect
 const box=[-x/s,(y-h)/k,(w-x)/s,y/k]
 const world=use('land',m,vectors)
 const earth=s>53&&!m.moving?use('shores',m,vectors)||world:world
 const gradient=g.createLinearGradient(0,0,w*.28,h)
 gradient.addColorStop(0,'#b4d7e8');gradient.addColorStop(.65,'#cfe9f2');gradient.addColorStop(1,'#b5d8e8')
 g.fillStyle=earth?gradient:'#e7f0ee';g.fillRect(0,0,w,h)
 const relief=m.layers.relief&&!m.moving&&(s>12&&texture('relief',m)||texture('vista',m))
 const mesh=m.layers.track&&s<=57&&!m.moving&&texture('mesh0',m)
 const drawImage=(img,alpha)=>{
  if(!img)return
  g.globalAlpha=alpha
  const l=clamp(box[0],-180,180),r=clamp(box[2],-180,180),t=clamp(box[3],-85,85),b=clamp(box[1],-85,85)
  if(r>l&&t>b)g.drawImage(img,(l+180)*img.width/360,(85-t)*img.height/170,(r-l)*img.width/360,(t-b)*img.height/170,l,-t,r-l,t-b)
  g.globalAlpha=1
 }
 const bands=m.d.cc==='RU'||box[2]>180?[0,360]:box[0]<-180?[-360,0]:[0]
 for(const delta of bands){
  g.save();g.translate(x+delta*s,y);g.scale(s,k)
  const local=[box[0]-delta,box[1],box[2]-delta,box[3]]
  if(earth){
   const [land,lakes,rivers]=earth.map(group=>{
    const path=new Path2D()
    for(const item of group)if(intersect(item.b,local))path.addPath(item.line)
    return path
   })
   g.fillStyle='#f6f5ec';g.strokeStyle='#61aac54f';g.lineWidth=4/k;g.stroke(land);g.fill(land,'evenodd')
   if(relief&&!delta){
    g.save();g.clip(land,'evenodd')
    drawImage(relief,s>500?.18:s>95?.36:s>42?.51:.65)
    g.restore()
   }
   g.strokeStyle='#9cb4b5';g.lineWidth=.78/k;g.stroke(land)
   g.fillStyle='#bfdfeb';g.fill(lakes,'evenodd')
   if(m.layers.rivers){
    g.strokeStyle=s>120?'#85c2da':'#82bdd38c';g.lineWidth=(s>120?1.36:s>55?.97:.74)/k;g.stroke(rivers)
   }
  }
  if(!delta)drawImage(mesh,Math.max(.022,.18-s*.003))
  g.restore()
 }
 // Fine tracks share the world's bounded cell cache. Do not pull the global rail archive.
 const renderer=m.cellRenderer??={busy:false,mark:()=>m.request(),rails:[]}
 Object.assign(renderer,{ctx:g,cam:{s,x:-x/s,y:y/k},sy:k,view:box,framebox:{mx:0,my:0}})
 Object.assign(renderer,{busy:!!m.moving,moving:!!m.moving})
 const loaded=visibleCells(renderer,m.layers.track&&s>115)
 if(loaded?.length){renderer.rails=[];paintCells(renderer,loaded,[true,false,false],true)}
 const lat=clamp((y-h/2)/k,-82,82)*Math.PI/180
 const km=111.2*Math.cos(lat)/s,goal=km*(m.phone?52:82),unit=10**Math.floor(Math.log10(goal))
 const value=[5,2,1].find(n=>n*unit<=goal)*unit
 const scale=document.getElementById('netscale')
 if(scale&&value>0){
  scale.textContent=value<1?Math.round(value*1000)+' m':Math.round(value)+' km'
  scale.style.width=Math.round(value/km)+'px'
 }
 return !!earth
}

const project=(p,r)=>[p[0]*r,-p[1]]
function decodeLegs(d,packed,aspect){
 return packed.map((rows,i)=>{
  const segs=new Map()
  for(const [from,to,code,evidence]of rows){
   const p=decode(code).map(t=>project(t,aspect))
   if(p.length>=2)segs.set(from,{to,p,evidence})
  }
  return segs
 })
}
const linear=(p,t)=>{
 if(p.length<2)return p[0]
 const cum=p.cum??=[0]
 if(cum.length===1)for(let j=1;j<p.length;j++)cum.push(cum[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]))
 let z=clamp(t,0,1)*cum.at(-1),a=0,b=p.length-1
 while(b-a>1){const m=(a+b)>>1;if(cum[m]<z)a=m;else b=m}
 const f=(z-cum[a])/(cum[b]-cum[a]||1)
 return [p[a][0]+(p[b][0]-p[a][0])*f,p[a][1]+(p[b][1]-p[a][1])*f]
}
export function markerAlong(map,i,t){
 const r=map.activeLegs?.[i]
 if(!r)return null
 return map.xy(linear(r.p,r.a+(r.b-r.a)*t))
}
function drawPath(m,path,colour,width,broken=false,opacity=1){
 const g=m.g
 g.strokeStyle=colour;g.lineWidth=width;g.globalAlpha=opacity
 if(broken)g.setLineDash([Math.max(3,width*1.65),Math.max(3,width*.98)])
 g.stroke(path)
 if(broken)g.setLineDash([])
 g.globalAlpha=1
}
const pathView=(m,world,path,ix,hits)=>{
 let prev
 for(const p of world){
  const t=m.xy(p)
  if(!prev)path.moveTo(...t)
  else {
   path.lineTo(...t)
   if(hits&&Math.max(t[0],prev[0])>=-5&&Math.min(t[0],prev[0])<=m.w+5&&Math.max(t[1],prev[1])>=-5&&Math.min(t[1],prev[1])<=m.h+5)hits.push([prev,t,ix])
  }
  prev=t
 }
}
function drawLegs(m,info){
 const seenBg=new Set()
 const {d,v,k,seq,q,chosen}=m,trip=seq.length>0
 const hit=[],pending=new Map(),background=new Path2D()
 const base=clamp(1.42+Math.log2(k*m.aspect/15)*.30,1.10,3.15)*(m.phone?.82:1)
 const local=[(-m.x-32)/k,(-m.y-30)/k,(m.w-m.x+32)/k,(m.h-m.y+30)/k]
 const split=m.coloring==='reg'||m.coloring==='op'&&d.cn
 const compact=!trip&&k*m.aspect<45
 const hitKeys=new Set(),repeated=new Set()
 for(const route of info){
  const {i,b,legs}=route
  if(!intersect(b,local))continue
  const on=!trip&&m.active.has(i),cls=d.l[i][1]
  if(!on&&(!m.layers.track||m.v.home))continue
  if(!on&&!m.layers.context)continue
  if(on&&m.hiddenTypes?.has(cls))continue
  for(const leg of legs){
   if(!intersect(leg.b,local))continue
   if(!on){
    if(!seenBg.has(leg.token)){
     pathView(m,compact?leg.mini:leg.p,background,i);seenBg.add(leg.token)
    }
    continue
   }
   let ink=m.lineColor(i)
   if(split&&!v.mix){
    const pos=d.s[leg.from]
    const j=m.coloring==='op'?m.opids.get(pos[3]):m.rgids.get(pos[4])
    ink=tint[j%tint.length]||'#8b9eae'
   }
   const main=v.hero===i
   if(v.hero!=null&&!main)ink='#b3c2cb'
   const key=ink+cls+Number(leg.broken)+Number(main),unique=leg.token+key
   if(repeated.has(unique))continue
   repeated.add(unique)
   let pen=pending.get(key)
   if(!pen){
    pen={ink,cls,path:new Path2D(),dashes:leg.broken,main}
    pending.set(key,pen)
   }
   const first=!hitKeys.has(leg.token)
   pathView(m,compact?leg.mini:leg.p,pen.path,i,first?hit:null)
   if(first)hitKeys.add(leg.token)
  }
 }
 drawPath(m,background,'#8ea5b8',Math.max(1,base*.72),false,trip?.40:.36)
 for(const pen of Array.from(pending.values()).sort((a,b)=>Number(a.main)-Number(b.main)||b.cls-a.cls)){
  const {ink,cls,path,dashes,main}=pen
  const width=main?4.6:base*(cls===0?1.52:cls===3?.74:1)
  const alpha=main?1:pen.dashes?.72:cls===0?.97:.84
  if(main||cls===0&&!m.v.mix||m.active.size<4)drawPath(m,path,'#ffffff',width+1.95,dashes,.82)
  drawPath(m,path,ink,width,dashes,alpha)
 }
 return hit
}

function makeRoutes(m,packed){
 const {d,q,aspect}=m
 const byLine=packed&&decodeLegs(d,packed,aspect),memo=new Map()
 m.lineLegs=byLine
 return d.l.map((l,i)=>{
  const legs=[],seq=l[2],source=byLine?.[i]
  let j=-1
  let lo=1e8,top=1e8,hi=-1e8,bottom=-1e8
  for(let k=0;k<seq.length;k++){
   const id=seq[k],t=q[id]
   if(!t)continue
   if(j>=0){
    const u=seq[j],row=source?.get(j)
    const real=row?.to===k
    const token=real?'r'+i+'-'+j:Math.min(u,id)+'-'+Math.max(u,id)
    let leg=memo.get(token)
    if(!leg){
     const p=real?row.p:[q[u],t],mini=[p[0]]
     // Keep curves at overview scales while reducing subpixel vertices.
     for(let h=1;h<p.length-1;h++)if(Math.abs(mini.at(-1)[0]-p[h][0])+Math.abs(mini.at(-1)[1]-p[h][1])>.055)mini.push(p[h])
     mini.push(p.at(-1))
     const b=bnd(p)
     leg={p,b,mini,token,broken:d.cn&&!real,from:u}
     memo.set(token,leg)
    }
    if(leg.from!==u)leg={...leg,from:u}
    legs.push(leg)
    lo=Math.min(lo,leg.b[0]);top=Math.min(top,leg.b[1]);hi=Math.max(hi,leg.b[2]);bottom=Math.max(bottom,leg.b[3])
   }
   j=k
  }
  return {i,b:[lo,top,hi,bottom],legs}
 })
}
function currentTrip(m){
 const {d,v,chosen,q,seq,aspect}=m
 const legs=[],jump=[],missing=[],unplaced=new Set()
 const isTrain=v.train!=null
 const elevations=isTrain?null:d.l[v.line]?.[3]
 const tripData=isTrain&&d.cn?use('cr-rides',m):null
 const shapes=tripData?.rides?.[v.train]
 let prev=-1
 for(let k=0;k<seq.length;k++){
  if(!q[seq[k]]){unplaced.add(k);continue}
  if(prev<0){
   if(k>0)for(let h=0;h<k;h++)chosen[h]=chosen[k]
   prev=k;continue
  }
  const entry=m.lineLegs?.[v.line]?.get(prev)
  const ref=shapes?.[prev]
  let path
  if(entry?.to===k)path=entry.p
  else if(ref&&k===prev+1){
   const p=decode(tripData.legs[Math.abs(ref)-1]).map(u=>project(u,aspect))
   path=ref>0?p:p.reverse()
  }
  const gap=d.cn&&!path
  if(gap)missing.push(prev)
  if(!path)path=[chosen[prev],chosen[k]]
  const t1=elevations?.[prev],t2=elevations?.[k]
  const factor=j=>Number.isFinite(t1)&&Number.isFinite(t2)&&Number.isFinite(elevations?.[j])&&t2>t1?clamp((elevations[j]-t1)/(t2-t1),0,1):(j-prev)/(k-prev)
  for(let h=prev;h<k;h++){
   const a=factor(h),b=factor(h+1)
   jump[h]={p:path,a,b}
   if(h>prev)chosen[h]=linear(path,a)
  }
  legs.push({path,gap});prev=k
 }
 for(let h=prev+1;h<seq.length&&prev>=0;h++)chosen[h]=chosen[prev]
 const solid=new Path2D(),dashed=new Path2D()
 for(const {path,gap} of legs)pathView(m,path,gap?dashed:solid)
 const w=m.phone?3.9:4.9
 for(const [p,dash]of [[solid,false],[dashed,true]]){
  drawPath(m,p,'white',w+3.5,dash,.98)
  drawPath(m,p,m.color,w,dash)
 }
 m.activeLegs=jump
 m.unplaced=unplaced
 return {isTrain,waiting:d.cn&&!tripData&&isTrain&&!failed.has('cr-rides'),missing:missing.length,count:legs.length,hasEstimate:unplaced.size>0}
}
export function drawTerrain(m){
 paintBase(m)
 const source=m.d.cn&&use('cr-lines',m)
 if(m.pack!==source||m.savedBook!==m.d){
  m.pack=source;m.savedBook=m.d
  m.network=makeRoutes(m,source)
 }
 m.activeLegs=null;m.unplaced=null
 const hit=drawLegs(m,m.network)
 let caption=m.d.cn?'轨道参考 · 虚线为站间示意':'地理底图 · 站间示意'
 if(m.seq.length){
  const info=currentTrip(m)
  if(m.d.cn){
   if(info.waiting)caption='正在载入车次路径…'
   else if(info.missing===info.count)caption='停站顺序 · 虚线示意'
   else caption=(info.isTrain?'时刻资料路径':'轨道参考')+(info.missing?' · 虚线示意':'')+(info.hasEstimate?' · 空心虚圈为估位':'')
  }
 }else if(m.v.project)caption='在建 · 虚线为沿线地点示意'
 else if(m.d.cn&&!source)caption=failed.has('cr-lines')?'站间示意 · 轨道载入失败':'正在载入铁路走向…'
 const cue=document.getElementById('nbquality')
 if(cue&&cue.dataset.text!==caption){cue.textContent=caption;cue.dataset.text=caption}
 return hit
}
