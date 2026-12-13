import {ready} from './language.js'
import {getBook,isBook,openVolume} from './gateway.js'
import {loadTracks,prepareTracks,track,hub,inHub,warmStation} from './tracks.js'
import {$,$$,A,S,DB,C,base,clamp,fmt,esc,icon,cn,opn,act,btn,link,japan,small,types,axes,palettes,normal,loadStops,loadCity,belongs,covers,initData,tripData,pull,urban,town,tr,tr2,local,visible,areaFor,inArea,selected,focusList,continent,cardName,inEra,mActive,mExists,areaList,toast,defer,idle,asynccatch,bnd,distance,length,mapOnly,color,stopsInCity} from './core.js'
import {where,panel,options,toolbars,slim,full,tripRow,cityRow,localRow,coRow,opRow,indicatorChart} from './ui.js'
import {events,plans,features,keyPoints} from './content.js'
import {Atlas} from './map.js'
import {stop,play,dock,makeTrip,setProgress,position,trackIn} from './dock.js'
import {show,shut,places,search,runSearch,setScope,filterPop,saved,routeMarks,eventPage,times,book,about,findSimilar,candidates,gauge,filtersInfo} from './dialogs.js'

const slugs=['asia','europe','north-america','south-america','africa','oceania']
const storageKey='worldRailAtlas.favorites.v2'
const owns=(obj,k)=>Object.hasOwn(obj,k)
const cleanId=(s,min=0,max=1e7)=>s!==null&&s!==''&&Number.isInteger(+s)&&+s>=min&&+s<=max?+s:-1
const erase=()=>{A.select=null;$('#stationbox').innerHTML='';$('#stationbox').hidden=true;$('#hint').hidden=true;if(A.map)A.map.hover=null}
const current=()=>({a:S.a,c:S.c})
const root=()=>mapOnly()&&S.a===-1&&!S.c&&!S.op&&S.year===2026
const paused=()=>{if(A.playing)stop()}
function visibility(){
 const a=$('#atlas')
 a.classList.toggle('expanded',small()&&A.open&&!A.down)
 a.classList.toggle('collapsed',A.down)
 a.classList.toggle('focused',A.hideUI)
 if($('#grip'))$('#grip').setAttribute('aria-label',A.open?'缩小面板':'展开面板')
}
function validSave(){
 try{
  let list=JSON.parse(localStorage.getItem(storageKey)||'[]')
  if(Array.isArray(list))A.saved=list.filter(a=>Array.isArray(a)&&a.length===2&&typeof a[0]==='string'&&typeof a[1]==='string').slice(0,1000)
 }catch{}
 A.isSaved=(kind,v)=>A.saved.some(([a,b])=>a===kind&&b===String(v))
}
function toggleSave(kind,v){
 const yes=A.isSaved(kind,v)
 if(yes)A.saved=A.saved.filter(([a,b])=>a!==kind||b!==String(v))
 else A.saved.unshift([kind,String(v)])
 A.saved=A.saved.slice(0,1000)
 let error=false
 try{localStorage.setItem(storageKey,JSON.stringify(A.saved))}catch{error=true}
 if(A.drawer==='saved')saved()
 else toast(error?'浏览器不允许保存，本次有效':yes?'已从收藏移除':'已收藏到本机')
 for(let b of $$('#panel [data-do=save]')){
  const now=A.isSaved(b.dataset.z,b.dataset.v)
  b.classList.toggle('filled',now);b.classList.toggle('red',now)
  b.title=now?'取消收藏':'收藏';b.setAttribute('aria-label',b.title)
 }
}
export function fragment(){
 const q=new URLSearchParams()
 if(S.year===3000){q.set('era','plan');if(plans[S.plan])q.set('work',plans[S.plan].key)}
 else{
  if(S.hub)q.set('hub',hub.key)
  if(S.track>=0){q.set('track',S.track);if(S.origin>=0)q.set('near',S.origin)}
  if(S.viaHub)q.set('via',hub.key)
  if(S.c&&!S.hub&&S.track<0)q.set('country',S.c)
  else if(!S.hub&&S.track<0&&S.a>=0)q.set('area',slugs[S.a])
  if(S.versus){
   q.set('against',S.versus);if(S.metric)q.set('stat',S.metric);if(S.period>0)q.set('date',S.period)
  }
  if(S.op){q.set('operator',S.op);if(S.op2)q.set('other',S.op2)}
  if(tr()){
   q.set('route',tr().key)
   if(tr2())q.set('pair',tr2().key)
   else if(A.progress>.0001)q.set('at',Math.round(A.progress*10000))
  }else if(town()){
   q.delete('country');q.set('city',town().key)
   if(local())q.set('metro',S.line)
   if(S.network)q.set('system',S.network)
   if(S.st>=0)q.set('stationId',S.st)
   else if(A.trip&&A.progress>.0001)q.set('at',Math.round(A.progress*10000))
  }else if(S.stop>=0){q.delete('country');q.set('stop',S.stop)}
  if(S.year<2026)q.set('era',S.year)
  if(S.compare){q.set('split',1);if(S.split!==.5)q.set('divider',Math.round(S.split*100))}
  if(S.globe)q.set('globe',1)
  if(mapOnly()&&!S.op&&!S.versus){
   if(S.axis)q.set('axis',S.axis)
   if(S.keep.length)q.set('kinds',S.keep.join(','))
   if(S.cross)q.set('cross',1)
   if(A.railTab)q.set('list',A.railTab)
  }
 }
 return q.size?'#'+q.toString():''
}
function parse(){
 const q=new URLSearchParams(location.hash.slice(1))
 const get=k=>q.get(k),iv=(k,min,max)=>cleanId(get(k),min,max)
 const c=DB.areas.includes(get('country'))?get('country'):''
 const a=c?continent(c):slugs.indexOf(get('area'))
 const t=DB.routesByKey.get(get('route')),t2=DB.routesByKey.get(get('pair'))
 const v=DB.citymap.get(get('city')),op=DB.opmap.get(get('operator'))
 const st=iv('stop',0,DB.ns-1),year=iv('era',1800,2026)
 const period=year<0?2026:year
 const clock={year:period,compare:period<2026&&get('split')==='1',split:iv('divider',6,94)>0?iv('divider')/100:.5}
 if(get('era')==='plan')return {year:3000,plan:plans.findIndex(p=>p.key===get('work'))}
 const viaHub=get('via')===hub.key
 if(get('hub')===hub.key)return {hub:true}
 if(iv('track')>=0)return {track:iv('track'),origin:iv('near',0,DB.ns-1),viaHub}
 if(t)return {a,c,viaHub,r:t.id,r2:t2&&t2.id!==t.id?t2.id:-1,op:op&&t.o===op.n?op.n:'',at:iv('at',0,10000)}
 if(v)return {u:v.id,line:iv('metro'),network:v.sys.includes(get('system'))?get('system'):'',st:iv('stationId'),...clock,at:iv('at',0,10000)}
 if(st>=0)return {stop:st,viaHub}
 if(op)return {op:op.n,op2:DB.opmap.has(get('other'))&&get('other')!==op.n?get('other'):''}
 if(c&&DB.stats[c]&&DB.areas.includes(get('against'))&&DB.stats[get('against')]&&get('against')!==c)return {c,a,versus:get('against'),metric:Math.max(0,iv('stat',0,2)),period:Math.max(0,iv('date',1800,2021))}
 const axis=Math.max(0,iv('axis',0,2))
 let keep=[...new Set((get('kinds')||'').split(',').map(v=>cleanId(v,0,palettes[axis].length-1)).filter(v=>v>=0))]
 return {a,c,axis,keep,globe:a<0&&!c&&period===2026&&get('globe')==='1',cross:get('cross')==='1',...clock,tab:Math.max(0,iv('list',0,2))}
}
function sync(replace=false){
 const f=fragment()
 const page=location.pathname+location.search+f
 if(f!==location.hash)try{history[replace?'replaceState':'pushState']({},'',location.protocol==='file:'?(f||location.href.split('#')[0]):page)}catch{}
 A.lastHash=location.hash
}
let serial=0
async function go(props={},method='push',animated=true){
 const n=++serial
 shut();paused();erase();$('#layers').hidden=true
 const next={...base(),...props}
 const t=DB.routes[next.r],v=DB.towns[next.u]

 if(next.hub||next.track>=0||next.stop>=0||v||t){
  A.loading=true;document.documentElement.classList.add('fetching')
  try{
   if(next.hub||next.track>=0)await prepareTracks(next)
   else if(v){
    const d=await loadCity(v)
    Object.assign(next,areaFor(v.c))
    let l=d.keyLine[next.line]
    if(!l)next.line=-1
    else{
     if(l[7]!==0&&next.year===2026){
      const years=[...new Set(d.active[l[0]].map(k=>k[1]).filter(y=>y&&y<=2025))]
      next.year=years.length?Math.max(...years):Math.max(l[6]||1800,l[7]-1)
     }
     if(next.network&&l[5]!==next.network)next.network=''
    }
    if(!d.s[next.st]||!d.s[next.st][3].some(k=>inEra(k,next.year)&&(next.line<0||k[0]===next.line)))next.st=-1
    if(next.line>=0){next.compare=false;if(l?.[7]===0&&!d.active[next.line].some(z=>inEra(z,next.year)))next.year=2026}
    if(!v.y0&&next.line<0){next.year=2026;next.compare=false}
   }else if(t){
    if(next.c&&!covers(t,next.c))next.c=''
    if(next.a>=0&&!t.areas.includes(next.a))next.a=-1
    await Promise.all([tripData(t),tripData(DB.routes[next.r2])])
   }else{
    await Promise.all([loadStops(),loadTracks().catch(()=>{})])
    const p=DB.stops[next.stop]
    if(p)Object.assign(next,areaFor(p[1]));else next.stop=-1
   }
  }finally{
   if(n===serial){A.loading=false;document.documentElement.classList.remove('fetching')}
  }
 }
 if(!next.hub&&(next.stop>=0||next.track>=0)){
  const area=next.hub||next.track>=0?'CN':DB.stops[next.stop]?.[1]
  if(isBook(area))await getBook(area).catch(()=>{})
 }
 if(n!==serial)return
 A.loading=false;document.documentElement.classList.remove('fetching')
 A.railTab=next.tab||0;A.down=false;A.open=!!next.versus&&small()
 if(A.hideUI)A.hideUI=false
 const at=next.at;delete next.at;delete next.tab
 Object.assign(S,next)
 makeTrip();if(at>0&&A.trip)A.progress=at/10000
 visibility();panel();toolbars();dock()
 A.map.fit(animated&&method!=='initial')
 if(S.stop>=0)warmStation(S.stop,A.map).catch(()=>{})
 if(S.st>=0)pickStation(S.st,false,false)
 const name=S.plan>=0?plans[S.plan].n:S.stop>=0?DB.stops[S.stop]?.[0]:local()?.[1]||cardName()
 document.title=name&&name!=='世界'?name+' · 世界铁道图鉴':'世界铁道图鉴 · World Rail Atlas'
 if(method!=='skip')sync(method!=='push')
 else A.lastHash=location.hash
}
function restore(){
 if(A.lastHash===location.hash)return
 if(typeof oldJapanLink==='function'&&oldJapanLink()){location.replace('./japan.html'+location.hash);return}
 A.lastHash=location.hash
 go(parse(),'skip',false).catch(fail)
}
function timeChange(y,auto=false,lock=false){
 if(!auto)paused()
 shut();erase()
 S.st=-1
 if(y<2026&&S.globe){S.globe=false;A.map.fit(false)}
 if(S.year===3000){S.plan=-1}
 S.year=y
 if(y===2026)S.compare=false
 if(town()&&S.line===-1&&S.network&&!town().lines.some(l=>l[5]===S.network&&mExists(l)))S.network=''
 panel();where();dock(lock);A.map.mark();position()
 if($('.globeBtn'))$('.globeBtn').hidden=!root()
 if(!lock)sync(true)
}
function repaint(rebuild=true,fit=false,keepScroll=true){
 let old=$('#panel .inside')?.scrollTop||0
 if(rebuild)panel()
 if(keepScroll&&$('#panel .inside'))$('#panel .inside').scrollTop=old
 visibility();where();dock()
 if(fit)A.map.fit();else A.map.mark()
 sync(true)
}
async function back(){
 if(A.drawer){shut();return}
 if(!$('#layers').hidden){$('#layers').hidden=true;return}
 if(A.select)clearSelection()
 if(A.hideUI)return focusUI()
 if(S.year===3000)return go(S.plan>=0?{year:3000}:{})
 if(tr2())return go({r:S.r,...current(),viaHub:S.viaHub})
 if(S.viaHub)return go({hub:true})
 if(track()&&S.origin>=0)return go({stop:S.origin})
 if(S.hub||track())return go(current())
 if(tr())return go(S.op?{op:S.op}:current())
 if(S.line>=0)return go({u:S.u,year:S.year,network:S.network})
 if(town())return go({...current(),tab:1})
 if(S.stop>=0||S.versus)return go(current())
 if(S.year!==2026)return timeChange(2026)
 if(S.op){await go();search('op');return}
 if(['HK','MO','TW'].includes(S.c))return go(areaFor('CN'))
 if(S.c)return go({a:S.a,tab:1})
 if(S.a>=0||A.down||A.open||S.keep.length||S.cross||S.axis||S.globe)return go()
 A.map.fit()
}
function focusUI(){
 A.hideUI=!A.hideUI;A.open=false;visibility();toolbars();A.map.fit(false)
}
function resizePanel(open){
 if(!small())return
 A.open=open;A.down=false
 visibility();$('#atlas').classList.toggle('open',open)
 if(!open){A.map.frame();A.map.mark()}
}
function togglePanel(){
 if(small()&&matchMedia('(max-height:500px)').matches){resizePanel(!A.open);return}
 A.down=!A.down;A.open=false;visibility();panel();A.map.fit(false)
}
function clearSelection(){
 erase()
 if(S.st>=0){S.st=-1;for(const b of $$('.stopLine.active'))b.classList.remove('active');sync(true)}
 A.map.mark()
}
function popup(xy,name,sub,content){
 const e=$('#stationbox')
 A.select={xy}
 e.innerHTML=`<div class="titlebar"><h3>${esc(name)}</h3>${btn('clear','关闭地点','x','','',17)}</div>${sub?`<small>${esc(sub)}</small>`:''}${content}`
 position()
}
function locate(xy,force=false){
 if(small()&&A.open)resizePanel(false)
 const f=A.map.framebox,p=A.map.project(...xy)
 if(force||!p||p[0]<f.l+22||p[0]>f.r-5||p[1]<f.top+15||p[1]>f.top+f.h-20)A.map.focus(xy[0],xy[1],A.map.cam.s)
}
function pickStation(i,pan=true,update=true){
 const v=town(),u=urban(),p=u?.s[i]
 if(!p||!v)return
 if(A.playing)stop()
 const ids=[...new Set(p[3].filter(k=>inEra(k)).map(l=>l[0]))]
 if(!ids.length)return
 const alts=ids.filter(x=>x!==S.line)
 const xy=p.slice(1,3)
 if(pan)locate(xy)
 S.st=i
 for(const el of $$('.triplist .stopLine[data-do=ustop]'))el.classList.toggle('active',+el.dataset.v===i)
 if(A.trip){const q=A.trip.dots.find(k=>k.i===i);if(q)setProgress(q.f)}
 popup(xy,p[0],p[4]&&p[4]!==p[0]?p[4]:v.n,`<p class="note">${!alts.length?'本站已收录这一条线路':local()?'换乘线路':'途经本站'}</p>${alts.map(k=>localRow(u.keyLine[k],v)).join('')}${slim('near','放大站区','locate-fixed')}`)
 A.map.mark()
 if(update)sync(true)
}
function markDot(i){
 shut();paused();const t=A.trip,d=t?.dots[i]
 if(!d)return
 if(town())return pickStation(d.i)
 setProgress(d.f);const xy=t.meas.pt(d.f)
 locate(xy)
 popup(xy,d.n,tr().n+' · '+fmt(Math.round(t.km*d.f))+' km',`<div class="actions">${i>0?slim('mark','上一处','chevron-left',i-1):''}${i<t.dots.length-1?slim('mark','下一处','chevron-right',i+1):''}</div>${d.id!==undefined?full('stop','查看站点','train-front',d.id):''}`)
 sync(true)
}


function hint(o,n){
 const {key:k,id:i}=o,t=DB.routes[i],v=DB.towns[i]
 let a='',b=''
 if(k==='country'){a=cn(i);b='探索当地铁路'}
 if(k==='route'&&t){a=t.n;b=t.a+' — '+t.b+' · '+fmt(t.km)+' km'}
 if(k==='city'&&v){a=v.n;b='城市轨道 · '+v.current.length+' 条线路记录'}
 if(k==='plan'&&plans[i]){a=plans[i].n;b=plans[i].status}
 if(k==='metro'){a=urban()?.keyLine[i]?.[1];b=town()?.n}
 if(k==='mark'){a=A.trip?.dots[i]?.n;b='沿线位置 · 点击定位'}
 if(k==='ustop'){const p=urban()?.s[i];a=p?.[0];b=p?[...new Set(p[3].filter(l=>inEra(l)).map(l=>urban().keyLine[l[0]]?.[1]))].join(' / '):''}
 if(k==='track'){a=DB.tracks?.[i]?.name;b='铁路区段 · 点击查看'}
 if(k==='stop'){const p=DB.stops[i];a=p?.[0];b=p&&cn(p[1])}
 if(k==='event'){a=events.find(v=>v.year===i)?.n;b=i+' 年'}
 if(k==='place'){a=i;b=DB.co[o.c]?cn(o.c):'放大查看周边'}
 if(k==='way'){a=DB.waynames?.[i];b=['铁路底网','窄轨','停用线路'][o.kind]}
 return a?`<b>${esc(a)}</b><small>${esc(b)}${n>1?' · 共 '+n+' 条线路':''}</small>`:''
}
function clickMap(items,p){
 $('#layers').hidden=true
 const h=items[0],k=h.key,i=h.id
 if(k==='way'&&h.trackId>=0){drive('track',String(h.trackId)).catch(fail);return}
 if(k==='way'&&DB.byName?.has(i)){
  const hits=DB.byName.get(i).map(id=>DB.tracks[id]).filter(t=>t.tag===h.kind)
  const t=hits.find(t=>t.address.some(([pack,id])=>DB.maps[pack]?.[id]?.parts?.some(part=>part.b===h.geo)))||hits[0]
  if(t){drive('track',String(t.id)).catch(fail);return}
 }
 if(items.length>1&&['route','metro'].includes(k)){candidates(items);return}
 if(k==='place'||k==='way'){
  const place=k==='place'
  const xy=place?[h.x,h.y]:A.map.reverse(...p)||h.loc
  const near=DB.cities.find(v=>length(xy,[v.x,v.y])<23)
  return popup(xy,place?i:DB.waynames[i],place?DB.co[h.c]?cn(h.c):'城市':(['铁路底网','窄轨','停用线路'][h.kind]+' · OpenStreetMap'),(near?cityRow(near):'')+`<div class="actions">${full('near','查看周边','locate-fixed')+(place&&DB.areas.includes(h.c)?full('country','本地铁路','route',h.c):'')}</div>`)
 }
 drive(k,String(i),town()?String(S.u):'',false).catch(fail)
}
const emptySet=()=>{S.axis=0;S.keep=[];S.cross=false}
function filter(action,num){
 if(action==='axis'){if(S.axis!==num)S.keep=[];S.axis=num}
 if(action==='solo')S.keep=S.keep.length===1&&S.keep[0]===num?[]:[num]
 if(action==='filter'){
  const all=palettes[S.axis].map((_,i)=>i)
  let s=S.keep.length?S.keep:all
  s=s.includes(num)?s.filter(i=>i!==num):[...s,num]
  S.keep=s.length===all.length?[]:s
 }
 if(action==='cross')S.cross=!S.cross
 if(action==='resetFilter')emptySet()
 erase();repaint(true,false,true)
 if(A.drawer==='filter')filterPop()
}
function fail(e){
 A.loading=false;document.documentElement.classList.remove('fetching')
 console.warn('载入失败',e?.message)
 toast('部分数据暂时无法读取，请稍后重试')
}
async function drive(k,v='',z='',fromBox=false){
 const i=Number(v)
 const inSearch=A.search
 if(k==='close')return shut()
 if(k==='clear')return clearSelection()
 if(k==='sheet'){if(!A.swiping)resizePanel(!A.open);return}
 if(k==='shutter')return togglePanel()
 if(k==='focus')return focusUI()
 if(k==='back')return back()
 if(k==='collection')return openVolume('')
 if(k==='openVolume')return openVolume(v,z)
 if(k==='home'||k==='atlas')return go()
 if(k==='places')return places()
 if(k==='area'&&C[i])return go({a:i})
 if(k==='country'&&DB.co[v])return go(areaFor(v))
 if(k==='tab'){A.railTab=i;repaint(true,false,false);if(small()&&!A.open)resizePanel(true);return}
 if(k==='op'&&DB.opmap.has(v))return go({op:v})
 if(k==='op2')return go({op:S.op,op2:v})
 if(k==='pickOp')return search('op',{ops:DB.ops.filter(o=>o.n!==S.op),keys:['op'],title:'选择另一家运营方',choose:'op2'})
 if(k==='compareCo'){
  let c=DB.stats[v]?v:S.c&&DB.stats[S.c]?S.c:'CN'
  return go({...areaFor(c),versus:c==='JP'?'CN':'JP'})
 }
 if(k==='metric'){S.metric=i;S.period=0;return repaint(true,false,true)}
 if(k==='swapMetric')return go({...areaFor(S.versus),versus:S.c,metric:S.metric,period:S.period})
 if(k==='pairCo'){
  const base=i?S.c:S.versus,countries=DB.areas.filter(c=>DB.stats[c]?.[S.metric]?.length&&c!==base)
  return search('place',{countries,keys:['place'],title:'更换对比地区',choose:'setCo',side:i})
 }
 if(k==='setCo'&&inSearch)return go({...areaFor(inSearch.side?S.c:v),versus:inSearch.side?v:S.versus,metric:S.metric})
 if(k==='pairTrip'||k==='pickTrip'){
  const other=k==='pickTrip'||i===1?S.r:S.r2
  return search('routes',{routes:DB.routes.filter(t=>t.id!==other),keys:['routes'],title:'选择对比线路',choose:'setPair',side:k==='pickTrip'?1:i})
 }
 if(k==='setPair'&&inSearch)return go(inSearch.side?{r:S.r,r2:i}:{r:i,r2:S.r2})
 if(k==='nearRoutes')return findSimilar()
 if(k==='single')return go({r:i})
 if(k==='route'&&DB.routes[i]){
  const t=DB.routes[i],scope=S.op&&S.op===t.o?{op:S.op}:S.c&&covers(t,S.c)?current():S.a>=0&&t.areas.includes(S.a)?{a:S.a}:{}
  return go({...scope,r:i,viaHub:S.hub})
 }
 if(k==='city'&&DB.towns[i])return go({u:i})
 if(k==='system'&&town()){S.network=v;S.st=-1;erase();return repaint(true,true,false)}
 if(k==='metro'){
  const u=z?+z:S.u
  const active=u===S.u
  return go({u,line:i,network:active?S.network:'',st:fromBox&&active?S.st:-1,year:active?S.year:2026})
 }
 if(k==='ustop')return pickStation(i)
 if(k==='findUrban'){
  if(town()&&+z===S.u&&inSearch?.urban){shut();return pickStation(i)}
  await go({u:+z,st:i},'push',false)
  if(S.st>=0){const p=urban().s[S.st];A.map.focus(p[1],p[2],Math.max(A.map.cam.s,3100))}
  return
 }
 if(k==='hub')return go({hub:true})
 if(k==='track')return go({track:i,origin:z===''?-1:cleanId(z),viaHub:S.hub})
 if(k==='stop')return go({stop:i,viaHub:S.hub&&inHub(i)})
 if(k==='zoomStop'){const p=DB.stops[S.stop];if(p)A.map.focus(p[2],p[3],15500);return}
 if(k==='near'&&A.select){let [x,y]=A.select.xy;A.map.focus(x,y,Math.max(950,A.map.cam.s*3));return}
 if(k==='plan')return go({year:3000,plan:i})
 if(k==='future')return go({year:3000})
 if(k==='event')return eventPage(i)
 if(k==='eventPoint'){
  const e=events.find(p=>p.year===i)
  if(e){await go({year:i},'push',false);A.map.focus(...e.p,57);popup(e.p,e.n,e.year+' 年',slim('event','事件资料','history',i))}
  return
 }
 if(k==='historyYear')return go({year:i})
 if(k==='today')return S.year===3000?go():timeChange(2026)
 if(k==='lineYear')return go({u:S.u,line:S.line,year:i})
 if(k==='year')return timeChange(i)
 if(k==='times')return times()
 if(k==='compare'){
  paused();erase()
  if(S.year===2026){
   const v=town();S.year=v?Math.round(v.y0+(v.y1-v.y0)*.6):1964
  }
  S.compare=!S.compare
  if(small()&&A.open)resizePanel(false)
  return repaint(true,false,true)
 }
 if(k==='play'){
  if(S.st>=0)clearSelection()
  erase()
  if(A.open&&small())resizePanel(false)
  play();if(!A.playing)sync(true);return
 }
 if(k==='mark')return markDot(i)
 if(k==='marks')return routeMarks()
 if(k==='speed'){
  A.speed=A.speed===1?2:A.speed===2?4:A.speed===4?.5:1
  $('#speed').textContent=A.speed+'×';return
 }
 if(k==='follow'){
  if(!A.trip)return
  A.following=!A.following;A.map.orbit=0;A.map.active++
  if(A.following){
   const p=A.trip.meas.pt(A.progress)
   A.map.fly({x:p[0],y:p[1],s:clamp(A.map.desired(A.map.boundsFor(),1.25).s*4.1,A.map.framebox.lo,34000)},false)
  }else A.map.fit()
  return
 }
 if(k==='rewind'){stop();clearSelection();setProgress(0);sync(true);return}
 if(k==='globe'&&root()){
  erase();S.globe=!S.globe;A.map.globe.spin(52,25);toolbars();$('#layers').hidden=true;A.map.fit(false);sync(true);return
 }
 if(k==='fit'){clearSelection();A.following=false;if(S.globe)A.map.globe.spin(52,25);A.map.fit();return}
 if(k==='zoom')return A.map.zoom(i===1?1.62:1/1.62)
 if(k==='layers'){
  const b=$('#layers');b.hidden=!b.hidden
  if(!b.hidden){erase();options()}
  return
 }
 if(k==='layer'&&owns(A.settings,v)){
  A.settings[v]=!A.settings[v];options();A.map.globe.invalid=true;A.map.mark();return
 }
 if(k==='random'){
  const r=mapOnly()&&S.year===2026&&selected().length?selected():DB.routes
  return drive('route',String(r[Math.floor(Math.random()*r.length)].id))
 }
 if(k==='share'){
  sync(true)
  let url=location.protocol==='file:'?'https://samar1tan.github.io/World-Rail-Atlas/'+fragment():location.href
  try{await navigator.clipboard.writeText(url);toast('已复制当前视图的链接')}catch{
   show('share','分享当前视图','share-2',`<input class="copybox" readonly value="${esc(url)}" aria-label="分享网址"><p class="note">复制网址，即可打开同一条线路或同一年代。</p>`,'short')
   $('.copybox').select()
  }
  return
 }
 if(k==='save')return toggleSave(z,v)
 if(k==='saved'){if(A.saved.some(r=>r[0]==='track'))await loadTracks();if(A.saved.some(r=>r[0]==='stop'))await loadStops();return saved()}
 if(k==='about')return about()
 if(k==='book')return book(i||0)
 if(k==='gauge')return gauge(+z,i)
 if(k==='filtersInfo')return filtersInfo()
 if(k==='filterPop')return filterPop()
 if(['axis','solo','filter','cross','resetFilter'].includes(k))return filter(k,i)
 if(k==='allCross')return go({cross:true})
 if(k==='allType')return go({keep:[i]})
 if(k==='findCo')return search('place',{keys:['place']})
 if(k==='index')return search('routes')
 if(k==='contextIndex')return search('routes',{keys:['routes'],title:cardName()+' · 线路',routes:selected()})
 if(k==='cities')return search('city',{keys:['city','metro','station'],cities:DB.cities,title:'城市轨道索引'})
 if(k==='searchStops')return search('station',{title:(S.c?cn(S.c):'铁路')+' · 车站',code:S.c,intercity:true,keys:['station']})
 if(k==='searchUrban')return search('station',{title:(local()?.[1]||town().n)+' · 车站',urban:true,keys:['station']})
 if(k==='search')return search()
 if(k==='scope')return setScope(v)
 if(k==='more'&&inSearch){inSearch.limit+=70;return runSearch()}
}


function attach(){
 const win=$('#pop')
 win.oncancel=e=>{e.preventDefault();shut()}
 win.addEventListener('click',e=>{
  if(e.target!==win)return
  const bb=win.getBoundingClientRect()
  if(e.clientX<bb.left||e.clientX>bb.right||e.clientY<bb.top||e.clientY>bb.bottom)shut()
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]')
  if(!e.target.closest('#layers')&&b?.dataset.do!=='layers')$('#layers').hidden=true
  if(!b||b.disabled)return
  const {do:k,v,z}=b.dataset
  e.preventDefault()
  drive(k,v,z,!!b.closest('#stationbox')).catch(fail)
 })
 document.addEventListener('submit',e=>{
  if(e.target.id==='selectYear'){e.preventDefault();timeChange(+$('#manualyear').value)}
 })
 document.addEventListener('input',e=>{
  if(e.target.id!=='metric')return
  S.period=+e.target.value
  const temp=document.createElement('div')
  temp.innerHTML=indicatorChart(S.c,S.versus,S.metric)
  for(const sl of ['.pairRows','#metricYear','#pairYear'])if($(sl,temp)&&$(sl))$(sl).replaceWith($(sl,temp))
 })
 document.addEventListener('change',e=>{
  if(['metric','trackTime'].includes(e.target.id))sync(true)
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Tab'&&win.open)return
  if(e.key==='Escape'&&!win.open){e.preventDefault();back().catch(fail);return}
  if(e.target.matches('textarea,input,select,[contenteditable]')||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
  if(e.key==='/'||(e.key==='f'&&e.target===$('#map'))){e.preventDefault();search();return}
  if(e.key===' '&&!win.open&&!$('#dock').hidden&&!e.target.closest('a,button')){e.preventDefault();drive('play').catch(fail)}
  if(e.target.closest('#results')&&e.key.startsWith('Arrow')){
   const arr=$$('#results button'),id=arr.indexOf(e.target)
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault()
    if(id===0&&e.key==='ArrowUp')$('#q').focus()
    else arr[clamp(id+(e.key==='ArrowDown'?1:-1),0,arr.length-1)]?.focus()
   }
  }
 })
 let y
 $('#panel').addEventListener('pointerdown',e=>{
  if(!e.target.closest('#grip'))return
  e.target.setPointerCapture(e.pointerId);y=e.clientY;A.swiping=false
 })
 $('#panel').addEventListener('pointerup',e=>{
  if(y==null)return
  const diff=e.clientY-y;y=null
  if(Math.abs(diff)>=16){A.swiping=true;resizePanel(diff<0);defer('swipe',()=>A.swiping=false,300)}
 })
 $('#panel').addEventListener('pointercancel',()=>y=null)
 window.addEventListener('resize',()=>defer('resize',()=>{
  if(!small())A.open=false
  visibility();where();if(!A.playing&&!A.dragging)dock();A.map.resize()
 },150))
 window.addEventListener('popstate',restore)
 window.addEventListener('hashchange',restore)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&A.playing){stop();sync(true)}})
 trackIn()
}
async function start(){
 if(typeof oldJapanLink==='function'&&oldJapanLink())return
 const [,stats]=await Promise.all([initData(),pull('indicators'),ready])
 DB.stats=stats
 validSave()
 Object.assign(A,{sync,position,timeChange,hint,mapClick:clickMap,blank:()=>{if(A.open)resizePanel(false);clearSelection();$('#layers').hidden=true}})
 A.map=new Atlas()
 document.addEventListener('atlasnames',()=>A.map.mark())
 attach()
 try{await go(parse(),'initial',false)}catch(e){fail(e);await go({},'initial',false)}
 $('#boot').remove()
 document.body.classList.add('ready')
 A.map.mark()


}
start().catch(e=>{
 console.error('无法初始化图鉴',e)
 const box=$('#boot')
 if(box){
  box.innerHTML=`<b>暂时无法展开图鉴</b><p class="note">请检查网络，并使用新版浏览器。</p><button class="full" id="retry">重新载入</button>${japan('前往日本篇')}`
  $('#retry').onclick=()=>location.reload()
 }
})
