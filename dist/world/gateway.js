import {translate,englishName,english,stationLabel} from './language.js'
import {act,DB,S,icon,fmt,esc,normal,pull} from './core.js'
import {shelf,simple,dataFor,fullURL,searchBook,ends,routeName,stationName,className,codeName,time,colors,playColor} from './catalog.js'
const extra=(k,t)=>k==='CN'?'中国铁路':shelf[k]?.name
export const isBook=c=>Object.hasOwn(shelf,c)&&!!shelf[c].pack
export const available=Object.keys(shelf)
const activeBooks=new Map()
export async function getBook(c){
 if(!isBook(c))return
 const d=await dataFor(c)
 activeBooks.set(c,d)
 return d
}
export function requestBook(s){
 const focus=s.code||S.c
 const jobs=[...new Set(['CN',focus].filter(k=>isBook(k)&&!activeBooks.has(k)&&(!s.code||k===s.code)))].map(getBook)
 if(!DB.bookall&&(!s.code||s.code==='JP'))jobs.push(pull('bookall').then(a=>{if(english)for(const row of a){if(row[0]!=='JP')continue;if(row[1]==='s')row[3]=stationLabel(row[2],row[3]);else if(row[2]===477)row[3]='Yamate Line';row[7]=normal(englishName(row[3])||row[3])}DB.bookall=a}))
 if(!DB.volnames&&!s.code&&available.length>2)jobs.push(pull('booksearch').then(a=>{DB.volnames=a.map(([c,k,i,n,alt,type])=>[c,i,n,type,normal(n),normal(alt)])}))
 return jobs
}
export function entryBanner(c='',label='',k='',v=''){
 const a=shelf[c]
 if(!a&&c)return ''
 const stat=c==='CN'&&k==='q'&&v==='赣州'?'赣州站、赣州西站及相关线路':a?fmt(a.l)+' 条记录 · '+(a.t?fmt(a.t)+' 车次':fmt(a.s)+' 个站点'):'分地区看站序、线路与运营方'
 return `<a class="ncard${c?' go-'+c:''}" href="${esc(fullURL(c,k,v))}"><i>${icon(a?.t?'clock-3':'library-big',21)}</i><span><b>${esc(label||(c==='CN'?'中国铁路 · 站序与车次':a?a.name+' · 逐站探索':'铁路分册'))}</b><small>${esc(stat)}</small></span>${icon('chevron-right',16,'tail')}</a>`
}
export function homeBooks(){
 return `<a class="bookLink" href="./network.html#books">${icon('library-big',16)}<b>铁路分册</b><small>${available.length} 册</small>${icon('chevron-right',14)}</a>`
}
export function bookForStop(i){
 const p=DB.stops[i],d=activeBooks.get(p[1])||(['HK','LA'].includes(p[1])?activeBooks.get('CN'):null)
 const j=d?.stationMap.get(i)
 if(j==null)return ''
 const n=d.byTrain[j].length,l=d.byLine[j].length
 if(!n&&!l)return ''
 return `<div class="pad"><a class="ncard" href="${esc(fullURL(d.cc,'s',j))}"><i>${icon(n?'clock-3':'route',21)}</i><span><b>${n?'查看到发车次':'打开车站分册'}</b><small>${esc(shelf[d.cc].name)} · ${n?n+' 车次':l+' 条线路'}</small></span>${icon('chevron-right',16,'tail')}</a></div>`
}
export function bookForTrack(i){
 for(const cc of ['CN',S.c]){
  const d=activeBooks.get(cc),a=d?.link.get(i)
  if(a?.length)return entryBanner(cc,routeName(d.l[a[0]])+' · 沿线站点','l',a[0])
 }
 return ''
}
export function openVolume(v,z=''){
 if(v==='JP'&&/^[ls][0-9]+$/.test(z)){
  location.href='./japan.html#'+(z[0]==='s'?'station':'line')+'='+Number(z.slice(1))
  return
 }
 if(!isBook(v)&&v!=='')return
 const [k,q]=[z.slice(0,1),z.slice(1)]
 location.href=fullURL(v,k,q)
}
function volumeRow(d,k,i){
 let name='',sub='',ic='route',ink='#245f98',detail=''
 if(k==='l'){
  const row=d.l[i];name=routeName(row);sub=ends(d,row[2]);ink=colors(row[1]);detail=fmt(row[2].length)+' 站点'
 }else if(k==='t'){
  const [n,a,m]=d.t[i];name=n;sub=ends(d,a);ic='clock-3';ink=playColor(n);detail=time(m?m[1]:d.firstMinute[i])+' 开'
 }else if(k==='s'){
  const s=d.s[i],t=d.byTrain[i].length;name=s[0];sub=[s[4],s[1]].filter(Boolean).join(' · ');ic=t?'clock-3':'map-pin';ink='#138373'
  detail=t?t+' 车次':d.byLine[i].length+' 条线'
 }else if(k==='b'||k==='g'){
  name=k==='b'?codeName(i,d.cc):i;ic=k==='b'?'building-2':'map-pin'
  sub=fmt((k==='b'?d.ops:d.regions).get(i)?.length||0)+' 条关联线路'
 }else{name=shelf[d.cc].name;sub=shelf[d.cc].meta;ic='library-big'}
 return `<button class="directory bookresult" ${act('openVolume',d.cc,k+String(i))}><i class="routechip" style="--c:${ink}">${icon(ic,18)}</i><span><b>${esc(name)}</b><small>${esc([extra(d.cc),sub].filter(Boolean).join(' · '))}</small></span><em>${esc(detail)}</em>${icon('chevron-right',15,'tail')}</button>`
}
export function volumeMatches(list,s,q){
 const global=s.k==='all',dedicated=s.k==='volumes'
 if(!global&&!dedicated||s.choose)return
 if(!s.keys.includes('volumes'))return
 if(!q&&dedicated){
  for(const c of available)list.push({score:0,html:()=>entryBanner(c)})
  return
 }
 if(!q)return
 for(const c of available){
  const a=shelf[c],n=normal(a.name)
  if(n.includes(q)||english&&normal(translate(a.name)+' '+translate(a.n)).includes(q)||q===normal(a.code)||q===normal(a.n)||c==='CN'&&['国铁','中国国铁','中国铁路','中铁','车次','cr','铁路局'].includes(q)){
   list.push({score:q===n||q===normal(a.code)?-7:2,html:()=>entryBanner(c)})
  }
 }
 const focus=s.code||S.c
 const term=simple(q)
 if(DB.bookall&&term.length>=2&&(!s.code||s.code==='JP')){
  let budget=dedicated?240:32,exactBudget=dedicated?120:30
  for(const [c,k,i,n,detail,m,a,e=''] of DB.bookall){
   if(c===focus&&c!=='JP'||s.code&&s.code!==c)continue
   const exact=m===term||a===term||e===term
   if(exact){
    if(exactBudget<=0)continue
    exactBudget--
   }else{
    if(!budget||!m.startsWith(term)&&!a.startsWith(term)&&!e.startsWith(term)&&!(term.length>=3&&(m.includes(term)||a.includes(term)||e.includes(term))))continue
    budget--
   }
   const ic=k==='l'?'route':k==='s'?'map-pin':'clock-3'
   const score=exact?(k==='t'?-8:k==='l'?-2:1.7):m.startsWith(term)?8.5:19
   list.push({score,html:()=>`<button class="directory bookresult" ${act('openVolume',c,k+i)}><i class="routechip" style="--c:${k==='s'?'#138373':'#376e9b'}">${icon(ic,18)}</i><span><b>${esc(n)}</b><small>${esc(shelf[c]?.name)} · ${esc(detail)}</small></span><em>${k==='s'?'车站':k==='t'?'车次':'线路'}</em>${icon('chevron-right',15,'tail')}</button>`})
   if(!budget&&!exactBudget)break
  }
 }
 if(DB.volnames&&q.length>=2&&!s.code){
  let count=0
  for(const [c,i,n,type,m,a]of DB.volnames){
   if(c===focus||c==='CN'||(!m.includes(q)&&!a.includes(q)))continue
   const exact=m===q||a===q,starts=m.startsWith(q)||a.startsWith(q)
   if(!exact&&count++>(dedicated?500:24))continue
   const desc=({trip:'沿途站点',osm:'列车站序',gtfs:'停站方案',metro:'城市轨道',focus:'代表车站',guide:'线路资料'})[type]||'站序'
   list.push({score:exact?1.5:starts?9:26,html:()=>`<button class="directory bookresult" ${act('openVolume',c,'l'+i)}><i class="routechip" style="--c:#3c7499">${icon('route',17)}</i><span><b>${esc(n)}</b><small>${esc(shelf[c]?.name)} · ${desc}</small></span><em>分册</em>${icon('chevron-right',15,'tail')}</button>`})
  }
 }
 for(const c of new Set(['CN',focus])){
  if(!activeBooks.has(c)||s.code&&s.code!==c)continue
  const d=activeBooks.get(c),items=searchBook(d,q)
  const typed=/^[gdcznvys]\d+/i.test(q)
  for(const {i,k,score} of items.slice(0,dedicated?2500:100)){
   if(k==='w'||k==='u')continue
   if(!dedicated&&score>11&&!typed)continue
   if(!dedicated&&score>1&&k==='s'&&!d.byTrain[i].length&&!d.byLine[i].length)continue
   list.push({score:score+(dedicated?0:k==='l'&&score>0?6:k==='s'&&score>0?3:0),html:()=>volumeRow(d,k,i)})
  }
 }
}
