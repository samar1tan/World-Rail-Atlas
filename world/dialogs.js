import {requestBook,volumeMatches,homeBooks} from './gateway.js'
import {loadTracks,associated,railRow,hubRow,hub,stationTerm,trainKey} from './tracks.js'
import {$,$$,S,A,C,DB,esc,icon,clamp,normal,act,btn,link,japan,types,cn,fmt,opn,opcol,areaList,selected,focusList,continent,belongs,inArea,visible,tripData,loadStops,loadCity,inEra,mActive,local,town,urban,tr,tr2,modes,stopsInCity,cardName,small,pull,defer,asynccatch} from './core.js'
import {arrow,save,tabs,slim,full,mCoin,tripRow,coRow,opRow,localRow,cityRow,stopRow,planRow,cityStopRow,introJapan,continentTiles,legend} from './ui.js'
import {plans,events,features,keyPoints,sources} from './content.js'
import {art,railCar,gaugeFigure} from './art.js'
import {stop} from './dock.js'
const modal=()=>$('#pop')
export function shut(){
 const d=modal()
 if(d.open)d.close()
 A.drawer='';A.search=null
}
export function show(id,title,ico,body,cls='',before=''){
 const d=modal()
 if(A.playing)stop()
 A.drawer=id
 $('#layers').hidden=true
 d.className=cls
 d.innerHTML=`<div class="pophead">${icon(ico,23)}<h2 id="popname">${esc(title)}</h2>${btn('close','关闭','x','','',21)}</div>${before}<div class="popbody">${body}</div>`
 if(!d.open)d.showModal()
}
const noResults=(msg='没有匹配项，试试简短的地名、线路名或罗马字。')=>`<div class="nothing">${icon('scan-search',29)}<span>${esc(msg)}</span></div>`
const scopes={volumes:'分册',all:'全部',routes:'列车',track:'铁路',place:'国家和地区',city:'城市',metro:'城轨线',station:'车站',op:'运营方',plan:'规划'}
const words=['all','volumes','routes','track','city','metro','station','op','place','plan']
const hints={volumes:'如 中国铁路、G1、京沪高铁、赣州西、瑞士',track:'搜线路或车站，如 京九铁路、赣州、巴黎',all:'如 京沪高铁、伦敦、银座线、Amtrak',routes:'如 欧洲之星、冰川快车、北京',city:'如 东京、上海、Paris、London',metro:'如 杭州 1 号线、银座线、Northern',station:'如 北京南、浅草、King’s Cross',op:'如 JR、法国国铁、Amtrak',place:'如 瑞士、中国、Japan、CH',plan:'如 跨境、中央新干线、Alto'}
const searchTitle={volumes:'铁路分册',track:'铁路区段检索',all:'搜索图鉴',routes:'世界线路索引',city:'城市轨道',place:'选择国家和地区',metro:'城轨线路',station:'查找车站',op:'运营方索引',plan:'未来铁路'}
let metroPromise
async function searchData(){
 if(metroPromise)return metroPromise
 if(location.protocol!=='file:'){
  metroPromise=pull('slices/local').then(rows=>{
   DB.metros=rows.map(([id,i,n,alt])=>({i,v:DB.towns[id],p:[n,0,0,[],alt],name:normal(n+alt)}))
  }).catch(e=>{metroPromise=null;throw e})
  return metroPromise
 }
 metroPromise=Promise.all([...new Set(DB.cities.map(v=>v.pack))].map(p=>pull('metro'+p))).then(async packs=>{
  const stops=[]
  const all=Object.assign({},...packs)
  for(const v of DB.cities){
   const s=all[v.id].s
   s.forEach((p,i)=>{
    if(p[3].some(x=>inEra(x,2026)))stops.push({v,p,i,name:normal(p[0]+(p[4]||''))})
   })
  }
  DB.metros=stops
 }).catch(e=>{metroPromise=null;throw e})
 return metroPromise
}
export function tabsHTML(s){
 const u=words.filter(k=>s.keys.includes(k))
 return u.length<2?'':`<div class="strip">${u.map(k=>`<button ${act('scope',k)} class="${k===s.k?'on':''}" aria-pressed="${k===s.k}">${scopes[k]}</button>`).join('')}</div>`
}
export function search(k='all',opts={}){
 let keys=opts.keys||words
 const s=A.search={k,q:'',limit:55,keys,...opts}
 const title=s.title||searchTitle[k]
 const form=`<div class="querygroup"><div class="query">${icon('search',20)}<input id="q" name="q" type="search" inputmode="search" placeholder="${esc(s.hint||hints[k])}" aria-label="搜索" autocomplete="off" maxlength="84" spellcheck="false" value="${esc(s.q)}"></div>${tabsHTML(s)}</div>`
 show('find',title,k==='city'||k==='metro'?'train-front-tunnel':k==='routes'?'route':k==='op'?'building-2':'search','', 'search',form)
 const el=$('#q'),out=$('.popbody',modal());out.id='results'
 el.oninput=()=>{s.q=el.value;s.limit=55;defer('finder',()=>runSearch(true),80)}
 el.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return
  if(e.key==='Enter'){
   e.preventDefault();runSearch(true)
   const hit=$('#results .directory')
   if(!s.wait||hit?.classList.contains('hubEntry'))hit?.click()
   else s.submit=s.q
  }
  if(e.key==='ArrowDown'){e.preventDefault();$('#results .directory')?.focus()}
 }
 runSearch(true)
 if(!small()||k==='all'||k==='station')el.focus({preventScroll:true})
}
function prepareSearch(s){
 if(s.wait||s.err)return
 const tasks=s.keys.includes('volumes')&&!s.choose?requestBook(s):[]
 if(!DB.tracks&&(s.keys.includes('track')||s.k==='routes')&&!s.choose)tasks.push(loadTracks())
 if(!DB.stopIndex&&s.keys.includes('station')&&!s.urban)tasks.push(loadStops())
 if(!DB.metros&&s.keys.includes('station')&&!s.urban&&!s.intercity)tasks.push(searchData())
 if(!tasks.length)return
 s.wait=1
 Promise.allSettled(tasks).then(results=>{
  s.err=results.some(r=>r.status==='rejected')
  s.wait=0
  if(A.search!==s||A.drawer!=='find')return
  runSearch(false)
  if(!s.wait&&s.submit&&s.submit===s.q){s.submit='';$('#results .directory')?.click()}
 })
}
const firstRoutes=arr=>{
 const choices=new Set(features)
 return [...features.map(k=>DB.routes[k]).filter(t=>arr.includes(t)),...arr.filter(t=>!choices.has(t.id))]
}
export function runSearch(reset=false){
 const s=A.search,body=$('#results')
 if(!s||A.drawer!=='find'||!body)return
 const scroll=body.scrollTop
 const {k,q}=s,query=normal(q),tokens=q.trim().split(/[\s,，]+/).map(normal).filter(Boolean)
 if(k==='volumes'||k==='station'||k==='track'||query&&(k==='all'||k==='routes'))prepareSearch(s)
 const permit=key=>(k==='all'||k===key)&&s.keys.includes(key)
 const list=[]
 const term=stationTerm(query)
 const matched=query&&!s.choose&&(permit('routes')||permit('track'))?associated(s,query):{routes:new Map(),tracks:new Map()}
 const push=(value,index,name,html,rank=0)=>{
  if(query&&!(index.includes(query)||tokens.every(p=>index.includes(p))))return
  const label=query?normal(name):''
  const score=query?(label===query?0:label.startsWith(query)?8:label.includes(query)?15:index.startsWith(query)?21:29)+rank:rank
  list.push({value,html,score})
 }
 volumeMatches(list,s,query)
 if(permit('place')){
  const co=s.countries||DB.areas
  co.forEach(c=>{
   const p=DB.co[c];if(p)push(c,normal(p[0]+p[1]+c+C[p[2]]?.[0]),query===c.toLowerCase()?c:p[0],x=>coRow(x,s.choose||'country'),1)
  })
 }
 if(permit('city')){
  for(const v of s.cities||DB.cities)push(v,v.index,v.n,x=>cityRow(x),2)
 }
 if(permit('track')&&query){
  const focus=normal(hub.name+hub.alias.split('京九铁路')[0])
  if(term.length>=2&&focus.includes(term)&&!/[南北东]站?$/.test(query))list.push({score:['赣州','贛州','ganzhou','江西赣州','赣南','赣州市','赣州铁路枢纽'].includes(query)?-13:6,html:hubRow})
 }
 if(permit('track')&&DB.tracks&&(k==='track'||query)){
  const q0=trainKey(query),terms=tokens.map(trainKey)
  for(const t of DB.tracks){
   const near=matched.tracks.has(t.id)
   if(query&&!near&&!t.index.includes(q0)&&!terms.every(a=>t.index.includes(a)))continue
   const v=matched.tracks.get(t.id)??-1
   const rank=!query?0:trainKey(t.name)===q0?1:near?(matched.exact?.has(v)?7:11):trainKey(t.name).startsWith(q0)?10:19
   list.push({value:t,score:rank+(t.tag===2?8:0)+(term&&/专用线|道$|支线$|铁路货场|联络线/.test(t.name)&&!t.name.includes(query)?13:0),html:r=>railRow(r,v)})
  }
 }
 if(permit('routes')){
  let rows=s.routes||DB.routes
  if(!query&&!s.ordered)rows=firstRoutes(rows)
  for(const t of rows){
   const endpoint=term.length>=2&&(trainKey(t.a).startsWith(term)||trainKey(t.b).startsWith(term))&&!query.endsWith('站')
   if(endpoint&&!s.choose&&!t.official&&k==='all'&&normal(t.n)!==query){
    const marked=features.includes(t.id)
    list.push({value:t,score:marked?5.5:10.5,html:tripRow})
   }else if(matched.routes.has(t.id)){
    const v=matched.routes.get(t.id),p=DB.stops[v]
    const sc=normal(t.n)===query?0:t.official?2:matched.exact?.has(v)?11:23
    list.push({value:t,score:sc,html:x=>{
     const card=tripRow(x,s.choose||'route')
     return t.official||!p?card:card.replace('</small>', ' · '+esc(p[0])+' 附近</small>')
    }})
   }else push(t,t.index,t.n,x=>tripRow(x,s.choose||'route'),0)
  }
 }
 if(permit('op'))for(const o of s.ops||DB.ops)push(o,normal(o.n+opn(o.n)),opn(o.n),x=>opRow(x,s.choose||'op'),3)
 if(permit('metro')){
  for(const obj of DB.localLines){
   const {v,l,index}=obj
   if(!query&&l[7]!==0)continue
   push(obj,index,l[1],x=>localRow(x.l,x.v,true),2)
  }
 }
 if(permit('plan'))for(const p of plans)push(p,normal(p.n+p.type+p.ends.join('')+p.c.map(cn).join('')),p.n,planRow,3)
 if(permit('station')&&(k!=='all'||query)){
  if(s.urban){
   for(const {i,p} of stopsInCity())push({i,p},normal(p[0]+p[4]),p[0],x=>cityStopRow(x.i,x.p,town()),0)
  }else{
   if(!s.intercity&&DB.metros){
    for(const obj of DB.metros){
     if(s.code&&!belongs(obj.v.c,s.code))continue
     if(query&&!obj.name.includes(query)&&!tokens.every(p=>obj.name.includes(p)||obj.v.index.includes(p)))continue
     if(query&&!tokens.some(p=>obj.name.includes(p)))continue
     push(obj,obj.name+obj.v.index,obj.p[0],x=>cityStopRow(x.i,x.p,x.v),4)
    }
   }
   if(DB.stopIndex){
    const listByRegion=s.code&&s.code!=='CN'?DB.stopByCo.get(s.code)||[]:null
    for(let n=0;n<(listByRegion?.length??DB.stops.length);n++){
     const i=listByRegion?.[n]??n
     const v=DB.stops[i],idx=DB.stopIndex[i]
     if(s.code&&!belongs(v[1],s.code))continue
     if(query&&term!==query&&stationTerm(v[0])===term){
      list.push({score:k==='station'||query.endsWith('站')?-2:4,value:i,html:stopRow})
      continue
     }
     if(query&&!idx.includes(query)&&!(tokens.length>1&&tokens.every(p=>idx.includes(p)||normal(cn(v[1])).includes(p))))continue
     push(i,idx+cn(v[1]),v[0],stopRow,5)
    }
   }
  }
 }
 if(query||k==='all')list.sort((a,b)=>a.score-b.score)
 if(!list.length&&query&&k==='routes'&&s.keys.includes('track')&&DB.tracks){
  for(const item of DB.tracks)if(item.index.includes(trainKey(query)))list.push({value:item,html:t=>railRow(t)})
 }
 const rest=list.length-s.limit
 const title=s.wait?'正在加入线路和车站…':s.err?'部分索引尚未载入':(query?'匹配 ':'共 ')+fmt(list.length)+' 条记录'
 const start=k==='all'&&!query?`<div class="contgrid">${continentTiles().replace(/^<div class="contgrid">|<\/div>$/g,'')}</div>${homeBooks()}<h3>从一趟列车开始</h3>${features.slice(0,6).map(i=>tripRow(DB.routes[i])).join('')}${introJapan()}`:''
 const listHTML=list.slice(0,s.limit).map(t=>t.html(t.value)).join('')
 body.innerHTML=start?`<div style="height:11px"></div>${start}`:`<div class="searchmeta"><span role="status">${title}</span>${s.label?esc(s.label):k==='routes'&&!s.routes?slim('random','随机一趟','shuffle'):''}</div>${listHTML||(!s.wait?noResults():'<div class="nothing"><div class="rolling"></div></div>')}${rest>0?full('more','再看 '+Math.min(70,rest)+' 条','chevron-down'):''}`
 body.scrollTop=reset?0:scroll
}
export function setScope(k){
 const s=A.search
 if(!s)return
 s.k=k;s.limit=55
 $('#q').placeholder=s.hint||hints[k]
 for(let b of $$('.querygroup .strip button')){
  const yes=b.dataset.v===k;b.classList.toggle('on',yes);b.setAttribute('aria-pressed',yes)
  if(yes)b.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 runSearch(true)
}
export function places(){
 show('places','从六大洲出发','earth',continentTiles()+full('findCo','查找国家和地区','search')+full('compareCo','各地铁路统计对比','chart-spline')+introJapan())
}
export function filterPop(){
 const list=DB.routes.filter(inArea)
 show('filter','筛选 · '+cardName(),'sliders-horizontal',legend(list)+full('close','在图上查看 '+selected().length+' 条','map','','strong'),'short')
}
export function saved(){
 const row=([kind,v])=>{
  const id=Number(v)
  if(kind==='country'&&DB.areas.includes(v))return coRow(v)
  if(kind==='city'&&DB.towns[id])return cityRow(DB.towns[id])
  if(kind==='op'&&DB.opmap.has(v))return opRow(DB.opmap.get(v))
  if(kind==='route'&&DB.routes[id])return tripRow(DB.routes[id])
  if(kind==='track'&&DB.tracks?.[id])return railRow(DB.tracks[id])
  if(kind==='plan'&&plans[id])return planRow(plans[id])
  if(kind==='stop'&&DB.stops[id])return stopRow(id)
  if(kind==='area'&&C[id])return `<button class="directory" ${act('area',id)}>${icon('earth',22)}<span><b>${C[id][0]}</b><small>${C[id][6]}</small></span>${arrow}</button>`
  if(kind==='metro'){
   const [u,k]=String(v).split('-').map(Number),v0=DB.towns[u],l=v0?.lines.find(j=>j[0]===k)
   return l?localRow(l,v0,true):''
  }
  return ''
 }
 const rows=A.saved.map(([kind,v])=>{const r=row([kind,v]);return r?`<div class="favrow">${r}${btn('save','移除收藏','x',v,'',18,kind)}</div>`:''}).join('')
 show('saved','我的收藏','bookmark',rows?rows+'<p class="note">收藏保存在当前浏览器，清除网站数据会移除收藏。日本篇设有独立收藏夹。</p>':art(7,'storypic')+'<h3>留一张自己的线路表</h3><p>在地区、线路、运营方或车站的详情中点书签，就能在这里找到它。</p>'+full('index','去逛线路索引','route'))
}
export function routeMarks(){
 if(!A.trip)return
 const t=A.trip
 show('marks',town()?'巡游车站':'沿线地点','list',t.dots.map((d,i)=>`<button class="directory" ${act('mark',i)}>${icon('circle-dot',18)}<span><b>${esc(d.n)}</b></span><em>${fmt(Math.round(t.km*d.f*10)/10)} km</em>${arrow}</button>`).join(''))
}
export function times(){
 const v=town(),low=Number($('#yearbar')?.min)||1825
 const yrs=v?[...new Set(Object.values(urban().active).flat().map(l=>l[1]).filter(y=>y>0))].sort((a,b)=>a-b):events.map(v=>v.year)
 const controls=`<form class="chooseYear" id="selectYear"><input type="number" id="manualyear" min="${low}" max="2026" value="${Math.min(2026,S.year)}" required aria-label="年份"><span>年</span><button type="submit" class="full strong">查看</button></form>`
 const shortcuts=`<div class="timegrid">${[...yrs,2026].map(y=>`<button class="${S.year===y?'on':''}" ${act('year',y)}>${y===2026?'当代':y}</button>`).join('')}</div>`
 show('times',v?v.n+' · 车站年代':'选择年代','history',controls+shortcuts+(v?'<p class="note">列出已收录的线路区段开通年份。选择资料全图可看到没有年份的区段。</p>':full('book','图解世界铁路年表','book-open',4)+full('future','去看规划中的铁路','route')),'short')
}
export function eventPage(y){
 const ev=events.find(e=>e.year===y);if(!ev)return
 let more=''
 if(ev.jump==='japan')more=japan('日本篇 · 1872 年','#year=1872','full')
 else if(typeof ev.jump==='number')more=tripRow(DB.routes[ev.jump])
 else if(DB.citymap.has(ev.jump))more=cityRow(DB.citymap.get(ev.jump))
 show('event',ev.year+' · '+ev.n,'history',art(y<1900?6:y===1964||y===2011?1:y===2018?2:y===2006?4:0,'storypic')+`<p>${ev.desc}</p>${ev.jump!=='japan'?link(ev.url,'资料出处'):''}${more}${full('historyYear','在世界图上查看这一年','earth',y)}${full('eventPoint','放大事发地周围的铁路','map-pin',y)}${slim('book','返回铁路年表','chevron-left',4)}`)
}


const gaugeSet=[[1000,'米轨','瑞士雷蒂亚铁路'],[1067,'窄轨','日本东海道本线'],[1435,'标准轨','东海道新干线'],[1676,'宽轨','印度宽轨铁路']]
const gc=[1,2]
function gaugePage(){
 const side=i=>{
  const [mm,key,name]=gaugeSet[gc[i]]
  return `<div class="diag"><b>${key}</b>${gaugeFigure(mm,opcol[i])}<small>${name}</small><div class="strip">${gaugeSet.map(([s],k)=>`<button ${act('gauge',k,i)} class="${gc[i]===k?'on':''}">${s}</button>`).join('')}</div></div>`
 }
 let difference=Math.abs(gaugeSet[gc[0]][0]-gaugeSet[gc[1]][0])
 return `<h3>两条钢轨之间有多宽？</h3><p>把下面的轮对调成不同轨距。轨距取两股钢轨内侧之间的距离，单位是毫米。</p><div class="pairVis">${side(0)}${side(1)}</div>
 <div class="scalecompare">${gc.map((g,i)=>`<div class="dist"><b>${fmt(gaugeSet[g][0])}</b><span style="--col:${opcol[i]};width:${gaugeSet[g][0]*.048}%"></span></div>`).join('')}<b>${difference?'两者相差 '+difference+' 毫米':'两边的轨距相同'}</b></div>
 <p>相同轨距是固定轮距列车跨线运行的条件之一。供电、信号和车辆的外形尺寸也得相互匹配。</p>
 ${tripRow(DB.routes[20])}${tripRow(DB.routes[16])}<div class="creditList">${link('https://www.rhb.ch/en/portrait/key-figures/infrastructure/','雷蒂亚铁路')+link(sources.wp2,'JR 东海')+link('https://nfr.indianrailways.gov.in/uploads/files/1567770997122-S8.pdf#page=71','印度铁路')}</div>`
}
export function gauge(i,v){gc[i]=v;$('.popbody',modal()).innerHTML=gaugePage()}
const skyline=(under)=>{
 const c=under?'#1468ae':'#0a896b'
 return `<svg viewBox="0 0 260 111" role="img" aria-label="${under?'专用地下隧道，地铁列车':'地面街道，带接触网的有轨电车'}"><rect x="0" y="0" width="260" height="111" rx="8" fill="#eaf6fc"/>
 <circle cx="219" cy="22" r="13" fill="#ffdfae"/>
 <path d="M0 68V39H21V20H59V31H85V46H115V27H131V5H169V42H189V33H202V52H235V40H260V68" fill="#c0d9e7"/><path d="M28 28H51M28 36H51M139 14H160M139 22H160M139 30H160" stroke="white" stroke-width="3" stroke-dasharray="4 3"/>
 <rect y="65" width="260" height="46" fill="#ded6c7"/><path d="M0 66H260" stroke="#556e80" stroke-width="2"/>
 <path d="M7 51h23l7 6h6v6H7zM200 51h36l8 6h6v6h-50z" fill="#a76252"/>
 <path d="M13 62h4m13 0h4m177 0h4m20 0h4" stroke="#3d505c" stroke-width="5" stroke-linecap="round"/>
 ${under?'<rect y="72" width="260" height="35" fill="#617589"/>':'<path d="M37 64V15H210V64M37 22H210M67 41l15-11-9-8" fill="none" stroke="#516c7d" stroke-width="1.75"/>'}
 <g transform="translate(0,${under?39:0})"><line x1="0" y1="65" x2="260" y2="65" stroke="#364458" stroke-width="2"/>
 <g fill="#fff" stroke="${c}" stroke-width="1.8"><rect x="57" y="39" width="72" height="21" rx="3"/><path d="M133 39h49q4 0 8 6l6 10v5h-63z"/></g>
 <path d="M61 46h62m14 0h46" stroke="#384e65" stroke-width="6" stroke-dasharray="9 3"/>
 <path d="M57 55h72m4 0h62" stroke="${c}" stroke-width="4"/><path d="M64 62h10m38 0h10m18 0h10m27 0h10" stroke="#2d4557" stroke-width="5"/></g></svg>`
}
function urbanBook(){
 const view=(id,title,txt,di)=>`<button class="diag vehicle" ${act('metro',id,95)}><b>${title}</b>${skyline(di)}<small>${txt} ›</small></button>`
 return `<h3>同一座城，地上和地下</h3><p>点击剖面图，在巴黎的两种线路之间切换。</p><div class="pairVis">${view(369,'有轨电车','巴黎 T3a',false)}${view(352,'地铁','巴黎 1 号线',true)}</div>
 <p>有轨电车常沿街运行，可以和道路平交。地铁通常有独立路权，也会走高架或地面。图中只画出两种典型场景。</p>
 <h3>电车一定在街上跑吗？</h3><p>在日语中，「電車」也可以指依靠电力、装有牵引电机的客车。地铁、通勤线和新干线都能用电力动车组。想特指沿街铺轨的电车，可看「路面電車」。</p>
 ${localRow(DB.towns[114].lines.find(l=>l[0]===324),DB.towns[114],true)}
 ${localRow(DB.towns[114].lines.find(l=>l[0]===416),DB.towns[114],true)}
 ${introJapan()}${link('https://www.ratp.fr/vos-lignes/tram/t3a','RATP · 巴黎 T3a')+link('https://www.ratp.fr/vos-lignes/metro/1','巴黎地铁 1 号线')}`
}
function across(){
 const line=(a,b,c)=>`<div class="crossDiagram" style="--bc:${c}"><b>${a}</b><i></i><b>${b}</b></div>`
 return `${art(8,'storypic')}<h3>在同一列车上穿过海峡</h3>
 ${line('伦敦','英国隧道口','#2774b4')+line('英国隧道口','法国隧道口','#566073')+line('法国隧道口','巴黎','#bd4233')}
 <p>去巴黎的欧洲之星先沿英格兰东南部行驶，再进入英法海峡隧道。驶出隧道后，列车沿法国北部的高速铁路继续前进。</p>
 ${tripRow(DB.routes[0])}${link(sources.hm6,'欧洲之星资料')}
 <h3>跨过山岭，越过国境</h3>${line('昆明南','磨憨','#2774b4')+line('磨丁','万象','#0e856b')}
 <p>中老铁路连接中国和老挝。磨憨与磨丁分别位于边境两侧。在线路巡游中寻找两站，看看列车怎样从高原进入河谷。</p>${tripRow(DB.routes[77])}${link(sources.wf6,'中老铁路资料')+full('allCross','在图上只看跨国列车','earth')}`
}
function serviceBook(){
 return `${art(1,'storypic')}<h3>一趟列车有几种看法？</h3><p>同一趟列车可以是高速动车组，也可以跑夜班。线路索引按一种主要特色归类。点击车身可在全图单看一类。</p>
 <div class="rules">${types.map(([a,c,ic,t],i)=>`<button class="ruleItem" ${act('allType',i)}>${railCar(i,c,68)}<span><b>${a}</b>${t}</span>${arrow}</button>`).join('')}</div>
 <h3>新干线、在来线和 JR</h3>
 <p>新干线和在来线区分铁路系统，JR 和私铁区分运营方。在日本篇试着给同一张铁路图换两次颜色，观察一家公司怎样同时经营高速和在来铁路。</p>
 ${introJapan()}${full('compareCo','比较各地的里程与运输量','chart-spline')+full('op','看看 JR 东海的列车','building-2','JR Central')}`
}
const datesBook=()=>art(6,'storypic')+`<h3>沿时间向前走</h3><p>选一件事，看看它发生在哪里。也可以播放地图下方的时间轴，比较铁路如何在不同地区出现。</p>`+events.map(e=>`<button class="directory" ${act('event',e.year)}><b class="impact">${e.year}</b><span><b>${e.n}</b><small>${cn(e.c)}</small></span>${arrow}</button>`).join('')+full('future','未来的铁路会通向哪里？','route')
export function book(k=0){
 const key=clamp(k,0,4)
 show('book','铁道百科','book-open',[serviceBook,urbanBook,gaugePage,across,datesBook][key](),'read','<div class="booktabs">'+tabs('book',['列车','城轨','轨距','跨境','年表'],key)+'</div>')
}
export function filtersInfo(){
 show('filtersInfo','读懂图例','layers',`<dl class="keys"><dt>点列车</dt><dd>单独显示一类，再点恢复。右侧方框可以多选。</dd><dt>列车类型</dt><dd>每条线路按资料中的主要特色归入一组。</dd><dt>最高速度</dt><dd>部分区段的最高速度或车型的资料速度，和全程平均速度不同。</dd><dt>关联年代</dt><dd>列车服务、线路前身或相关铁路首次启用的年份。</dd><dt>跨国列车</dt><dd>按行程所经地的资料分组筛选。中国内地与港澳台地区的线路列在同一组。</dd><dt>灰色细线</dt><dd>当代铁路底网或其他线路的轮廓。在历史视图中以蓝线表示截至当时的关联记录。</dd></dl>${full('book','图解列车类型','book-open')}${full('about','查看数据口径','circle-help')}`)
}


export function about(){
 const refs=(...a)=>`<div class="creditList">${a.map(([u,t])=>link(u,t)).join('')}</div>`
 show('about','使用方法与数据来源','circle-help',`<h3>世界铁道图鉴</h3>
 <p>从六大洲进入国家和地区，切换到城轨城市，再展开一条线路。点站名看换乘，播放列车沿线巡游。这里用铁路认识世界，实时班次和可乘区间请向运营方确认。</p>
 <dl class="keys"><dt>缩放</dt><dd>双指或滚轮，拖动平移，定位键回到所选范围。</dd><dt>键盘</dt><dd>按 / 搜索，Esc 返回。地图获得焦点后，方向键平移，+ 和 − 缩放。</dd><dt>手机</dt><dd>轻点或上拉面板顶部的短横条。展开后向下滑动横条，可回到地图。</dd><dt>分享</dt><dd>链接记录选中的线路、图层分类和年代。收藏仅在当前浏览器保存。</dd></dl>
 ${full('places','选择探索地区','earth')}
 <h3>长途与地方列车</h3><p>收录 ${fmt(DB.routes.length)} 条代表性记录，涉及 ${DB.nr} 个国家和地区。其中 1,538 条线路来自 World Train Map 2026 年 11 月版。昌赣、赣深两段按公开车站资料与开放铁路区段另行绘制。名称和说明经翻译、归类与校订。运营方按资料署名分组，可能包括联合运营和历史服务。</p>
 ${refs(['https://worldtrainmap.com/dataset/','World Train Map'],['https://doi.org/10.5281/zenodo.21322030','Zenodo 数据快照'],['https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'])}
 <p>沿线地标按轨迹进度定位。部分线路仅列邻近站点。地面起伏取自低分辨率数字高程模型，曲线显示途经地表，列车可能在桥上或隧道中运行。</p>
 <h3>铁路与车站</h3><p>铁路底网和站点由 © OpenStreetMap contributors 等开放资料经抽稀、合并、空间匹配和筛选制作。索引将相距约 400 米以内的站点与已命名轨迹关联。邻近关系用于探索，不能据此判断停站或换乘。${fmt(DB.ns)} 个站点包含历史、货运或不完整记录。是否仍在运营请查官方公告。</p>
 ${refs(['https://www.openstreetmap.org/copyright','© OpenStreetMap contributors'],['https://cartobaldrica.github.io/RailGlobe/','RailGlobe'],['https://loporail.com/datasets/stations/','LopoRail'],['https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0'])}
 <h3>城市轨道</h3><p>${DB.nu} 座城市和都市圈，共 ${fmt(DB.ua)} 条站点记录。不同资料的城市范围及系统完整度不同，部分含市郊铁路、电车和历史线。分段历史图按 Citylines 原始起止年展示，缺年区段只在资料全图显示。Zouzou 和开放地图的站序补图用虚线连接。实际开通情况以当地运营方为准。</p>
 ${refs(['https://www.citylines.co/data','Citylines.co'],['https://zouzou.app/zh/data','Zouzou'],['https://opendatacommons.org/licenses/dbcl/1-0/','DbCL'])}
 <h3>年代、规划和统计</h3><p>代表线路的关联年代以资料记载为准，可能早于该列车今天的名称。年代筛选保留当代线形供定位。规划和在建项目选录 ${plans.length} 项，均附项目资料。各地数据对比采用世界银行 WDI 所录铁路里程及客货周转量，单位已换算，原始缺值留空。</p>
 ${refs(['https://data.worldbank.org/indicator/IS.RRS.TOTL.KM','世界银行 WDI'],['https://datacatalog.worldbank.org/public-licenses','世界银行许可'])}
 <h3>底图与隐私</h3><p>地形与水系只作方位参考。国家和地区名称用于检索和统计。本图不绘制政治边界，不用于导航、测量或划界。地形基于 Mapzen Terrain Tiles，包括 USGS 的 SRTM、GMTED2010 和 NOAA 的 ETOPO1。</p>
 <p>本站不要求注册，不请求设备定位。搜索、筛选在本机完成。在线版的可选街道细节会向 OpenFreeMap 请求所看区域的图块，默认关闭。访问外部资料或站点时，相关服务会接收常规网络请求信息。</p>
 ${refs(['https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth'],['https://github.com/tilezen/joerd/blob/master/docs/attribution.md','Mapzen 地形来源'],['https://openfreemap.org/','OpenFreeMap'],['https://openmaptiles.org/','OpenMapTiles'])}
 <h3>再利用</h3><p>原创程序采用 MIT 许可。开放地图衍生数据库按 ODbL 1.0 提供。日本篇包含日本国土交通省的独立数据，其中部分历史分析图限非商业使用。场景为 AI 生成的主题插画。</p>
 ${refs(['./data-world.html','数据下载与加工说明'],['./assets/licenses.txt','开源组件许可'],['./world/trains-license.txt','列车数据许可'])}${introJapan()}`,'read')
}
export function candidates(items){
 const ids=[...new Set(items.map(o=>o.id))]
 const rows=items[0].key==='metro'?ids.map(i=>localRow(urban().keyLine[i])).join(''):ids.map(i=>tripRow(DB.routes[i])).join('')
 show('lines','重叠线路 · '+ids.length+' 条','git-branch',rows)
}
export function findSimilar(){
 const t=tr(),others=DB.routes.filter(v=>v!==t)
 const score=v=>+(t.o===v.o)*6+(v.k===t.k)*3+v.c.filter(c=>t.c.includes(c)).length*5+([t.a,t.b].includes(v.a)||[t.a,t.b].includes(v.b)?6:0)
 const routes=others.filter(v=>score(v)>=5).sort((x,y)=>score(y)-score(x))
 search('routes',{keys:['routes'],title:'相关线路',label:'同地区、运营方或端点',routes:routes.length?routes:others.filter(o=>o.k===t.k),ordered:true})
}
