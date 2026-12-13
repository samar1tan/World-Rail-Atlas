import {$,$$,A,S,DB,types,C,esc,icon,small,act,btn,clamp,fmt,covers,length,decode,measured,color,cardName,selected,opn,urban,town,local,tr,tr2,mActive,inEra,toast,defer} from './core.js'
import {events,keyPoints,plans} from './content.js'
export function makeTrip(){
 A.trip=null;A.progress=0;A.following=false;A.focusDot=-1
 if(tr()&&!tr2()&&tr().way){
  const r=tr(),meas=r.way,pts=keyPoints[r.id]
  let dots=[]
  if(pts){
   for(let j=0;j<pts.length;j++){
    let [n,x,y]=pts[j],d=Infinity,k=0
    for(let i=0;i<meas.p.length;i++){
     let p=meas.p[i],q=length(p,[x,y])
     if(q<d){d=q;k=i}
    }
    let f=j===0?0:j===pts.length-1?1:meas.l[k]/(meas.d||1)
    dots.push({n,f,loc:[x,y],id:r.stops?.[j]})
   }
   dots.sort((a,b)=>a.f-b.f)
  }else{
   dots=[{n:r.a,f:0},...meas.st.map(([id,f])=>({n:DB.stops[id][0],f:f/100000,id})),{n:r.b,f:1}]
  }
  A.trip={meas,dots,cl:color(r),e:meas.e,km:r.km}
 }else if(local()&&urban()&&S.year===2026){
  const data=urban(),info=data.paths[S.line],way=info?.[2]
  if(!way?.[0]||way[1].length<2)return
  const meas=measured(decode(way[0],100000))
  const dots=way[1].map(([i,f])=>({n:data.s[i][0],f:f/100000,i})).sort((a,b)=>a.f-b.f)
  A.trip={meas,dots,cl:local()[4],km:meas.d}
  if(S.st>=0){let s=dots.find(k=>k.i===S.st);if(s)A.progress=s.f}
 }
}
const lower=(v,dots)=>{let k=0;for(let i=0;i<dots.length;i++)if(dots[i].f<=v+1e-7)k=i;return k}
function profile(trip){
 let a=trip.e
 if(!a||trip.km<40||Math.max(...a)-Math.min(...a)<25)return ''
 const max=Math.max(...a),min=Math.min(...a)
 const line=a.map((t,i)=>`${(i/(a.length-1)*600).toFixed(1)},${(32-(t-min)/(max-min)*28).toFixed(1)}`).join(' ')
 return `<svg class="mount" viewBox="0 0 600 34" preserveAspectRatio="none" aria-hidden="true"><polygon fill="currentColor" opacity=".12" points="0,34 ${line} 600,34"/><polyline stroke="currentColor" opacity=".6" stroke-width="1.25" fill="none" points="${line}" vector-effect="non-scaling-stroke"/></svg>`
}
function tour(){
 const t=A.trip,route=tr(),n=t.dots.length
 const eps=t.dots.map((d,j)=>`<i style="left:${d.f*100}%"></i>`).join('')
 return `<div class="tour" style="--c:${t.cl}">${btn('play','播放沿线巡游','play','','play',20)}
 <button class="progressName" data-do="marks" title="选择沿线地点"><small id="rideHint">沿线巡游</small><b id="rideName"></b></button>
 <div class="trackArea"><div class="sliderpath">${profile(t)}<div class="hair"></div><div class="dots">${eps}</div><div id="passed"></div><i class="runner"></i>
 <input type="range" min="0" max="10000" step="1" value="${A.progress*10000}" id="trackTime" aria-label="巡游进度"><div class="mapTip" id="ground" hidden></div></div>
 <div class="endNames"><span>${esc(t.dots[0].n)}</span><small id="covered"></small><span>${esc(t.dots.at(-1).n)}</span></div></div>
 <div class="tourButtons"><button id="speed" aria-label="切换播放速度" data-do="speed">${A.speed}×</button>${btn('follow','跟随列车移动','locate-fixed')+btn('rewind','回到起点','rotate-ccw')}</div></div>`
}
export function setProgress(p,silent=false){
 if(!A.trip)return
 A.progress=clamp(p,0,1)
 const t=A.trip,i=lower(A.progress,t.dots)
 const name=$('#rideName'),input=$('#trackTime')
 if(input){
  input.value=Math.round(A.progress*10000)
  $('.sliderpath').style.setProperty('--pos',100*A.progress+'%')
  name.textContent=t.dots[i].n
  $('#rideHint').textContent=(town()?'沿线巡游':keyPoints[S.r]?'沿线地标':'沿线附近')+' · '+(i+1)+'/'+t.dots.length
  $('#covered').textContent=fmt(Math.round(t.km*A.progress*(t.km<40?10:1))/(t.km<40?10:1))+' km'
  input.setAttribute('aria-valuetext',name.textContent+' '+$('#covered').textContent)
  if($('#ground')&&$('.mount')){
   const h=Math.round(t.e[Math.round(A.progress*(t.e.length-1))])
   $('#ground').textContent='地面约 '+fmt(h)+' m'
   $('#ground').hidden=!A.playing&&!A.dragging&&!A.alt
   $('#ground').style.left='clamp(32px, '+A.progress*100+'%, calc(100% - 32px))'
  }
 }
 if(!silent){
  const xy=t.meas.pt(A.progress)
  if(A.following){
   const b=A.map.cam;b.x=xy[0];b.y=xy[1];A.map.mark()
  }else A.map.overlay()
 }
 if(A.focusDot!==i){
  A.focusDot=i
  for(const e of $$('.triplist .stopLine')){
   const yes=town()?+e.dataset.v===t.dots[i].i:+e.dataset.v===i
   e.classList.toggle('passed',yes)
   if(yes&&A.playing&&!small()){
    const box=$('#panel .inside'),r=e.getBoundingClientRect(),q=box.getBoundingClientRect()
    if(r.top<q.top+32||r.bottom>q.bottom-5)box.scrollTop+=r.top-q.top-q.height*.47
   }
  }
 }
}
export function stop(){
 if(A.clock)cancelAnimationFrame(A.clock)
 if(A.timeplay)clearTimeout(A.timeplay)
 A.clock=0;A.timeplay=0;A.playing=false;A.alt=false
 const e=$('#dock .play')
 if(e){e.innerHTML=icon('play',20);e.setAttribute('aria-label',A.trip?'播放沿线巡游':'播放年代变化');e.title=e.getAttribute('aria-label')}
 if($('#ground'))$('#ground').hidden=true
}
export function play(){
 if(A.playing){stop();return}
 A.playing=true
 const e=$('#dock .play');if(!e)return stop()
 if(A.trip){
  if(A.progress>=.999)setProgress(0)
  e.innerHTML=icon('pause',20);e.setAttribute('aria-label','暂停');e.title='暂停'
  let last=performance.now()
  const step=ts=>{
   if(!A.trip||!A.playing)return
   const ms=clamp((A.trip.dots.length+7)*1190,15000,46500)
   setProgress(A.progress+Math.min(ts-last,160)/ms*A.speed)
   last=ts
   if(A.progress>=1){stop();A.sync(true)}else A.clock=requestAnimationFrame(step)
  }
  A.clock=requestAnimationFrame(step)
 }else{
  const list=yearSteps(),i0=S.year>=2026?0:list.findIndex(y=>y>S.year)
  let j=i0
  const step=()=>{
   if(j>=list.length||j<0||!A.playing)return stop()
   A.timeChange(list[j++],true)
   if(!A.playing)return
   if(j<list.length)A.timeplay=setTimeout(step,2100)
   else stop()
  }
  step()
 }
}
function yearSteps(){
 if(!town())return [1825,1853,1869,1900,1930,1964,1981,1994,2006,2011,2018,2023,2026]
 const v=town(),min=v.y0||1900,max=Math.min(2025,v.y1||2025),g=urban()
 const a=[...new Set(Object.values(g.active).flat().filter(l=>l[1]>0).map(t=>t[1]))].sort((a,b)=>a-b)
 if(a.length<=10)return [...a,2026]
 const out=Array.from({length:9},(_,j)=>a[Math.floor(j*(a.length-1)/8)])
 return [...new Set(out),2026]
}
function timeline(){
 const v=town(),yrs=yearSteps(),start=v?yrs[0]:1825,end=2026
 const perc=y=>100*(y-start)/(end-start||1)
 const value=Math.min(S.year,2026)
 const grid=v?yrs.filter((y,i,a)=>i===0||i===a.length-1||i%2===0&&y<a.at(-1)-5):[1825,1869,1910,1964,1994,2026]
 const ticks=[]
 for(const y of grid){
  const x=perc(y)
  if(x<0||x>100||x<100&&x>(small()?76:89)||ticks.length&&x-ticks.at(-1).x<(small()?28:12)&&y!==2026)continue
  ticks.push({x,y})
 }
 const path=ticks.map(t=>`<button class="yearpick ${t.y===S.year?'selected':''}" style="left:${t.x}%" ${act('year',t.y)}>${t.y===2026?'当代':t.y}</button>`).join('')
 let cnt=new Array(55).fill(0)
 const values=v?urban().s.map(t=>Math.min(...t[3].map(l=>l[1]).filter(Boolean))):DB.routes.filter(t=>(!S.c||covers(t,S.c))&&(S.a<0||t.areas.includes(S.a))).map(t=>t.y)
 for(const val of values)if(val>=start&&val<=end)cnt[clamp(Math.floor(perc(val)*cnt.length/100),0,cnt.length-1)]++
 const max=Math.max(1,...cnt)
 const hist=cnt.map((n,i)=>`<span style="height:${Math.max(.7,Math.pow(n/max,.62)*17)}px" class="${i/cnt.length*100<=perc(value)?'used':''}"></span>`).join('')
 return `<div class="timeline">${btn('play',A.playing?'暂停年代变化':'播放年代变化',A.playing?'pause':'play','','play',19)}
 <button class="today" data-do="times" aria-label="选择年代"><b>${S.year===3000?'未来':v&&S.year===2026?'全图':S.year}</b>${icon('chevron-down',15)}</button>
 <div class="yearbox" style="--pos:${perc(value)}%">
 <div class="histo" title="${v?'站点最早记录分布':'代表线路的关联年代分布'}">${hist}</div>
 <div class="hair"></div><div class="pastbar"></div><i class="runner"></i>
 <input type="range" id="yearbar" min="${start}" max="2026" value="${value}" aria-label="浏览年份" aria-valuetext="${S.year===3000?'规划':value===2026?'当代':value+'年'}">
 <div class="yearlabels">${path}</div></div>
 ${v?btn('compare',S.compare?'关闭分屏':'分屏比较','columns-2','',S.compare?'red':''):`<button class="future ${S.year===3000?'on':''}" data-do="${S.year===3000?'today':'future'}">${icon(S.year===3000?'rotate-ccw':'route',17)}<span>${S.year===3000?'当代':'规划'}</span></button>`}
 </div>`
}
export function dock(lockInput=false){
 const el=$('#dock'),v=town()
 const no=S.hub||S.track>=0||S.stop>=0||S.plan>=0||S.versus||S.op&&!tr()||tr2()||v&&!A.trip&&(local()||!v.y0||v.y1<=v.y0)
 el.hidden=!!no
 $('#atlas').classList.toggle('noDock',!!no)
 if(no){el.innerHTML='';return}
 if(lockInput&&$('#yearbar')&&!A.trip){
  const temp=document.createElement('div');temp.innerHTML=timeline()
  for(const sel of ['.today','.future','.histo','.yearlabels']){
   let e=$(sel,el),r=$(sel,temp);if(e&&r)e.replaceWith(r)
  }
  $('.yearbox').setAttribute('style',$('.yearbox',temp).getAttribute('style'))
  $('#yearbar').setAttribute('aria-valuetext',$('#yearbar',temp).getAttribute('aria-valuetext'))
  $('#yearbar').value=Math.min(S.year,2026);return
 }
 el.innerHTML=A.trip?tour():timeline()
 if(A.trip)setProgress(A.progress,true)
}
export function position(){
 const follow=$('#dock [data-do=follow]');if(follow){follow.classList.toggle('on',!!A.following);follow.setAttribute('aria-pressed',String(!!A.following))}
 const div=$('#split')
 div.hidden=!S.compare
 if(S.compare){
  const x=A.map.divide()
  div.style.left=x+'px';div.setAttribute('aria-valuenow',Math.round(100*S.split))
  const html=`<b>${S.year}</b><i>${icon('grip-vertical',22)}</i><b>当代</b>`
  if(div.dataset.t!==String(S.year)){div.innerHTML=html;div.dataset.t=String(S.year)}
  div.style.setProperty('--handle',A.map.framebox.my+'px')
 }
 const box=$('#stationbox')
 if(!A.select||!A.map.project||!box.innerHTML){box.hidden=true;return}
 const at=A.map.project(...A.select.xy)
 if(!at||!A.map.valid(at,50)){box.hidden=true;return}
 box.hidden=false
 const f=A.map.framebox,w=box.offsetWidth,h=box.offsetHeight
 const x=clamp(at[0]-w/2,small()?7:f.l+8,A.map.width-w-8)
 let y=at[1]-h-22
 if(y<6)y=at[1]+22
 const bot=A.map.height-(small()?f.bottom-9:$('#dock').hidden?30:116)
 y=clamp(y,5,Math.max(5,bot-h))
 box.style.transform=`translate(${x}px,${y}px)`
}
export function trackIn(){
 const q=$('#split');let down=false
 const shift=e=>{const f=A.map.framebox;S.split=clamp((e.clientX-f.l)/(f.r-f.l),.06,.94);A.map.mark();position()}
 q.addEventListener('pointerdown',e=>{down=true;q.setPointerCapture(e.pointerId);shift(e)})
 q.addEventListener('pointermove',e=>{if(down)shift(e)})
 q.addEventListener('pointerup',()=>{down=false;A.sync(true)});q.addEventListener('pointercancel',()=>down=false)
 q.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){e.preventDefault();S.split=clamp(S.split+(['ArrowRight','ArrowUp'].includes(e.key)?.05:-.05),.06,.94);A.map.mark()}})
 const dock=$('#dock')
 dock.addEventListener('input',e=>{
  if(e.target.id==='yearbar'){
   if(A.playing)stop()
   const val=+e.target.value
   A.timeChange(val,false,true)
  }
  if(e.target.id==='trackTime'){
   if(A.playing)stop()
   if(A.select){A.select=null;$('#stationbox').hidden=true;S.st=-1}
   A.dragging=true
   setProgress(+e.target.value/10000)
  }
 })
 dock.addEventListener('change',e=>{
  if(e.target.id==='trackTime'){A.dragging=false;defer('height',()=>{if($('#ground')&&!A.playing&&!A.dragging)$('#ground').hidden=true},1100)}
  if(e.target.id==='yearbar')A.sync(true)
 })
 dock.addEventListener('pointermove',e=>{
  if(e.target.id==='trackTime'&&$('#ground')&&$('.mount')&&!A.playing&&!A.dragging&&e.pointerType==='mouse'){
   const r=e.target.getBoundingClientRect(),f=clamp((e.clientX-r.left)/r.width,0,1)
   $('#ground').textContent='地面约 '+fmt(A.trip.e[Math.round(f*99)])+' m'
   $('#ground').hidden=false;$('#ground').style.left=`clamp(35px,${f*100}%,calc(100% - 35px))`
  }
 })
 dock.addEventListener('pointerleave',()=>{if($('#ground')&&!A.playing&&!A.dragging)$('#ground').hidden=true})
}
