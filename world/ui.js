import {cityGuides,japanCities} from './city-guides.js'
import {fullURL, shelf} from './catalog.js'
import {english} from './language.js'
import {indexOnly} from './partial.js'
import {isBook,homeBooks,entryBanner,bookForStop,bookForTrack} from './gateway.js'
import {track,trackColor,hub,regionTracks,hubRow,railRow,stationTip,inHub,kindName} from './tracks.js'
import {$,$$,A,S,DB,C,types,esc,small,clamp,fmt,cn,opn,continent,icon,btn,flag,act,link,japan,normal,decode,bnd,length,distance,visible,color,selected,tr,tr2,town,urban,local,inEra,mActive,mExists,focusList,areaList,covers,belongs,axes,palettes,opcol,eta,cardName,mapOnly,stopsInCity,around,modes,inBox,areaFor} from './core.js'
import {plans,events,highlights,hm,keyPoints,countryPicks,features} from './content.js'
import {art,railCar,gaugeFigure} from './art.js'
export const arrow=icon('chevron-right',16,'tail')
const share=()=>btn('share','分享当前视图','share-2')
export const save=(kind,k)=>btn('save',A.isSaved(kind,k)?'取消收藏':'收藏','bookmark',k,A.isSaved(kind,k)?'red filled':'',19,kind)
const cap=(name,x='')=>`<div class="caption"><h3>${name}</h3>${x}</div>`
export const tabs=(action,names,value,cl='')=>`<div class="tabs ${cl}">${names.map((t,i)=>`<button ${act(action,i)} aria-pressed="${value===i}" class="${value===i?'on':''}">${t}</button>`).join('')}</div>`
const rowHead=(label,saved='',ico='chevron-left')=>`<div class="rowHead"><button data-do="back">${icon(ico,18)}<span>${esc(label)}</span></button><div>${saved}${share()}</div></div>`
const stats=(rows,cl='')=>`<div class="numbers ${cl}">${rows.map(([n,u,a,id])=>`<${a?'button '+act(a,id):'div'}><b>${n}</b><small>${u}</small></${a?'button':'div'}>`).join('')}</div>`
export const mCoin=(l,big=false)=>{
 let s=l[1].replace(/ ?号线|^Line |^Ligne |^Línea |^Metro |^地铁|线$/g,'')
 if(s.length>4)s=({银座:'G',丸之内:'M',日比谷:'H',皮卡迪利:'PIC',大都会:'MET',哈默史密斯及城市:'H&C',伊丽莎白:'EL'})[s]||l[2].match(/[a-z]/i)?.[0].toUpperCase()||s.slice(0,2)
 const tokyo={324:'G',325:'M',326:'H',327:'T',328:'C',329:'Y',330:'Z',331:'N',332:'F',333:'A',334:'I',335:'S',336:'E',416:'SA'}
 if(tokyo[l[0]])s=tokyo[l[0]]
 else if(s.length>2&&/[^\x00-\x7F]/.test(s))s=s.slice(0,2)
 if(!s)s=l[2]?.[0]||'M'
 const h=l[4].slice(1),bright=parseInt(h.slice(0,2),16)*.299+parseInt(h.slice(2,4),16)*.587+parseInt(h.slice(4),16)*.114
 return `<span class="coin ${big?'big':''} ${String(s).length>=3?'long':''}" title="${esc(l[1])}" style="--c:${l[4]};color:${bright>168?'#142d43':'white'}">${esc(s)}</span>`
}
export const localRow=(l,v=town(),all=false)=>`<button class="directory" ${act('metro',l[0],v.id)}>${mCoin(l)}<span><b>${esc(l[1])}</b><small>${esc(all?v.n+' · '+(l[5]||modes[l[3]]):l[5]||l[2]||modes[l[3]])}</small></span><em>${indexOnly.has(l[0])?'仅索引':l[7]===0?l[8]+' 站':'历史'}</em>${arrow}</button>`
export const tripRow=(t,key='route',override='')=>!t?'':`<button class="directory routeitem" ${act(key,t.id)}><i class="routechip" style="--c:${override||types[t.k][1]}">${icon(types[t.k][2],19)}</i><span><b>${esc(t.n)}</b><small>${esc(t.a)} <strong>—</strong> ${esc(t.b)}</small></span><em>${fmt(t.km)} km</em>${arrow}</button>`
export const cityRow=(v,cl='')=>`<button class="directory ${cl}" ${act('city',v.id)}><i class="metromark">M</i><span><b>${esc(v.n)}</b><small>${esc(v.en)} · ${cn(v.c)}</small></span><em>${v.current.length} 条</em>${arrow}</button>`
export const coRow=(code,key='country')=>{
 const [n,en,a,x,y,bb,r,k,m]=DB.co[code]
 return `<button class="directory" ${act(key,code)}><i class="routechip" style="--c:#257c8d">${icon('map-pin',18)}</i><span><b>${esc(n)}</b><small>${esc(en)}</small></span><em>${r?r+' 条线路':k?fmt(k)+' 站':m+' 座城市'}</em>${arrow}</button>`
}
export const opRow=(o,key='op')=>`<button class="directory" ${act(key,o.n)}><i class="routechip" style="--c:#32669b">${icon('building-2',19)}</i><span><b>${esc(opn(o.n))}</b><small>${esc(opn(o.n)===o.n?[...new Set(o.r.flatMap(t=>t.c))].slice(0,3).map(cn).join(' · '):o.n)}</small></span><em>${o.r.length} 条</em>${arrow}</button>`
export const stopRow=(i)=>{const v=DB.stops[i];return !v?'':`<button class="directory" ${act('stop',i)}><i class="routechip" style="--c:#396c8b">${icon('train-front',18)}</i><span><b>${esc(v[0])}</b><small>${esc(cn(v[1]))}${v[4]?' · '+esc(v[4]):''}</small></span>${arrow}</button>`}
export const planRow=p=>`<button class="directory" ${act('plan',p.id)}><i class="routechip" style="--c:#c47b39">${icon('route',18)}</i><span><b>${esc(p.n)}</b><small>${p.ends.join(' — ')}</small></span><em>${p.status}</em>${arrow}</button>`
export const cityStopRow=(i,u,v)=>`<button class="directory" ${act('findUrban',i,v.id)}><i class="metromark">M</i><span><b>${esc(u[0])}</b><small>${v.n} · ${esc(u[4]||v.en)}</small></span>${arrow}</button>`
export const slim=(a,n,i='',v='')=>`<button class="slim" ${act(a,v)}>${i?icon(i,15):''}${esc(n)}</button>`
export const full=(a,n,i,v='',cl='')=>`<button class="full ${cl}" ${act(a,v)}>${icon(i,17)}${esc(n)}</button>`
const section=(name,body,more='')=>`<section class="block">${cap(name,more)}${body}</section>`
const head=(name,mini='',pre='')=>`<div class="titleline">${pre}<div><h1>${esc(name)}</h1>${mini?`<p>${esc(mini)}</p>`:''}</div></div>`
const tag=(t,cl='')=>`<span class="tag ${cl}">${esc(t)}</span>`
const nothing=t=>`<div class="nothing">${icon('scan-search',26)}<span>${t}</span></div>`
export const introJapan=(text='日本 · 深度图鉴')=>japan(`<div class="fujiIcon"></div><span><b>${text}</b><small>47 个都道府县 · 9,046 个站组</small></span>${arrow}`,'','jpBanner')
export function legend(items){
 const tally=palettes[S.axis].map(()=>0)
 items.forEach(t=>{if(t.y<=S.year&&(!S.cross||t.multi))tally[t.groups[S.axis]]++})
 const list=palettes[S.axis].map(([word,ink,ico],i)=>{
  const yes=!S.keep.length||S.keep.includes(i)
  return `<div class="keyrow ${yes?'enabled':'muted'}" style="--c:${ink}"><button class="isolate" ${act('solo',i)} title="单独显示${word}，再点恢复全部" aria-pressed="${S.keep.length===1&&yes}">${S.axis===0?railCar(i,ink,55):`<i class="inkline"></i>`}<span>${word}</span><em>${tally[i]}</em></button><button class="tick" ${act('filter',i)} role="checkbox" aria-label="${word}" aria-checked="${yes}"><span>${yes?icon('check',14):''}</span></button></div>`
 }).join('')
 return `<div class="legend">${tabs('axis',axes,S.axis)}${list}<div class="legendfoot"><button ${act('cross')} class="switchbox ${S.cross?'on':''}" role="switch" aria-checked="${S.cross}"><i></i>只看跨国列车</button>${S.keep.length||S.cross?slim('resetFilter','重置','rotate-ccw'):slim('filtersInfo','图例说明','circle-help')}</div></div>`
}
function home(){
 const hidden=S.keep.length||S.cross
 const n=hidden?selected().length:DB.routes.length
 return `<div class="topfold"><div class="titlebar"><h1>全球铁路网</h1><div>${btn('random','随机探索一趟列车','shuffle')}${share()}</div></div>
 ${art(0,'mainart')}
 ${stats([[fmt(n),hidden?'已筛线路':'代表线路','contextIndex'],[fmt(DB.ns),'铁路站点','searchStops'],[DB.nu,'城轨城市','cities']])}${homeBooks()}<div class="directBooks"><a href="./network.html#c=CN" class="guideEntry">${railCar(0,'#e83937',44)}<span>中国铁路</span>${arrow}</a><a href="./japan.html" class="guideEntry">${railCar(0,'#2977bc',44)}<span>日本铁路</span>${arrow}</a></div></div>
 ${legend(DB.routes)}
 ${hidden?section('筛选结果',selected().slice(0,3).map(t=>tripRow(t)).join('')||nothing('此组合没有收录线路'),slim('contextIndex','全部 '+n+' 条')):''}
 `
}
const story=(i)=>hm.has(i)?`<section class="prose"><h3>${hm.get(i).n}</h3><p>${hm.get(i).a}</p>${link(hm.get(i).source,'查阅资料')}</section>`:''
export function continentTiles(){
 return `<div class="contgrid">${C.map(([n,e,b0,tar,pos,j],i)=>`<button ${act('area',i)}>${art(j)}<span><b>${n}</b><small>${DB.areas.filter(k=>continent(k)===i).length} 个国家和地区</small></span></button>`).join('')}</div>`
}
function scoped(){
 const co=!!S.c,v=DB.co[S.c],places=areaList(),towns=focusList()
 const p=S.a>=0?C[S.a]:C[0],items=selected()
 const all=co?DB.routes.filter(t=>covers(t,S.c)):DB.routes.filter(t=>t.areas.includes(S.a))
 const main=countryPicks[S.c]??features.find(i=>items.some(t=>t.id===i))
 const cats=['线路',co?'城市轨道':'国家和地区',co?'运营方':'城轨城市']
 const choices=co&&!towns.length?['线路','车站','运营方']:cats
 let k=A.railTab||0
 if(!all.length&&k===0)k=1
 let list=''
 if(k===0){
  const sorted=[...items].sort((a,b)=>(b.id===main)-(a.id===main)||a.id-b.id)
  list=`<div class="auxbar">${slim('filterPop','筛选'+(S.keep.length||S.cross?' · 已启用':''),'sliders-horizontal')}${slim('contextIndex','查看 '+items.length+' 条','list')}</div>`+sorted.slice(0,35).map(t=>tripRow(t)).join('')
  if(!items.length)list+=nothing('此组合没有收录线路')+full('resetFilter','恢复全部类型','rotate-ccw')
  if(items.length>35)list+=full('contextIndex','查看全部 '+items.length+' 条','list')
 }else if(k===1&&!co){
  list=places.map(c=>coRow(c)).join('')
 }else if(k===1&&co&&towns.length||k===2&&!co){
  list=towns.map(v=>cityRow(v)).join('')||nothing('暂未收录城市级轨道图。')
 }else if(k===1&&co){
  list=`<p class="note">该区域有 ${fmt(v[7])} 条站点记录。放大地图可以看到具体位置。</p>`+full('searchStops','查找车站','search')
 }else{
  list=DB.ops.filter(o=>o.r.some(t=>covers(t,S.c))).sort((a,b)=>b.r.filter(t=>covers(t,S.c)).length-a.r.filter(t=>covers(t,S.c)).length).map(o=>opRow(o)).join('')||nothing('暂未收录代表运营方。')
 }
 const numbers=co?[[fmt(v[6]),'代表线路','tab',0],[fmt(v[7]),'铁路站点','searchStops'],[v[8],'城轨城市','tab',1]]:[[fmt(all.length),'代表线路','tab',0],[places.length,'国家和地区','tab',1],[towns.length,'城轨城市','tab',2]]
 const title=co?cn(S.c):p[0]
 const banner=S.c==='JP'?introJapan('打开日本篇，逐站探索'):S.c==='CN'?chinaBook():S.c==='CH'||S.c==='KE'||S.c==='PE'||S.c==='AU'||S.c==='US'||!co?art(p[5],'areaart'):''
 return `${rowHead(co?['TW','HK','MO'].includes(S.c)?'中国':p[0]:'世界',save(co?'country':'area',co?S.c:S.a))}<div class="topfold">${head(title,co?v[1]:p[6],co?`<i class="typeIcon" style="--c:#247c8d">${icon('map-pin',23)}</i>`:'')}
 ${banner}${stats(numbers)}${isBook(S.c)&&S.c!=='CN'?entryBanner(S.c):''}
 ${S.c==='CN'?`<div class="strip subplaces">${['HK','MO','TW'].map(code=>`<button ${act('country',code)}>${cn(code)}</button>`).join('')}</div>`:''}
 <div class="actions">${co&&DB.stats[S.c]?full('compareCo','比较铁路统计','chart-spline',S.c):!co?full('compareCo','比较各地铁路','chart-spline'):''}${co&&v[7]?full('searchStops','查车站','search'):''}</div></div>
 <div class="tabpad">${tabs('tab',choices,k)}</div><div class="sideList">${list}</div>`
}
function company(){
 const p=DB.opmap.get(S.op),q=DB.opmap.get(S.op2)
 const card=(t,i)=>{
  const a=t.r,c=[...new Set(a.flatMap(t=>t.c))]
  return `<article class="ophead" style="--c:${opcol[i]}"><div class="titlebar"><h2>${esc(opn(t.n))}</h2>${i?btn('op2','结束对比','x'):save('op',t.n)}</div>
  ${opn(t.n)!==t.n?`<small>${esc(t.n)}</small>`:''}
  <div class="flags">${c.slice(0,6).map(c=>`<button ${act('country',c)}>${cn(c)}</button>`).join('')}</div><div class="opinfo">收录 ${a.length} 条旅程 · ${fmt(Math.max(...a.map(s=>s.km)))} km 最长</div>
  <div class="bars">${types.map(([k,cl],j)=>`<i title="${k}" style="width:${100*a.filter(t=>t.k===j).length/a.length}%;background:${cl}"></i>`).join('')}</div></article>`
 }
 const both=q?[p,q]:[p]
 return `${rowHead('运营方索引')}${both.map(card).join('')}<div class="pad">${p.n==='China Railway'?entryBanner("CN"):""}${full('pickOp',q?'更换对比方':'对比另一家运营方','columns-2')}</div>
 ${both.map((o,i)=>section(esc(opn(o.n)),o.r.map(t=>tripRow(t,'route',opcol[i])).join(''))).join('')}<p class="note pad">按原资料的运营署名分组。联合运营单列，条数仅表示图鉴收录数量。</p>`
}
function past(){
 const event=[...events].reverse().find(x=>x.year<=S.year)||events[0],count=selected().length,global=!S.c&&S.a<0
 const a=selected().sort((a,b)=>b.y-a.y||a.id-b.id)
 return `${rowHead('回到当代')}<div class="topfold">${head(S.year+' 年',global?'世界铁路年表':cardName()+' · 代表线路')}${art(6,'areaart')}${stats([[fmt(count),'关联线路'],[new Set(a.flatMap(t=>t.c)).size,'国家和地区'],[new Set(a.flatMap(t=>t.o)).size,'运营署名']])}
 ${full('compare',S.compare?'退出分屏对照':'与当代分屏对照','columns-2','',S.compare?'strong':'')}</div>
 ${global?`<div class="prose"><div class="redmeta">${event.year} 年 · ${cn(event.c)}</div><h2>${event.n}</h2><p>${event.desc}</p><div class="auxbar">${slim('event','查看地点','map-pin',event.year)}${link(event.url,'资料')}</div></div>`:''}
 <p class="note pad">按线路或服务的关联年份累计显示，以资料中的线形定位。部分年份指前身或首段开通，不代表当年完整运营路网。</p>
 ${a.length?section('截至当时的记录',a.slice(0,8).map(t=>tripRow(t)).join(''),slim('contextIndex','查看全部')):''}`
}
function planning(){
 const p=plans[S.plan]
 if(!p)return `${rowHead('回到当代')}<div class="topfold">${head('未来铁路','六大洲 · '+plans.length+' 项规划与建设')}${art(8,'areaart')}<p class="note">虚线串联主要地点，表示建设方向。开通时间和具体位置以项目方公告为准。</p></div><div class="sideList">${plans.map(planRow).join('')}</div>`
 return `${rowHead('未来铁路',save('plan',p.id))}<div class="topfold">${head(p.n,p.ends.join(' — '))}
 <div class="badges">${tag(p.status,'warm')}${tag(p.type)}</div>${art(8,'areaart')}</div>
 <div class="prose"><div class="steps"><b>${p.ends[0]}</b><i></i><b>${p.ends[1]}</b></div><p>${p.desc}</p><p class="note">图中虚线为方向示意，实际线位与进度可能变更。</p>${link(p.url,'项目资料')}</div>
 ${section('途经地区',p.c.map(c=>coRow(c)).join(''))}
 ${p.rel!==undefined?section('关联的既有线路',tripRow(DB.routes[p.rel])):''}
 <div class="pad">${full('plan','下一个项目','route',(p.id+1)%plans.length)}</div>`
}
export function indicatorChart(a,b,k){
 const left=DB.stats[a]?.[k]||[],right=DB.stats[b]?.[k]||[]
 const dates=[...new Set([...left,...right].map(p=>p[0]))].sort(),from=dates[0],to=dates.at(-1)
 if(!dates.length)return nothing('该指标没有已公布的数据。')
 const norm=(v)=>k?v/1000:v
 const max=Math.max(1,...[...left,...right].map(p=>norm(p[1])))*1.1
 const x=t=>17+249*(t-from)/(to-from||1),y=v=>115-norm(v)*87/max
 const path=(l,i)=>`<path d="${l.map(([a,n],k)=>(k&&a===l[k-1][0]+1?'L':'M')+x(a)+' '+y(n)).join(' ')}" stroke="${opcol[i]}" stroke-width="2.3" fill="none"/>${l.map(([a,n])=>`<circle cx="${x(a)}" cy="${y(n)}" fill="${opcol[i]}" r="1.85"><title>${a} · ${fmt(norm(n))}</title></circle>`).join('')}`
 const yr=clamp(S.period||[...dates].reverse().find(dt=>left.some(v=>v[0]===dt)&&right.some(v=>v[0]===dt))||to,from,to)
 const show=(arr,code,i)=>{
  const cur=arr.find(t=>t[0]===yr)
  return `<button class="pairValue" ${act('pairCo',i)} style="--c:${opcol[i]}"><b>${cn(code)} ${icon('chevron-down',14)}</b><strong>${cur?fmt(norm(cur[1])):'缺数据'}</strong></button>`
 }
 return `<div class="pairRows">${show(left,a,0)}${show(right,b,1)}</div><div class="auxbar"><b id="metricYear">${yr} 年</b><small>${['公里','十亿人公里','十亿吨公里'][k]}</small></div>
 <svg class="chart" viewBox="0 0 284 141" aria-label="各年数值折线图"><path d="M17 28h249M17 72h249M17 115h249" stroke="#d9e3e9" fill="none" stroke-dasharray="4 3"/><g fill="#728294" font-size="12"><text x="15" y="135">${from}</text><text x="239" y="135">${to}</text><text x="16" y="16">${fmt(max/1.1)}</text></g>${path(left,0)}${path(right,1)}<path id="pairYear" stroke="#243b55" d="M${x(yr)} 15v104"/></svg><input type="range" class="barSelect" id="metric" aria-label="统计年份" min="${from}" max="${to}" step="1" value="${yr}">`
}
function countriesCompare(){
 return `${rowHead('地图')}<div class="topfold">${head('铁路数据对比','按国家和地区查看历史统计')}${tabs('metric',['铁路里程','旅客周转量','货物周转量'],S.metric)}<div class="dataPair">${indicatorChart(S.c,S.versus,S.metric)}</div>
 ${full('swapMetric','交换两地','repeat-2')}</div><div class="prose"><h3>${['铁路线有多长？','一人乘一公里','一吨运一公里'][S.metric]}</h3><p>${['按铁路线路长度计算。同一段双线铁路通常只计一次，不能直接与轨道铺设总长相比。','乘客人数乘以每人的旅行距离，再把这些行程相加。旅途越远，同样的人数就会贡献更多人公里。','货物重量乘以运输距离，再将所有货物的运输量相加。长途矿产运输也会显著抬高这一数值。'][S.metric]}</p>
 <p class="note">世界银行 WDI 所载 UIC 等统计，资料截至 2021 年。不同地区统计范围可能不同，缺年保留空白。中国数据依指标原口径，不自行合并各地区统计。</p>${link('https://data.worldbank.org/indicator/IS.RRS.'+['TOTL.KM','PASG.KM','GOOD.MT.K6'][S.metric],'查看指标口径')}</div>`
}
function pairTrips(){
 const t=tr(),u=tr2()
 const tile=(o,i)=>`<button class="pairValue" ${act('pairTrip',i)} style="--c:${opcol[i]}">${railCar(o.k,opcol[i],68)}<b>${esc(o.n)}</b><small>${esc(o.a)} — ${esc(o.b)}</small></button>`
 const item=(label,x,y,unit)=>{
  const bar=(n,i)=>`<div class="rule"><i style="--c:${opcol[i]};width:${Math.max(1,100*n/Math.max(1,x,y))}%"></i></div><b style="color:${opcol[i]}">${n?fmt(n)+' '+unit:'未收录'}</b>`
  return `<div class="metricRow"><h3>${label}</h3><div>${bar(x,0)}${bar(y,1)}</div></div>`
 }
 return `${rowHead('单条线路')}<div class="topfold">${head('两趟列车','点击列车可更换对比对象')}<div class="pairRows comparecar">${tile(t,0)}${tile(u,1)}</div>
 ${item('行程里程',t.km,u.km,'km')+item('列车最高速度',t.v,u.v,'km/h')}
 <div class="metricRow"><h3>参考时间</h3><div class="twin"><b>${esc(eta(t.t))}</b><b>${esc(eta(u.t))}</b></div></div>
 <div class="metricRow"><h3>关联年份</h3><div class="twin"><b>${t.y} 年</b><b>${u.y} 年</b></div></div>
 <div class="metricRow"><h3>运营方</h3><div class="twin"><b>${esc(opn(t.o))}</b><b>${esc(opn(u.o))}</b></div></div>
 <p class="note">最高速度只代表部分区段的速度，行程和时间为资料近似值。关联年份包括服务或首段开通年份。</p>
 ${full('single','查看 '+u.n,'train-front',u.id)}</div>`
}
function lineDetail(){
 const t=tr(),n=t.n,c=types[t.k][1],dots=A.trip?.dots||[]
 const segs=dots.map((d,i)=>`<button class="stopLine" ${act('mark',i)}><i></i><b>${esc(d.n)}</b><small>${fmt(Math.round(d.f*t.km))} km</small></button>`).join('')
 return `${rowHead(S.op?opn(S.op):S.c?cn(S.c):S.a>=0?C[S.a][0]:'地图',save('route',t.id))}<div class="topfold" style="--c:${c}">
 ${head(n,t.en,`<i class="typeIcon" style="--c:${c}">${icon(types[t.k][2],24)}</i>`)}
 <div class="pathnames"><b>${esc(t.a)}</b><i></i><b>${esc(t.b)}</b></div>
 ${stats([[fmt(t.km),'公里'],[t.v?fmt(t.v):'—',t.official?'设计 km/h':'最高 km/h'],[t.y,'关联年份']])}
 <div class="badges">${tag(types[t.k][0])}${t.c.map(k=>`<button class="tag" ${act('country',k)}>${cn(k)}</button>`).join('')}</div>
 <div class="routeFacts"><button ${act('op',t.o)}>${icon('building-2',16)}<b>${esc(opn(t.o))}</b>${arrow}</button><p>${icon('train-front',16)}${esc(t.m)}</p><p>${icon('clock-3',16)}${t.official?'通车时两市间最快约':'参考行程约'} ${esc(eta(t.t))}</p></div>
 <div class="actions">${full('pickTrip','对比线路','columns-2')}${t.id===20?japan('日本篇详情','#line=83','full'):full('nearRoutes','相关线路','git-branch')}</div>
 </div>${t.official?`<section class="prose"><h3>${t.id===1538?'从南昌到赣州西':'从赣州西到光明城'}</h3><p>${esc(t.detail)}</p>${link(t.official,'线路资料')}${hubRow()}</section>`:story(t.id)}
 ${section(t.official?'区段车站':keyPoints[t.id]?'沿线地标':'沿线附近',`<div class="triplist" style="--c:${c}">${segs}</div>`,slim('marks','查找','search'))}
 <div class="pad notes"><p class="note">${keyPoints[t.id]?'地点投影到示意轨迹，里程按进度估算。':'中间站点按与轨迹的距离匹配，可能属于邻近的其他线路。'}站点不表示实际停靠。${t.round?'资料里程与图示走向存在差异，可能包含往返或延伸段。':''}关联年份包括列车或铁路区段的开通时间。</p>${t.official?link(t.id===1538?'https://epaper.jxxw.com.cn/resfile/2019-12-25/02/02.pdf#page=1':'https://www.news.cn/fortune/2021-12/09/c_1128147582.htm','通车资料'):link('https://worldtrainmap.com/routes/'+t.key+'/','World Train Map · 参考资料')}</div>`
}
function urbanDetail(){
 const v=town(),l=local(),d=urban()
 if(!d)return nothing('正在展开城轨网络…')
 const year=S.year===2026?'资料全图':S.year+' 年'
 const hist=S.year<2026
 const sys=S.network
 let items=v.lines.filter(l=>mExists(l)&&(!sys||l[5]===sys))
 if(!l){
  const stops=stopsInCity(),note=v.src===1?'根据 Zouzou 站序绘制，虚线连接相邻站点。':v.src===2?'按 OpenStreetMap 线路关系整理。同一编号取一个代表运行方向。':'按 Citylines 的分段和车站记录绘制，时间与覆盖范围因线路而异。'
  return `${rowHead(cn(v.c),save('city',v.id))}
  <div class="topfold">
  ${head(v.n+' · 城市轨道',v.en+' · '+year)}
  ${fromCity(v)}
  ${stats([[items.length,'线路记录'],[fmt(stops.length),'站点记录'],[stops.filter(s=>new Set(s.links.map(l=>l[0])).size>1).length,'多线站点']])}
  ${v.sys.length>1?`<div class="strip"><button ${act('system')} class="${!sys?'on':''}">全部系统</button>${v.sys.map(n=>`<button ${act('system',n)} class="${sys===n?'on':''}">${esc(n)}</button>`).join('')}</div>`:''}
  ${hist?full('compare',S.compare?'退出分屏对照':'与资料全图对照','columns-2','',S.compare?'strong':''):''}
  <p class="note">${note}${hist?' 未标年代的区段已隐藏。':' 仅为收录样本。'}</p></div>
  ${section('线路',items.length?items.map(l=>localRow(l)).join(''):nothing('这个年份暂无对应线段')+full('today','显示资料全图','history'),slim('searchUrban','查车站','search'))}
  <div class="pad">${full('cities','切换城市','earth')}</div>`
 }
 const [order,n,way]=d.paths[l[0]]
 const stList=order.filter(i=>d.s[i][3].some(k=>mActive(k)))
 if(hist)for(const {i} of stopsInCity())if(!stList.includes(i))stList.push(i)
 const stations=stList.map((i,j)=>{
  const p=d.s[i],other=[...new Set(p[3].filter(z=>inEra(z)&&z[0]!==l[0]).map(z=>z[0]))]
  const sep=n>1&&order.indexOf(i)===n?'<h4 class="subs">其他支线与区段</h4>':''
  return `${sep}<button class="stopLine ${S.st===i?'active':''}" ${act('ustop',i)}><i></i><b>${esc(p[0])}</b><span class="transfers">${other.slice(0,2).map(k=>mCoin(d.keyLine[k])).join('')}${other.length>2?'+'+(other.length-2):''}</span></button>`
 }).join('')
 return `${rowHead(v.n+' · 城市轨道',save('metro',v.id+'-'+l[0]))}<div class="topfold">${head(l[1],l[2]||l[5],mCoin(l,true))}
 <div class="badges">${tag(l[5]||modes[l[3]])}${tag(stList.length+' 站')}${indexOnly.has(l[0])?tag('仅索引','warm'):''}${l[9]?tag('站间示意'):l[7]!==0?tag('历史记录','warm'):''}</div>
 ${l[0]===324?`<div class="tabs ginzaEra"><button ${act('lineYear',1927)} class="${S.year===1927?'on':''}">1927 · 最初 4 站</button><button ${act('lineYear',2026)} class="${S.year===2026?'on':''}">当代 · 全线 19 站</button></div>`:hist?full('lineYear','查看当代记录','history',2026):''}
 <p class="note">${hist?(S.year+' 年 · 按分段与站点资料示意。'):!n?'本站表仅作资料索引。连通或站序记录不足，未提供巡游。':v.src===1||l[9]?'按站序示意连接，不表示实际轨道走向。':n<order.length?'巡游沿主要连通段，其他区段在下方单列。':'按图示线形推算站序。'}点击车站查看换乘。</p>
 </div>
 ${section('沿线车站',`<div class="triplist" style="--c:${l[4]}">${stations||nothing('当前年代没有车站记录')}</div>`,slim('searchUrban','查找','search'))}${l[0]===324?`<section class="pad">${japan('日本篇 · 编号与换乘','#r=2&p=13&line=410','full')}${link('https://www.tokyometro.jp/safety/customer/service/pdf/ginza_line_panph_2017.pdf#page=4','东京 Metro 资料')}</section>`:''}`
}
function hubDetail(){
 const plan=plans[hub.plan]
 return `${rowHead('中国铁路')}<div class="topfold">${head(hub.name,'江西 · 赣南')}
 <div class="hubStops"><button ${act('stop',15365)}><i></i><b>赣州站</b><small>京九铁路</small></button><button ${act('stop',15282)}><i></i><b>赣州西站</b><small>昌赣 · 赣深</small></button></div></div>
 <div class="pad">${entryBanner('CN','赣州 · 查国铁车次','q','赣州')}<div class="strip cnlocal"><a href="./network.html#c=CN&s=4221">赣州站</a><a href="./network.html#c=CN&s=4224">赣州西站</a><a href="./network.html#c=CN&era=plan">长赣高铁</a></div></div>
 ${section('高铁巡游',hub.trips.map(i=>tripRow(DB.routes[i])).join(''))}
 ${section('区域铁路',regionTracks().map(t=>railRow(t)).join(''))}
 ${section('建设中',planRow(plan))}
 ${section('周边站点',hub.core.map(stopRow).join(''))}
 <div class="pad notes"><p class="note">彩线表示赣州及周边的铁路走向。区域收录含货运和技术作业站，图中铁路并非都经过同一车站。</p>${link(hub.info,'赣州市交通运输规划')}</div>`
}
function trackDetail(){
 const t=track(),n=DB.waynames[t.n],p=DB.stops[S.origin],isHub=hub.tracks.includes(t.id)
 const prev=S.viaHub?'赣州铁路枢纽':p?p[0]:S.c?cn(S.c):'铁路图'
 const shown=p?[S.origin,...t.sorted.filter(i=>i!==S.origin)]:t.sorted
 return `${rowHead(prev,save('track',t.id))}<div class="topfold">${head(t.name,(t.name===n?'':n+' · ')+kindName[t.tag]+'区段',`<i class="typeIcon" style="--c:${trackColor(t)}">${icon('route',22)}</i>`)}
 <p class="note">按开放资料中的同名铁路分段显示，个别区段可能缺失。${t.tag===2?'该线含停用标记。':''}</p>
 ${bookForTrack(t.id)}${isHub?hubRow():''}</div>
 ${t.id===2544?section('高铁巡游',hub.trips.map(i=>tripRow(DB.routes[i])).join('')):''}
 ${shown.length?section('沿线附近 · '+fmt(shown.length)+' 个站点',`<div class="pad"><p class="note">按图上位置排列，可能包含其他线路、历史或货运车站。具体停靠请查运营方时刻表。</p></div>`+shown.map(stopRow).join('')):''}
 <div class="pad notes">${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}</div>`
}
function stationDetail(){
 const i=S.stop,p=DB.stops[i]
 if(!p)return nothing('正在载入车站…')
 const [x,y]=[p[2],p[3]],list=around(x,y,1).filter(k=>k!==i).map(k=>[k,length([x,y],DB.stops[k].slice(2,4))]).sort((a,b)=>a[1]-b[1]).slice(0,7)
 const adj=DB.cities.map(v=>[v,length([x,y],[v.x,v.y])]).filter(o=>o[1]<65).sort((a,b)=>a[1]-b[1])
 const tracks=(DB.nearRail?.get(i)||[]).map(k=>DB.tracks[k])
 const routes=(DB.nearRoute?.get(i)||[]).map(k=>DB.routes[k])
 return `${rowHead(S.viaHub?hub.name:cn(p[1]),save('stop',i))}<div class="topfold">${head(p[0],p[4]||cn(p[1]),`<i class="typeIcon" style="--c:#32758b">${icon('train-front',23)}</i>`)}
 <p class="note">铁路站点记录 · ${esc(cn(p[1]))}　${esc(stationTip(i))}</p>
 <div class="actions">${full('country',cn(p[1]),'map',p[1])}${full('zoomStop','站区放大','locate-fixed')}</div></div>
 ${bookForStop(i)}${inHub(i)?hubRow():''}
 ${routes.length?section('相关旅程',routes.slice(0,9).map(t=>tripRow(t)).join('')):''}
 ${tracks.length?section('附近铁路',tracks.map(t=>railRow(t,i)).join('')):''}
 <p class="note pad">按站点与轨迹的邻近关系匹配。沿线可能有不同线路，具体停靠请查运营方时刻表。</p>
 ${adj.length?section('附近城轨图',adj.slice(0,2).map(x=>cityRow(x[0])).join('')):''}
 ${list.length?section('邻近站点',list.map(([j,d])=>`<button class="directory" ${act('stop',j)}>${icon('circle-dot',18)}<span><b>${esc(DB.stops[j][0])}</b></span><small>${fmt(d)} km</small>${arrow}</button>`).join('')):''}
 <p class="note pad">距离按地理位置直线估算。站点记录可包括地方、货运及历史站点，附近线路并不一定在此停靠。</p>`
}
export function panel(){
 const e=$('#panel'),expanded=A.open
 const markup=S.hub?hubDetail():track()?trackDetail():S.year===3000?planning():S.u>=0?urbanDetail():S.stop>=0?stationDetail():tr2()?pairTrips():tr()?lineDetail():S.versus?countriesCompare():S.year<2026?past():S.op?company():S.c||S.a>=0?scoped():home()
 e.classList.toggle('home',S.year===2026&&mapOnly()&&!S.op&&S.a<0&&!S.c)
 e.innerHTML=`<button id="grip" data-do="sheet" aria-label="${expanded?'缩小面板':'展开面板'}"><i></i></button><div class="inside">${markup}</div>`
 $('#shutter').innerHTML=btn('shutter',A.down?'展开面板':'收起面板',A.down?'panel-left-open':'panel-left-close','', '',18)
}
export function where(){
 let a=[['世界','home','']]
 if(S.year===3000){a.push(['规划','future','']);if(S.plan>=0)a.push([plans[S.plan].n,'fit',''])}
 else if(S.op&&!tr())a.push([opn(S.op),'op',S.op])
 else if(S.versus)a.push(['铁路对比','fit',''])
 else{
  if(S.a>=0)a.push([C[S.a][0],'area',S.a])
  if(['HK','MO','TW'].includes(S.c))a.push(['中国','country','CN'])
  if(S.c)a.push([cn(S.c),'country',S.c])
  if(S.hub||S.viaHub)a.push(['赣州枢纽','hub',''])
  if(track())a.push([track().name,'fit',''])
  if(town())a.push([town().n,'city',S.u])
  if(local())a.push([local()[1],'fit',''])
  if(tr())a.push([tr2()?'线路对比':tr().n,'fit',''])
  if(S.stop>=0&&DB.stops[S.stop])a.push([DB.stops[S.stop][0],'fit',''])
  if(S.year<2026)a.push([S.year+' 年','fit',''])
 }
 if(small()&&a.length>3)a=[a[0],...a.slice(-2)]
 $('#crumb').innerHTML=a.map(([n,act0,v],i)=>`<button ${act(a.length===1?'places':act0,v)}>${i===0?icon('earth',16):''}<span>${a.length===1?'世界全图':esc(n)}</span>${a.length===1?icon('chevron-down',14):''}</button>`).join(icon('chevron-right',14))
}
export function toolbars(){
 $('#mainnav').innerHTML=[['atlas','探索地图','map'],['collection','铁路分册','library-big'],['index','线路索引','route'],['cities','城市轨道','train-front-tunnel'],['book','铁道百科','book-open']].map(([k,n,ic])=>`<button id="nav-${k}" ${act(k)} aria-label="${n}" class="${k===(town()?'cities':'atlas')?'on':''}">${icon(ic,20)}<span>${n}</span></button>`).join('')
 $('#head').innerHTML=`<button id="openSearch" data-do="search" aria-label="搜索城市、线路、车站、公司">${icon('search',19)}<span>搜索城市、线路、车站、公司</span><kbd>/</kbd></button><div class="sep"></div>${btn('saved','我的收藏','bookmark')+btn('about','帮助与数据来源','circle-help')}`
 $('#tools').innerHTML=`<div class="toolgroup globeBtn">${btn('globe',S.globe?'切换到平面地图':'切换到立体地球',S.globe?'map':'globe','',S.globe?'red':'',22)}<small>${S.globe?'2D':'3D'}</small></div>
 <div class="toolgroup zoom">${btn('zoom','放大','plus',1,'',23)+btn('zoom','缩小','minus',-1,'',23)}</div>
 <div class="toolgroup">${btn('fit','回到当前范围','locate-fixed')+btn('layers','地图图层','layers')+btn('focus',A.hideUI?'退出专注模式':'专注地图',A.hideUI?'minimize':'maximize')}</div>`
 $('.globeBtn').hidden=!mapOnly()||!!S.c||!!S.op||S.a>=0||S.year!==2026
 where()
}
export function options(){
 const rows=[['mesh','铁路底网'],['ng','窄轨标记'],['du','停用线路'],['relief','地形晕渲'],['rivers','河流水系'],['names','地名与站名'],['cities','城轨入口'],['stations','铁路站点'],['street','街道细节']]
 $('#layers').innerHTML=`<div class="titlebar"><h3>地图图层</h3>${btn('layers','关闭','x')}</div>${rows.filter(([k])=>(location.protocol!=='file:'||k!=='street')&&(!S.globe||['mesh','ng','du','relief'].includes(k))).map(([k,n])=>`<button class="layerLine" ${act('layer',k)} aria-pressed="${A.settings[k]}"><i class="swatch sw${k}"></i><b>${n}</b><span>${A.settings[k]?icon('check',17):''}</span></button>`).join('')}<p class="note">底网含客货运铁路。窄轨与停用线按开放地图标记显示，资料覆盖不均。</p>`
}

function fromCity(v) {
 const link=cityGuides[v.key], jp=japanCities[v.key]
 if(jp&&v.c==='JP'){
  const title=english?'Explore railways in '+v.en:'查看'+v.n+'铁路网'
  const detail=english?'Japan guide · Lines and operators':'日本篇 · 线路与运营方'
  return japan(`<div class="fujiIcon"></div><span><b>${esc(title)}</b><small>${detail}</small></span>${arrow}`,'#r='+jp[0]+'&p='+jp[1],'jpBanner cityJump')
 }
 if(!link || link[0]!==v.c)return ''
 const [cc,i,stops,lines]=link
 const url=fullURL(cc,'u',i,{v:lines?'l':'s'})
 const title=english?(lines?'Explore nearby railways':'Explore nearby stations'):(lines?'查看周边铁路':'查看周边车站')
 const counts=english?[stops+(stops===1?' station':' stations'),lines?lines+(lines===1?' line':' lines'):'']:[stops+' 座车站',lines?lines+' 条铁路线路':'']
 const detail=counts.filter(Boolean).join(' · ')
 return `<a class="ncard cityJump go-${cc}" href="${esc(url)}"><i>${icon('train-front',21)}</i><span><b>${title}</b><small>${detail}</small></span>${arrow}</a>`
}
function chinaBook(){
 const {l,t}=shelf.CN
 const title=english?'China Railway':'打开中国铁路分册'
 const detail=english?fmt(l)+' lines · '+fmt(t)+' trains':fmt(l)+' 条线路 · '+fmt(t)+' 车次'
 return `<a class="jpBanner go-CN" href="${esc(fullURL('CN'))}"><div class="cnthumb" aria-hidden="true"><img src="./world/cr-scenes.webp" alt="" decoding="async"></div><span><b>${title}</b><small>${detail}</small></span>${arrow}</a>`
}
