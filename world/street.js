import {decodeTile} from '../tiles.js'
import {A,D,clamp,defer} from './core.js'
const geoY=y=>.5-Math.asinh(Math.tan(y*D))/(2*Math.PI)
const lat=y=>Math.atan(Math.sinh((.5-y)*2*Math.PI))/D
const palette=[
 ['landcover',k=>/grass|wood|forest|park|farmland/.test(k),'#e1ecd9',0],
 ['park',()=>true,'#d5e8cf',0],
 ['landuse',k=>/park|garden|cemetery|recreation|grass/.test(k),'#daead2',0],
 ['water',()=>true,'#aad8e9',0],
 ['waterway',()=>true,'#a9d5e7',1.45],
 ['transportation',k=>/minor|service|path|track|residential/.test(k),'#e0e0d5',.65],
 ['transportation',k=>/motorway|trunk|primary|secondary|tertiary/.test(k),'#d4d5cb',1.75],
 ['transportation',k=>/motorway|trunk|primary|secondary|tertiary/.test(k),'#fffdf7',.98],
 ['transportation',k=>/rail|transit/.test(k),'#b7c1bd',1.15]
]
function group(data,z){
 const layers=decodeTile(data)
 const list=palette.map(()=>[])
 for(const k of Object.keys(layers)){
  const p=palette.map((x,i)=>x[0]===k?i:-1).filter(x=>x>=0)
  if(!p.length)continue
  const l=layers[k]
  for(let j=0;j<l.length;j++){
   const f=l.feature(j)
   if(f.type===1)continue
   const code=f.properties.class||''
   if(k==='transportation'&&z<10&&/minor|service|path|track|residential/.test(code))continue
   const inks=p.filter(i=>palette[i][1](code))
   if(!inks.length)continue
   const g=f.loadGeometry()
   for(const i of inks)list[i].push({g,s:1/f.extent})
  }
 }
 return list
}
export class StreetLayer{
 constructor(paint){
  this.paint=paint;this.tiles=new Map();this.wait=0;this.todo=[];this.busy=false;this.url=''
 }
 async config(){
  if(this.busy||this.url||this.fail)return
  this.busy=true
  try{
   const r=await fetch('https://tiles.openfreemap.org/planet',{signal:AbortSignal.timeout(7000)})
   const v=(await r.json()).tiles[0]
   if(v.startsWith('https://tiles.openfreemap.org/')){this.url=v;this.paint()}
  }catch{this.fail=true}
  this.busy=false
 }
 next(){
  if(!this.url)return
  while(this.wait<5&&this.todo.length){
   const [z,x,y,key]=this.todo.shift()
   if(this.tiles.has(key))continue
   this.tiles.set(key,null);this.wait++
   const url=this.url.replace('{z}',z).replace('{x}',x).replace('{y}',y)
   fetch(url,{signal:AbortSignal.timeout(8500)}).then(r=>r.ok?r.arrayBuffer():null).then(raw=>{
    if(raw?.byteLength)this.tiles.set(key,group(raw,z))
   }).catch(()=>{}).finally(()=>{
    if(this.tiles.size>108)this.tiles.delete(this.tiles.keys().next().value)
    this.wait--;this.next();defer('street',this.paint,58)
   })
  }
 }
 draw(ctx,b,proj,s,moving){
  if(!A.settings.street||location.protocol==='file:'||s<190)return false
  if(!this.url){if(!moving)this.config();return false}
  const z=clamp(Math.round(Math.log2(s*360/440)),7,14),n=2**z
  let x1=clamp(Math.floor((b[0]+180)*n/360),0,n-1),y1=clamp(Math.floor(geoY(b[3])*n),0,n-1)
  let x2=clamp(Math.floor((b[2]+180)*n/360),0,n-1),y2=clamp(Math.floor(geoY(b[1])*n),0,n-1)
  let need=[],drawn=0
  if((x2-x1+1)*(y2-y1+1)>55)return false
  for(let i=x1;i<=x2;i++)for(let j=y1;j<=y2;j++){
   const key=[z,i,j].join('/')
   const p=this.tiles.get(key)
   if(!p){if(!this.tiles.has(key))need.push([z,i,j,key]);continue}
   const [x,y]=proj(i/n*360-180,lat(j/n)),[X,Y]=proj((i+1)/n*360-180,lat((j+1)/n))
   drawn++;ctx.save();ctx.beginPath();ctx.rect(x-.2,y-.2,X-x+.4,Y-y+.4);ctx.clip()
   for(let q=0;q<p.length;q++){
    const [,test,ink,w]=palette[q]
    if(!p[q].length)continue
    ctx.beginPath()
    for(const {g,s:f} of p[q]){
     for(const seg of g){
      for(let k=0;k<seg.length;k++){
       const a=x+(X-x)*f*seg[k].x,b=y+(Y-y)*f*seg[k].y
       if(!k)ctx.moveTo(a,b);else ctx.lineTo(a,b)
      }
      if(!w)ctx.closePath()
     }
    }
    if(!w){ctx.fillStyle=ink;ctx.fill('evenodd')}
    else{ctx.lineWidth=w*(z<10?.69:.95);ctx.strokeStyle=ink;ctx.stroke()}
   }
   ctx.restore()
  }
  if(!moving){
   this.todo=need.sort((a,b)=>Math.hypot(a[1]-n/2,a[2]-n/2)-Math.hypot(b[1]-n/2,b[2]-n/2))
   this.next()
  }
  return drawn>0
 }
}
