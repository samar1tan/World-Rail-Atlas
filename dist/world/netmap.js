import {translate} from './language.js'
const prepareBase=()=>{},drawTerrain=()=>[],markerAlong=()=>null
import {$,$$,clamp,esc,icon,fmt,reduced} from './core.js'
import {colors,tint,routeName,playColor,stationName,codeName} from './catalog.js'
const geo=false
const pi=Math.PI
const inside=(x,y,a)=>x>a[0]&&x<a[2]&&y>a[1]&&y<a[3]
const cross=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3]
const seg=(g,a,b)=>{
 const vx=b[0]-a[0],vy=b[1]-a[1],d=Math.min(Math.abs(vx),Math.abs(vy))
 if(d>3)g.lineTo(a[0]+Math.sign(vx)*d,a[1]+Math.sign(vy)*d)
 g.lineTo(b[0],b[1])
}
function path(g,pts){
 if(!pts.length)return
 g.beginPath()
 g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)seg(g,pts[i-1],pts[i])
}
function trackAt(a,b,v){
 const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.min(Math.abs(dx),Math.abs(dy)),d=Math.abs(Math.abs(dx)-Math.abs(dy))
 if(k<=3)return [a[0]+v*dx,a[1]+v*dy]
 const t=v*(k*Math.SQRT2+d),q=Math.min(k,t/Math.SQRT2),r=Math.max(0,t-k*Math.SQRT2)
 return [a[0]+Math.sign(dx)*q+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx)*r:0),a[1]+Math.sign(dy)*q+(Math.abs(dy)>Math.abs(dx)?Math.sign(dy)*r:0)]
}
function fitpoints(seq,base){
 if(!seq.length)return [[],false]
 const coords=seq.map(j=>base[j])
 const known=coords.map((p,i)=>p?i:-1).filter(i=>i>=0)
 const generic=known.length<2||!known.some(j=>Math.hypot(coords[j][0]-coords[known[0]][0],coords[j][1]-coords[known[0]][1])>.0001)
 if(generic)return [seq.map((v,i)=>[i,Math.sin(i*.9)*.5]),true]
 let a=-1
 for(const b of known.concat(coords.length)){
  if(b>a+1){
   const x=a<0?b:a,y=b>=coords.length?a:b
   let u=coords[x],v=coords[y]
   if(x===y){
    const other=coords[known[a<0?1:known.length-2]]
    const delta=Math.max(.0007,Math.hypot(other[0]-u[0],other[1]-u[1])*.57)
    if(a<0)u=[v[0]-delta*(b-a),v[1]]
    else v=[u[0]+delta*(b-a),u[1]]
   }
   for(let k=a+1;k<b;k++)coords[k]=[u[0]+(v[0]-u[0])*(k-a)/(b-a),u[1]+(v[1]-u[1])*(k-a)/(b-a)]
  }
  a=b
 }
 return [coords,false]
}
const disc=(g,x,y,r,c,edge,w)=>{
 g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()
 if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
}
const font=(g,size,w=600)=>g.font=w+' '+size+'px Inter,"PingFang SC","Microsoft YaHei",sans-serif'
function project(d){
 const good=d.s.filter(s=>Number.isFinite(s[6]))
 const mid=good.reduce((v,s)=>v+s[6],0)/Math.max(good.length,1)
 let width=geo?Math.max(.26,Math.cos(mid*pi/180)):1
 const q=d.s.map(p=>Number.isFinite(p[5])&&Number.isFinite(p[6])?[width*(geo&&d.cc==='RU'&&p[5]<-150?360+p[5]:p[5]),-p[6]]:null)
 const routes=d.l.map((l,i)=>({i,p:l[2].filter(j=>q[j]).map(j=>q[j])}))
 return {q,routes,aspect:width}
}
export class Network {
 constructor(action){
  this.f=$('#field');this.o=$('#over')
  this.g=this.f.getContext('2d');this.ctx=this.o.getContext('2d')
  this.action=action;this.pointers=new Map();this.listen()
  this.progress=0;this.w=this.h=0;this.coloring='lines';this.hover=null
  this.geographic=geo
  this.canMap=geo
  this.layers={relief:true,rivers:true,track:true,context:true,places:true,regions:true}
  this.reduce=reduced()
  this.resizer=new ResizeObserver(()=>this.resize())
  this.resizer.observe($('#fig'))
 }
 warm(code,train=false){if(this.geographic)prepareBase(this,code,train)}
 get geographicView(){return this.geographic&&!this.generic}
 set(d,v,retain=false){
  this.settle(false)
  this.ctx.clearRect(0,0,this.w,this.h)
  this.activeLegs=null;this.unplaced=null;this.pts=null;this.viewReady=false;this.hover=null
  if(this.anim)cancelAnimationFrame(this.anim)
  if(this.geographic)prepareBase(this,d.cc,v.train!=null)
  if(this.d!==d){
   this.d=d;Object.assign(this,project(d))
   this.opids=new Map(d.bs.map((s,i)=>[s,i]));this.rgids=new Map(d.gs.map((s,i)=>[s,i]))
  }
  this.v=v;this.seq=v.seq||[]
  ;[this.chosen,this.generic]=fitpoints(this.seq,this.q)
  this.color=v.ink||colors(0)
  this.progress=0;this.stop=null
  this.active=new Set(v.active)
  this.pins=new Set(v.stations)
  this.clearHint()
  this.resize(true,retain)
 }
 fit(){
  if(!this.d||!this.w||!this.h)return
  if(this.anim){cancelAnimationFrame(this.anim);this.anim=0}
  const {d,q,v}=this,trip=this.seq.length>0,pin=v.pin!=null?q[v.pin]:null
  let focus=trip?this.chosen:v.stations.map(i=>q[i]).filter(Boolean)
  if(!trip&&!pin&&!v.unbound){const inArea=v.stations.filter(i=>!d.s[i][8]).map(i=>q[i]).filter(Boolean);if(inArea.length>2)focus=inArea}
  if(pin){
   const near=focus.map(a=>[a,Math.hypot(a[0]-pin[0],a[1]-pin[1])]).sort((a,b)=>a[1]-b[1])
   const bound=v.neighbors?Math.max(.01,(near.at(-1)?.[1]||.1)*1.27):clamp((near[Math.min(11,near.length-1)]?.[1]||.45)*1.35,.04,geo?2:3)
   focus=[pin,[pin[0]-bound,pin[1]-bound*(v.neighbors?.92:.72)],[pin[0]+bound,pin[1]+bound*(v.neighbors?.92:.72)]]
  }
  if(!focus.length)focus=q.filter(Boolean)
  let a=Infinity,b=Infinity,c=-Infinity,e=-Infinity
  for(const [x,y] of focus){a=Math.min(x,a);b=Math.min(y,b);c=Math.max(x,c);e=Math.max(y,e)}
  this.side=this.w>780&&$('#sheet').offsetWidth?$('#sheet').offsetWidth+31:0
  const phone=this.phone=this.w<=780
  const top=phone?51:79
  const bot=trip?(phone?99:130):v.dock?(phone?102:135):(phone?41:66)
  const side=this.side
  this.mid=(this.w+side)*.5
  this.box={top,bot,side}
  const wide=this.w-side

  if(trip&&this.geographicView){
   const valid=this.seq.map(j=>q[j]).filter(Boolean)
   if(valid.length>1){
    a=Math.min(...valid.map(v=>v[0]));b=Math.min(...valid.map(v=>v[1]))
    c=Math.max(...valid.map(v=>v[0]));e=Math.max(...valid.map(v=>v[1]))
   }
  }
  if(v.target&&this.geographicView){
   const [l,t,r,s]=v.target
   a=l*this.aspect;c=r*this.aspect;b=-s;e=-t
  }
  const w=Math.max(80,wide-(phone?62:wide>990?171:142)),h=Math.max(65,this.h-top-bot)
  this.k=Math.min(w/Math.max(c-a,.0005),h/Math.max(e-b,.0005))
  this.base=this.k
  this.x=this.mid-(a+c)*.5*this.k-(phone?3:13)
  this.y=(top+this.h-bot)*.5-(b+e)*.5*this.k
  this.viewReady=false
  this.settle(false)
  this.request()
 }
 request(){
  if(!this.job)this.job=requestAnimationFrame(()=>{
   this.job=null
   if(this.moving&&this.frame){
    const [x,y,z]=this.frame,scale=this.k/z
    const dx=this.x-scale*x,dy=this.y-scale*y
    if(scale>.75&&scale<2.2&&Math.abs(dx+this.mid*(scale-1))<this.w*.62&&Math.abs(dy+.5*this.h*(scale-1))<this.h*.7){
     this.f.style.transform='matrix('+scale+',0,0,'+scale+','+dx+','+dy+')'
     this.overlay()
     return
    }
   }
   this.f.style.transform=''
   this.draw()
   this.frame=[this.x,this.y,this.k];this.viewReady=true
  })
 }
 gesture(){
  if(!this.d||!this.viewReady)return
  this.moving=true
  $('#fig').classList.add('fastpan')
  clearTimeout(this.timer)
  this.timer=setTimeout(()=>this.settle(),117)
 }
 settle(redraw=true){
  clearTimeout(this.timer);this.moving=false;this.frame=null
  this.f.style.transform=''
  $('#fig').classList.remove('fastpan')
  if(redraw)this.request()
 }
 resize(force=false,retain=false){
  const b=$('#fig').getBoundingClientRect(),dpi=Math.min(devicePixelRatio||1,2.25)
  if(!force&&b.width===this.w&&b.height===this.h&&this.dpi===dpi)return
  const needsFit=!retain||b.width!==this.w||b.height!==this.h
  this.w=b.width;this.h=b.height;this.dpi=dpi
  for(const canvas of [this.f,this.o]){if(canvas.width!==Math.round(b.width*dpi))canvas.width=Math.round(b.width*dpi);if(canvas.height!==Math.round(b.height*dpi))canvas.height=Math.round(b.height*dpi)}
  for(const g of [this.g,this.ctx])g.setTransform(dpi,0,0,dpi,0,0)
  if(needsFit)this.fit();else this.request()
 }
 xy(p){return [p[0]*this.k+this.x,p[1]*this.k+this.y]}
 zoom(delta,cx=this.mid||this.w/2,cy=this.h/2){
  if(!this.d)return
  if(this.anim){cancelAnimationFrame(this.anim);this.anim=0}
  this.gesture()
  const next=this.geographicView?Math.max(1.2,Math.min(52000,this.k*delta)):this.k*delta
  let k=clamp(next,this.base*.33,Math.max(this.base,this.base*1400))
  this.x=cx-(cx-this.x)*k/this.k;this.y=cy-(cy-this.y)*k/this.k;this.k=k
  this.clearHint();this.request()
 }
 visible(i){const a=this.q[i];return a&&inside(...this.xy(a),[this.side+48,58,this.w-55,this.h-(this.seq.length?98:42)])}
 focusPoint(p,k){
  if(!p)return
  const nx=this.mid-p[0]*k,ny=(this.h-(this.seq.length?50:5))*.5-p[1]*k
  if(this.anim)cancelAnimationFrame(this.anim)
  const ox=this.x,oy=this.y,old=this.k
  const now=performance.now()
  const go=t=>{
   if(!this.reduce)this.gesture()
   const q=this.reduce?1:1-Math.pow(1-clamp((t-now)/380,0,1),3)
   this.x=ox+(nx-ox)*q;this.y=oy+(ny-oy)*q;this.k=old+(k-old)*q
   this.request()
   this.anim=q<1?requestAnimationFrame(go):0
  }
  go(now)
 }
 focus(i){if(this.chosen?.[i])this.focusPoint(this.chosen[i],Math.max(this.base*1.4,this.k))}
 lineColor(i){
  if(this.v.mix)return this.v.mix.colors[this.v.mix.line[i]]
  const l=this.d.l[i],b=l[7]||this.d.s[l[2][0]]?.[3],r=this.d.s[l[2][0]]?.[4]
  if(this.coloring==='op')return b?tint[this.opids.get(b)%tint.length]||'#7587a0':'#99a6b1'
  if(this.coloring==='reg')return r?tint[this.rgids.get(r)%tint.length]:'#99a6b1'
  return colors(l[1])
 }
 draw(){
  if(!this.d||!this.k)return
  const {g,d,w,h,v,q,seq}=this,phone=this.phone,trip=seq.length>0,rich=this.k>this.base*2.5
  const xl=phone?11:13,bound=[-22,-22,w+22,h+22]
  const grids=[]
  const hit=[],segs=[]
  g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round'
  const physical=this.geographicView
  if(physical){
   const list=drawTerrain(this)
   for(const elem of list)segs.push(elem)
  }else{
   const cue=$('#nbquality')
   const caption=this.geographic&&this.generic?'位置不足 · 改用站序图':'站序示意'
   if(cue&&cue.dataset.text!==caption){cue.textContent=caption;cue.dataset.text=caption}
   if($('#netscale'))$('#netscale').style.width=''
   this.activeLegs=null;this.unplaced=null
  const cell=phone?21:27
  g.fillStyle='#a1bbcc58'
  for(let x=this.x%cell;x<w;x+=cell)for(let y=this.y%cell;y<h;y+=cell)g.fillRect(Math.round(x),Math.round(y),1.35,1.35)
  const paths=[]
  const basewidth=clamp((phone?1.25:1.85)+Math.log2(this.k/this.base)*.4,1.15,3.35)
  if(!this.generic){
   for(const {i,p} of this.routes){
    if(p.length<2)continue
    const points=p.map(t=>this.xy(t))
    if(!points.some(x=>inside(...x,bound))&&points.every(p=>p[0]<0||p[1]<0||p[0]>w||p[1]>h)&&
     (points.every(t=>t[0]<0)||points.every(t=>t[1]<0)||points.every(t=>t[0]>w)||points.every(t=>t[1]>h)))continue
    if(!trip&&this.active.has(i)){paths.push({i,points});continue}
    if(v.home||!this.layers.track)continue
    g.strokeStyle=trip?'#d9e3ea':'#d3e0e9';g.globalAlpha=trip?.65:.78;g.lineWidth=basewidth*.68
    path(g,points);g.stroke()
   }
   paths.sort((a,b)=>d.l[b.i][1]-d.l[a.i][1])
   g.globalAlpha=paths.length>400?.6:.86
   for(const {i,points} of paths){
    const cls=d.l[i][1],axis=this.coloring
    const split=axis==='reg'||axis==='op'&&d.cn
    g.strokeStyle=this.lineColor(i);g.lineWidth=basewidth*(cls===0?1.52:cls===3?.68:1)
    if(!split){path(g,points);g.stroke()}
    const seq0=split?d.l[i][2].filter(t=>q[t]):[]
    for(let k=1;k<points.length;k++){
     const a=points[k-1],b=points[k]
     if(split){
      const pos=d.s[seq0[k-1]],j=axis==='op'?this.opids.get(pos[3]):this.rgids.get(pos[4])
      g.strokeStyle=tint[j%tint.length]||'#99a6b1';path(g,[a,b]);g.stroke()
     }
     if(Math.max(a[0],b[0])<-9||Math.min(a[0],b[0])>w+9||Math.max(a[1],b[1])<-9||Math.min(a[1],b[1])>h+9)continue
     const dx=b[0]-a[0],dy=b[1]-a[1],z=Math.min(Math.abs(dx),Math.abs(dy))
     if(z>3){const c=[a[0]+Math.sign(dx)*z,a[1]+Math.sign(dy)*z];segs.push([a,c,i],[c,b,i])}
     else segs.push([a,b,i])
    }
   }
  }
  }
  g.globalAlpha=1
  if(v.project){
   const path=physical?v.project.map(([lon,lat])=>[lon*this.aspect,-lat]):v.stations.map(n=>q[n]).filter(Boolean)
   const plan=new Path2D()
   for(const [ix,p] of path.entries()){
    const [x,y]=this.xy(p)
    if(ix===0)plan.moveTo(x,y);else plan.lineTo(x,y)
   }
   g.strokeStyle='#ffffff';g.lineWidth=7;g.stroke(plan)
   g.strokeStyle='#d96f26';g.lineWidth=4.2;g.setLineDash([8,6]);g.stroke(plan);g.setLineDash([])
  }
  const pts=this.pts=this.chosen.map(p=>this.xy(p))
  if(trip&&!physical){
   path(g,pts);g.lineWidth=phone?6.6:9;g.strokeStyle='#fff';g.stroke()
   g.lineWidth=phone?3.8:5.1;g.strokeStyle=this.color;g.stroke()
  }
  let taken=0
  const grp=[],todo=[],crowd=new Set(),grain=phone?10:12
  function add(j,p,i=-1,rank=0){
   if(!inside(...p,bound)||p[0]<this.side-10)return

   if(this.unplaced?.has(i)&&(i===0||i===seq.length-1||!q[seq.slice(i+1).find(j=>q[j])]||!q[seq.slice(0,i).find(j=>q[j])]))return
   const [x,y]=p,s=d.s[j],choose=v.pin===j||trip&&(i===0||i===seq.length-1),station=translate(stationName(s))
   const imp=rank<(phone?7:15)
   const high=choose||trip||rich||imp
   const r=choose?6.3:trip?4.3:high?3.4:1.75
   let line=trip?this.color:'#386282'
   if(!trip&&this.coloring!=='lines'){
    const u=this.coloring==='reg'?this.rgids.get(s[4]):this.opids.get(s[3])
    line=tint[u%tint.length]||line
   }
   if(!trip&&v.mix)line=v.mix.colors[v.mix.station[j]]
   const cellX=Math.round(x/grain),cellY=Math.round(y/grain),mark=cellX+32768*cellY
   if(!trip&&!choose&&crowd.has(mark))return
   if(!trip)crowd.add(mark)
   if(!trip&&!high&&grp.length>=(phone?76:180)&&!rich)return
   if(!trip)grp.push(p)
   if(!this.layers.places&&!choose)return
   if(!trip&&!v.leaders&&this.panelPins&&this.k<=this.base*1.7&&rank>(phone?10:32))return
   if(choose)disc(g,x,y,r+7,line+'23')
   const estimated=this.unplaced?.has(i)
   if(estimated)g.setLineDash([2.8,2])
   disc(g,x,y,r,choose?line:'#fff',choose?'white':line,choose?2.6:trip?2:1.55)
   if(estimated)g.setLineDash([])
   const label=station.length>(phone?16:28)?station.slice(0,phone?14:26)+'…':station
   hit.push({x,y,r,j,i,n:station})
   if(this.landmarks?.has(j))return
   if(!choose&&!v.leaders&&this.panelPins&&this.k<=this.base*1.7&&rank>(phone?5:14))return
   const limit=phone?Math.max(6,Math.floor(w*h/10300)):clamp(Math.round((w-this.side)*h/24300),14,46)
   if(!choose&&taken>=limit*(trip||rich?1.38:1))return
   if(!high&&grp.length>(phone?38:114))return
   const fw=choose?740:imp||trip?660:540,size=xl+(choose?2:imp?1:0)
   font(g,size,fw)
   const tw=Math.ceil(g.measureText(label).width)+14,th=size+10
   const gap=trip&&choose?19:r+3
   const opts=[[gap,-th/2],[-gap-tw,-th/2],[-tw/2,-th-gap],[-tw/2,gap],[gap,-th-gap],[gap,gap],[-tw-gap,gap],[-tw-gap,-th-gap]]
   for(const [xx,yy] of opts){
    const a=x+xx,b=y+yy
    if(a<Math.max(5,this.side)||b<4||a+tw>w-3||b+th>h-3)continue
    const dx=trip?2:phone?5:9,dy=trip?1:phone?3:5
    const box=[a-dx,b-dy,a+tw+dx,b+th+dy]
    if(grids.some(t=>cross(t,box)))continue
    grids.push(box);hit.at(-1).box=box
    todo.push({j,x,y,a,b,tw,th,label,size,fw,line,choose,high});taken++;break
   }
   grids.push([x-r-1,y-r-1,x+r+1,y+r+1])
  }
  const enqueue=add.bind(this)
  const anchor=this.f.getBoundingClientRect()
  const nodes=$$('#legendbox,#viewmode,#zoomers,#player,#eraBar,#credit,#netscale,#projection,#nbtrail,#mapStyle,#callouts>button,#spotcard')
  this.panelPins=!!$('#callouts button')&&this.layers.regions
  this.onpaint?.()
  for(const el of nodes){
   if(el.hidden||!el.offsetHeight)continue
   const pos=el.getBoundingClientRect()
   grids.push([pos.left-anchor.left-4,pos.top-anchor.top-4,pos.right-anchor.left+4,pos.bottom-anchor.top+4])
  }
  if(trip){
   const start=physical?seq.findIndex(j=>q[j]):0,end=physical&&Array.prototype.findLastIndex?seq.findLastIndex(j=>q[j]):seq.length-1
   const order=[start,end].filter(j=>j>=0),gap=Math.max(1,Math.floor(seq.length/(phone?5:10)))
   for(let i=gap;i<seq.length-1;i+=gap)order.push(i)
   for(let i=1;i<seq.length-1;i++)if(!order.includes(i))order.push(i)
   for(const i of order)enqueue(seq[i],pts[i],i,i)
  }else{
   let rank=0
   if(v.pin!=null&&q[v.pin])enqueue(v.pin,this.xy(q[v.pin]),-1,-1)
   const order=v.preferred|| (v.mix&&!v.mix.localGroup?[...d.priority.filter(j=>v.mix.station[j]===3),...d.priority.filter(j=>v.mix.station[j]!==3)]:d.priority)
  for(const j of order)if(j!==v.pin&&q[j]&&this.pins.has(j)){
    const p=this.xy(q[j]);if(inside(...p,bound))enqueue(j,p,-1,rank++)
   }
  }
  for(const {a,b,tw,th,label,fw,line,choose,size,high} of todo){
   g.beginPath();g.roundRect(a,b,tw,th,choose?7:5);g.fillStyle=choose?line:high?'#ffffffee':'#f6fafcdb';g.fill()
   if(choose){g.strokeStyle='#fff';g.lineWidth=1.4;g.stroke()}
   g.textBaseline='middle';font(g,size,fw);g.fillStyle=choose?'white':'#233e56';g.fillText(label,a+7,b+th*.51)
  }
  this.hit=hit;this.segs=segs
  this.overlay()
 }
 overlay(){
  const g=this.ctx
  g.clearRect(0,0,this.w,this.h)
  if(this.hover?.j!=null&&!this.moving)disc(g,this.hover.x,this.hover.y,8,'#2965af33','#22598a',2.3)
  if(!this.pts?.length)return
  const ix=Math.max(0,Math.min(this.pts.length-2,Math.floor(this.progress))),end=this.pts[ix+1]||this.pts[ix]
  const marker=markerAlong(this,ix,this.progress-ix)
  let [x,y]=marker||trackAt(this.pts[ix],end,this.progress-ix)
  if(!marker&&this.moving&&this.frame){
   const [ox,oy,zoom]=this.frame
   x=(x-ox)*this.k/zoom+this.x;y=(y-oy)*this.k/zoom+this.y
  }
  this.stop=[x,y]
  g.save();g.translate(x,y)
  disc(g,0,0,19,this.color+'28')
  disc(g,0,0,13,this.color,'#fff',2.5)
  g.lineWidth=1.5;g.strokeStyle=g.fillStyle='#fff';g.beginPath();g.roundRect(-5.5,-7,11,12,3);g.stroke()
  g.fillRect(-3.5,-4.5,7,4)
  disc(g,-2.7,2.4,1,'#fff');disc(g,2.7,2.4,1,'#fff')
  g.beginPath();g.moveTo(-2.8,5);g.lineTo(-5.6,7.5);g.moveTo(2.8,5);g.lineTo(5.6,7.5);g.stroke()
  g.restore()
 }
 setProgress(p,follow=false){
  this.progress=p;this.overlay()
  if(follow&&this.stop&&!inside(...this.stop,[this.side+45,70,this.w-64,this.h-125]))this.focusPoint(this.chosen[Math.round(p)],this.k)
 }
 locate(x,y){
  let best=null,dist=this.w<600?22:14
  for(const h of this.hit||[]){
   const r=Math.hypot(h.x-x,h.y-y)
   if(r<dist){best=h;dist=r}
  }
  if(best&&dist<8)return best
  for(const h of this.hit||[])if(h.box&&inside(x,y,h.box))return h
  if(best)return best
  dist=7
  for(const [a,b,i] of this.segs||[]){
   const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1),r=Math.hypot(a[0]+t*dx-x,a[1]+t*dy-y)
   if(r<dist){best={x,y,line:i,n:routeName(this.d.l[i])};dist=r}
  }
  return best
 }
 clearHint(){this.hover=null;$('#floatlabel').hidden=true;this.f.style.cursor=''}
 listen(){
  const el=this.f,m=this.pointers,pos=e=>{const r=$('#fig').getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  const pair=()=>{const [a,b]=[...m.values()];return [Math.hypot(b[0]-a[0],b[1]-a[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]}
  el.onpointerdown=e=>{
   if(e.button!==0||!this.d)return
   if(this.moving||!this.viewReady){
    this.settle(false);this.draw();this.frame=[this.x,this.y,this.k];this.viewReady=true
   }
   if(this.anim)cancelAnimationFrame(this.anim)
   this.clearHint();this.overlay();this.moved=m.size>0;this.start=pos(e)
   m.set(e.pointerId,this.start);el.setPointerCapture(e.pointerId)
   el.style.cursor='grabbing'
  }
  el.onpointermove=e=>{
   if(!this.d)return
   const [x,y]=pos(e)
   if(m.has(e.pointerId)){
    const a=m.get(e.pointerId),pair0=m.size===2?pair():null
    if(!this.moved&&Math.hypot(x-this.start[0],y-this.start[1])<4)return
    this.moved=true;this.gesture();m.set(e.pointerId,[x,y])
    if(pair0){
     const [d,u,v]=pair();this.zoom(d/(pair0[0]||1),pair0[1],pair0[2])
     this.x+=u-pair0[1];this.y+=v-pair0[2]
    }else{this.x+=x-a[0];this.y+=y-a[1]}
    this.request();return
   }
   if(e.pointerType!=='mouse'||this.moving||!this.viewReady)return
   const h=this.locate(x,y),tip=$('#floatlabel')
   if(!h){if(this.hover){this.clearHint();this.overlay()}return}
   this.hover=h;this.overlay();el.style.cursor='pointer'
   if(tip.dataset.last!==h.n){tip.textContent=h.n;tip.dataset.last=h.n}
   tip.hidden=false
   tip.style.left=Math.max(5,Math.min(x+14,this.w-tip.offsetWidth-5))+'px';tip.style.top=Math.max(5,y-48)+'px'
  }
  el.onpointerup=e=>{
   if(!m.has(e.pointerId))return
   const h=!this.moved&&m.size===1?this.locate(...pos(e)):null
   m.delete(e.pointerId);el.style.cursor=''
   if(h)this.action(h.j!=null?'s':'l',h.j??h.line)
  }
  el.onpointercancel=e=>{m.delete(e.pointerId);this.moved=true;if(!m.size)this.settle()}
  el.onpointerleave=()=>{this.clearHint();this.overlay()}
  $('#fig').addEventListener('wheel',e=>{if(e.target.closest('#mapStyle,[type=range]'))return;e.preventDefault();this.zoom(Math.exp(-clamp(e.deltaY,-160,160)*.0027),...pos(e))},{passive:false})
  el.ondblclick=e=>this.zoom(1.7,...pos(e))
  el.onkeydown=e=>{
   const k=e.key
   if(k==='+'||k==='=')this.zoom(1.5)
   else if(k==='-')this.zoom(.67)
   else if(k==='0')this.fit()
   else if(k===' ')this.action('play')
   else if(k.startsWith('Arrow')){this.gesture();this.x+=k==='ArrowLeft'?65:k==='ArrowRight'?-65:0;this.y+=k==='ArrowUp'?65:k==='ArrowDown'?-65:0;this.request()}
   else return
   e.preventDefault()
  }
 }
}
