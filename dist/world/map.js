import {translate,english} from './language.js'
import {track,hub,span,drawTracks,drawStationLines} from './tracks.js'
import {$,$$,A,S,DB,C,types,esc,small,reduced,clamp,fmt,cn,belongs,covers,act,opn,continent,icon,btn,decode,bnd,length,distance,intersect,inBox,visible,color,selected,tr,tr2,town,urban,local,inEra,mActive,loadStops,areaList,pull,around,defer,asynccatch} from './core.js'
import {plans,events} from './content.js'
const TAU=Math.PI*2,WHITE='#ffffff',INK='#1c334b',SEA='#c7e6ef',MUTE='#607987'
const heart=()=>!S.hub&&S.track<0&&S.a<0&&!S.c&&!S.op&&!S.versus&&S.r<0&&S.u<0&&S.stop<0&&S.plan<0
const curve=(t)=>t*t*(3-2*t)
const tween=(a,b,t)=>a*(1-t)+b*t
const em=(size,weight=600)=>weight+' '+size+'px Inter,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
const hit=(p,q,r)=>{let x=r[0]-q[0],y=r[1]-q[1],k=clamp(((p[0]-q[0])*x+(p[1]-q[1])*y)/(x*x+y*y||1),0,1);return Math.hypot(p[0]-q[0]-x*k,p[1]-q[1]-y*k)}
function circle(c,p,r,bg,ink,w=1.6){
 c.beginPath();c.arc(p[0],p[1],r,0,TAU);c.fillStyle=bg;c.fill()
 if(ink){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
}
export class Atlas{
 constructor(){
  this.canvas=$('#map');this.ctx=this.canvas.getContext('2d',{alpha:false})
  this.mc=$('#marker');this.pen=this.mc.getContext('2d')
  this.view=null;this.raf=0;this.orbit=0;this.busy=false;this.active=0
  this.cam=null;this.mode='';this.pointers=new Map()
  this.bind()
  this.resize(true)
  new ResizeObserver(()=>{if(this.width!==this.canvas.clientWidth||this.height!==this.canvas.clientHeight)this.resize()}).observe($('#earth'))
 }
 mark(){
  if(this.raf)return
  this.raf=requestAnimationFrame(()=>{this.raf=0;this.paint()})
 }
 touch(){
  this.busy=true;$('#hint').hidden=true
  defer('settle',()=>{this.busy=false;this.mark()},145)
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
  const lo=Math.min(rw/322,rh/170)
  this.framebox={w:rw,h:rh,mx,my,lo,l,r:w-rr,top,bottom}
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
  if(!bb||bb[0]>bb[2])return {x:159,y:82,s:f.lo}
  const [x1,y1,x2,y2]=bb,dx=Math.max(.0007,x2-x1),dy=Math.max(.0007,y2-y1)
  const s=Math.min(f.w/(dx*extra),f.h/(dy*extra),max)
  return {x:(x1+x2)/2,y:(y1+y2)/2,s:clamp(s,f.lo,38000)}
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
  const bb=this.boundsFor()
  this.fly(this.desired(bb,bb?S.u>=0?1.14:S.plan>=0?1.48:tr()?1.25:S.c?1.11:1.05:1),animated)
 }
 fly(next,animated=true){
  const id=++this.active;this.hover=null;$('#hint').hidden=true
  if(!this.cam||!animated||reduced()){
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
  this.ratio=s/f.lo;this.moving=this.busy||!!this.orbit;this.sy=s
  this.project=(u,v)=>[f.mx+(u-x)*s,f.my+(y-v)*s]
  this.reverse=(u,v)=>[x+(u-f.mx)/s,y-(v-f.my)/s]
  this.view=[...this.reverse(-32,this.height+32),...this.reverse(this.width+32,-32)]
  this.onWorld=this.ratio<1.84
 }
 zoom(factor,point){
  this.orbit=0;this.active++;const f=this.framebox
  let [X,Y]=point||[f.mx,f.my],g=this.reverse(X,Y)
  this.cam.s=clamp(this.cam.s*factor,f.lo*.9,38000)
  this.anchor(g,X,Y)
  this.touch()
 }
 anchor(p,x,y){
  if(!p)return
  this.cam.y=clamp(p[1]+(y-this.framebox.my)/this.cam.s,-8,174)
  this.cam.x=clamp(p[0]-(x-this.framebox.mx)/this.cam.s,-8,331)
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
   this.grab={p,g:this.reverse(...p),t:performance.now(),moved:false}
   if(this.pointers.size>=2){
    let [a,b]=[...this.pointers.values()]
    this.pinch=distance(a,b);this.grab.moved=true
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
    this.zoom(v/Math.max(this.pinch,1),[(a[0]+b[0])/2,(a[1]+b[1])/2]);this.pinch=v
    return
   }
   if(!d||distance(p,d.p)<4&&!d.moved)return
   d.moved=true;el.style.cursor='grabbing'
   this.anchor(d.g,...p)
   A.following=false;this.touch()
  })
  const up=e=>{
   if(!this.pointers.has(e.pointerId))return
   const p=point(e),g=this.grab;this.pointers.delete(e.pointerId)
   if(this.pointers.size===1){
    const a=[...this.pointers.values()][0]
    this.grab={p:a,g:this.reverse(...a),moved:true};return
   }
   el.style.cursor='grab';this.grab=null
   if(!g?.moved&&e.type==='pointerup'&&distance(g.p,p)<6){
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
    {
     this.cam.x=clamp(this.cam.x+x*69/this.cam.s,-8,331)
     this.cam.y=clamp(this.cam.y+y*69/this.sy,-8,174)
    }
    this.touch()
   }else return
   e.preventDefault()
  })
 }
 backdrop(){
  const c=this.ctx,{width:w,height:h}=this
  const bg=c.createLinearGradient(0,0,w*.35,h)
  bg.addColorStop(0,'#eef6fa');bg.addColorStop(.54,'#f8fbfb');bg.addColorStop(1,'#edf4f8')
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  if(A.settings.grid){
   const {s}=this.cam,step=2**Math.ceil(Math.log2(18/s))*s
   const [x,y]=this.project(0,0)
   c.fillStyle='#2771a427';c.beginPath()
   for(let i=x%step;i<w;i+=step)for(let j=y%step;j<h;j+=step){
    c.moveTo(i+1,j);c.arc(i,j,.95,0,TAU)
   }
   c.fill()
   c.strokeStyle='#4183a62c';c.lineWidth=.95;c.beginPath()
   for(let i=x%(step*5);i<w;i+=step*5)for(let j=y%(step*5);j<h;j+=step*5){
    c.moveTo(i-3,j);c.lineTo(i+3,j);c.moveTo(i,j-3);c.lineTo(i,j+3)
   }
   c.stroke()
  }
  if(A.settings.mesh&&!town()&&(tr()||S.stop>=0||S.year===3000||S.year<2026&&!S.compare)){
   c.globalAlpha=tr()||S.stop>=0?.36:.23
   for(const t of DB.routes)if(intersect(this.view,t.bnd)){
    this.drawPath(t.points,'#86a6b7',clamp(1.21+this.cam.s*.003,1.21,2.65))
   }
   c.globalAlpha=1
  }
 }
 infrastructure(){
  const {s}=this.cam,c=this.ctx
  if(town()||S.year!==2026||![A.settings.mesh,A.settings.ng,A.settings.du].some(Boolean))return
  const mode=tr()||town()||S.hub||track()?0:1
  let detailed=false
  if(s>=35&&!this.moving){
   for(const [k,b] of Object.entries(DB.rail)){
    if(!intersect(this.view,b))continue
    if(DB.maps[k]===undefined){
     DB.maps[k]=null
     Promise.all([pull('rails'+k),pull('waynames')]).then(([rows,n])=>{DB.waynames=n;DB.maps[k]=rows;this.mark()}).catch(()=>{DB.maps[k]=false})
    }
   }
  }
  if(s>=35){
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
      let ppoints=s>140&&!this.moving&&n&&!town()?[]:null
      for(let i=0;i<o.p.length;i++){
       let q=pix(o.p[i][0],o.p[i][1])
       if(i===0)path.moveTo(...q);else path.lineTo(...q)
       if(ppoints)ppoints.push(q)
      }
      if(ppoints)this.rails.push({key:'way',id:n,kind:tag,pix:ppoints,geo:o.b,loc:o.p[Math.floor(o.p.length/2)]})
     }
    }
    const faded=S.year<2026||!mode||S.keep.length||S.op
    const inks=[faded?'#49697d49':'#69849b95','#a150b9bb','#ab633dc9']
    for(let j=0;j<3;j++){
     c.strokeStyle=inks[j];c.lineWidth=(j?1.85:1)*clamp(.81+s/1100,.74,2.4)
     if(j===2)c.setLineDash([3.5,3]);c.stroke(bundle[j]);c.setLineDash([])
    }
   }
  }
  if(!detailed&&s<290){
   const low=!!(S.keep.length||S.op||S.cross||tr()||S.versus)
   for(const [j,show] of [A.settings.mesh,A.settings.ng,A.settings.du].entries()){
    if(!show)continue
    const k='overview'+j
    if(DB[k]===undefined){
     DB[k]=null
     pull(k).then(chunks=>{
      DB[k]=chunks.map(([b,v])=>{const path=new Path2D(),p=decode(v,100);for(let i=0;i+1<p.length;i+=2){path.moveTo(...p[i]);path.lineTo(...p[i+1])}return {b,path}})
      this.mark()
     }).catch(()=>DB[k]=false)
    }
    if(!DB[k])continue
    c.save()
    const [x,y]=this.project(0,0)
    c.translate(x,y);c.scale(s,-s)
    c.globalAlpha=j===0?(low?.21:.53):.93
    c.strokeStyle=['#7297a7','#9938b3','#af6537'][j]
    c.lineWidth=clamp((j===0?.74:1.26)+s*.011,.73,2.35)/s
    if(j===2)c.setLineDash([3/s,3/s])
    for(const o of DB[k])if(intersect(o.b,this.view))c.stroke(o.path)
    c.restore()
   }
  }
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
  if(s>20&&!this.moving&&!DB.ready&&!DB.warming){
   DB.warming=true;pull('journeys').then(res=>{DB.ready=res;this.mark()}).catch(()=>DB.warming=false)
  }
  let width=clamp((small()?1.4:1.87)+(s-2)*.025,1.42,4.2)
  if(S.keep.length||S.cross||S.op||S.versus)width+=.65
  const low=(S.a>=0||S.c||S.op||S.keep.length||S.cross)
  if(A.settings.mesh&&low&&s<100){
   c.globalAlpha=.16
   for(const t of all)if(inBounds(t)&&!visible(t,yr)&&t.y<=yr)this.drawPath(t.points,'#6b8691',width*.54)
   c.globalAlpha=1
  }
  sorted.sort((a,b)=>b.groups[S.axis]-a.groups[S.axis]||b.k-a.k||b.km-a.km)
  const final=sorted.map(t=>{if(s>21&&DB.ready&&!t.detail)t.detail=decode(DB.ready[t.id][0],100000);return s>21&&t.detail?t.detail:t.points})
  if(s>12||S.keep.length||S.op||S.cross||S.versus){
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
  if(s>12&&S.stop<0&&S.year===2026&&!S.op&&!S.versus){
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
   else if(A.settings.mesh&&(local()||S.network)&&o.ls.some(L=>inEra(L,yr)))this.drawPath(o.p,'#74889460',1.75)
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
  if(S.year>=2026&&A.settings.stations&&(s>=108||S.stop>=0)){
   if(!DB.grid){if(!this.moving)loadStops().then(()=>this.mark()).catch(()=>{})}
   else{
    const ids=[]
    let [x1,y1,x2,y2]=this.view
    if(s>=90)for(let a=Math.floor(x1);a<=x2;a++)for(let b=Math.floor(y1);b<=y2;b++){
     const group=DB.grid.get(a+400*b)
     if(group)for(const i of group)if(inBox(DB.stops[i][2],DB.stops[i][3],this.view))ids.push(i)
    }
    if(S.stop>=0&&!ids.includes(S.stop))ids.push(S.stop)
    ids.sort((a,b)=>(b===S.stop)-(a===S.stop))
    const busy=[]
    for(const i of ids){
     const q=DB.stops[i],p=P(q[2],q[3])
     if(!this.valid(p,4))continue
     const main=i===S.stop
     if(!main&&s<390&&busy.some(v=>distance(v,p)<6))continue
     if(isTr&&s<660)continue
     if(!main)busy.push(p)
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
  if(!allWorld&&!isTr&&!S.versus&&A.settings.cities&&!(S.year<2026||S.op)&&s>5&&s<580&&S.stop<0){
   for(const v of DB.cities){
    if(S.c&&!belongs(v.c,S.c)||!S.c&&S.a>=0&&S.a!==continent(v.c)||!inBox(v.x,v.y,this.view))continue
    const p=P(v.x,v.y),item={key:'city',id:v.id}
    if(!this.valid(p)||urbanDots.some(q=>distance(q,p)<(s<14?41:20)))continue
    if(this.label(v.n,p,{gap:8,ink:'#153f61',size:13.4,bold:680,item})){
     this.dot(p,item,'#263e80',4.25,'#fff',2.2);urbanDots.push(p)
    }
   }
  }
 }
 placards(){
  const holder=$('#placards'),key=heart()&&this.onWorld&&S.year===2026&&!S.cross&&!S.keep.length&&!S.compare?'all':'none'
  if(this.mode!==key){
   this.mode=key
   holder.innerHTML=key==='all'?C.map(([name,en,b,a,p],i)=>`<button class="landmark" ${act('area',i)} aria-label="探索${name}"><i></i><span>${name}<small>${DB.routes.filter(t=>t.areas.includes(i)).length} 条旅程</small></span></button>`).join(''):''
  }
  if(key!=='all')return
  const c=this.ctx,mb=small()
  const pinBoxes=[]
  for(const [i,el] of [...holder.children].entries()){
   const p=this.project(...C[i][3]),q=this.project(...C[i][4]),f=this.framebox
   if(!this.valid(q,45)||!this.valid(p)||this.orbit){el.hidden=true;continue}
   el.hidden=false
   let x=clamp(q[0],f.l+el.offsetWidth/2-6,f.r-el.offsetWidth/2+7)
   let y=clamp(q[1]+(mb?(i<3?-19:18):0),f.top+16,f.top+f.h-14)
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
   const line=()=>{c.beginPath();c.moveTo(x,y);c.lineTo(x,p[1]*.54+y*.46);c.lineTo(p[0],p[1]);c.stroke()}
   c.lineWidth=3.8;c.strokeStyle='#ffffffdc';line()
   c.strokeStyle='#28516f98';c.lineWidth=1.35;line()
   circle(c,p,mb?3.8:4.8,'#df3736',WHITE,2)
  }
 }
 paint(){
  if(!this.cam)return
  this.setup()
  const c=this.ctx
  c.setTransform(this.dpr,0,0,this.dpr,0,0)
  c.lineJoin='round';c.lineCap='round';c.globalAlpha=1
  this.boxes=[];this.paths=[];this.hits=[];this.rails=[]
  this.backdrop();this.infrastructure()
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
  this.overlay()
  A.position?.()
 }
 divide(){return this.framebox.l+(this.framebox.r-this.framebox.l)*S.split}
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
  return lines.length?lines:test(this.rails,touch?7:4).slice(0,1)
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
