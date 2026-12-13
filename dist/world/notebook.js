import {milestones,presentPairs} from './milestones.js'
import {railCar} from './art.js'
import {linkTabs,makeGuide,openLinks,closeLinks,sharePair,readPair} from './links.js'
import {directSegments,segmentData,stopRule} from './connections.js'
import {openShelf} from './books.js'
import {$,$$,icon,fmt,esc,clamp,link,normal,opn,small,pull} from './core.js'
import {events,plans,sources} from './content.js'
import {shelf,dataFor,simple,colors,playColor,kinds,className,tint,searchBook,ends,routeName,stationName,time,duration,codeName,pad,day,packURL,fullURL} from './catalog.js'
import {Network} from './netmap.js'
const net=new Network(drive)
const titlebar=$('#chapter'),pages=$('#pages'),sheet=$('#sheet'),pop=$('#chapdlg'),player=$('#player')
let d,cc,meta,P,active,token=0,timer,typing,bag=[],batch=45,query='',boardQ='',sort='time',fromPick=false,lastHash='',speed=1,frame=0,pos=0,dp=null,run=null,last=-1,auto=false,focus=null,filter='all',matches=[],searching=false
const local=()=>d?.cn,verb=()=>local()?'铁路局':'运营方'
const attr=(k,n='',z='')=>'data-k="'+esc(k)+'" data-id="'+esc(n)+'"'+(z!==''?' data-z="'+esc(z)+'"':'')
const key=(k,n,t,cl='',extra='')=>`<button ${attr(k,n,extra)} class="${cl}">${t}</button>`
const ico=(k,i,t,n='',cl='')=>`<button ${attr(k,n)} class="ib ${cl}" title="${esc(t)}" aria-label="${esc(t)}">${icon(i,19)}</button>`
const badge=(ic,col,n=18)=>`<i class="rbadge" style="--rail:${col}">${icon(ic,n)}</i>`
const tile=(k,n,t,ic='chevron-right',cl='')=>key(k,n,icon(ic,16)+esc(t),'pill '+cl)
const aside=(msg,ic='info')=>`<p class="nbhint">${icon(ic,15)}<span>${esc(msg)}</span></p>`
const head=(s,n='',action='')=>`<div class="nhead"><h3>${esc(s)}${n!==''?'<small>'+fmt(n)+'</small>':''}</h3>${action}</div>`
const blank=msg=>`<div class="nothing">${icon('scan-search',26)}<span>${esc(msg)}</span></div>`
const title=(name,hint='',mark='')=>`<div class="nname">${mark}<div><h1>${esc(name)}</h1>${hint?'<small>'+esc(hint)+'</small>':''}</div></div>`
const back=(label='返回'+meta.name)=>`<div class="nrow">${key('back','',icon('chevron-left',17)+esc(label),'nback')}${ico('home','earth','返回分册首页')}</div>`
const callout=(url,t,st,ic='route',color='#2876be')=>`<a href="${esc(url)}" class="pass">${badge(ic,color)}<span><b>${esc(t)}</b><small>${esc(st)}</small></span>${icon('chevron-right',15)}</a>`
const block=(...a)=>'<div class="nblock">'+a.filter(Boolean).join('')+'</div>'
const worldHash=(key,id)=>'./#'+new URLSearchParams({[key]:id})
const badgeText=(s,col)=>`<em class="bdg" style="--rail:${col}">${esc(s)}</em>`
const row=(k,id,lead,n,detail,end='',extra='',cl='')=>`<button ${attr(k,id,extra)} class="nitem ${cl}">${lead}<span><b>${esc(n)}</b>${detail?'<small>'+esc(detail)+'</small>':''}</span>${end}${icon('chevron-right',15,'arr')}</button>`
const sname=i=>stationName(d.s[i])
const groupName=(type,n)=>type==='b'?codeName(n,cc):n
const groupIdx=(type,n)=>(type==='b'?d.bs:d.gs).indexOf(n)
const stopsLabel=()=>local()?'站点及线路所':'站点记录'
const tick=(n,base=0)=>time(n)+(n>=base+1440?' <sup>+'+(Math.floor(n/1440)-Math.floor(base/1440))+'</sup>':'')
const today=()=>local()?'时刻资料版本 '+d.date+' · 实际开行请以铁路 12306 为准':(d.zone?d.date+' · '+d.zone:d.date)+' · 班次以运营方公告为准'
function lineRow(i){
 const l=d.l[i],k=l[1],n=routeName(l),txt=ends(d,l[2])
 const sub=l[7]?opn(l[7])+' · '+txt:txt
 return row('l',i,badge(kinds[k][2],colors(k)),n,sub,`<em>${fmt(l[2].length)} ${l[8]==='trip'?'沿线站':l[8]==='focus'?'代表站':'站点'}</em>`)
}
function stationRow(j){
 const a=d.s[j],n=d.byLine[j].length,t=d.byTrain[j].length
 const sub=[d.translations?.[j]?a[2].split(' · ')[0]:'',a[4],codeName(a[3],cc),a[1]||''].filter(Boolean).join(' · ')
 return row('s',j,badge('circle-dot',t?'#1a847a':'#386e9e'),a[0],sub||a[2],t?badgeText(t+' 车次','#157664'):n?'<em>'+n+' 条线</em>':'')
}
function groupRow(k,g){
 const ids=(k==='b'?d.comp:d.reg).get(g)||[],l=(k==='b'?d.ops:d.regions).get(g)||[]
 const u=groupIdx(k,g),ink=tint[u%tint.length]
 const max=(k==='b'?d.ops:d.regions).get((k==='b'?d.bs:d.gs)[0])?.length||1
 return row(k,g,badge(k==='b'?'building-2':'map-pin',ink),groupName(k,g),fmt(ids.length)+' 个站点 · '+fmt(l.length)+' 条线路',`<i class="meter" aria-hidden="true"><i style="width:${clamp(100*l.length/max,1,100)}%;background:${ink}"></i></i>`)
}
const trainLead=(t)=>`<b class="number" style="--rail:${playColor(t)}">${esc(t)}</b>`
function trainRow(i,from=-1,to=-1){
 const [n,seq,m]=d.t[i],a=from===-1?0:from,b=to===-1?seq.length-1:to
 let t0=m[2*a+1],t1=m[2*b]
 let desc=ends(d,seq),line=duration(t1-t0)
 if(from>=0&&to<0){
  const fin=from===seq.length-1
  const rule=stopRule(d.t[i],from),arrive=fin||!!(d.t[i][5]?.[from]&1)
  return row('t',i,trainLead(n),fin?'自 '+sname(seq[0]):'往 '+sname(seq.at(-1)),rule||(fin?'终到本站':(from===0?'本站始发':'来自 '+sname(seq[0]))),`<div class="clockbox"><b>${time(arrive?m[a*2]:t0)}</b><small>${arrive?'到达':'开车'}</small></div>`,seq[a])
 }
 const late=Math.floor(t1/1440)-Math.floor(t0/1440)
 return row('t',i,trainLead(n),sname(seq[a])+' → '+sname(seq[b]),time(t0)+' 开  ·  '+time(t1)+(late?' +'+late:'')+' 到'+((d.t[i][5]?.[a]|d.t[i][5]?.[b])&4?' · 按需停靠':''),`<em>${esc(line)}</em>`,from<0?'':seq[a])
}
function entry({k,i}){
 return k==='u'?cityEntry(i):k==='w'?trackRow(i):k==='l'?lineRow(i):k==='s'?stationRow(i):k==='t'?trainRow(i):groupRow(k,i)
}
function feed(arr,msg='暂未收录符合条件的记录。',max=45,renderer=entry){
 bag=arr;batch=max
 if(!arr.length)return blank(msg)
 return `<div id="nlist">${arr.slice(0,batch).map(a=>renderer(a)).join('')}</div>${arr.length>batch?key('more','',icon('chevron-down',17)+'再看 '+Math.min(80,arr.length-batch)+' 条','full nmore'):''}`
}
function stats(rows){
 return `<div class="nnums">${rows.filter(Boolean).map(([k,label,n])=>key('tab',k,'<b>'+fmt(n)+'</b><small>'+esc(label)+'</small>')).join('')}</div>`
}
const scopes=()=>[['l','线路'],['s','车站'],...(d.t.length?[['t','车次']]:[]),['g','地区'],['b',verb()],...(d.cities?.length?[['u','城市']]:[]),...(d.w?.length?[['w','轨道']]:[]),['h','年代']]
function tabs(v,opts=scopes()){
 return `<div class="ntabs">${opts.map(([k,n])=>`<button ${attr('tab',k)} aria-pressed="${v===k}">${esc(n)}</button>`).join('')}</div>`
}
function viewIcon(){
 const rank=meta.top?'里程专题':'铁迷精选'
 return `<div class="kicker">${esc(meta.code)} <b></b> ${rank}</div>`
}
function trackRow(i){
 const [n,id,ids,t]=d.w[i]
 return `<a href="${esc(worldHash('track',id))}" class="nitem">${badge('train-track',t===2?'#b08a50':'#507795')}<span><b>${esc(n)}</b><small>${['铁路','窄轨','停用线路'][t]||'铁路区段'} · ${fmt(ids.length)} 个邻近站点</small></span>${icon('chevron-right',15,'arr')}</a>`
}
function cityEntry(i){
 const v=d.cities[i]
 return row('u',i,badge('train-front-tunnel','#137c84'),v[0],v[2],badgeText(fmt(v[3])+' 站','#287485'))
}
function cityView(i){
 const [name,slug,en,cnt,ids,localLines]=d.cities[i]
 const lines=[...new Set(ids.flatMap(j=>d.byLine[j]))].filter(i=>d.l[i][8]!=='metro')
 const stations=new Set(ids)
 const intl=d.priority.filter(j=>stations.has(j))
 const options=[...(localLines.length?[['u','城轨线']]:[]),['s','周边车站'],['l','铁路线路']]
 const v=options.some(a=>a[0]===P.v)?P.v:options[0][0]
 const use=v==='u'?localLines:v==='s'?intl:lines
 active={active:v==='u'?localLines:lines,stations:ids,unbound:true}
 const url=worldHash('city',slug)
 return block(back('城市目录'),title(name,en+' · '+fmt(cnt)+' 个城轨站',badge('train-front-tunnel','#147d86')),callout(url,'打开'+name+'城轨图','切换线路、站点和历史年份','map','#217d9d'))+
  (ids.length?tabs(v,options)+block(head(options.find(a=>a[0]===v)[1],use.length),feed(use.map(i=>({k:v==='s'?'s':'l',i})))):aside('在城市图中查看线路、站点和换乘关系。'))
}
const metrics=[
 ['铁路里程','km','TOTL.KM','双线区间通常只计一次。'],
 ['旅客周转量','百万人公里','PASG.KM','1 人乘坐 10 公里，计作 10 人公里。'],
 ['货物周转量','百万吨公里','GOOD.MT.K6','1 吨货物运送 10 公里，计作 10 吨公里。']
]
const availableMetrics=()=>metrics.map((_,i)=>i).filter(i=>d.indicators?.[i]?.length>=2)
function graph(k=availableMetrics()[0]){
 const data=d.indicators?.[k]
 if(!data||data.length<2)return ''
 const [name,unit,code,description]=metrics[k]
 const years=data.map(v=>v[0]),values=data.map(v=>v[1]),hi=Math.max(...values),low=Math.min(...values)
 const xx=y=>10+288*(y-years[0])/(years.at(-1)-years[0]||1),yy=k=>71-56*(k-low)/(hi-low||1)
 const dots=data.map(([y,n])=>[xx(y),yy(n)])
 const line=dots.map(([x,y],i)=>(i&&years[i]===years[i-1]+1?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('')
 const nodes=dots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#2173ac"><title>${years[i]} · ${fmt(values[i])} ${unit}</title></circle>`).join('')
 const opts=availableMetrics().map(i=>`<button ${attr('trend',i)} aria-pressed="${i===k}">${metrics[i][0]}</button>`).join('')
 return `<div class="memorygraph" data-series="${k}"><div class="trendtools">${opts}</div>
 <strong id="seriesval" role="status"></strong>
 <svg viewBox="0 0 308 82" aria-hidden="true"><path d="M10 15H298M10 43H298M10 71H298" stroke="#c8dce9" stroke-dasharray="3 3"/><path d="${line}" fill="none" stroke="#2173ac" stroke-width="2" stroke-linejoin="round"/>${nodes}<circle id="datadot" cx="298" cy="${yy(values.at(-1))}" r="5.5" stroke="white" stroke-width="2" fill="#e04439"/></svg>
 <input type="range" min="0" max="${data.length-1}" value="${data.length-1}" id="interval" aria-label="逐年查看${name}">
 <div><small>${years[0]}</small><small>拖动查看 · 缺年留白</small><small>${years.at(-1)}</small></div>
 <p>${description} ${link('https://data.worldbank.org/indicator/IS.RRS.'+code,'世界银行 WDI')}</p></div>`
}
function series(){
 const range=$('#interval')
 if(!range)return
 const k=+$('.memorygraph').dataset.series
 const a=d.indicators[k],km=a.map(e=>e[1]),hi=Math.max(...km),low=Math.min(...km)
 range.oninput=()=>{
  const [y,val]=a[+range.value],dot=$('#datadot')
  const msg=y+' 年 · '+fmt(val)+' '+metrics[k][1]
  $('#seriesval').textContent=msg;range.setAttribute('aria-valuetext',msg)
  dot.setAttribute('cx',10+288*(y-a[0][0])/(a.at(-1)[0]-a[0][0]||1));dot.setAttribute('cy',71-56*(val-low)/(hi-low||1))
 }
 const chart=$('.memorygraph svg')
 chart.onclick=e=>{
  const rect=chart.getBoundingClientRect()
  const year=a[0][0]+((e.clientX-rect.left)/rect.width*308-10)/288*(a.at(-1)[0]-a[0][0])
  range.value=a.reduce((best,v,i)=>Math.abs(v[0]-year)<Math.abs(a[best][0]-year)?i:best,0)
  range.oninput()
 }
 range.oninput()
}

function schem(a=[]){
 return a.length>1?`<div class="planroute">${a.map(n=>'<span><i></i>'+esc(n)+'</span>').join('')}</div>`:''
}
function nearbyInfra(j){
 const lines=d.byTrack[j]||[]
 return lines.length?`<details class="infra"><summary>附近铁路区段 · ${fmt(lines.length)}</summary>${lines.map(trackRow).join('')}${aside('由站点和铁路的邻近关系匹配，与列车停站无关。')}</details>`:''
}
function groupTowns(set){
 const m=new Set(set),groups=d.cities?.map((t,i)=>[t[0],i,t[4].filter(j=>m.has(j)).length]).filter(t=>t[2]>=1).sort((a,b)=>b[2]-a[2]).slice(0,5)||[]
 return groups.length?`<div class="pills">${groups.map(([n,i])=>tile('u',i,n,'train-front-tunnel')).join('')}</div>`:''
}

function historyView(){
 const anchors={GB:[['斯托克顿','达灵顿'],['帕丁顿','法灵顿'],['英国','英吉利海峡','法国']],US:[['西段','普罗蒙特里','东段']],CN:[['西宁','格尔木','拉萨'],['北京南','上海虹桥'],['昆明','万象']],IN:[['孟买','塔那']],FR:[['巴黎','里昂方向']],ID:[['雅加达','万隆']]}
 const events0=events.filter(u=>u.c===cc).map((u,i)=>[u.year,u.n,u.desc,u.url,u.jump,anchors[cc]?.[i]])
 const pieces=[...events0,...(milestones[cc]||[]),...(d.history||[])].sort((a,b)=>a[0]-b[0])
 const future=plans.filter(r=>r.c.includes(cc))
 const examples=(d.examples||[]).filter(a=>a[3]>1799&&a[3]<=2026).sort((a,b)=>a[3]-b[3])
 const periods=[['past','铁路记忆',pieces[0]?.[0]||'往昔'],['trend','年代与数据','图表'],['ahead','在建与规划','未来']]
 let out=`<div class="periods">${periods.map(([k,s,y],i)=>key('memory',k,`<i></i><b>${esc(y)}</b><span>${s}</span>`)).join('')}</div>`
 out+='<section id="past" class="historypart">'
 if(pieces.length)out+=pieces.map(([year,n,desc,url,r,st],i)=>{
   const z=d.examples?.find(a=>a[0]===r)
   const target=z?worldHash('route',z[1]):'./#country='+cc+'&era='+year
   const jump=z||examples.some(t=>t[3]<=year)?`<a href="${esc(target)}" class="pill">${icon('history',15)}${z?'看关联旅程':'看同期选录'}</a>`:''
   const pair=presentPairs[cc+(i?i+1:'')]
   const inspect=pair?tile('todaysPair',pair.join(','),'对照现有站序','route'):''
   return `<article class="record"><header><b>${year}</b>${railCar(year<1920?5:year<1960?4:year<1990?1:0,'#a44f39',72)}</header><h3>${esc(n)}</h3>${schem(st)}<p>${esc(desc)}</p><div class="pills">${inspect}${jump}${url?link(url,'史料'):''}</div></article>`
 }).join('')
 out+='</section><section class="historypart" id="trend">'
 if(availableMetrics().length)out+='<div id="graphs">'+graph()+'</div>'
 if(examples.length)out+=head('代表旅程的关联年份',examples.length)+`<div class="yearbar">${examples.map(([i,k,n,y])=>`<a href="${esc(worldHash('route',k))}"><b>${y}</b><span>${esc(n)}</span>${icon('chevron-right',16)}</a>`).join('')}</div>`+aside('年份可能指线路、列车服务或历史前身。世界图按关联年份筛选。')
 out+='</section><section id="ahead" class="historypart">'
 if(future.length||d.future?.length)out+=head('在建与规划')+future.map(p=>callout('./#era=plan&work='+encodeURIComponent(p.key),p.n,p.ends.join(' → ')+' · '+p.status,'route','#ad722d')).join('')+(d.future||[]).map(([n,p,u,st])=>`<div class="project"><h3>${esc(n)}</h3>${schem(st)}<p>${esc(p)}</p>${link(u,'项目资料')}</div>`).join('')
 return out+callout('./#era=plan','查看世界规划线','点选施工与研究中的项目','route','#a97530')+aside('历史区间和规划走向均为示意。对照图使用本册收录的现代站序，车站和走向可能已经改变。')+'</section>'
}

function kindchips(ids=[]){
 return `<div class="pills filterset">${key('type','', '全部','pill '+(P.type==null?'ison':''))}${d.ks.filter(k=>!ids.length||ids.some(i=>d.l[i][1]===k)).map(k=>key('type',k,`<i style="background:${colors(k)}"></i>${className(k)}`,'pill '+(P.type===String(k)?'ison':''))).join('')}</div>`
}
const ofKind=ids=>P.type!=null?ids.filter(i=>d.l[i][1]===Number(P.type)):ids
function favorites(){
 const list=local()?[['s',d.s.findIndex(t=>t[0]==='赣州西'),'赣州西'],['l',d.l.findIndex(l=>l[0]==='京沪高速线'),'京沪高铁'],['t',d.no.get('z21'),'Z21'],['g','江西','江西']]:d.picks||[]
 return list.length?`<div class="pills quick">${list.filter(([k,i])=>i!=null&&i!==-1).map(([k,i,n])=>tile(k,i,k==='s'?sname(i):n,k==='l'?'route':k==='s'?'map-pin':k==='g'?'layers':'clock-3')).join('')}</div>`:''
}
function homeView(){
 const v=P.v,all=ofKind(d.l.map((_,i)=>i)),indices=P.type==null?d.priority:[...new Set(all.flatMap(i=>d.l[i][2]))]
 const intro=block(viewIcon(),title(meta.name,meta.meta),stats([['l','线路记录',d.l.length],['s',stopsLabel(),d.priority.length],d.t.length?['t','车次记录',d.t.length]:['b','运营方',d.bs.length]]),favorites())
 let body=''
 active={active:all,stations:indices}
 if(v==='h')body=historyView()
 else if(v==='u')body=aside('从城市进入地铁、电车与市郊铁路，再切换年代。')+feed(d.cities.map((e,i)=>({k:'u',i})))
 else if(v==='w')body=aside('按轨道名称与附近站点编排。选择区段回到世界图查看铁路走向。')+feed(d.w.map((e,i)=>({k:'w',i})))
 else if(v==='b'||v==='g'){
  net.coloring=v==='g'?'reg':'op'
  const ids=v==='g'?d.gs:d.bs
  body=(cohorts(v).length>=2?head(v==='b'?verb()+'目录':'地区目录',ids.length,tile('groupPair','','对比'+(v==='b'?verb():'地区'),'columns-2','primary')):'')+aside(v==='g'?'按站点所在区域浏览。跨区域的线路会在多个地区出现。':local()?'按线路表标注的站点管辖局分组，另列跨境区段。跨局列车只列作关联记录。':'按线路资料署名分组，同一集团可能包含多家运营公司。')+feed(ids.map(i=>({k:v,i})))
 }else if(v==='t'){
  const terms=Array.from(new Set(d.t.map(t=>t[0].match(/^[A-Za-z]+/)?.[0]).filter(Boolean)))
  const ids=d.t.map((_,i)=>i).filter(i=>!P.prefix||d.t[i][0].startsWith(P.prefix))
  body=aside(today(),'clock-3')+(local()?aside('2026 年 11 月 25 日起，普速旅客列车使用 Z、N、V 字头。找不到旧车次时，可用站名查询。')+link('https://www.12306.cn/mormhweb/zxdt/202611/t20261105_46591.html?tab=t2','铁路 12306 公告'):'')+`<div class="pills filterset">${['',...terms].slice(0,22).map(t=>key('prefix',t,t||'全部','pill '+((P.prefix||'')===t?'ison':''))).join('')}</div>`+head('收录车次',ids.length,tile('pick','','查两站','arrow-left-right'))+feed(ids.map(i=>({k:'t',i})))
 }else if(v==='s'){
  const ids=d.priority.filter(i=>!P.service||d.byTrain[i].length)
  body=head('车站索引',ids.length,d.t.length?tile('service','',P.service?'全部站点':'有时刻记录','clock-3'):'')+feed(ids.map(i=>({k:'s',i})))
 }else{
  const first=local()?['京沪高速线','京九线','京港高速线昌赣段','京港高速线赣深段','广深港高速线','青藏线','京广高速线','沪昆高速线','成渝高速线成沙段','沪宁高速线'].map(n=>d.l.findIndex(v=>v[0]===n)):(d.picks||[]).filter(q=>q[0]==='l').map(q=>q[1])
  const arr=[...new Set([...first.filter(i=>all.includes(i)),...all])]
  body=kindchips()+head('线路目录',arr.length,tile('random','','随机一条','shuffle'))+feed(arr.map(i=>({k:'l',i})))
 }
 return intro+tabs(v)+block(body)
}
const mixColors=['#647b8e','#116fb5','#c24e24','#7850a7']
function cohorts(k){
 const groups=k==='b'?d.bs:d.gs
 const source=k==='b'?d.ops:d.regions
 return groups.filter(g=>source.get(g)?.some(i=>!['trip','track'].includes(d.l[i][8])))
}
function pairGroups(k,id){
 const options=cohorts(k)
 if(options.length<2)return
 const a=options.includes(id)?id:k==='b'&&local()&&options.includes('南昌')?'南昌':options[0]
 let b=options.find(v=>v!==a)
 if(k==='b'&&local()&&a==='南昌'&&options.includes('广州'))b='广州'
 if(k==='g'&&local()&&a==='江西'&&options.includes('广东'))b='广东'
 go({v:k,x:a,y:b})
}
function mixGroup(k,n){
 const source=(k==='b'?d.ops:d.regions).get(n)||[]
 const stationIDs=(k==='b'?d.comp:d.reg).get(n)||[]
 const lines=source.filter(i=>!['trip','track'].includes(d.l[i][8]))
 const stations=k==='b'&&!local()?[...new Set(lines.flatMap(i=>d.l[i][2]))]:stationIDs
 const types=new Map()
 for(const i of lines){
  const key=d.l[i][1];types.set(key,(types.get(key)||0)+1)
 }
 return {lines,stations,types}
}
function compareView(){
 const type=P.v,ops=type==='b',subject=ops?verb():'地区',localGroup=!ops||local()
 const options=cohorts(type)
 const pair=[P.x,P.y],titles=pair.map(v=>groupName(type,v))
 const list=pair.map(v=>mixGroup(type,v))
 const mask={line:new Uint8Array(d.l.length),station:new Uint8Array(d.s.length),colors:mixColors,titles,localGroup}
 for(const [i,g] of list.entries()){
  g.lines.forEach(j=>{mask.line[j]|=i+1})
  g.stations.forEach(j=>{mask.station[j]|=i+1})
 }
 const overlap=localGroup?list[0].lines.filter(i=>mask.line[i]===3):d.priority.filter(j=>mask.station[j]===3)
 const count=overlap.length
 const lines=[...new Set(list.flatMap(v=>v.lines))],stations=[...new Set(list.flatMap(v=>v.stations))]
 const only=P.only&&count>0
 let act=lines,focus=stations
 if(only){
  if(localGroup){
   act=overlap;const contain=new Set(act.flatMap(i=>d.l[i][2]))
   focus=stations.filter(j=>contain.has(j))
  }else{
   focus=overlap;const contain=new Set(overlap.flatMap(j=>d.byLine[j]))
   act=lines.filter(i=>contain.has(i))
  }
 }
 active={active:act,stations:focus,mix:mask}
 const metric=(name,a,b)=>{
  const max=Math.max(a,b,1)
  const bar=(n,i)=>`<div><i style="background:${mixColors[i]};width:${(n/max*100).toFixed(2)}%"></i></div>`
  return `<div class="mix-count"><b>${fmt(a)}</b><span>${esc(name)}</span><b>${fmt(b)}</b></div><div class="mix-band">${bar(a,1)}${bar(b,2)}</div>`
 }
 function label(n){
  const zh=groupName(type,n)
  return zh!==n&&ops&&!local()?zh+' · '+n:zh
 }
 const select=(n,i)=>`<div class="mix-pick" style="--color:${mixColors[i+1]}"><label><span>${'AB'[i]}</span><select class="mix-select" data-member="${i}" aria-label="选择${subject} ${'AB'[i]}">${options.map((v,j)=>`<option value="${j}" ${v===n?'selected':''} ${v===pair[1-i]?'disabled':''}>${esc(label(v))}</option>`).join('')}</select></label>${key(type,n,'打开资料'+icon('chevron-right',13),'mix-next')}</div>`
 const main=`<div class="mix-summary"><div class="mix-name"><span>${esc(titles[0])}</span><span>${esc(titles[1])}</span></div>
 ${metric('线路记录',list[0].lines.length,list[1].lines.length)}
 ${metric(ops&&local()?'管辖站点':'收录站点',list[0].stations.length,list[1].stations.length)}
 ${d.ks.filter(k=>list.some(g=>g.types.has(k))).map(k=>metric(className(k),list[0].types.get(k)||0,list[1].types.get(k)||0)).join('')}</div>`
 const intro=title(subject+'对比',localGroup?'哪些线路在两组内都有站点':'两家运营方的网络在哪里相遇',badge('columns-2','#196caf',21))
 const rows=overlap.map(i=>({k:localGroup?'l':'s',i}))
 const hint=localGroup?'紫色线路在两组内都有站点记录。站点分别按所属地区或铁路局着色。':'紫色站点出现在双方的线路记录中。相近的站名或地理位置不自动合并。'
 const text=(ops&&!local()?'运营方按资料原始署名分组。':'')+'同一线路可以有多种停站方案。推算的邻近站序未计入，统计只反映本册收录范围。'
 const heading=localGroup?'双方关联的线路':'共同站点'
 const button=count?tile('intersect','',only?'恢复两组':'聚焦交集',only?'rotate-ccw':'locate-fixed'):''
 return block(back('回到'+subject+'目录'),intro,`<div class="mix-form">${pair.map(select).join('')}</div>`,main,head(heading,count,button),aside(hint,'info'),feed(rows,localGroup?'未找到双方都有关联的线路记录。':'本册暂未匹配到共同站点。'),aside(text,'database'))
}
function wireCompare(){
 const opts=cohorts(P.v)
 for(const el of $$('.mix-select')){
  el.onchange=()=>{
   const member=+el.dataset.member
   const name=opts[+el.value]
   if(name)go({v:P.v,x:member?P.x:name,y:member?name:P.y},true)
  }
 }
}
function paintCompare(){
 const {titles,localGroup,colors}=active.mix
 const token=(t,k)=>`<span style="--c:${colors[k]}" title="${esc(t)}"><i></i>${esc(t)}</span>`
 $('#viewmode').innerHTML=`<div class="mix-legend">${token(titles[0],1)}${token(titles[1],2)}${token(localGroup?'共同线路':'共同站',3)}</div>`
 $('#legendbox').innerHTML=''
 $('#zoomers').innerHTML=ico('zoom','plus','放大',1)+ico('zoom','minus','缩小',-1)+ico('fit','locate-fixed','回到当前全图')+ico('focus','maximize','专注示意图')
 net.coloring='lines'
 net.set(d,active)
}

function groupView(k,g){
 const ls=(k==='b'?d.ops:d.regions).get(g)||[],all=ofKind(ls),ss=(k==='b'?d.comp:d.reg).get(g)||[]
 const stationSet=new Set(ss)
 const group=d.priority.filter(j=>stationSet.has(j))
 active={active:all,stations:ss}
 net.coloring=k==='b'?'op':'reg'
 const v=P.v==='s'||!ls.length?'s':'l',n=groupName(k,g)
 let b=back(meta.name)+title(n,fmt(ss.length)+' 个站点 · '+fmt(ls.length)+' 条关联线路',badge(k==='b'?'building-2':'map-pin',tint[groupIdx(k,g)%tint.length],21))
 if(!local()&&k==='b'&&g!==n)b+='<p class="nbhint">'+esc(g)+'</p>'
 if(d.cn&&g==='江西')b+=callout('./#hub=ganzhou','赣州铁路枢纽','赣州、赣州西及长赣高铁规划','git-branch','#168578')
 const filtered=v==='s'?group:all
 if(cohorts(k).length>=2&&cohorts(k).includes(g))b+='<div class="pills">'+tile('groupPair',g,'对比'+(k==='b'?verb():'地区'),'columns-2','primary')+'</div>'
b+=groupTowns(ss)
 const detail=v==='l'?kindchips(ls):''
 return block(b)+tabs(v,[['l','线路'],['s','车站']])+block(detail+feed(filtered.map(i=>({k:v,i}))))
}
function notes(l){
 const kind=l[8]
 if(kind==='metro')return '城轨站序按公开数据编排。支线与换乘站请打开城市图查看。'
 if(local()&&kind==='guide')return '按公开的线路资料补录站序，列车可能通过部分车站。'
 if(local()&&kind==='gtfs')return '取自所列车次的停站样本，只展示这趟列车在所选路段的停站。'
 if(local()&&l[11])return '按线路表排列，已对照补充资料更新站点。原表没有列出的里程标留空。'
 if(local())return '按线路表的站序排列，含线路所和非客运站。车次另列停站时刻。'
 return kind==='osm'?'按公开列车关系整理停站顺序，合并镜像站序。不同班次可能跳停，部分车站未标注。':kind==='track'?'这些车站由轨道邻近匹配，次序为图上推算，含非客运站。':kind==='trip'?'按旅程路径串联附近站点，作为地理参照，不能据此判断列车是否停靠。':kind==='focus'?'选取部分代表车站，线路示意省略了中间站。':kind==='guide'?'依据运营方公开资料编排车站顺序，部分服务跳停。':'依据时刻资料整理列车停站，班次可能有变化。'
}
const origin=(l)=>{
 if(local())return l[8]==='guide'?'线路资料':l[8]==='gtfs'?'列车停站选编':l[11]?'站序补录':'国铁线路表'
 return ({metro:'城轨图',osm:'OSM 列车关系',track:'沿线邻近',trip:'旅程沿线',focus:'代表车站',guide:'线路资料',gtfs:'时刻资料'})[l[8]]||'停站资料'
}
function chain(seq,clock,km,ink,tag,record){
 let s=`<div class="stationrail" style="--rail:${ink}">`
 seq.forEach((j,i)=>{
  const u=d.s[j],a=clock?.[2*i],b=clock?.[2*i+1],n=d.byLine[j].filter(k=>P.l!==k).length,other=d.byTrain[j].length
  const top=i===0,end=i===seq.length-1
  let hint=''
  if(clock?.length)hint=top?'始发':end?'终到':a===b?'停靠':'停 '+(b-a)+' 分'
  else if(km?.length)hint=Number.isFinite(km[i])?fmt(km[i])+' km':'里程待核'
  else if(!local())hint=tag==='track'||tag==='trip'?'沿线':'第 '+(i+1)+' 站'
  if(record&&stopRule(record,i))hint=stopRule(record,i)+' · '+hint
  const sub=[u[4],clock?.length?hint:other?other+' 车次':n?n+' 条关联线':u[1]||''].filter(Boolean).join(' · ')
  const clocked=clock?.length?`<i class="arrive">${top?'—':tick(a)}</i><b>${end?'—':tick(b)}</b>`:`<em>${esc(hint)}</em>`
  s+=`<div class="nstop${top?' first':''}${end?' last':''}" data-st="${i}"><button ${attr('jump',i)} aria-label="巡游至${esc(u[0])}" title="巡游至此站"><i>${pad(i+1)}</i></button><button ${attr('s',j)}><span><b>${esc(u[0])}</b><small>${esc(sub)}</small></span><span class="ntim">${clocked}</span>${icon('chevron-right',14)}</button></div>`
 })
 return s+'</div>'
}
function journey(kind,i){
 const train=kind==='t',r=train?d.t[i]:d.l[i],cls=train?0:r[1],seq=train?r[1]:r[2],clock=train?r[2]:[],km=!train&&Array.isArray(r[3])?r[3]:null
 const n=train?r[0]:routeName(r),ink=train?playColor(n):colors(cls),reasons=[]
 run={seq,clock,i,train,ink};active={active:[],stations:seq,seq,ink}
 if(train)reasons.push([d.date,r[3]||meta.code,r[4]&&!r[0].includes(r[4])?r[4]:''].filter(Boolean).join(' · '))
 else{reasons.push(className(cls));if(n!==r[0])reasons.push(r[0]);if(r[7])reasons.push(opn(r[7]))}
 const stamp=badge(train?'train-front':kinds[cls][2],ink,21)
 const start=block(back('回到目录'),title(n,reasons.join(' · '),stamp))
 const lineName=`<div class="ticketname"><b>${esc(sname(seq[0]))}</b><i></i>${icon('chevrons-right',17)}<b>${esc(sname(seq.at(-1)))}</b></div>`
 const intro=`<div class="ticket" style="--rail:${ink}">${lineName}<div class="ticketmeta">${clock.length?`<span>${time(clock[1])} 开</span><em>${duration(clock.at(-1)-clock[1])}</em><span>${tick(clock.at(-1))} 到</span>`:`<span>${origin(r)}</span><em>${seq.length} 站点</em>`}</div></div>`
 let linked=''
 if(!train){
  if(r[6]>=0)linked+=callout(worldHash('track',r[6]),'在世界图中看线路','查看关联的轨道区段与附近车站','train-track')
  if(r[8]==='metro')linked+=callout(worldHash('city',r[9])+'&metro='+r[10],'打开城市轨道图','查看换乘、分支和历史年份','train-front-tunnel')
  else if(r[9])linked+=callout(worldHash('route',r[9]),'打开代表旅程','对比线路、速度与沿途景观','mountain','#23806b')
  if(r[7]&&d.ops.has(r[7]))linked+=callout(packURL(cc,'b',r[7]),codeName(r[7],cc),'同一运营方的其他线路','building-2','#7853ac')
  if(r[11]&&/^https:\/\//.test(r[11]))linked+=link(r[11],'查阅线路资料')
  if(local()&&r[12]&&/^https:\/\//.test(r[12]))linked+=link(r[12],'补录站点资料')
 }
 const extras=`<div class="pills">${tile('play','','逐站巡游','circle-play','primary') }${!train&&d.t.length?tile('pairline',i,'查沿线两站','arrow-left-right'):''}${!train?tile('connectLine',i,'看线路关系','route'):''}${!train&&r[6]>=0?`<a href="${esc(worldHash('track',r[6]))}" class="pill">${icon('map',15)}看轨道</a>`:''}</div>`
 const caption=train?today()+'。时刻旁的 +1 指列车出发的次日。':notes(r)
 return start+block(intro,extras,aside(caption,train?'clock-3':'info'),head(train?'列车停站':'沿线站点',seq.length,train?'<small class="rrtimes">到达　　开车</small>':km?'<small>线路里程标</small>':''),chain(seq,clock,km,ink,r[8],train?r:null),linked)
}
function matchingFrom(j,raw){
 const term=simple(raw)
 let stopIds=new Set()
 if(term)for(let i=0;i<d.s.length;i++){const [n,c,a]=d.si[i];if(n.includes(term)||c===term||a.includes(term))stopIds.add(i)}
 const ans=[]
 for(const [id,p] of d.byTrain[j]){
  const [n,s,m]=d.t[id]
  if(!term){ans.push([id,p,-1,m[p*2+1]%1440,0]);continue}
  if(simple(n).includes(term)&&/[a-z\d]/i.test(term)){ans.push([id,p,-1,m[p*2+1]%1440,0]);continue}
  if(d.t[id][5]?.[p]&1)continue
  const dest=s.findIndex((k,u)=>u>p&&stopIds.has(k)&&!(d.t[id][5]?.[u]&2))
  if(dest>p)ans.push([id,p,dest,m[p*2+1]%1440,m[dest*2]-m[p*2+1]])
 }
 return ans.sort((a,b)=>(sort==='duration'?a[4]-b[4]:0)||a[3]-b[3])
}
function board(j){
 matches=matchingFrom(j,boardQ)
 return head(boardQ?'匹配车次':'到发车次',matches.length,boardQ?tile('sort','',sort==='time'?'按耗时排序':'按时间排序','clock'):'<small>按本站时刻</small>')+feed(matches.map(([i,a,b])=>({k:'direct',i,a,b})),'未查到同站直达记录。可尝试缩短站名，或切换同城其他车站。',40,x=>trainRow(x.i,x.a,x.b))
}
function stationView(j){
 const a=d.s[j],ls=d.byLine[j],ts=d.byTrain[j],list=[...new Set(ls.flatMap(i=>d.l[i][2]).concat([j]))]
 const info=[a[4],codeName(a[3],cc),a[1],a[2]&&a[2]!==a[0]?a[2].slice(0,58):''].filter(Boolean).join(' · ')
 const same=d.priority.filter(i=>i!==j&&simple(d.s[i][0]).startsWith(simple(a[0]).replace(/[西东南北]$/,''))).slice(0,5)
 const keys=`<div class="pills">${ts.length?tile('timetable','',ts.length+' 车次','clock-3','primary'):''}${tile('connect',j,'从本站查两站','route')}${a[4]?tile('g',a[4],a[4],'map-pin'):''}${a[3]&&d.ops.has(a[3])?tile('b',a[3],codeName(a[3],cc),'building-2'):''}${a[7]>=0?`<a href="${esc(worldHash('stop',a[7]))}" class="pill">${icon('map',15)}世界图</a>`:''}</div>`
 active={active:ls,stations:list,pin:j}
 if(!ls.length&&ts.length){
  const next=[...new Set(ts.slice(0,20).flatMap(([id,i])=>d.t[id][1].slice(Math.max(i-1,0),i+2)))]
  active.stations=next;active.active=[...new Set(next.flatMap(id=>d.byLine[id]))]
 }
 const right=block(back('回到目录'),title(a[0],info,badge('train-front','#117c81',22)),keys)
 let connections=''
 if(ls.length)connections+=head(local()?'关联线路':'线路与旅程',ls.length)+ls.slice(0,4).map(lineRow).join('')+(ls.length>4?`<details><summary>展开其余 ${ls.length-4} 条</summary>${ls.slice(4).map(lineRow).join('')}</details>`:'')
 connections+=nearbyInfra(j)
 if(!ls.length)connections+=aside(ts.length?'此站收录了停站时刻，线路表尚未关联。':'分册暂缺这座车站的线路记录。可在世界图中查看附近的轨道和站点。')
 if(local()&&a[0].startsWith('赣州'))connections+=callout('./#hub=ganzhou','赣州铁路枢纽','高铁、普速与在建线路','git-branch','#13876a')
 if(same.length)connections+=`<div class="pills similar"><small>相近站名</small>${same.map(i=>key('s',i,esc(sname(i)),'pill')).join('')}</div>`
 let outgoing=''
 if(ts.length){
  outgoing=aside(today(),'clock-3')+`<div class="passenger"><label>${icon('search',17)}<input id="dest" placeholder="筛到达站或车次，如 ${esc(sname(d.t[ts[0][0]][1].at(-1)))}" maxlength="65" spellcheck="false" autocomplete="off" aria-label="筛到达站或车次" value="${esc(boardQ)}" type="search"></label>${ico('pick','arrow-left-right','查两站直达',j)}</div><div id="departures">${board(j)}</div>`
 }else if(d.t.length)outgoing+=aside('未收录该站的旅客时刻。列车经过的车站可能没有客运业务或没有对应快照。')
 return right+block(connections,outgoing)
}
function queryView(raw){
 const scope=filter==='all'?'':filter
 const list=searchBook(d,raw,scope)
 const first=list.slice(0,120)
 const links=new Set(),pins=new Set()
 for(const {k,i} of first){
  if(k==='u')for(const j of d.cities[i][4])pins.add(j)
  if(k==='w')for(const j of d.w[i][2])pins.add(j)
  if(k==='l')links.add(i)
  if(k==='s'){pins.add(i);for(const j of d.byLine[i])links.add(j)}
  if(k==='t')for(const j of d.t[i][1])pins.add(j)
  if(k==='g'||k==='b')for(const j of (k==='g'?d.regions:d.ops).get(i)||[])links.add(j)
 }
 for(const i of links)for(const j of d.l[i][2])pins.add(j)
 active={active:[...links],stations:[...pins]}
 if(first[0]?.k==='s')active.pin=first[0].i
 if(first.length&&first[0].k==='t')active.seq=d.t[first[0].i][1]
 if(first.length&&first[0].k==='l'&&first[0].score<=-5)active.seq=d.l[first[0].i][2]
 if(!first.length)active={active:d.l.map((_,i)=>i),stations:d.priority}
 const tags=[['all','全部'],...scopes().filter(v=>v[0]!=='h')]
 const pills=`<div class="pills filterset">${tags.map(([k,s])=>key('filter',k,s,'pill '+(k===filter?'ison':''))).join('')}</div>`
 return block(pills,head('匹配结果',list.length,tile('clear','','退出搜索','x')),feed(list,'试试简称、其他站名或原文拼写。'))
}
function searchUI(){
 const message=local()?'搜 赣州、京九、G1、南昌局…':'搜索车站、线路、地区、运营方…'
 $('#qbox').innerHTML=icon('search',18)+`<input id="nq" type="search" role="searchbox" placeholder="${message}" spellcheck="false" autocomplete="off" aria-label="搜索分册" maxlength="70" value="${esc(query)}"><kbd>/</kbd>`
 const el=$('#nq')
 $('#pick').hidden=false
 $('#pick').innerHTML=icon('arrow-left-right',18)+'两站'
 el.oninput=e=>{
  if(e.isComposing)return
  clearTimeout(typing);typing=setTimeout(()=>{query=el.value.trim();filter='all';if(!query)return resetQuery();showResults()},80)
 }
 el.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();return resetQuery()}
  if(e.key==='Enter'&&el.value.trim()){e.preventDefault();clearTimeout(typing);query=el.value.trim();showResults();$('#nlist .nitem')?.click()}
 }
 el.onfocus=()=>{if(small())sheet.classList.add('enlarged')}
}
function showResults(){
 pause();run=null;searching=true;player.hidden=true
 pages.innerHTML=queryView(query);pages.scrollTop=0;updateFig()
}
function resetQuery(){
 clearTimeout(typing);$('#nq').value='';query='';filter='all';searching=false
 if(P.q)return go({})
 redraw()
}
function updateBoard(){
 const out=$('#departures');if(out)out.innerHTML=board(P.s)
}
function dialog(name,content,wide=false){
 pop.className=wide?'shelf':''
 pop.innerHTML=`<header class="pophead"><h2 id="pophead">${esc(name)}</h2>${ico('close','x','关闭')}</header><div id="ndbody">${content}</div>`
 if(!pop.open)pop.showModal()
 $('#ndbody').scrollTop=0
}
function books(){openShelf(dialog,cc,pop,go)}
function help(){
 const s1=local()?`<h3>中国铁路时刻与线路</h3><p>使用 ${link('https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261124-112841','wensimehrp 发布的 GTFS 与线路表')}，按 ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')} 许可整理。原始资料经过去重、名称匹配与时序校验，修正了 ${d.fix} 处午夜前后的日期偏移。少量未定位的站点按站序排布。</p><p>车次记录展示资料中的到发时刻，未查询日历、售票和临时调整。旅客出行请查 ${link('https://www.12306.cn/','铁路 12306')}。技术站与线路所也可能出现在铁路线路表中。</p>`:''
 const texts=`<h3>${esc(meta.name)} · ${esc(d.date)}</h3><p>彩线由站点顺序连接。弯折和间距为阅读而简化，不代表轨道几何、实际距离或行车速度。列车图标以匀速跨站巡游，不等于实时位置。</p>${s1}<h3>资料与范围</h3><p>收录的线路、站点、班次可包括历史或季节性服务。各地公开资料详略不同，未列出不表示当地没有铁路。跨区线路可能同时出现在几个地区。站名、运营名称和译名可能存在异写。</p>${(d.links||[]).map(([n,u])=>`<p>${link(u,n)}</p>`).join('')}<p>${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')} · ODbL 1.0。使用自然地球 Natural Earth 的地区名称、LopoRail 与 RailGlobe 的开放资料。经整理、对齐与重绘。</p>${callout('./data-world.html','数据、许可和下载','完整来源与处理说明','database')}`
 dialog('关于这本分册','<div class="aboutnb">'+texts+'</div>')
}
// Boarding and alighting tested against the local edition.
const timeExamples={
 "CN": [
  [
   4224,
   3088,
   178,
   1612
  ],
  [
   744,
   93,
   24,
   1545
  ],
  [
   1904,
   4803,
   2953,
   2957
  ]
 ],
 "US": [
  [
   147,
   154,
   307,
   63
  ],
  [
   147,
   150,
   288,
   46
  ]
 ],
 "CA": [
  [
   0,
   105,
   77,
   37
  ],
  [
   0,
   134,
   72,
   30
  ]
 ],
 "DE": [
  [
   566,
   646,
   25109,
   1566
  ],
  [
   566,
   61,
   1656,
   1510
  ]
 ],
 "FR": [
  [
   140,
   17,
   212,
   8835
  ],
  [
   5,
   7,
   17,
   8692
  ]
 ],
 "ES": [
  [
   4,
   16,
   314,
   369
  ],
  [
   4,
   10,
   264,
   517
  ]
 ],
 "IN": [
  [
   799,
   576,
   235,
   1018
  ],
  [
   799,
   479,
   1633,
   492
  ]
 ],
 "PL": [
  [
   497,
   511,
   963,
   6849
  ],
  [
   497,
   501,
   912,
   1153
  ]
 ],
 "AU": [
  [
   17,
   146,
   1107,
   1108
  ],
  [
   7,
   40,
   1449,
   1562
  ]
 ],
 "IT": [
  [
   60,
   350,
   1155,
   1156
  ],
  [
   60,
   0,
   902,
   936
  ],
  [
   60,
   188,
   1311,
   1319
  ]
 ],
 "CZ": [
  [
   3,
   1,
   2755,
   210
  ],
  [
   3,
   11,
   2548,
   798
  ]
 ],
 "MY": [
  [
   24,
   26,
   21,
   12
  ],
  [
   24,
   37,
   21,
   54
  ],
  [
   24,
   0,
   77,
   73
  ]
 ],
 "NZ": [
  [
   13,
   22,
   0,
   265
  ],
  [
   33,
   35,
   290,
   296
  ]
 ],
 "FI": [
  [
   0,
   58,
   452,
   978
  ],
  [
   0,
   123,
   456,
   463
  ]
 ],
 "NO": [
  [
   15,
   0,
   3,
   11
  ],
  [
   15,
   51,
   155,
   837
  ],
  [
   0,
   3,
   0,
   1222
  ]
 ],
 "AT": [
  [
   19,
   54,
   3345,
   342
  ],
  [
   19,
   93,
   234,
   382
  ],
  [
   19,
   37,
   3420,
   589
  ]
 ],
 "NL": [
  [
   26,
   0,
   244,
   5780
  ],
  [
   26,
   36,
   1522,
   5738
  ],
  [
   26,
   11,
   248,
   3915
  ]
 ]
}

// Show a pair of specific trains, preserving exact station IDs even for homonyms.
function comparisonsAt(a,b){
 if(linePick!=null||pairA&&a==null||pairB&&b==null)return ''
 const routes=timeExamples[cc]||[]
 const choices=routes.map(([x,y,i,j],idx)=>{
  if(a!=null&&x!==a||b!=null&&y!==b)return ''
  const matches=directSegments(d.t,d.byTrain,[x],[y])
  const records=[i,j].map(n=>matches.find(r=>r[0]===n))
  if(records.some(v=>!v))return ''
  const hi=Math.max(1,...records.map(r=>r[4]))
  const result=records.map(([p,q,r,m,t],z)=>`<div class="int-trip" style="--int-ink:${z?'#b94d22':'#146fa9'}">
    <span>${esc(d.t[p][0])}</span><div><i style="width:${100*t/hi}%"></i></div>
    <strong>${esc(duration(t))}</strong><small>中间 ${r-q-1} 站</small></div>`).join('')
  return `<button class="int-card" ${attr('bookTrain',idx)}>
   <span class="int-head"><b>${esc(sname(x))} <i>→</i> ${esc(sname(y))}</b>${icon('chevron-right',18)}</span>
   ${result}</button>`
 }).filter(Boolean).join('')
 return choices?`<section class="int-cards"><header><b>选一段，对比两趟车</b><span>${esc(d.date)}</span></header>${choices}</section>`:''
}
function departurePlot(root,records,render){
 if(records.length<2)return
 // Values refer to records, not guaranteed frequencies on an arbitrary day.
 const groups=Array.from({length:24},()=>[])
 records.forEach(r=>groups[Math.floor(r[3]/60)].push(r))
 const max=Math.max(...groups.map(r=>r.length))
 let selected=-1
 const parts=[[0,6],[6,9],[9,12],[12,15],[15,18],[18,21],[21,24]]
 const pad=h=>String(h).padStart(2,'0')
 const buttons=parts.map(([lo,hi],n)=>{
  const count=groups.slice(lo,hi).reduce((a,b)=>a+b.length,0)
  const bars=groups.slice(lo,hi).map((hits,i)=>`<i style="height:${hits.length?Math.max(9,Math.round(100*hits.length/max)):4}%" class="${hits.length?'':'int-no'}" title="${lo+i} 时 · ${hits.length} 条记录"></i>`).join('')
  return `<button data-window="${n}" aria-label="${lo} 点至 ${hi} 点前，共 ${count} 条记录" aria-pressed="false" ${count?'':'disabled'}><span>${bars}</span><small>${pad(lo)}</small></button>`
 }).join('')
 const group=$('#atHours',root)
 group.innerHTML=`<section class="int-hours"><header><b>出发时段</b><span role="status" id="int-status"></span><button data-window="-1" aria-pressed="true">全部</button></header>
   <div class="int-bars">${buttons}</div><p>每根柱子代表一小时内的出发记录数，点选时段筛选下方列表。</p></section>`
 const apply=n=>{
  selected=selected===n?-1:n
  const [x,y]=parts[selected]||[0,24]
  const subset=selected===-1?records:records.filter(v=>x*60<=v[3]&&v[3]<y*60)
  const label=selected===-1?'全天':pad(x)+':00 – '+pad(y)+':00'
  $('#int-status',group).textContent=label+' · '+subset.length+' 条'
  for(const el of group.querySelectorAll('[data-window]'))el.setAttribute('aria-pressed',String(+el.dataset.window===selected))
  $('#caseRows',root).innerHTML=render(subset)
 }
 apply(-1)
 group.onclick=e=>{
  const btn=e.target.closest('[data-window]')
  if(btn)apply(+btn.dataset.window)
 }
}

function onePointChoices(a,b){
 if(linePick!=null||a==null&&b==null||a!=null&&b!=null||pairA&&a==null||pairB&&b==null)return ''
 const j=a??b,isFrom=a!=null
 const freq=new Map()
 for(const [id,index] of d.byTrain[j]){
  const [,seq,time,,,mask]=d.t[id]
  if(mask?.[index]&(isFrom?1:2))continue
  const seen=new Set()
  for(let n=index+(isFrom?1:-1);n>=0&&n<seq.length;n+=isFrom?1:-1){
   const v=seq[n]
   if(j===v||seen.has(v)||mask?.[n]&(isFrom?2:1))continue
   seen.add(v)
   const minutes=isFrom?time[n*2]-time[index*2+1]:time[index*2]-time[n*2+1]
   if(minutes<0)continue
   const prev=freq.get(v)||[v,0,Infinity]
   prev[1]++;prev[2]=Math.min(prev[2],minutes)
   freq.set(v,prev)
  }
 }
 if(!freq.size)return aside(isFrom?'样本中没有从本站开出的记录，可以试试对调起终点。':'样本中没有到达本站的记录，可以试试对调起终点。')
 const arr=[...freq.values()].sort((a,b)=>b[1]-a[1]||b[2]-a[2])
 const pick=[]
 for(const [lo,hi]of [[0,30],[30,60],[60,120],[120,240],[240,Infinity]]){
  const row=arr.find(([,n,t])=>t>=lo&&t<hi)
  if(row)pick.push(row)
 }
 if(pick.length<4)for(const row of arr)if(!pick.includes(row)){pick.push(row);if(pick.length===4)break}
 const titleNow=(isFrom?'从本站直达':'直达本站')+' · '+freq.size+' 个站点'
 return `<section class="int-dest"><b>${esc(titleNow)}</b><small>按样本最短用时选取</small><div>${pick.map(([id,num,t])=>`<button ${attr('suggest',id,isFrom?'1':'0')}><span>${esc(sname(id))}</span><em>${num} 条</em><strong>${esc(duration(t))}</strong>${icon('chevron-right',14)}</button>`).join('')}</div></section>`
}


let pairA='',pairB='',linePick=null,pairIds=[null,null],guideMemo=null
const recordName=j=>[d.s[j][4],d.s[j][1],codeName(d.s[j][3],cc),d.byLine[j].length?routeName(d.l[d.byLine[j][0]]):''].filter(Boolean).join(' · ')
function pairURL(a,b,view='routes',pairs=[]){
 const qs=new URLSearchParams({c:cc,view,from:a,to:b})
 if(pairs.length)qs.set('trains',pairs.join('-'))
 return (location.origin+location.pathname)+'#'+qs
}
function guide(){
 if(guideMemo?.code===cc)return guideMemo
 const stations=d.s.map((v,j)=>({
  name:v[0],aliases:[...d.si[j].slice(1),...String(v[1]||'').split('.'),...String(v[2]||'').split(/\s*·\s*/),...v[0].split(/\s+/).filter(k=>/[\u3400-\u9fff]/.test(k))],
  detail:recordName(j)
 }))
 const lines=d.l.map(r=>({
  name:routeName(r),seq:r[2],skip:['trip','track'].includes(r[8]),color:colors(r[1]),
  info:[r[7]?opn(r[7]):'',className(r[1]),origin(r)].filter(Boolean).join(' · ')
 }))
 const normalize=t=>simple(t).replace(/駅$/,'')
 return guideMemo=makeGuide({code:cc,label:meta.name,stations,lines,normalize,priority:d.priority,
  note:local()?'含线路所与非客运站。':'附近轨道与旅程沿途的推算站点不参与连接。',
  onStation:j=>go({s:j}),onLine:(i,at)=>go({l:i,at}),onTimes:d.t.length?(a,b)=>twoPoints(a,null,b):null,onShare:pairURL})
}
function compareRoutes(a,b,line){
 pause()
 if(pop.open)pop.close()
 openLinks(guide(),a,b,line)
}
function lineBetween(i){
 const row=d.l[i],seq=row[2],to=seq.findLast?seq.findLast(j=>j!==seq[0]):[...seq].reverse().find(j=>j!==seq[0])
 if(['trip','track'].includes(row[8]))return compareRoutes(seq[0])
 return compareRoutes(seq[0],to,i)
}
function guessId(z){
 if(pairIds[z]!=null)return pairIds[z]
 const raw=z?pairB:pairA
 const matches=raw?guide().match(raw).exact:[]
 return matches.length===1?matches[0]:null
}
function twoPoints(j,ls,end,init=[]){
 pause();closeLinks()
 linePick=ls??null
 pairIds=[j??null,end??null]
 if(ls!=null){
  const arr=d.l[ls][2].filter(id=>d.byTrain[id].length)
  if(arr.length>1)pairIds=[arr[0],arr.at(-1)]
 }
 ;[pairA,pairB]=pairIds.map(k=>k==null?'':sname(k))
 const sugg=side=>`<label><small>${side?'到达站':'出发站'}</small><input type="text" id="pair${side}" autocomplete="off" enterkeyhint="search" placeholder="站名或代码" maxlength="130" value="${esc(side?pairB:pairA)}"><small class="pair-detail"></small></label>`
 dialog('两站之间',linkTabs(true)+`<div class="pairbox">${sugg(0)}${ico('swap','arrow-left-right','交换出发站和到达站') }${sugg(1)}</div><div id="suggestion"></div><div id="direct"></div>`)
 $('[data-lnk="routes"]',pop).onclick=()=>compareRoutes(guessId(0),guessId(1))
 for(const z of [0,1]){
  const q=$('#pair'+z)
  q.onfocus=()=>{q.select();suggest(z)}
  q.oninput=()=>{pairIds[z]=null;if(z===0)pairA=q.value.trim();else pairB=q.value.trim();if(!z||pairA)sort='time';suggest(z);calculatePair()}
  q.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();$('#suggestion button[data-k="suggest"]')?.click()}}
 }
 calculatePair(init)
 if(!(pairA&&pairB)&&(!small()||pairA))$('#pair'+(pairA?1:0)).focus()
}
function findIds(raw){
 const q=simple(raw)
 if(!q)return []
 const arr=guide().match(q,80)
 return arr.hits.filter(j=>d.byTrain[j].length)
}
function suggest(z){
 const raw=z?pairB:pairA
 const arr=raw?findIds(raw):(linePick!=null?d.l[linePick][2]:d.priority).filter(j=>d.byTrain[j].length)
 const same=arr.filter(j=>d.si[j].includes(simple(raw)))
 const names=arr.slice(0,11).map(j=>key('suggest',j,esc(sname(j))+(same.length>1&&same.includes(j)?' · '+esc(recordName(j)):'') ,'pill',String(z))).join('')
 $('#suggestion').innerHTML=`<div class="pills filterset">${names}</div>`
}
function calculatePair(init=[]){
 const out=$('#direct'),a=guessId(0),b=guessId(1)
 const bridge=tile('toRoutes','','查线路关系','route')
 for(const [z,j]of [a,b].entries()){
  const info=$('#pair'+z).nextElementSibling
  info.textContent=j==null?'':recordName(j)
  info.title=info.textContent
 }
 if(!pairA||!pairB){
  const choices=comparisonsAt(a,b)
  out.innerHTML=aside(today(),'clock-3')+choices+(choices?'':onePointChoices(a,b))+'<div class="pills">'+bridge+'</div>'
  return
 }
 if(a==null||b==null){
  const z=a==null?0:1,name=z?pairB:pairA
  const candidates=guide().match(name).exact.filter(j=>d.byTrain[j].length)
  if(candidates.length===1){pairIds[z]=candidates[0];return calculatePair(init)}
  out.innerHTML=blank(candidates.length?'存在同名车站，请从上方候选中选择。':'请从候选中选择有时刻记录的站名。')+bridge;return
 }
 $('#suggestion').innerHTML=''
 if(a===b){out.innerHTML=aside('请选择不同的车站。');return}
 const r=directSegments(d.t,d.byTrain,[a],[b])
 r.sort((a,b)=>(sort==='duration'?a[4]-b[4]:0)||a[3]-b[3]||a[0]-b[0])
 const actions=`<div class="pills lc-tools">${r.length>1?tile('contrast','','对比停站','columns-2','primary'):''}${bridge}${tile('linktimes','','复制链接','share-2')}</div>`
 const list=(rr=r)=>rr.map(([i,t,b])=>trainRow(i,t,b)).join('')
 out.innerHTML=actions+'<div id="paircompare"></div>'+head('直达车次',r.length,r.length?tile('order','',sort==='duration'?'按时间排序':'按耗时排序','clock'):'')+aside(today())+(r.length?'<div id="atHours"></div><div id="caseRows">'+(r.length===1?list():'')+'</div>':blank('这份时刻样本里没有两站间的直达记录。'))
 departurePlot(out,r,list)
 const share=$('[data-k="linktimes"]',out)
 let chosen=[],expanded=false
 const order=$('[data-k="order"]',out)
 if(order)order.onclick=e=>{
  e.stopPropagation()
  const win=$('.int-bars [aria-pressed="true"]',out)?.dataset.window
  const ids=expanded?chosen.map(v=>r[v][0]):[]
  sort=sort==='time'?'duration':'time'
  calculatePair(ids)
  if(win!=null)$('.int-bars [data-window="'+win+'"]',out)?.click()
  $('[data-k="order"]',out)?.focus({preventScroll:true})
 }
 share.onclick=()=>sharePair(share,pairURL(a,b,'times',expanded?chosen.map(v=>r[v][0]):[]))
 const toggle=$('[data-k="contrast"]',out)
 if(!toggle)return
 const sorted=r.map((_,i)=>i).sort((x,y)=>r[x][4]-r[y][4])
 const short=local()&&sname(a)==='赣州西'&&sname(b)==='深圳北'
 const initial=init.length===2?init.map(i=>r.findIndex(t=>t[0]===i)):short?['G269','G2723'].map(n=>r.findIndex(v=>d.t[v[0]][0]===n)):[-1,-1]
 chosen=initial.every(i=>i>=0)&&initial[0]!==initial[1]?initial:[sorted[0],sorted.at(-1)]
 const box=$('#paircompare')
 function compare(){
  const data=chosen.map(v=>segmentData(d.t,r[v]))
  const labels=['A','B'],inks=['#116eab','#bd4e25']
  const dur=Math.max(...data.map(d=>d.duration),1)
  const diff=data[1].duration-data[0].duration
  const shared=data.map(rec=>new Set(rec.via.map(u=>u.j)))
  const same=[...shared[0]].filter(j=>shared[1].has(j))
  const label=diff===0?'区间用时相同':(diff>0?'A 比 B':'B 比 A')+' 少用 '+duration(Math.abs(diff))
  const opt=z=>r.map(([i,start,end,min,dt],p)=>{
   const txt=d.t[i][0]+' · '+time(min)+' 开 · '+duration(dt)+' · 中途 '+(end-start-1)+' 站'
   return `<option value="${p}" ${chosen[z]===p?'selected':''} ${p===chosen[1-z]?'disabled':''}>${esc(txt)}</option>`
  }).join('')
  const tm=(m,t0)=>time(m)+(Math.floor(m/1440)>Math.floor(t0/1440)?' +'+(Math.floor(m/1440)-Math.floor(t0/1440)):'')
  const single=(rec,z)=>{
   const stops=rec.via.map(({j,minute,depart,rule})=>`<button class="lc-halt ${shared[1-z].has(j)?'both':''}" ${attr('s',j)}><b>${esc(sname(j))}</b> ${tm(minute,rec.t0)}${rule?'<small>'+esc(rule)+'</small>':''}${depart>minute?'<small>停 '+(depart-minute)+' 分</small>':''}</button>`).join('')
   const dots=rec.via.map(t=>`<i title="${esc(sname(t.j))} · ${tm(t.minute,rec.t0)}" style="left:${(t.fraction*100).toFixed(4)}%"></i>`).join('')
   const bar=`<div class="lc-axis"><div style="width:${Math.max(.01,rec.duration/dur*100).toFixed(3)}%">${dots}</div></div>`
   const info=`<div class="lc-key"><b>${time(rec.t0)} 开</b><em>${duration(rec.duration)}</em><b>${tm(rec.t1,rec.t0)} 到</b></div>`
   return `<section class="lc-rec" style="--lc:${inks[z]}"><label><span>${labels[z]}</span><select id="comp${z}" aria-label="选择车次 ${labels[z]}">${opt(z)}</select></label>
    ${info}${bar}<div class="lc-halts">${rec.via.length?'<b>中途 '+rec.via.length+' 站</b>'+stops:'<b>中途无停站记录</b>'}</div>
    ${key('t',rec.i,esc(rec.name)+' · 看完整停站'+icon('chevron-right',14),'lc-open',a)}</section>`
  }
  box.innerHTML=`<div class="lc-stack"><div class="lc-top" role="status"><strong>${esc(label)}</strong><span>共同中间站 ${same.length} 座</span></div>${data.map(single).join('')}<div class="lc-legend">横线长度表示区间用时，圆点表示中间停站。两车共停的中间站用绿色标记。</div></div>`
  for(let z=0;z<2;z++)$('#comp'+z).onchange=e=>{chosen[z]=+e.target.value;compare();$('#comp'+z).focus({preventScroll:true})}
 }
 toggle.onclick=()=>{
  expanded=!expanded
  toggle.innerHTML=icon('columns-2',16)+(expanded?'收起对比':'对比停站')
  toggle.setAttribute('aria-expanded',String(expanded))
  if(expanded)compare();else box.innerHTML=''
 }
 if(init.length===2&&initial.every(i=>i>=0))toggle.click()
}

function updateFig(){
 if(active.mix)return paintCompare()
 const trip=!!run,arr=d.ks.filter(k=>active.active.some(i=>d.l[i][1]===k))
 $('#viewmode').innerHTML=trip?`<div class="floattext" style="--rail:${run.ink}"><i></i><b>${esc(run.train?d.t[run.i][0]:routeName(d.l[run.i]))}</b><span>逐站示意</span></div>`:`<div class="modesnb">${[['lines','线路'],['reg','地区'],['op',verb()]].map(([v,n])=>key('paint',v,n,net.coloring===v?'active':'')).join('')}</div>`
 const legend=$('#legendbox')
 const group=net.coloring==='reg'?'g':'b'
 const opts=(group==='g'?d.gs:d.bs).filter(key=>(group==='b'?d.ops:d.regions).get(key)?.some(i=>active.active.includes(i)))
 const items=net.coloring==='lines'?arr.map(k=>[className(k),colors(k),'kind',k]):opts.slice(0,9).map(g=>[groupName(group,g),tint[groupIdx(group,g)%tint.length],group,g])
 legend.innerHTML=trip||!items.length?'':`<div class="mapkey">${items.map(([n,col,k,v])=>key(k,v,`<i style="background:${col}"></i><span>${esc(n)}</span>`)).join('')}</div>`
 $('#zoomers').innerHTML=ico('zoom','plus','放大',1)+ico('zoom','minus','缩小',-1)+ico('fit','locate-fixed','回到当前全图')+ico('focus','maximize','专注示意图')
 net.set(d,active)
}
function buildPlayer(){
 player.hidden=!run
 if(!run)return
 const {seq,ink}=run
 player.style.setProperty('--rail',ink)
 player.innerHTML=`<div class="playing"><button data-k="play" id="pp" aria-label="播放巡游">${icon('play',19)}</button><div class="nwalk"><div><button id="nowname" data-k="now"></button><span id="coming"></span></div><input id="tracktime" aria-label="巡游进度" type="range" min="0" step=".001" max="${seq.length-1}" value="0"></div><div class="nstep">${ico('step','skip-back','上一站',-1)}${ico('step','skip-forward','下一站',1)}${key('rate','',speed+'×','rate')}</div></div>`
 $('#tracktime').oninput=e=>{pause();seek(+e.target.value)}
}
function seek(value,follow=false){
 if(!run)return
 const {seq,clock}=run
 pos=clamp(value,0,seq.length-1)
 const nearest=Math.min(seq.length-1,Math.floor(pos+.0001))
 const v=$('#tracktime')
 v.value=pos;v.style.setProperty('--finished',100*pos/(seq.length-1)+'%')
 if(last!==nearest){
  last=nearest
  const state=$('#nowname'),next=$('#coming')
  const j=seq[nearest]
  const tm=clock.length?' · '+tick(clock[nearest*2+(nearest===seq.length-1?0:1)]):''
  state.innerHTML=`<span>${pad(nearest+1)}</span><b>${esc(sname(j))}</b>${tm}`
  next.textContent=nearest===seq.length-1?'抵达终点':'下一站  '+sname(seq[nearest+1])
  const a=$('.nstop.on'),b=$('.nstop[data-st="'+nearest+'"]')
  a?.classList.remove('on');b?.classList.add('on')
  if(follow&&b&&!small()){
   const p=b.getBoundingClientRect(),q=pages.getBoundingClientRect()
   if(p.bottom>q.bottom-14||p.top<q.top+5)pages.scrollTop+=p.top-q.top-q.height*.46
  }
 }
 net.setProgress(pos,follow)
}
function pause(){
 auto=false;cancelAnimationFrame(frame);frame=0
 const el=$('#pp')
 if(el){el.innerHTML=icon('play',19);el.setAttribute('aria-label','播放巡游')}
}
function play(){
 if(!run||pop.open)return
 if(auto)return pause()
 if(pos>=run.seq.length-1)seek(0,true)
 auto=true
 $('#pp').innerHTML=icon('pause',19);$('#pp').setAttribute('aria-label','暂停巡游')
 let timestamp=performance.now()
 const interval=clamp(39000/run.seq.length,650,3300)
 const animate=t=>{
  if(!auto||!run)return
  const q=Math.min(90,t-timestamp);timestamp=t
  seek(pos+Math.max(0,q)*speed/interval,true)
  if(pos>=run.seq.length-1)return pause()
  frame=requestAnimationFrame(animate)
 }
 frame=requestAnimationFrame(animate)
}
function notice(s){
 $('#flash').textContent=s;$('#flash').classList.add('show');clearTimeout(timer)
 timer=setTimeout(()=>$('#flash').classList.remove('show'),2300)
}
async function share(){
 const q=(location.protocol==='file:'?'':location.origin+location.pathname)+location.hash
 try{await navigator.clipboard.writeText(q);notice('已复制分册链接')}catch{dialog('分享链接',`<label>复制这个地址<input id="sharelink" value="${esc(q)}" readonly></label>`);$('#sharelink').select()}
}
function invalid(x){return x==null||String(x)===''}
function cleanState(q){
 const v=scopes().some(v=>v[0]===q.v)?q.v:'l',p={c:cc,v}
 if(q.type!=null&&d.ks.includes(Number(q.type))&&v==='l')p.type=String(Number(q.type))
 for(const k of ['s','l','t']){
  const val=k==='t'&&d.no.has(simple(q[k]||''))&&/[a-z]/i.test(q[k])?d.no.get(simple(q[k])):q[k]
  if(!invalid(val)&&/^\d+$/.test(val)&&d[k][+val]){
   p[k]=k==='s'?(d.aliasTo?.[+val]??+val):+val;p.v=k
   if((k==='t'||k==='l')&&!invalid(q.at)&&(k==='t'?d.t[p.t][1]:d.l[p.l][2]).includes(+q.at))p.at=+q.at
   return p
  }
 }
 if((v==='b'||v==='g')&&q.x&&q.y&&q.x!==q.y){
 const options=cohorts(v)
 if(options.includes(q.x)&&options.includes(q.y))return {...p,x:q.x,y:q.y,only:q.only==='1'?'1':''}
}
if(!invalid(q.u)&&/^\d+$/.test(q.u)&&d.cities?.[+q.u]){p.u=+q.u;p.v=['l','s','u'].includes(q.v)?q.v:(d.cities[p.u][5].length?'u':'s');return p}
 if(d.reg.has(q.g))p.g=q.g
 else if(d.ops.has(q.b))p.b=q.b
 if(v==='s'&&q.service)p.service='1'
 if(v==='t'&&q.prefix&&/^[A-Z0-9-]{1,16}$/.test(q.prefix))p.prefix=q.prefix
 if(q.q)p.q=q.q.slice(0,70)
 return p
}
function go(options,replace=false){
 const q=new URLSearchParams()
 q.set('c',options.c||cc||'CN')
 for(const [k,v]of Object.entries(options))if(k!=='c'&&!invalid(v)&&!(k==='v'&&v==='l'&&options.u==null))q.set(k,v)
 const h='#'+q.toString()
 if(h===location.hash)return navigate()
 const st={notebook:true,back:location.hash||'#c=CN'}
 if(replace)history.replaceState(st,'',h)
 else history.pushState(st,'',h)
 navigate()
}
function ui(){
 titlebar.innerHTML=icon('library-big',20)+'<b>'+esc(meta.name)+'</b>'+icon('chevrons-up-down',15)
 $('#toplinks').innerHTML=`<a href="${esc(worldHash('country',cc))}">${icon('map',18)}<span>世界图</span></a>${key('book','',icon('layout-grid',17)+'<span>全部分册</span>') }${ico('share','share-2','分享本页')}${ico('help','circle-help','数据来源和帮助')}`
 searchUI()
}
function redraw(){
 pause();player.hidden=true;run=null;bag=[];active=null;last=-1;pos=0;net.coloring='lines'
 let html=''
 if(query)return showResults()
 if(P.x&&P.y)html=compareView()
 else if(P.s!=null)html=stationView(P.s)
 else if(P.t!=null)html=journey('t',P.t)
 else if(P.l!=null)html=journey('l',P.l)
 else if(P.u!=null)html=cityView(P.u)
 else if(P.g)html=groupView('g',P.g)
 else if(P.b)html=groupView('b',P.b)
 else html=homeView()
 pages.innerHTML=html;pages.scrollTop=0;series();if(P.x&&P.y)wireCompare()
 const tab=$('.ntabs [aria-pressed="true"]');if(tab)tab.parentElement.scrollLeft=tab.offsetLeft-tab.parentElement.offsetWidth*.4
 const q=$('#dest')
 if(q){
  q.oninput=()=>{boardQ=q.value.trim();sort='time';updateBoard()}
  q.onfocus=()=>{if(small()){sheet.classList.add('enlarged');setTimeout(()=>q.scrollIntoView({block:'start'}),120)}}
  q.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('#departures .nitem')?.click()}
 }
 buildPlayer()
 updateFig()
 if(run){
  const ix=P.at!=null?Math.max(0,run.seq.indexOf(P.at)):0
  seek(ix,ix>0)
 }
 const n=P.x&&P.y?groupName(P.v,P.x)+' × '+groupName(P.v,P.y):P.u!=null?d.cities[P.u][0]:P.s!=null?sname(P.s):P.t!=null?d.t[P.t][0]:P.l!=null?routeName(d.l[P.l]):P.g||P.b||''
 document.title=(n?n+' · ':'')+meta.name+' · 世界铁道图鉴'
}
async function navigate(){
 const id=++token;pause();closeLinks();clearTimeout(typing)
 const arg=location.hash.slice(1),q=Object.fromEntries(new URLSearchParams(arg))
 const section=Object.hasOwn(shelf,q.c)?q.c:cc||'CN'
 if(shelf[section]?.link){location.href=shelf[section].link;return}
 if(pop.open)pop.close()
 if(cc!==section)$('#boot').hidden=false
 try{
  const data=await dataFor(section)
  if(id!==token)return
  d=data;cc=section;meta=shelf[cc];P=cleanState(q);query=P.q||'';filter='all';boardQ='';sort='time';searching=false
  sheet.classList.remove('enlarged')
  ui();redraw()
  $('#boot').hidden=true
  if(arg==='books')books()
  else if(q.view==='routes'||q.view==='times'){
   const endpoints=readPair(new URLSearchParams(arg),d.s.length)
   if(endpoints){
    const [a,b]=endpoints.map(x=>d.aliasTo?.[x]??x)
    if(q.view==='times'&&d.t.length)twoPoints(a,null,b,/^\d+-\d+$/.test(q.trains)?q.trains.split('-').map(Number):[])
    else compareRoutes(a,b)
   }
  }
 }catch(e){
  console.warn('分册载入失败',e.message)
  $('#boot').innerHTML=`<b>暂时无法展开分册</b>${key('reload','','重新载入','pill')}<a href="./">返回世界图</a>`
  $('#boot').hidden=false
 }
}
function drive(k,id='',z=''){
 if(k==='reload'){location.reload();return}
 if(k==='close'){pop.close();return}
 if(k==='book')return books()
 if(k==='help')return help()
 if(!d)return
 if(k==='home')return go({})
 if(k==='back'){
  if(history.state?.notebook&&history.state.back!==location.hash){history.back();return}
  return go({v:P.x?P.v:P.g?'g':P.b?'b':P.t!=null?'t':'l'})
 }
 if(k==='share')return share()
 if(k==='clear')return resetQuery()
 if(k==='filter'){filter=id;showResults();return}
 if(k==='tab')return go({g:P.g,b:P.b,u:P.u,v:id})
 if(k==='prefix')return go({...P,prefix:id})
 if(k==='type')return go({...P,type:id})
 if(k==='service')return go({...P,service:P.service?'':1})
 if(k==='kind'){if(P.type===id)return go({});return go({type:id})}
 if(k==='more'){
  const n=bag.slice(batch,batch+80)
  $('#nlist')?.insertAdjacentHTML('beforeend',n.map(x=>x.k==='direct'?trainRow(x.i,x.a,x.b):entry(x)).join(''))
  batch+=n.length
  const btn=$('.nmore')
  if(batch>=bag.length)btn?.remove()
  else if(btn)btn.innerHTML=icon('chevron-down',17)+'再看 '+Math.min(80,bag.length-batch)+' 条'
  return
 }
 if(k==='random'){
  const a=ofKind(d.l.map((_,i)=>i))
  if(a.length)go({l:a[Math.floor(Math.random()*a.length)]})
  return
 }
 if(['s','b','g','t','l','u'].includes(k)){
  if(pop.open)pop.close()
  if(searching&&query&&!P.q)history.replaceState(history.state,'',packURL(cc,'q',query))
  const p={[k]:id}
  if(k==='u'&&d.cities[+id]?.[5].length)p.v='u'
  if(k==='t'&&z!=='')p.at=z
  return go(p)
 }
 if(k==='enlarge'){sheet.classList.toggle('enlarged');return}
 if(k==='zoom')return net.zoom(+id>0?1.52:.658)
 if(k==='fit')return net.fit()
 if(k==='focus'){$('#layout').classList.toggle('maximized');return}
 if(k==='paint'){net.coloring=id;updateFig();return}
 if(k==='play')return play()
 if(k==='step'&&run){pause();seek((+id>0?Math.floor(pos):Math.ceil(pos))+(+id),true);return}
 if(k==='jump'&&run){pause();seek(+id);net.focus(+id);sheet.classList.remove('enlarged');return}
 if(k==='now'&&run)return go({s:run.seq[last]})
 if(k==='rate'){speed=speed===1?2:speed===2?4:speed===4?.5:1;$('.rate').textContent=speed+'×';return}
 if(k==='timetable'){
  const el=$('.passenger');if(small())sheet.classList.add('enlarged');requestAnimationFrame(()=>{if(el)pages.scrollTop=el.offsetTop;net.request()});return
 }
 if(k==='groupPair')return pairGroups(P.g?'g':P.b?'b':P.v,id)
if(k==='intersect'&&P.x&&P.y)return go({...P,only:P.only?'':'1'},true)
if(k==='trend'){
  $('#graphs').innerHTML=graph(+id);series();$('#graphs [aria-pressed=true]')?.focus({preventScroll:true});return
 }
 if(k==='memory'){
  const target=document.getElementById(id)
  if(small())sheet.classList.add('enlarged')
  requestAnimationFrame(()=>{if(target)pages.scrollTop=target.offsetTop-($('.ntabs')?.offsetHeight||40)-9})
  return
 }
 if(k==='todaysPair')return compareRoutes(...id.split(',').map(Number))
 if(k==='sort'){sort=sort==='time'?'duration':'time';updateBoard();return}
 if(k==='order'){sort=sort==='time'?'duration':'time';calculatePair();return}
 if(k==='bookTrain'){
  const [x,y,i,j]=timeExamples[cc][+id]
  return twoPoints(x,null,y,[i,j])
 }
 if(k==='ganzhouPair'){
  return twoPoints(d.s.findIndex(v=>v[0]==='赣州西'),null,d.s.findIndex(v=>v[0]==='深圳北'),['G269','G2723'].map(n=>d.t.findIndex(t=>t[0]===n)))
 }
 if(k==='connect')return compareRoutes(+id)
 if(k==='connectLine')return lineBetween(+id)
 if(k==='toRoutes')return compareRoutes(guessId(0),guessId(1))
 if(k==='pick'){
  const a=id===''?P.s:+id
  if(!d.t.length||a!=null&&!d.byTrain[a].length)return a==null&&P.l!=null?lineBetween(P.l):compareRoutes(a)
  return twoPoints(a)
 }
 if(k==='pairline')return twoPoints(null,+id)
 if(k==='swap'){
  pairIds.reverse()
  ;[pairA,pairB]=[pairB,pairA];$('#pair0').value=pairA;$('#pair1').value=pairB
  $('#suggestion').innerHTML='';calculatePair();return
 }
 if(k==='suggest'){
  pairIds[+z]=+id
  if(+z===0)pairA=sname(+id);else pairB=sname(+id)
  $('#pair'+z).value=sname(+id);$('#suggestion').innerHTML='';calculatePair()
  if(!pairB)$('#pair1').focus()
  else if(!pairA)$('#pair0').focus()
  return
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-k]')
 if(!b)return
 const {k,id,z}=b.dataset
 drive(k,id,z)
})
pop.addEventListener('click',e=>{if(e.target===pop){const b=pop.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)pop.close()}})
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')||pop.open||$('#linkdlg')?.open)return
 if(e.key==='/'){e.preventDefault();$('#nq')?.focus()}
 if(e.key==='Escape'){
  if(searching)resetQuery()
  else if($('#layout').classList.contains('maximized'))$('#layout').classList.remove('maximized')
  else if(sheet.classList.contains('enlarged'))sheet.classList.remove('enlarged')
  else if(run||P.g||P.b||P.s!=null||P.x)drive('back')
 }
 if(e.key===' '&&e.target===document.body&&run){e.preventDefault();play()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('hashchange',navigate)
navigate()
