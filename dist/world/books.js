import {translate} from './language.js'
import {$,$$,link,icon,fmt,esc,pull} from './core.js'
import {shelf,fullURL,simple} from './catalog.js'
import {railCar} from './art.js'

const groups=['亚洲','欧洲','北美洲','南美洲','非洲','大洋洲']
const inks=['#d23d38','#2169ab','#25736d','#7551ac','#bb6415','#1282a4']
const fast='CN JP DE FR IT ES KR TW TR ID BE'.split(' ')
const night='US CA RU IN TH AT SE NO FI CZ HU'.split(' ')
const local='HK CH NL MY PL AU'.split(' ')
const car=k=>fast.includes(k)?0:night.includes(k)?2:local.includes(k)?4:1
const all=Object.entries(shelf)
const pin=(k,r)=>{
 const clr=inks[r.c]
 return `<a href="${esc(fullURL(k))}" data-section="${esc(k)}" class="booktile" style="--cc:${clr}">
 <div class="mini" aria-hidden="true"><i>${esc(r.code)}</i>${railCar(car(k),clr,72)}<span class="glyph"></span></div>
 <div><b>${esc(r.name)}</b>${icon('chevron-right',15)}</div><p>${esc(r.meta)}</p>
 <small>${fmt(r.l)} 条记录 · ${fmt(r.s)} 站点</small>
 ${r.t?`<span class="clocktxt">${icon('clock-3',13)} 查时刻</span>`:''}</a>`
}
const draw=(el,[p,dots])=>{
 const lines=[['#d53c35',1.9],['#2870b1',1.25],['#259381',1.15]]
 el.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 112 70" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="none">${[2,1,0].map(i=>`<path d="${esc(p[i])}" stroke="${lines[i][0]}" stroke-width="${lines[i][1]}"/>`).join('')}${dots.map(([x,y],i)=>`<circle cx="${+x}" cy="${+y}" r="${i?2.15:3.25}" stroke="#344f68" fill="white" stroke-width="1.25"/>`).join('')}</svg>`
}
export function openShelf(dialog,cc,pop,go){
 const chooser=[['all','全部'],['time','可查时刻'],...groups.map((s,i)=>[String(i),s])]
 const tabs=chooser.map(([id,t])=>`<button data-cont="${id}" aria-pressed="${id==='all'}">${t}</button>`).join('')
 const rows=test=>'<div class="bookgrid">'+all.filter(([k,r])=>test(r)).map(([k,r])=>pin(k,r)).join('')+'</div>'
 const group=(name,test)=>`<section class="bgroup"><h3>${name} <small></small></h3>${rows(test)}</section>`
 dialog('铁路分册',`<div class="booktools"><label>${icon('search',16)}<input type="search" id="bookfilter" autocomplete="off" aria-label="查找分册" placeholder="查找分册、代表线路或列车类型"></label><div id="booktabs">${tabs}</div></div>
 <div class="bnone" hidden>没有符合条件的分册，试试地区名或简称。</div>
 ${group('铁路里程专题',r=>r.top)}${group('铁迷精选',r=>!r.top)}
 <p class="smallnote">选篇参考${link('https://en.wikipedia.org/wiki/List_of_countries_by_rail_transport_network_size','公开铁路里程表')}。各地统计口径和年份不同。上图为网络缩略示意，记录可包括停站方案和代表旅程。时刻为资料快照，收录范围因地而异。</p>`,true)
 const search=$('#bookfilter')
 let current='all'
 const update=()=>{
  const query=simple(search.value)
  let hit=0
  for(const el of $$('.bgroup',pop)){
   let n=0
   for(const a of $$('[data-section]',el)){
    const k=a.dataset.section,r=shelf[k]
    a.hidden=!(current==='all'||(current==='time'?r.t>0:String(r.c)===current))||![k,r.code,r.name,r.meta,groups[r.c],r.t?'时刻表':''].some(t=>simple(t).includes(query)||simple(translate(t)).includes(query))
    if(!a.hidden)n++
   }
   hit+=n
   el.hidden=!n;$('h3 small',el).textContent=n
  }
  $('.bnone',pop).hidden=!!hit
  $('#ndbody').scrollTop=0
 }
 for(const a of $$('[data-section]',pop)){
  const k=a.dataset.section
  if(cc===k)a.classList.add('selected')
  a.onclick=e=>{
   if(e.altKey||e.metaKey||e.shiftKey||e.ctrlKey||e.button!==0)return
   if(shelf[k]?.pack){e.preventDefault();pop.close();go({c:k})}
  }
 }
 for(const b of $$('[data-cont]',pop))b.onclick=()=>{
  current=b.dataset.cont
  for(const btn of $$('[data-cont]',pop))btn.setAttribute('aria-pressed',String(btn===b))
  update()
 }
 search.oninput=update
 search.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('[data-section]:not([hidden])',pop)?.click()}
 update()
 pull('bookart').then(art=>{
  for(const a of $$('[data-section]',pop)){
   const data=art[a.dataset.section]
   if(data)draw($('.glyph',a),data)
  }
 }).catch(()=>{})
}
