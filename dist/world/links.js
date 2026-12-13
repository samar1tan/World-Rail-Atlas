import {translate} from './language.js'
import {icon} from '../icons.js'
import {buildGraph,connections,stationSearch,examples} from './connections.js'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const known={
 JP:[['涩谷','浅草'],['浅草','新大阪'],['东京','有乐町']],
 CN:[['赣州西','深圳北'],['南昌西','深圳北'],['北京南','上海虹桥']],
 RU:[['莫斯科雅罗斯拉夫尔站','符拉迪沃斯托克'],['新西伯利亚总站','叶卡捷琳堡客站']],
 DE:[['柏林中央站','慕尼黑中央站'],['汉堡中央站','法兰克福中央站']],
 US:[['芝加哥联合车站','埃默里维尔'],['纽约宾夕法尼亚站','华盛顿联合车站']],
 FR:[['巴黎里昂站','里昂帕尔迪厄'],['巴黎蒙帕纳斯站','波尔多圣让']],
 CA:[['多伦多','温哥华'],['多伦多','蒙特利尔']],
 IN:[['新德里','坎普尔中央站']],ES:[['马德里阿托查门站','巴塞罗那桑茨站']],
 IT:[['米兰中央站','罗马特米尼站']],NO:[['奥斯陆中央站','卑尔根']],
 GB:[['伦敦国王十字站','爱丁堡韦弗利站']],ZA:[['约翰内斯堡公园站','比勒陀利亚']],
 PL:[['华沙中央站','克拉科夫总站']],CH:[['苏黎世中央站','伯尔尼'],['巴塞尔联邦站','卢塞恩']],
 HK:[['香港西九龙','深圳北'],['金钟','海怡半岛']],TW:[['台北','左营'],['板桥','台中']],
 KR:[['首尔','釜山'],['水西','大田']],TH:[['曼谷中央车站','廊开']],
 VN:[['河内','西贡'],['河内','海防']],MY:[['吉隆坡中央车站','北海']],
 LA:[['万象','磨丁'],['昆明南','万象']],ID:[['哈利姆站','帕达拉朗']],
 AT:[['维也纳中央站','萨尔茨堡中央站']],NL:[['阿姆斯特丹中央站','鹿特丹中央站']],
 FI:[['赫尔辛基','罗瓦涅米']],BE:[['布鲁塞尔南站','安特卫普中央站']],
 KZ:[['阿斯塔纳一站','阿拉木图二站']],CZ:[['布拉格中央站','布尔诺中央站']],
 AU:[['南十字星站','里士满站']],NZ:[['惠灵顿','马斯特顿']],UA:[['基辅客站','哈尔科夫客站']],TR:[['安卡拉高铁站','埃斯基谢希尔']],
 BR:[['巴西中央车站','马拉卡纳']],IR:[['德黑兰站','加姆萨尔']],AR:[['宪法广场站','滕珀利']],
 MX:[['天文台站','托卢卡中心']],RO:[['布加勒斯特北站','阿拉德']],SE:[['马尔默中央站','隆德中央站']],
 HU:[['布达佩斯凯伦弗尔德','布达佩斯南站']]
}
export function makeGuide(cfg){
 const {stations,lines,priority,normalize,code}=cfg
 const graph=buildGraph(stations,lines)
 const match=stationSearch(stations,normalize,priority)
 const lookup=n=>{
  const {exact,hits}=match(n)
  return (exact.length?exact:hits).find(j=>graph.at[j].length&&stations[j].name.includes(n))
 }
 const starred=(known[code]||[]).map(pair=>pair.map(lookup)).filter(p=>p.every(Number.isInteger))
 return {...cfg,graph,match,starred}
}
const inks=['#176ba7','#078063','#b34338','#7d54b8','#9b6109']
const btn=(act,arg,body,cls='')=>`<button type="button" data-lnk="${act}" data-v="${esc(arg)}" class="${cls}">${body}</button>`
const ring=(colour,kind)=>`<i class="ln-node ${kind}" style="--lc:${colour}" aria-hidden="true"></i>`
const toggler=(action,title,logo,active)=>`<button type="button" data-lnk="${action}" aria-pressed="${active}">${icon(logo,16)}${title}</button>`
export const linkTabs=times=>`<div class="ln-tabs">${toggler('routes','线路关系','route',!times)}${toggler('times','直达时刻','clock-3',times)}</div>`
export function closeLinks(){
 const current=document.getElementById('linkdlg')
 if(current){current.close();current.remove()}
}
export function readPair(q,length){
 const a=q.get('from'),b=q.get('to')
 if(!/^\d+$/.test(a)||!/^\d+$/.test(b)||+a>=length||+b>=length||+a===+b)return
 return [+a,+b]
}
export async function sharePair(button,url){
 if(url.startsWith('file:'))return
 try{
  await navigator.clipboard.writeText(url)
  const old=button.innerHTML
  button.textContent='已复制链接'
  setTimeout(()=>{if(button.isConnected)button.innerHTML=old},1900)
 }catch{
  const field=document.createElement('input')
  field.className='ln-copy';field.value=url;field.readOnly=true
  field.setAttribute('aria-label','复制两站链接')
  button.replaceWith(field);field.select()
 }
}
export function openLinks(g,a=null,b=null,preferred=null){
 closeLinks()
 const {graph,match,stations,lines,priority,label,onTimes,onLine,onStation,onShare,starred}=g
 const selected=[a,b].map(j=>j!=null&&stations[j]?j:null)
 let active=0,choosing=-1,results=[],pathIndex=0,expanded=false
 const dialog=document.createElement('dialog')
 dialog.id='linkdlg';dialog.setAttribute('aria-labelledby','linktitle')
 const $=s=>dialog.querySelector(s)
 const name=j=>esc(stations[j].name)
 const detail=j=>esc(stations[j].detail||'')
 const header=`<header class="ln-header"><div><small>${esc(label)}</small><h2 id="linktitle">两站之间</h2></div><button type="button" aria-label="关闭两站查询" data-lnk="close">${icon('x',21)}</button></header>`
 const field=i=>`<label class="ln-field" data-field="${i}"><span>${ring(i?'#d54b38':'#1571aa','')}${i?'终点':'起点'}</span><input id="link${i}" type="search" autocomplete="off" autocapitalize="off" enterkeyhint="search" spellcheck="false" maxlength="130" placeholder="站名或站号" value="${selected[i]!=null?esc(translate(stations[selected[i]].name)):''}" aria-label="${i?'终点站':'起点站'}"><small></small></label>`
 dialog.innerHTML=header+`<div class="ln-body">${onTimes?linkTabs(false):''}<div class="ln-inputs">${field(0)}<button type="button" data-lnk="swap" aria-label="交换起点和终点">${icon('arrow-left-right',20)}</button>${field(1)}</div><div id="linkhits"></div><div id="linkout"></div></div>`
 document.body.append(dialog)
 const fields=[$('#link0'),$('#link1')],out=$('#linkout'),hits=$('#linkhits')
 const close=()=>dialog.close()
 dialog.addEventListener('close',()=>dialog.remove(),{once:true})
 const lanes=items=>items.map(({id},i)=>{
  const c=lines[id].color
  return /^#[0-9a-f]{6}$/i.test(c)&&!items.slice(0,i).some(v=>lines[v.id].color===c)?c:inks[(i+1)%inks.length]
 })
 function marker(j,ink,kind,label=''){
  return btn('station',j,ring(ink,kind)+`<span><b dir="auto">${name(j)}</b>${label?'<small>'+label+'</small>':''}</span>`+icon('chevron-right',15),'ln-place')
 }
 function drawPath(items){
  const cols=lanes(items)
  let html=marker(items[0].seq[0],cols[0],'ln-end')
  for(const [i,{id,seq}] of items.entries()){
   const row=lines[id],ink=cols[i],has=seq.length>2
   const backwards=!row.ring&&row.seq.indexOf(seq.at(-1))<row.seq.indexOf(seq[0])
   html+=`<div class="ln-leg" style="--lc:${ink}">${btn('line',id+','+seq[0],`<span><strong dir="auto">${esc(row.name)}</strong><small>${esc(row.info)}${backwards?' · 反向读图':''}</small></span>${icon('chevron-right',16)}`,'ln-line')}
   ${has?`<details class="ln-via" ${expanded?'open':''}><summary>${icon('chevron-down',14)}中间列出 ${seq.length-2} 个站点</summary><div>${seq.slice(1,-1).map(j=>btn('station',j,`<span dir="auto">${name(j)}</span>`,'ln-middle')).join('')}</div></details>`:'<small class="ln-adj">表中相邻</small>'}</div>`
   const transfer=i<items.length-1
   html+=marker(seq.at(-1),transfer?'#283d52':ink,transfer?'ln-change':'ln-end',transfer?'两段共用站':'')
  }
  return '<section class="ln-path">'+html+'</section>'
 }
 function showPlan(){
  const item=results[pathIndex]
  const text=item?item.length===1?'同一条线路记录':item.length+' 段线路 · '+(item.length-1)+' 处交接':'暂未找到相连站序'
  const share=onShare?btn('share','',icon('share-2',15)+'复制链接','ln-soft'):''
  const direct=onTimes?btn('times','',icon('clock-3',15)+'查直达时刻','ln-soft'):''
  const top=`<div class="ln-stat"><b role="status">${text}</b>${share}</div>`
  const caution=`<p class="ln-note">${icon('info',15)}<span>按收录站序双向查找，仅在同一站点衔接。这张图无法确定具体列车的行驶路径。${esc(g.note)}方向、开行状态与换乘条件请核对运营方公告。</span></p>`
  if(!item){
   const missing=selected.filter(j=>!graph.at[j].length)
   const why=missing.length?missing.map(name).join('、')+' 暂缺可用的线路站序。':'本册未找到 5 段以内的衔接。异名换乘、步行联络和附近轨道不自动连接。'
   out.innerHTML=top+`<p class="ln-caveat">${why}资料有缺口时，仍可能有列车开行。</p>`+selected.map(j=>marker(j,'#53768e','',graph.at[j].length+' 条可用于比对的记录')).join('')+direct+caution
   return
  }
  const tabs=results.length<2?'':`<div class="ln-alts">${results.slice(0,5).map((v,i)=>`<button type="button" data-lnk="alt" data-v="${i}" aria-pressed="${pathIndex===i}">示意 ${i+1}</button>`).join('')}<span>${results.length>5?'展示 5 种连接':'按站序举例'}</span></div>`
  const tool=item.some(v=>v.seq.length>2)?btn('expand','',icon(expanded?'chevron-up':'chevron-down',14)+(expanded?'收起中间站':'展开中间站'),'ln-soft'):''
  out.innerHTML=top+tabs+drawPath(item)+`<div class="ln-actions">${tool}${direct}</div>`+caution
 }
 function putValue(i){
  const j=selected[i]
  if(j!=null)fields[i].value=translate(stations[j].name)
  fields[i].nextElementSibling.textContent=j==null?'':stations[j].detail
  fields[i].nextElementSibling.title=j==null?'':stations[j].detail
 }
 function render(){
  for(const i of [0,1])fields[i].nextElementSibling.textContent=selected[i]==null?'':stations[selected[i]].detail
  const [x,y]=selected
  if(x==null||y==null){
   const start=x??y??null
   const picks=examples(graph,priority,starred,start)
   const showcase=picks.map(([j,k])=>{
    if(x==null&&y!=null)[j,k]=[k,j]
    return btn('example',j+','+k,`<span dir="auto">${name(j)}</span><i></i>${icon('chevrons-right',15)}<span dir="auto">${name(k)}</span>`,'ln-example')
   }).join('')
   const sub=onTimes?'也可以切到「直达时刻」，查同一班车停靠的两站。':'本册未收录可查询的车次时刻。'
   out.innerHTML=`<div class="ln-intro">${picks.length?'<b>试试这几段</b>'+showcase:''}<p>选两座车站，看看它们连在哪些线路上。${sub}</p></div>`
   return
  }
  if(x===y){out.innerHTML='<p class="ln-caveat" role="status">两端选择了同一座车站，请换一座试试。</p>';return}
  results=connections(graph,x,y)
  if(preferred!=null)results.sort((a,b)=>Number(b[0].id===preferred)-Number(a[0].id===preferred))
  pathIndex=0;expanded=false;showPlan()
 }
 function clearHits(){hits.innerHTML='';choosing=-1}
 function suggest(i,typed=false){
  active=i;choosing=-1
  const raw=fields[i].value.trim()
  const {exact,hits:ids}=match(raw,8)
  if(typed){
   selected[i]=exact.length===1?exact[0]:null
   render()
   if(selected[i]!=null&&selected[1-i]!=null){clearHits();return}
  }
  if(!raw||!typed&&selected[i]!=null){clearHits();return}
  const heading=exact.length>1?'有同名站，请按地区或线路选择':'选择车站'
  hits.innerHTML=ids.length?`<div class="ln-hits"><small>${heading}</small>${ids.map(j=>btn('choose',j,`<span><b dir="auto">${name(j)}</b><small dir="auto">${detail(j)}</small></span><em>${graph.at[j].length?graph.at[j].length+' 条':'仅索引'}</em>`,'ln-choice')).join('')}</div>`:'<p class="ln-caveat" role="status">本册没搜到这个写法。可试当地站名、简称或站号。</p>'
 }
 for(const i of [0,1]){
  const q=fields[i];putValue(i)
  q.onfocus=()=>{suggest(i);q.select()}
  q.oninput=e=>{if(!e.isComposing)suggest(i,true)}
  q.oncompositionend=()=>suggest(i,true)
  q.onkeydown=e=>{
   if(e.isComposing)return
   const options=[...hits.querySelectorAll('.ln-choice')]
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();if(!options.length)return
    choosing=Math.max(0,Math.min(options.length-1,choosing+(e.key==='ArrowDown'?1:-1)))
    options.forEach((el,k)=>el.classList.toggle('marked',k===choosing))
    options[choosing].scrollIntoView({block:'nearest'})
   }
   if(e.key==='Enter'){
    e.preventDefault()
    if(options.length)options[Math.max(0,choosing)].click()
    else if(selected[1-i]==null)fields[1-i].focus()
    else{q.blur();clearHits()}
   }
   if(e.key==='Escape'&&options.length){e.preventDefault();clearHits()}
  }
 }
 function setPair(x,y){
  selected[0]=x;selected[1]=y
  fields[0].value=fields[1].value=''
  putValue(0);putValue(1);clearHits();render()
  $('.ln-body').scrollTop=0
 }
 dialog.onclick=e=>{
  if(e.target===dialog){
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
   return
  }
  const button=e.target.closest('[data-lnk]')
  if(!button){if(!e.target.closest('.ln-field'))clearHits();return}
  const {lnk:k,v}=button.dataset
  if(k==='close')return close()
  if(k==='routes')return
  if(k==='share')return sharePair(button,onShare(...selected))
  if(k==='example')return setPair(...v.split(',').map(Number))
  if(k==='alt'){pathIndex=+v;expanded=false;showPlan();return}
  if(k==='expand'){expanded=!expanded;showPlan();$('.ln-path').scrollIntoView({block:'nearest'});return}
  if(k==='swap'){
   const raw=fields.map(q=>q.value)
   setPair(selected[1],selected[0])
   fields.forEach((q,i)=>{if(selected[i]==null)q.value=raw[1-i]})
   return
  }
  if(k==='choose'){
   selected[active]=+v;putValue(active);clearHits();render()
   if(selected[1-active]==null)fields[1-active].focus()
   return
  }
  close()
  if(k==='station')onStation(+v)
  if(k==='line')onLine(...v.split(',').map(Number))
  if(k==='times')onTimes(...selected)
 }
 render()
 dialog.showModal()
 if(selected.includes(null)&&!matchMedia('(max-width:720px)').matches)fields[selected.indexOf(null)].focus()
}
