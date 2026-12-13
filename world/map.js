import {translate,english} from './language.js'
import {visibleCells,paintCells,localDrawReady} from './stream.js'
import {track,hub,span,drawTracks,drawStationLines} from './tracks.js'
import {refineAtlas,$,$$,A,S,DB,C,types,esc,small,reduced,clamp,fmt,cn,belongs,covers,act,opn,continent,icon,btn,decode,bnd,length,distance,intersect,inBox,decodeMap,decodeCoast,visible,color,selected,tr,tr2,town,urban,local,inEra,mActive,loadStops,areaList,pull,around,defer,asynccatch,D,EARTH} from './core.js'
import {plans,events} from './content.js'
import {Globe} from './globe.js'
import {StreetLayer} from './street.js'
const TAU=Math.PI*2,WHITE='#ffffff',INK='#1c334b',SEA='#c7e6ef',MUTE='#607987'
const heart=()=>!S.hub&&S.track<0&&S.a<0&&!S.c&&!S.op&&!S.versus&&S.r<0&&S.u<0&&S.stop<0&&S.plan<0
const curve=(t)=>t*t*(3-2*t)
const tween=(a,b,t)=>a*(1-t)+b*t
const em=(size,weight=600)=>weight+' '+size+'px Inter,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
const hit=(p,q,r)=>{let x=r[0]-q[0],y=r[1]-q[1],k=clamp(((p[0]-q[0])*x+(p[1]-q[1])*y)/(x*x+y*y||1),0,1);return Math.hypot(p[0]-q[0]-x*k,p[1]-q[1]-y*k)}
const inside=(x,y,p)=>{
 let w=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
  let a=p[i],b=p[j]
  if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])w=!w
 }
 return w
}
function circle(c,p,r,bg,ink,w=1.6){
 c.beginPath();c.arc(p[0],p[1],r,0,TAU);c.fillStyle=bg;c.fill()
 if(ink){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
}
export class Atlas{
 constructor(){
  this.canvas=$('#map');this.ctx=this.canvas.getContext('2d',{alpha:false})
  this.mc=$('#marker');this.pen=this.mc.getContext('2d')
  this.globe=new Globe();this.images={};this.view=null;this.raf=0;this.orbit=0;this.busy=false;this.active=0
  this.cam=null;this.mode='';this.pointers=new Map()
  this.street=new StreetLayer(()=>this.mark())
  this.bind()
  this.resize(true)
  if(A.settings.relief)this.image('vista')
  if(A.settings.mesh)this.image('mesh0')
  new ResizeObserver(()=>{if(this.width!==this.canvas.clientWidth||this.height!==this.canvas.clientHeight)this.resize()}).observe($('#earth'))
 }
 image(k){
  if(this.images[k])return
  const im=this.images[k]=new Image()
  im.onload=()=>{this.globe.invalid=true;this.mark()}
  im.decoding='async'
  im.addEventListener('error',()=>{this.imageRetries??={};if(!this.imageRetries[k]){this.imageRetries[k]=true;setTimeout(()=>{delete this.images[k];this.image(k)},790)}},{once:true})
  im.src='./world/'+k+'.webp'
 }
 mark(){
  if(this.raf)return
  this.raf=requestAnimationFrame(()=>{this.raf=0;this.paint()})
 }
 touch(){
  this.busy=true;$('#hint').hidden=true
  defer('settle',()=>{this.busy=false;this.mark()},164)
  this.mark()
 }
 frame(){
  let w=this.width,h=this.height,mob=small(),mini=A.down||A.hideUI
  const el=$('#panel'),top=A.hideUI?10:mob?47:64
  let l=mini||mob?(mob?12:30):Math.min(w*.46,el.offsetWidth+(w>1170?46:34))
  const rr=A.hideUI?12:mob?39:67
  const panelH=$('#panel').offsetHeight
  let bottom=A.hideUI?18:mob?(mini?38:Math.min(panelH,Math.max(130,h*.35)))+($('#dock').hidden?4:$('#dock').offsetHeight+13):($('#dock').hidden?40:$('#dock').offsetHeight+49)
  if(!mob&&h<700)bottom-=14
  let rh=Math.max(165,h-top-bottom)
  if(mob)rh=Math.min(h*.85,Math.max(h*.32,rh))
  const rw=w-l-rr
  const mx=l+rw/2, my=top+rh/2
  const lo=Math.min(rw/338,rh/175)
  this.framebox={w:rw,h:rh,mx,my,lo,l,r:w-rr,top,bottom}
  this.globe.viewport(this.framebox)
  return this.framebox
 }
 resize(initial=false){
  const w=this.width=this.canvas.clientWidth,h=this.height=this.canvas.clientHeight
  this.dpr=Math.min(window.devicePixelRatio||1,2.25)
  for(const [el,c] of [[this.canvas,this.ctx],[this.mc,this.pen]]){
   el.width=Math.round(w*this.dpr);el.height=Math.round(h*this.dpr)
   c.setTransform(this.dpr,0,0,this.dpr,0,0);c.lineJoin='round';c.lineCap='round'
  }
  this.frame()
  if(!initial)this.fit(false)
 }
 desired(bb,extra=1.15,max=36000){
  const f=this.framebox
  if(!bb||bb[0]>bb[2])return {x:9,y:13,s:f.lo}
  const [x1,y1,x2,y2]=bb,x=(x1+x2)/2,y=(y1+y2)/2
  const dy=Math.max(.0004,y2-y1),dx=Math.max(.0007,x2-x1)
  const wf=f.w/(dx*extra),hf=f.h*Math.max(.24,Math.cos(y*D))/(dy*extra)
  let s=Math.min(wf,hf,max)
  if(s<f.lo*3.3){
   const sc=clamp((3.3-s/f.lo)/2.1,0,1)
   s=Math.min(wf,hf/(1+(1.22*Math.cos(y*D)-1)*sc),max)
  }
  return {x,y,s:clamp(s,f.lo,38000)}
 }
 boundsFor(){
  if(S.hub)return span(hub.stops)
  if(track())return track().b
  if(tr())return tr2()?bnd([tr().bnd,tr2().bnd]):tr().bnd
  if(S.stop>=0){
   const v=DB.stops[S.stop]
   if(v)return [v[2]-.088,v[3]-.068,v[2]+.088,v[3]+.068]
  }
  if(town()){
   const v=town(),d=urban()
   if((local()||S.network)&&d){
    const spots=d.s.filter(p=>p[3].some(l=>mActive(l))).map(v=>v.slice(1,3))
    if(spots.length>=2)return bnd(spots)
    const sel=d.g.filter(a=>a.ls.some(l=>l[0]===S.line))
    if(sel.length)return bnd(sel.map(o=>o.b))
   }
   return v.focus||v.bnd
  }
  if(S.plan>=0)return bnd(plans[S.plan].pts)
  if(S.op){const rect=DB.routes.filter(t=>[S.op,S.op2].includes(t.o)).map(t=>t.bnd);if(rect.length)return bnd(rect)}
  if(S.versus&&S.c)return bnd([DB.co[S.c][5],DB.co[S.versus][5]])
  if(S.c)return DB.co[S.c][5]
  if(S.a>=0)return C[S.a][2]
  return null
 }
 fit(animated=true){
  this.frame()
  if(S.globe){this.globe.zoom=1;this.globe.viewport(this.framebox)}
  const bb=this.boundsFor()
  this.fly(this.desired(bb,bb?S.u>=0?1.14:S.plan>=0?1.48:tr()?1.25:S.c?1.11:1.05:1),animated)
 }
 fly(next,animated=true){
  const id=++this.active;this.hover=null;$('#hint').hidden=true
  if(!this.cam||!animated||reduced()||S.globe){
   this.cam=next;this.orbit=0;this.paint();return
  }
  const from={...this.cam},duration=clamp(290+Math.abs(Math.log(next.s/from.s))*85,300,750)
  const t0=performance.now(),m=Math.abs(from.x-next.x)*Math.min(from.s,next.s)/this.framebox.w
  this.orbit=id
  const step=ts=>{
   if(this.active!==id)return
   const k=clamp((ts-t0)/duration,0,1),t=curve(k)
   const s=Math.exp(tween(Math.log(from.s),Math.log(next.s),t))
   const q=t*next.s/((1-t)*from.s+t*next.s)
   this.cam={x:tween(from.x,next.x,q),y:tween(from.y,next.y,q),s:Math.max(this.framebox.lo,s/(1+Math.sin(t*Math.PI)*Math.min(6,m*.45)))}
   if(k>=1){this.cam=next;this.orbit=0}
   this.paint()
   if(this.orbit)requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
 }
 focus(x,y,z){
  this.frame();this.fly({x,y,s:clamp(z||this.cam.s,this.framebox.lo,36000)})
 }
 setup(){
  const {x,y,s}=this.cam,f=this.framebox
  this.ratio=s/f.lo;this.moving=this.busy||!!this.orbit
  this.mix=curve(clamp((3.3-this.ratio)/2.08,0,1))
  this.sy=s*tween(1/Math.max(.235,Math.cos(y*D)),1.235,this.mix)
  this.k=.000055*this.mix
  this.ortho=S.globe
  if(S.globe)this.globe.viewport(f)
  this.project=S.globe?this.globe.coordinate:(a,b)=>[f.mx+(a-x)*s*(1-b*b*this.k),f.my+(y-b)*this.sy]
  this.reverse=S.globe?(a,b)=>this.globe.reverse(a,b):(a,b)=>{
   const t=y-(b-f.my)/this.sy
   return [x+(a-f.mx)/(s*(1-t*t*this.k)),t]
  }
  if(this.mix>.12||this.ortho)this.view=[-184,-88,184,88]
  else{
   const a=this.reverse(-32,this.height+32),b=this.reverse(this.width+32,-32)
   this.view=[a[0],Math.max(-85,a[1]),b[0],Math.min(85,b[1])]
  }
  this.onWorld=this.ratio<1.84||S.globe
 }
 zoom(factor,point){
  this.orbit=0;this.active++;const f=this.framebox
  if(S.globe){
   this.globe.zoom=clamp(this.globe.zoom*factor,.8,2.7);this.globe.viewport(f);this.touch();return
  }
  let [X,Y]=point||[f.mx,f.my],g=this.reverse(X,Y)
  this.cam.s=clamp(this.cam.s*factor,f.lo*.9,38000)
  this.anchor(g,X,Y)
  this.touch()
 }
 anchor(p,x,y){
  if(!p)return
  for(let j=0;j<3;j++){
   this.setup()
   this.cam.y=clamp(p[1]+(y-this.framebox.my)/this.sy,-72,80)
   this.cam.x=clamp(p[0]-(x-this.framebox.mx)/(this.cam.s*Math.max(.5,1-p[1]**2*this.k)),-177,177)
  }
  this.setup()
 }
 bind(){
  const el=this.canvas,point=e=>{let bb=el.getBoundingClientRect();return [e.clientX-bb.left,e.clientY-bb.top]}
  el.addEventListener('wheel',e=>{
   if(!this.cam)return
   e.preventDefault()
   this.zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?12:1),-520,520)*(e.ctrlKey?.009:.00225)),point(e))
  },{passive:false})
  el.addEventListener('pointerdown',e=>{
   if(e.button>0||!this.cam)return
   el.setPointerCapture(e.pointerId);this.active++;this.orbit=0
   const p=point(e);this.pointers.set(e.pointerId,p)
   this.grab={p,g:this.reverse(...p),geo:[this.globe.lon,this.globe.lat],t:performance.now(),moved:false}
   if(this.pointers.size>=2){
    let [a,b]=[...this.pointers.values()]
    this.pinch=distance(a,b);this.grab.moved=true
    this.held=this.reverse((a[0]+b[0])/2,(a[1]+b[1])/2)
   }
   this.hover=null;$('#hint').hidden=true
  })
  el.addEventListener('pointermove',e=>{
   if(!this.cam)return
   const p=point(e)
   if(!this.pointers.has(e.pointerId)){
    if(e.pointerType==='mouse'&&!this.moving)this.pointAt(p)
    return
   }
   this.pointers.set(e.pointerId,p)
   const d=this.grab
   if(this.pointers.size===2){
    const [a,b]=[...this.pointers.values()],v=distance(a,b)
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,f=v/Math.max(this.pinch,1)
    if(!S.globe&&this.held){this.cam.s=clamp(this.cam.s*f,this.framebox.lo*.9,38000);this.anchor(this.held,x,y);this.touch()}
    else this.zoom(f,[x,y])
    this.pinch=v
    return
   }
   if(!d||distance(p,d.p)<4&&!d.moved)return
   d.moved=true;el.style.cursor='grabbing'
   if(S.globe){const speed=61/this.globe.r;this.globe.spin(d.geo[0]-(p[0]-d.p[0])*speed,d.geo[1]+(p[1]-d.p[1])*speed)}
   else this.anchor(d.g,...p)
   A.following=false;this.touch()
  })
  const up=e=>{
   if(!this.pointers.has(e.pointerId))return
   const p=point(e),g=this.grab;this.pointers.delete(e.pointerId)
   if(this.pointers.size===1){
    const a=[...this.pointers.values()][0]
    this.grab={p:a,g:this.reverse(...a),moved:true,geo:[this.globe.lon,this.globe.lat]};return
   }
   el.style.cursor='grab';this.grab=null
   if(!g?.moved&&e.type==='pointerup'&&distance(g.p,p)<6){
    if(this.moving){this.busy=false;this.paint()}
    const items=this.pick(p,e.pointerType!=='mouse')
    this.hover=null;$('#hint').hidden=true
    if(items.length)A.mapClick(items,p)
    else if(this.tap&&performance.now()-this.tap.t<340&&distance(this.tap.p,p)<35)this.zoom(1.85,p)
    else A.blank?.()
    this.tap={p,t:performance.now()}
   }
  }
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)
  el.addEventListener('pointerleave',()=>{this.hover=null;$('#hint').hidden=true;this.overlay()})
  el.addEventListener('keydown',e=>{
   if(e.key==='+'||e.key==='=')this.zoom(1.52)
   else if(e.key==='-')this.zoom(1/1.52)
   else if(e.key==='Home')this.fit()
   else if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
    const x=+(e.key==='ArrowRight')-+(e.key==='ArrowLeft'),y=+(e.key==='ArrowUp')-+(e.key==='ArrowDown')
    if(S.globe)this.globe.spin(this.globe.lon+10*x,this.globe.lat+10*y)
    else{
     this.cam.x=clamp(this.cam.x+x*69/this.cam.s,-177,177)
     this.cam.y=clamp(this.cam.y+y*69/this.sy,-72,80)
    }
    this.touch()
   }else return
   e.preventDefault()
  })
 }
 tex(name,alpha=1){
  const img=this.images[name];if(!img?.naturalWidth)return
  const c=this.ctx,f=this.framebox,{x,y,s}=this.cam
  const a=this.sy*170,u=f.my+(y-85)*this.sy
  c.globalAlpha=alpha
  if(this.k<.00000001){
   const x0=f.mx+(-180-x)*s
   c.drawImage(img,x0,u,s*360,a)
  }else{
   const dy=this.moving?6:2
   for(let top=Math.max(0,u);top<Math.min(this.height,u+a)-.01;top+=dy){
    const h=Math.min(u+a-top,dy),lat=85-170*(top-u+h*.5)/a,ratio=1-this.k*lat*lat
    c.drawImage(img,0,(top-u)*img.height/a,img.width,h*img.height/a,f.mx+(-180-x)*s*ratio,top,s*360*ratio,h+.44)
   }
  }
  c.globalAlpha=1
 }
 geography(){
  const c=this.ctx,{s}=this.cam,P=this.project,box=this.view
  const grad=c.createLinearGradient(0,0,this.width*.17,this.height)
  grad.addColorStop(0,'#c4e2ed');grad.addColorStop(.54,'#d4edf3');grad.addColorStop(1,'#bedfeb')
  c.fillStyle=grad;c.fillRect(0,0,this.width,this.height)
  if(A.settings.relief&&!this.images.vista)this.image('vista')
  if(A.settings.mesh&&!this.images.mesh0)this.image('mesh0')
  if(A.settings.ng&&!this.images.mesh1)this.image('mesh1')
  if(A.settings.du&&!this.images.mesh2)this.image('mesh2')
  if(s>15&&A.settings.relief&&!this.moving&&!this.images.relief)this.image('relief')
  if(s>14&&!DB.detail&&!this.moving&&!this.detailPending){
   this.detailPending=true;pull('shores').then(decodeCoast).then(p=>{DB.detail=p;this.mark()}).catch(()=>this.detailPending=false)
  }
  const land=(s>=15&&(!this.moving||s>350)&&DB.detail)||DB.land
  this.geos=land.countries
  const all=new Path2D(),one=new Path2D(),two=new Path2D(),lakes=new Path2D(),water=new Path2D()
  const add=(o,path,close=true)=>{
   if(!intersect(o.b,box))return
   const p=o.p,[x,y]=P(...p[0]);path.moveTo(x,y)
   for(let i=1;i<p.length;i++){const q=P(p[i][0],p[i][1]);path.lineTo(q[0],q[1])}
   if(close)path.closePath()
  }
  for(const co of land.countries){
   let a=S.c?co.c===S.c:S.a>=0&&continent(co.c)===S.a&&S.plan<0
   for(const o of co.parts){
    add(o,all)
    if(a)add(o,one)
    if(co.c===S.versus)add(o,two)
   }
  }
  c.lineWidth=s>50?17:10;c.strokeStyle='#5fabc61a';c.stroke(all)
  c.lineWidth=s>50?6:4;c.strokeStyle='#9acdda72';c.stroke(all)
  c.fillStyle=A.settings.relief?'#edf0db':'#f8f7f1';c.fill(all,'evenodd')
  if(A.settings.relief){
   c.save();c.clip(all,'evenodd')
   this.tex(s>15&&this.images.relief?.naturalWidth?'relief':'vista',s>130?.38:s>50?.69:.94)
   c.restore()
  }
  if((S.c||S.a>=0)&&!town()&&S.r<0&&S.stop<0){
   c.fillStyle=S.versus?'#eb423e24':'#fffbc637';c.fill(one,'evenodd')
   c.strokeStyle=S.versus?'#e84643':'#bc825d';c.lineWidth=1.52;c.stroke(one)
   if(S.versus){c.fillStyle='#1586e82a';c.fill(two,'evenodd');c.strokeStyle='#157add';c.stroke(two)}
  }
  c.lineWidth=s<8?.62:1;c.strokeStyle=s<8?'#98aeaa':'#b4bdb0';c.stroke(all)
  for(const o of land.lakes)add(o,lakes)
  c.fillStyle='#bfdfeb';c.fill(lakes,'evenodd')
  if(A.settings.rivers&&s>6){
   for(const o of land.water)add(o,water,false)
   c.strokeStyle=s>60?'#8ac4de':'#95cce0a3';c.lineWidth=s>280?1.65:s>100?1.3:.8;c.stroke(water)
  }
  if(s<15){
   c.beginPath()
   for(let y=-75;y<=75;y+=15){c.moveTo(...P(-192,y));c.lineTo(...P(192,y))}
   for(let x=-180;x<=180;x+=15){c.moveTo(...P(x,-85));for(let y=-83;y<=86;y+=3)c.lineTo(...P(x,y))}
   c.lineWidth=.62;c.strokeStyle='#467d902a';c.stroke()
  }
  const streetOn=this.street.draw(c,box,P,s,this.moving)
  $('#streetCredit').hidden=!streetOn
  if(s<44&&A.settings.names){
   for(const [name,x,y] of [['北 太 平 洋',-146,24],['南 太 平 洋',-130,-34],['大 西 洋',-31,20],['南 大 西 洋',-18,-36],['印 度 洋',73,-23],['太 平 洋',164,11]]){
    const p=P(x,y)
    if(this.valid(p,0)){c.fillStyle='#497f948a';c.textAlign='center';c.font=em(small()?10.5:12.5,510);c.fillText(translate(name),...p)}
   }
  }
  this.infrastructure()
 }
 valid(p,pad=8){return !!p&&p[0]>-pad&&p[0]<this.width+pad&&p[1]>-pad&&p[1]<this.height+pad}
 drawPath(points,style,w,key,extra={},dash=[],base=null){
  const c=this.ctx,path=new Path2D(),project=this.project
  let pen=false,last,pix=key?[]:null,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
  for(const p of points){
   const q=project(p[0],p[1])
   if(!q){pen=false;if(pix&&pix.length&&pix.at(-1))pix.push(null);continue}
   if(!pen){path.moveTo(...q);pen=true}
   else path.lineTo(...q)
   if(pix){pix.push(q);minX=Math.min(minX,q[0]);maxX=Math.max(maxX,q[0]);minY=Math.min(minY,q[1]);maxY=Math.max(maxY,q[1])}
  }
  if(base){c.lineWidth=w+base[1];c.strokeStyle=base[0];c.stroke(path)}
  c.lineWidth=w;c.strokeStyle=style;if(dash.length)c.setLineDash(dash);c.stroke(path);if(dash.length)c.setLineDash([])
  if(pix?.length>1&&minX<=this.width+16&&maxX>=-16&&minY<=this.height+16&&maxY>=-16)this.paths.push({key,...extra,style,w,path,pix,b:[minX,minY,maxX,maxY]})
  return path
 }
 infrastructure(){
  const {s}=this.cam,c=this.ctx
  if(S.year<2026||![A.settings.mesh,A.settings.ng,A.settings.du].some(Boolean))return
  const mode=tr()||town()||S.hub||track()?0:1
  let detailed=false
  if(this.currentCells!==null){
   detailed=paintCells(this,this.currentCells,[A.settings.mesh,A.settings.ng,A.settings.du],!mode||S.keep.length||S.op)
  }
  if(this.currentCells===null&&s>=45&&!this.moving){
   for(const [k,b] of Object.entries(DB.rail)){
    if(!intersect(this.view,b))continue
    if(DB.maps[k]===undefined){
     DB.maps[k]=null
     Promise.all([pull('rails'+k),pull('waynames')]).then(([rows,n])=>{DB.waynames=n;DB.maps[k]=rows;this.mark()}).catch(()=>{DB.maps[k]=false})
    }
   }
  }
  if(this.currentCells===null&&s>=45&&!this.moving){
   detailed=true
   for(const [k,b] of Object.entries(DB.rail)){
    if(!intersect(this.view,b))continue
    if(!DB.maps[k]){detailed=false;continue}
    const pix=this.project,track=[A.settings.mesh,A.settings.ng,A.settings.du]
    const bundle=[new Path2D(),new Path2D(),new Path2D()]
    for(const row of DB.maps[k]){
     if(!track[row[0]]||!intersect(row[2],this.view))continue
     const [tag,n,bnd0]=row,path=bundle[tag]
     if(!row.parts)row.parts=row[3].map(g=>{let p=decode(g);return {p,b:bnd(p)}})
     for(const o of row.parts){
      if(!intersect(o.b,this.view))continue
      let ppoints=s>230&&!this.moving&&n&&!town()?[]:null
      for(let i=0;i<o.p.length;i++){
       let q=pix(o.p[i][0],o.p[i][1])
       if(i===0)path.moveTo(...q);else path.lineTo(...q)
       if(ppoints)ppoints.push(q)
      }
      if(ppoints)this.rails.push({key:'way',id:n,kind:tag,pix:ppoints,geo:o.b,loc:o.p[Math.floor(o.p.length/2)]})
     }
    }
    const faded=S.year<2026||!mode||S.keep.length||S.op
    const inks=[faded?'#49697d49':'#546d7f9e','#a150b9bb','#ab633dc9']
    for(let j=0;j<3;j++){
     c.strokeStyle=inks[j];c.lineWidth=(j?1.85:1)*clamp(.81+s/1100,.74,2.4)
     if(j===2)c.setLineDash([3.5,3]);c.stroke(bundle[j]);c.setLineDash([])
    }
   }
  }
  if(!detailed&&s<(this.currentCells===null?160:240)){
   // The broad track raster is useful at world scale. At regional scales
   // enlarged pixels must recede behind the coloured lines and stations.
   const context=clamp(4.2/s,.068,.72)
   const muted=!!(S.keep.length||S.cross||S.op||town()||tr())
   if(A.settings.mesh)this.tex('mesh0',context*(muted?.43:1))
   if(A.settings.ng)this.tex('mesh1',Math.min(1,context*2.8))
   if(A.settings.du)this.tex('mesh2',Math.min(1,context*2.8))
  }
 }
 label(text,p,opt={}){
  if(!this.valid(p,0)||!text)return false
  const c=this.ctx,sz=opt.size||13;let txt=translate(text)
  c.font=em(sz,opt.bold||620)
  let w=c.measureText(txt).width
  if(w>(small()?130:205)&&!opt.force)return false
  if(w>(small()?160:250)){txt=txt.slice(0,small()?17:27)+'…';w=c.measureText(txt).width}
  const gap=opt.gap||6,dirs=opt.dir||['r','l','t','b']
  const d={r:[gap,0],l:[-w-gap,0],t:[-w*.5,-gap-sz*.46],b:[-w*.5,gap+sz*.46],c:[-w*.5,0]}
  for(const side of dirs){
   let xx=p[0]+d[side][0],yy=p[1]+d[side][1]
   const r=[xx-4,yy-sz*.69-2,xx+w+4,yy+sz*.69+2]
   if(!opt.force&&(r[0]<2||r[2]>this.width-2||r[1]<3||r[3]>this.height-4||this.boxes.some(o=>intersect(o,r))))continue
   c.textAlign='left';c.textBaseline='middle';c.lineWidth=opt.glow||3.8;c.strokeStyle=opt.bg||'#ffffffed';c.lineJoin='round'
   c.strokeText(txt,xx,yy);c.fillStyle=opt.ink||INK;c.fillText(txt,xx,yy)
   this.boxes.push(r)
   if(opt.item)this.hits.push({...opt.item,p,b:r,r:opt.r||6})
   c.textBaseline='alphabetic'
   return true
  }
  return false
 }
 dot(p,item,ink,r=4,fill=WHITE,w=1.8,priority=false){
  if(!this.valid(p))return false
  const c=this.ctx
  if(priority)circle(c,p,r+5,ink+'29',WHITE,1)
  circle(c,p,r,fill,ink,w)
  if(item)this.hits.push({...item,p,r:Math.max(r,5)})
  return true
 }
 stage(yr){
  const {s}=this.cam,c=this.ctx,P=this.project
  if(S.stop>=0&&drawStationLines(this))return
  if(S.hub||track()){drawTracks(this);return}
  if(town()){this.city(yr);return}
  if(S.r>=0){
   const items=[tr(),tr2()].filter(Boolean)
   for(const t of items){
    let p=t.way?.p||t.points
    this.drawPath(p,color(t),tr2()?4.4:5.3,'route',{id:t.id},[],['#ffffffef',3.6])
   }
   if(tr2()){
    for(const t of items){
     const pts=t.way?.p||t.points
     for(const [xy,n] of [[pts[0],t.a],[pts.at(-1),t.b]]){
      const p=P(...xy)
      if(this.dot(p,{key:'route',id:t.id},color(t),5.5,'white',3,true))this.label(n,p,{size:14,gap:10})
     }
    }
   }else if(A.trip)this.tripPoints(A.trip,color(tr()),true)
   return
  }
  if(yr===3000){
   for(const v of plans){
    if(S.plan>=0&&S.plan!==v.id)continue
    const cl=v.status==='规划中'?'#a44aaf':'#d76b21'
    this.drawPath(v.pts,cl,3.8,'plan',{id:v.id},[7,5],['#fffefa',2])
    const first=P(...v.pts[0]),last=P(...v.pts.at(-1)),item={key:'plan',id:v.id}
    if(S.plan===v.id){
     for(const [i,q] of [first,last].entries())if(this.dot(q,item,cl,6,'white',3,true))this.label(v.ends[i],q,{gap:11,size:15,item})
    }else this.dot(first,item,cl,5,cl,2,true)
   }
   if(S.plan<0&&!this.moving)for(const p of plans)this.label(p.n.split(' · ')[0],P(...p.pts[0]),{item:{key:'plan',id:p.id},gap:9,size:small()?11:13})
   return
  }
  const inBounds=t=>intersect(this.view,t.bnd),all=DB.routes
  const sorted=all.filter(t=>inBounds(t)&&visible(t,yr))
  if(s>88&&!this.moving&&!DB.ready&&!DB.warming){
   if(localDrawReady()&&sorted.length<=104){
    const needed=new Set(sorted.filter(t=>!t.detail).map(t=>Math.floor(t.id/40)))
    if(needed.size<=5)for(const j of needed){
     const waiting=DB.waiting??=new Set()
     if(waiting.has(j))continue
     waiting.add(j)
     pull('slices/j'+j).then(([rows])=>{
      rows.forEach(([path],k)=>{DB.routes[j*40+k].detail=decode(path,100000)})
      this.mark()
     }).catch(()=>waiting.delete(j))
    }
   }else if(!localDrawReady()){
    DB.warming=true;pull('journeys').then(res=>{DB.ready=res;this.mark()}).catch(()=>DB.warming=false)
   }
  }
  let width=S.globe?1.65:clamp(1.1+(s-2)*.023,1.15,3.65)
  if(S.keep.length||S.cross||S.op||S.versus)width+=.65
  const low=(S.a>=0||S.c||S.op||S.keep.length||S.cross)&&!S.globe
  if(low&&s<100){
   c.globalAlpha=.16
   for(const t of all)if(inBounds(t)&&!visible(t,yr)&&t.y<=yr)this.drawPath(t.points,'#6b8691',width*.54)
   c.globalAlpha=1
  }
  sorted.sort((a,b)=>b.groups[S.axis]-a.groups[S.axis]||b.k-a.k||b.km-a.km)
  const final=sorted.map(t=>{if(s>21&&DB.ready&&!t.detail&&!this.moving)t.detail=decode(DB.ready[t.id][0],100000);return s>21&&t.detail&&(!this.moving||s>600)?t.detail:t.points})
  if(!this.moving&&(s>12||S.keep.length||S.op||S.cross||S.versus)){
   c.globalAlpha=.8
   for(let i=0;i<sorted.length;i++)this.drawPath(final[i],'#fff',width+2.05)
   c.globalAlpha=1
  }
  c.globalAlpha=S.stop>=0?.64:1
  for(let i=0;i<sorted.length;i++){
   const t=sorted[i],w=t.k===0?width+.48:width*(t.k===1&&!S.axis?.93:1)
   this.drawPath(final[i],yr<2026?'#197391':color(t),w,'route',{id:t.id})
  }
  c.globalAlpha=1
  if(!S.globe&&s>12&&S.stop<0&&S.year===2026&&!S.op&&!S.versus){
   for(const t of sorted){
    const xy=t.detail||t.points
    for(const p of [P(...xy[0]),P(...xy.at(-1))]){
     if(this.valid(p,1))circle(c,p,clamp(width*1.1,1.85,4),WHITE,color(t),1.25)
    }
   }
  }
  if(S.year<2026&&!S.compare&&heart()){
   const e=[...events].reverse().find(t=>t.year<=yr)
   if(e){
    const p=P(...e.p)
    if(this.dot(p,{key:'event',id:e.year},'#d93c32',6,'#fff',3.4,true)&&A.settings.names)this.label(e.n,p,{gap:12,ink:'#9d392a',size:14,item:{key:'event',id:e.year}})
   }
  }
 }
 tripPoints(trip,cl,interior){
  if(!trip.dots?.length)return
  const p0=trip.dots.map(o=>this.project(...trip.meas.pt(o.f)))
  const all=[]
  for(let j=0;j<p0.length;j++){
   const p=p0[j],special=j===0||j===p0.length-1
   const item={key:'mark',id:j}
   if(!special&&(!interior||all.some(o=>distance(o,p)<(small()?12:10))||distance(p,p0.at(-1))<12))continue
   if(this.dot(p,item,cl,special?6.25:4.3,WHITE,special?3:2.25,special))all.push(p)
  }
  for(const j of [0,p0.length-1,...p0.map((_,j)=>j).slice(1,-1)]){
   const special=j===0||j===p0.length-1
   if(!special&&!all.includes(p0[j]))continue
   if(special||A.settings.names)this.label(trip.dots[j].n,p0[j],{gap:special?11:8,size:special?15:12.5,bold:special?740:620,item:{key:'mark',id:j}})
  }
 }
 city(yr){
  const d=urban(),v=town();if(!d)return
  const P=this.project,c=this.ctx,{s}=this.cam
  const things=d.g.filter(g=>intersect(this.view,g.b))
  const active=[]
  for(const o of things){
   const l=o.ls.find(t=>mActive(t,yr))
   if(l)active.push([o,d.keyLine[l[0]]])
   else if((local()||S.network)&&o.ls.some(L=>inEra(L,yr)))this.drawPath(o.p,'#74889460',1.75)
  }
  const w=local()?5.6:clamp(2.25+Math.log2(s/300)*.67,2.05,4.4)
  for(const [o,l] of active)this.drawPath(o.p,'#ffffffe9',w+2)
  for(const [o,l] of active){
   this.drawPath(o.p,l[4],w,'metro',{id:l[0],more:o.ls.filter(k=>mActive(k,yr)).map(k=>k[0])},o.d?[7,3]:[])
  }
  let stations=[]
  d.s.forEach((p,i)=>{
   if(!inBox(p[1],p[2],this.view)||!p[3].some(k=>mActive(k,yr)))return
   let links=[...new Set(p[3].filter(k=>inEra(k,yr)).map(l=>l[0]))]
   const l=d.keyLine[local()?S.line:links[0]]
   let xy=P(p[1],p[2]);if(!this.valid(xy))return
   stations.push({i,p,n:links.length,links,l,xy})
  })
  stations.sort((a,b)=>a.n-b.n)
  for(const o of stations){
   const active=o.i===S.st,transfer=o.n>=2
   const r=active?7.1:local()?(transfer?5.5:4.45):clamp((transfer?3.5:1.2)+Math.log2(s/560)*.97,.95,5.2)
   const ink=active?'#de3737':transfer?'#263e50':o.l[4]
   this.dot(o.xy,{key:'ustop',id:o.i},ink,r,WHITE,active?3.1:local()?2.05:r<1.4?.8:1.4,active)
  }
  if(A.settings.names){
   stations.reverse()
   stations.sort((a,b)=>(b.i===S.st)-(a.i===S.st))
   for(const {xy,p,i,n} of stations){
    if(!local()&&s<300&&n<2||this.boxes.length>220)continue
    this.label(p[0],xy,{dir:S.line===324&&S.year===1927?['t','b']:S.line===324&&[3063,3246,3247,3248].includes(i)?['t','b','r','l']:['r','l','t','b'],size:i===S.st?15:local()?13.2:n>=2?12.7:12,ink:i===S.st?'#d2362e':'#233953',gap:local()?8:5.5,item:{key:'ustop',id:i}})
   }
  }
 }
 geoLabels(){
  const {s}=this.cam,P=this.project
  if(S.hub||track()||town()||S.year===3000)return
  const isTr=!!tr()
  const allWorld=heart()&&this.onWorld
  if(!this.moving&&A.settings.names&&s>6&&!DB.locations&&!DB.placesLoading){
   DB.placesLoading=true;pull('locations').then(p=>{DB.locations=p;this.mark()}).catch(()=>DB.placesLoading=false)
  }
  if(!this.moving&&S.year>=2026&&A.settings.stations&&!S.globe&&(s>=108||S.stop>=0)){
   if(this.currentCells===null&&!DB.grid){if(!this.moving)loadStops().then(()=>this.mark()).catch(()=>{})}
   else{
    const ids=[]
    let [x1,y1,x2,y2]=this.view
    if(this.currentCells!==null){
     for(const cell of this.currentCells)for(const i of cell.ids){
      const row=DB.stops[i]
      if(row&&inBox(row[2],row[3],this.view))ids.push(i)
     }
    }else if(s>=90)for(let a=Math.floor(x1);a<=x2;a++)for(let b=Math.floor(y1);b<=y2;b++){
     const group=DB.grid.get(a+400*b)
     if(group)for(const i of group)if(inBox(DB.stops[i][2],DB.stops[i][3],this.view))ids.push(i)
    }
    if(S.stop>=0&&!ids.includes(S.stop))ids.push(S.stop)
    ids.sort((a,b)=>(b===S.stop)-(a===S.stop))
    const busy=new Map()
    for(const i of ids){
     const q=DB.stops[i],p=P(q[2],q[3])
     if(!this.valid(p,4))continue
     const main=i===S.stop
     if(isTr&&s<660)continue
     if(!main&&s<390){
      const k=Math.floor(p[0]/6)+Math.floor(p[1]/6)*8192
      let collision=false
      for(let dy=-8192;dy<=8192&&!collision;dy+=8192)for(let dx=-1;dx<=1&&!collision;dx++){
       const set=busy.get(k+dx+dy)
       if(set)for(const other of set)if((other[0]-p[0])**2+(other[1]-p[1])**2<36){collision=true;break}
      }
      if(collision)continue
      if(!busy.has(k))busy.set(k,[])
      busy.get(k).push(p)
     }
     this.dot(p,{key:'stop',id:i},main?'#e03932':'#40627b',main?6.5:clamp(s*.0034,1.65,4.3),WHITE,main?3:1.36,main)
     if(main||A.settings.names&&s>210&&this.boxes.length<(isTr?55:150))this.label(q[0],p,{size:main?15:12.4,ink:main?'#bc332e':'#34516a',gap:main?10:5,item:{key:'stop',id:i}})
    }
   }
  }else if(S.stop>=0){
   const t=DB.stops[S.stop],p=P(t[2],t[3])
   this.dot(p,{key:'stop',id:S.stop},'#e03932',7,WHITE,3,true);this.label(t[0],p,{size:15,gap:12,ink:'#ac352a'})
  }
  if(!A.settings.names)return
  if(!allWorld&&s<55&&!isTr){
   const items=DB.areas.slice().sort((a,b)=>(b===S.c||b===S.versus)-(a===S.c||a===S.versus))
   for(const code of items){
    const [name,_,idx,x,y,bb]=DB.co[code],q=P(x,y)
    const focus=code===S.c||code===S.versus
    if(!this.valid(q)||!focus&&(bb[2]-bb[0])*s<Math.max(name.length*14,62))continue
    if(S.a>=0&&S.a!==idx&&!focus||!focus&&S.versus)continue
    this.label(name,q,{size:focus?17:14,ink:focus?'#244159':'#4b6678',gap:0,dir:['c'],item:{key:'country',id:code}})
   }
  }
  const urbanDots=[]
  if(!allWorld&&!isTr&&!S.versus&&!S.globe&&A.settings.cities&&!(S.year<2026||S.op)&&s>(S.c?2.2:5)&&s<580&&S.stop<0){
   for(const v of DB.cities){
    if(S.c&&!belongs(v.c,S.c)||!S.c&&S.a>=0&&S.a!==continent(v.c)||!inBox(v.x,v.y,this.view))continue
    const p=P(v.x,v.y),item={key:'city',id:v.id}
    if(!this.valid(p)||urbanDots.some(q=>distance(q,p)<(s<14?41:20)))continue
    if(this.label(v.n,p,{gap:8,ink:'#153f61',size:13.4,bold:680,item})){
     this.dot(p,item,'#263e80',4.25,'#fff',2.2);urbanDots.push(p)
    }
   }
  }
  if(!this.moving&&DB.locations&&!S.globe&&!S.versus&&s>6.5&&s<950&&!allWorld){
   const threshold=clamp(16500000/(s**1.5),1000,900000)
   const f=this.framebox,mobile=small()
   const limit=clamp(Math.floor(f.w*f.h/(mobile?10600:13900)),8,mobile?23:65)
   const dots=[],radius=mobile?43:49
   const inside=(p)=>p[0]>=f.l+3&&p[0]<f.r-3&&p[1]>=f.top&&p[1]<f.top+f.h-5
   const local=code=>S.c?belongs(code,S.c):S.a>=0?continent(code)===S.a:true
   const labels=(near,max)=>{
    for(const [name,en,code,x,y,pop] of DB.locations){
     if(pop<threshold||dots.length>=max)break
     if(!inBox(x,y,this.view)||local(code)!==near)continue
     const p=P(x,y)
     if(!inside(p)||urbanDots.some(q=>distance(p,q)<radius*.7)||dots.some(q=>distance(p,q)<radius))continue
     const item={key:'place',id:name,x,y,c:code}
     const ink=near?'#365766':'#617887'
     if(this.label(name,p,{ink,bold:near?640:560,size:pop>3000000?13.1:mobile?11.9:12.2,item})){
      circle(this.ctx,p,2,ink,WHITE,1);dots.push(p)
     }
    }
   }
   labels(true,limit)
   if(S.c||S.a>=0)labels(false,dots.length?Math.min(limit,dots.length+Math.ceil(limit*.22)):limit)
  }
 }
 placards(){
  const holder=$('#placards'),key=heart()&&this.onWorld&&S.year===2026&&!S.cross&&!S.keep.length&&!S.compare?'all':'none'
  if(this.mode!==key){
   this.mode=key
   holder.innerHTML=key==='all'?C.map(([name,en,b,a,p],i)=>`<button class="landmark" ${act('area',i)} aria-label="探索${name}"><i></i><span>${name}</span></button>`).join(''):''
  }
  if(key!=='all')return
  const c=this.ctx,mb=small()
  const points=mb?[ [96,62],[-10,61],[-97,62],[-97,-26],[4,-22],[142,-47] ]:[ [100,64],[-12,62],[-106,63],[-98,-21],[1,-15],[148,-45] ]
  const pinBoxes=[]
  for(const [i,el] of [...holder.children].entries()){
   const p=this.project(...C[i][3]),q=this.project(...(S.globe?C[i][3]:points[i]))
   if(!this.valid(q)||!this.valid(p)||this.orbit){el.hidden=true;continue}
   el.hidden=false
   let [x,y]=q
   if(S.globe)y-=12
   if(mb)x=clamp(x,33,this.width-32)
   else x=clamp(x,this.framebox.l+26,this.width-57)
   y=clamp(y,this.framebox.top-5,this.framebox.my+this.framebox.h*.5+9)
   if(mb&&i===5&&x>this.width-69)x=this.width-69
   if(english||mb){
    const w=el.offsetWidth/2+4,h=el.offsetHeight/2+3
    const l=mb?w:this.framebox.l+w-12,r=this.width-w
    x=clamp(x,l,r)
    // Move a label only if its rendered words would cover another region.
    const blocked=(u,v)=>pinBoxes.some(([a,b,c,d])=>Math.abs(u-a)<w+c&&Math.abs(v-b)<h+d)
    if(blocked(x,y)){
     const opts=[[0,-h*2],[0,h*2],[-w,0],[w,0],[0,-h*4],[0,h*4]]
     for(const [dx,dy] of opts){
      const u=clamp(x+dx,l,r),v=y+dy
      if(v>h+40&&v<this.height-h-38&&!blocked(u,v)){x=u;y=v;break}
     }
    }
    pinBoxes.push([x,y,w,h])
   }
   el.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0) translate(-50%,-50%)`
   if(S.globe)continue
   const line=()=>{c.beginPath();c.moveTo(x,y);c.lineTo(p[0],p[1]);c.stroke()}
   c.lineWidth=2.8;c.strokeStyle='#ffffffb0';line()
   c.strokeStyle='#2e55688c';c.lineWidth=1;line()
   circle(c,p,mb?3:4,'#dc4139',WHITE,1.65)
  }
 }
 paint(){
  if(!this.cam)return
  this.setup()
  if(DB.overview&&(this.cam.s>5.8||S.c||S.a>=0||S.r>=0||town()||S.hub))refineAtlas(this)
  const c=this.ctx
  c.setTransform(this.dpr,0,0,this.dpr,0,0)
  c.lineJoin='round';c.lineCap='round';c.globalAlpha=1
  this.boxes=[];this.paths=[];this.hits=[];this.rails=[]
  const cfg=A.settings
  this.currentCells=visibleCells(this,!S.globe&&S.year===2026&&!S.hub&&!town()&&S.track<0&&(cfg.mesh||cfg.ng||cfg.du||cfg.stations))
  if(S.globe){this.globe.draw(c,this,this.moving);$('#streetCredit').hidden=true;this.geos=DB.land.countries}
  else this.geography()
  if(S.compare){
   for(let i=0;i<2;i++){
    this.boxes=[];c.save();c.beginPath()
    const at=this.divide()
    c.rect(i?at:0,0,i?this.width-at:at,this.height);c.clip()
    this.stage(i?2026:S.year)
    c.restore()
   }
  }else this.stage(S.year)
  this.geoLabels();this.placards()
  this.scale();this.overlay()
  A.position?.()
 }
 divide(){return this.framebox.l+(this.framebox.r-this.framebox.l)*S.split}
 scale(){
  const el=$('#scale'),f=this.framebox
  el.hidden=S.globe||small()||A.hideUI
  if(el.hidden)return
  let km=111.195*Math.cos(this.cam.y*D)/(this.cam.s*(1-this.cam.y*this.cam.y*this.k))
  const v=km*102,p=10**Math.floor(Math.log10(v)),n=(v/p>=5?5:v/p>=2?2:1)*p
  el.style.width=n/km+'px';el.textContent=n>=1?fmt(n)+' km':fmt(n*1000)+' m'
 }
 pick(p,touch=false){
  let best,near=Infinity
  for(const h of this.hits){
   const d=distance(p,h.p)
   if(d<near&&(d<h.r+(touch?7:3)||h.b&&inBox(...p,h.b))){near=d;best=h}
  }
  if(best)return [best]
  const test=(items,tol)=>{
   const found=new Map()
   for(const w of items){
    if(w.b&&(w.b[0]>p[0]+tol||w.b[1]>p[1]+tol||w.b[2]<p[0]-tol||w.b[3]<p[1]-tol))continue
    if(S.compare&&p[0]<this.divide()&&w.key==='route'&&DB.routes[w.id].y>S.year)continue
    let d=Infinity
    for(let j=1;j<w.pix.length;j++)if(w.pix[j]&&w.pix[j-1])d=Math.min(d,hit(p,w.pix[j-1],w.pix[j]))
    if(d<tol){
     for(const i of w.more||[w.id])if(!found.has(i)||found.get(i).d>d)found.set(i,{...w,id:i,d})
    }
   }
   const sorted=[...found.values()].sort((a,b)=>a.d-b.d)
   return sorted.filter(x=>x.d<=sorted[0].d+Math.min(tol*.6,3.6))
  }
  const lines=test(this.paths,touch?10:5.4)
  if(lines.length)return lines
  const other=test(this.rails,touch?8:4)
  if(other.length)return other.slice(0,1)
  if(town()||tr()||S.stop>=0||S.plan>=0||S.year===3000)return []
  const pt=this.reverse(...p)
  if(!pt)return []
  for(const g of this.geos||[]){
   if(g.c===S.c||!DB.areas.includes(g.c))continue
   for(const o of g.parts)if(inBox(...pt,o.b)&&inside(...pt,o.p))return [{key:'country',id:g.c}]
  }
  return []
 }
 pointAt(p){
  const items=this.pick(p),v=items[0],tip=$('#hint')
  if(!v){
   this.canvas.style.cursor='grab';tip.hidden=true
   if(this.hover){this.hover=null;this.overlay()}return
  }
  this.canvas.style.cursor='pointer'
  this.hover=v;this.overlay()
  const t=A.hint?.(v,items.length)
  if(!t){tip.hidden=true;return}
  tip.innerHTML=t;tip.hidden=false
  const dx=p[0]+18+tip.offsetWidth>this.width?p[0]-tip.offsetWidth-15:p[0]+17
  const dy=p[1]-tip.offsetHeight-12
  tip.style.left=clamp(dx,4,this.width-tip.offsetWidth-6)+'px'
  tip.style.top=(dy>0?dy:p[1]+19)+'px'
 }
 overlay(){
  if(!this.cam)return
  const c=this.pen;c.clearRect(0,0,this.width,this.height);c.lineJoin='round';c.lineCap='round'
  const v=this.hover
  if(v&&!this.busy&&!this.orbit){
   if(v.path){
    c.strokeStyle='#ffffffdb';c.lineWidth=v.w+5;c.stroke(v.path);c.strokeStyle=v.style;c.lineWidth=v.w+2.4;c.stroke(v.path)
   }else if(v.p)circle(c,v.p,6,'#e53634',WHITE,2.5)
   else if(v.key==='country'&&!S.globe){
    const g=this.geos.find(g=>g.c===v.id)
    if(g){c.beginPath();for(const o of g.parts){
     if(!intersect(o.b,this.view))continue
     o.p.forEach((p,i)=>i?c.lineTo(...this.project(...p)):c.moveTo(...this.project(...p)));c.closePath()
    }c.fillStyle='#f5783223';c.strokeStyle='#ce653fee';c.lineWidth=1.5;c.fill('evenodd');c.stroke()}
   }
  }
  if(A.trip&&A.trip.meas&&!(S.u>=0&&S.year<2026)){
   const p=this.project(...A.trip.meas.pt(A.progress))
   if(!this.valid(p,24))return
   circle(c,p,16,'#132f4936',WHITE,1)
   circle(c,p,12.8,A.trip.cl,WHITE,2.3)
   c.save();c.translate(...p);c.fillStyle=WHITE
   c.beginPath();c.roundRect(-6,-7,12,12.5,2.7);c.fill()
   c.fillStyle=A.trip.cl;c.fillRect(-4,-4.4,8,4.5)
   circle(c,[-3,2.6],1,A.trip.cl);circle(c,[3,2.6],1,A.trip.cl)
   c.strokeStyle=WHITE;c.lineWidth=1.8;c.beginPath();c.moveTo(-2.6,5);c.lineTo(-4.5,7.4);c.moveTo(2.6,5);c.lineTo(4.5,7.4);c.stroke();c.restore()
  }
 }
}
