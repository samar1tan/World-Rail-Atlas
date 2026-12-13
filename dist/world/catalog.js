import {ready,englishName} from './language.js'
import {normal,fmt,esc,icon,opn,pull} from './core.js'
import {shelf} from './shelf.js'
export {shelf}
export const kinds=[['高铁与客专','#e9403f','zap'],['普速及其他','#2c79c2','train-front'],['城际','#05866f','train-track'],['联络与疏解','#8b7aa8','git-branch'],['通勤与市郊','#be7e19','train-front-tunnel'],['观光与特色','#c64686','mountain'],['夜行列车','#7256bf','moon'],['山地铁路','#b06833','mountain-snow'],['铁路区段','#607b93','route'],['城市轨道','#197f99','train-front-tunnel'],['有轨电车','#a5632f','tram-front']]
export const tint=['#1064aa','#d04641','#009682','#9065cd','#bf7c22','#108aa6','#c04a87','#758c37','#415197','#997352','#4c82ce','#eb7943','#298b58','#845289','#607282','#d29d1e','#9067b8','#bc4966','#628c9c']
export const className=k=>kinds[k]?.[0]||'线路'
export const colors=k=>kinds[k]?.[1]||'#546884'
export const playColor=t=>/^G/.test(t)?colors(0):/^C/.test(t)?colors(2):/^D/.test(t)?'#d95b28':colors(1)
const folded=(q)=>normal(q).replaceAll('贛','赣').replaceAll('廣','广').replaceAll('臺','台').replaceAll('鐵','铁').replaceAll('滬','沪').replaceAll('車','车').replaceAll('綫','线').replaceAll('線','线').replaceAll('國','国').replaceAll('廣','广').replaceAll('臺','台').replaceAll('灣','湾').replaceAll('澤','泽').replaceAll('驛','驿').replaceAll('門','门').replaceAll('橋','桥').replaceAll('銀','银').replaceAll('蘇','苏').replaceAll('馬','马').replaceAll('東','东').replaceAll('漢','汉').replaceAll('陽','阳').replaceAll('龍','龙').replace(/火车站$|車站$|站$/,'')
export const simple=q=>typeof q==='string'&&/^[a-zA-Z0-9 ._/-]+$/.test(q)?q.toLowerCase().replace(/[^a-z0-9]+/g,''):folded(q)
export const strip=q=>q.replace(/高速铁路|高速铁道|高速线|客运专线|客专线|高铁/g,'高速').replace(/铁路|鐵路/g,'线')
const matchKey=v=>simple(v).replace(/[市省局]$/,'')
const app=(map,key,id)=>{if(!key)return;if(!map.has(key))map.set(key,[]);map.get(key).push(id)}
export const lookup=new Map()
export const codeName=(op,cc)=>cc!=='CN'?opn(op):op==='青藏'?'青藏集团':op==='香港'?'香港段':op?op+'局':''
export const routeName=(l)=>l[4]||l[0]
export const stationName=(s)=>s?.[0]||'未命名'
export const pad=n=>String(n).padStart(2,'0')
export const time=n=>Number.isFinite(n)?pad(Math.floor(n/60)%24)+':'+pad(n%60):'—'
export const day=n=>n>=1440?'+'+Math.floor(n/1440):''
export const duration=n=>n>=60?Math.floor(n/60)+' 小时'+(n%60?' '+n%60+' 分':''):n+' 分'
export function dataFor(cc){
 if(!shelf[cc]?.pack)throw Error('unknown chapter')
 if(!lookup.has(cc))lookup.set(cc,Promise.all([fetchGuide(cc),ready]).then(([data])=>prepare(cc,data)).catch(e=>{lookup.delete(cc);throw e}))
 return lookup.get(cc)
}
// Keep common directional aliases searchable even before the English display names load.
const stationAlias=([name,code,pinyin])=>{
 if(!pinyin||name.length<3)return ''
 const suffix=({'东':['dong','East'],'西':['xi','West'],'南':['nan','South'],'北':['bei','North']})[name.at(-1)]
 return suffix&&pinyin.toLowerCase().endsWith(suffix[0])?pinyin.slice(0,-suffix[0].length)+suffix[1]:''
}
export function prepare(cc,data){
 const s=data.s.map((st,i)=>{
  const z=data.translations?.[i]
  if(!z)return st
  const a=st.slice()
  a[0]=z[0];a[2]=[st[0],z[1],st[2]].filter(Boolean).join(' · ')
  return a
 }),l=data.l,t=data.t||[],cn=cc==='CN'
 const byTrack=s.map(()=>[]),byLine=s.map(()=>[]),byTrain=s.map(()=>[]),stationMap=new Map(),reg=new Map(),comp=new Map(),regions=new Map(),ops=new Map(),types=new Map(),no=new Map(),link=new Map()
 const si=s.map((u,i)=>{
  const a=[simple(u[0]),simple(u[1]),simple(u[2]),simple(data.s[i][0]),simple(englishName(u[0])||cn&&stationAlias(u)||'')]
  if(data.aliasTo?.[i]!=null)return a
  app(reg,u[4],i);app(comp,u[3],i)
  if(u[7]>=0)stationMap.set(u[7],i)
  return a
 })
 const wi=(data.w||[]).map(([n,x,ids],i)=>{for(const j of ids)byTrack[j].push(i);return simple(n)})
 const li=l.map((row,i)=>{
  const gg=new Set(),bb=new Set()
  if(row[7])bb.add(row[7])
  for(const j of new Set(row[2])){
   byLine[j].push(i);const u=s[j]
   if(u[4])gg.add(u[4])
   if(cn&&u[3])bb.add(u[3])
  }
  if(row[6]>=0){if(!link.has(row[6]))link.set(row[6],[]);link.get(row[6]).push(i)}
  gg.forEach(g=>app(regions,g,i));bb.forEach(b=>app(ops,b,i))
  if(!types.has(row[1]))types.set(row[1],[])
  types.get(row[1]).push(i)
  const n=simple(routeName(row)),k=simple(row[0])
  return [n,k,simple([row[5],row[10]].join(' ')),strip(n)+' '+strip(k)+' '+simple(englishName(routeName(row)))+' '+simple(englishName(row[0]))]
 })
 const ti=t.map(([key,seq,m],i)=>{
  seq.forEach((j,p)=>byTrain[j].push([i,p]))
  const n=simple(key)
  no.set(n,i)
  return n
 })
 // The station board orders its own matches by departure time.
 for(const [g,a] of reg)if(!regions.has(g))regions.set(g,[])
 if(!cn){
  for(const [b,a] of ops)comp.set(b,[...new Set(a.flatMap(i=>l[i][2]))])
 }else for(const [b,a] of comp)if(!ops.has(b))ops.set(b,[])
 const hits=byLine.map((ls,i)=>Math.min(byTrain[i].length,460)*.35+ls.length*2+Math.min(7,ls.filter(k=>l[k][1]===0).length)*3)
 const priority=s.map((_,i)=>i).filter(i=>data.aliasTo?.[i]==null).sort((i,j)=>hits[j]-hits[i]||i-j)
 const sortKeys=m=>[...m.keys()].sort((a,b)=>m.get(b).length-m.get(a).length||a.localeCompare(b,'zh'))
 return {...data,cc,cn,s,l,t,si,li,ti,wi,byTrack,reg,regions,link,comp,ops,types,no,byLine,byTrain,priority,stationMap,hits,gs:sortKeys(reg),bs:sortKeys(ops),ks:[...types.keys()].sort((a,b)=>a-b)}
}
export const ends=(d,a)=>stationName(d.s[a[0]])+' → '+stationName(d.s[a.at(-1)])
export const packURL=(cc,k='',val='',other={})=>{
 if(shelf[cc]?.link)return shelf[cc].link
 const q=new URLSearchParams(cc?{c:cc}:{})
 if(k)q.set(k,val)
 for(const [key,v] of Object.entries(other))if(v!==null&&v!==undefined&&String(v)!=='')q.set(key,v)
 return (q.size?'#'+q.toString():'#books')
}
export const fullURL=(cc,k='',v='',extra={})=>shelf[cc]?.link||'./network.html'+packURL(cc,k,v,extra)
export function searchBook(d,raw,scope=''){
 const q=simple(raw),len=q.length
 if(!q)return []
 const num=/^[gdcznvys]\d+$/i.test(q)
 const qline=strip(q),pattern=[],via=new Map(),fresh=[],query=matchKey(q)
 const put=(k,i,score)=>pattern.push({k,i,score})
 if(!scope||scope==='t'){
  if(d.no.has(q))put('t',d.no.get(q),-20)
  if(num||/^[a-z\d]+$/.test(q))d.ti.forEach((t,i)=>{if(t===q&&i!==d.no.get(q))put('t',i,-19);else if(t!==q&&(t.startsWith(q)||/^\d+$/.test(q)&&t.endsWith(q)))put('t',i,t.endsWith(q)?(t.replace(/^\D+/,'')===q?-14:10):13)})
 }
 if(!scope||scope==='s'||scope==='l'||scope==='t'){
  for(const j of d.priority){
   const [n,c,a,o,e]=d.si[j]
   const exact=q===e||q===n||q===o||q===a||d.cn&&d.s[j][2].split(' ').some(v=>v&&simple(v)===q)||c===q||q.length===3&&d.s[j][1].toLowerCase().split('.').includes(q)
   const score=exact?-5:n.startsWith(q)||a.startsWith(q)||e.startsWith(q)||o.startsWith(q)||n===query?3:n.includes(q)||a.includes(q)||e.includes(q)||o.includes(q)||c.includes(q)&&len>1?14:100
   if(score===100)continue
   if(!scope||scope==='s')put('s',j,score)
   if((!scope||scope==='l')&&(exact||len>1&&score<=3))for(const i of d.byLine[j])via.set(i,Math.min(via.get(i)??30,exact?4:9))
   if(scope==='t'&&(exact||len>1&&score<=3))for(const [i] of d.byTrain[j])fresh.push(i)
  }
 }
 if(scope==='t')for(const i of new Set(fresh))put('t',i,7)
 if(!scope||scope==='l'){
  d.li.forEach(([m,n,a,alias],i)=>{
   const score=d.cn&&['赣州','赣州市','赣州铁路','赣州枢纽','ganzhou'].includes(q)&&a.includes('赣州枢纽')?1:q===m||q===n||alias.split(' ').includes(qline)?-9:m.startsWith(q)||n.startsWith(q)?2:n.includes(q)||m.includes(q)||a.includes(q)||alias.includes(qline)?10:31
   const r=Math.min(score,via.get(i)??31)
   if(r<31)put('l',i,r)
  })
 }
 if(!scope||scope==='w')d.wi.forEach((name,i)=>{if(name.includes(q)||strip(name)===strip(q))put('w',i,strip(name)===strip(q)?1:17)})
 if(!scope||scope==='u')for(const [i,town]of(d.cities||[]).entries()){if(simple(town[0]+' '+town[2]).includes(q)||simple(town[0])===query)put('u',i,simple(town[0])===query?-2:9)}
 if(!scope||scope==='g')for(const g of d.gs)if(query&&(simple(g).includes(query)||simple(englishName(g)).includes(query)))put('g',g,g===raw||simple(g)===query||simple(englishName(g))===query?0:8)
 if(!scope||scope==='b')for(const b of d.bs)if(simple(codeName(b,d.cc)+b+englishName(codeName(b,d.cc))+englishName(b)).includes(q)||q===simple(b+'铁路局'))put('b',b,simple(codeName(b,d.cc))===q||simple(englishName(codeName(b,d.cc)))===q||q===simple(b+'铁路局')?-12:simple(b)===q?1:8)
 return pattern.sort((a,b)=>a.score-b.score)
}

// The route index has all station IDs, train names and endpoint times.
// Intermediate times arrive only for a train, a station board or a comparison.
const activeClocks=new WeakMap()
export async function fetchGuide(code){
 const name=shelf[code].pack
 if(name!=='cr'||typeof location==='undefined'||location.protocol==='file:')return pull(name)
 try{return await pull('cr-net')}catch{return pull(name)}
}
export function inflateClocks(book,clock){
 if(!book.clockId||clock.id!==book.clockId||clock.steps?.length!==book.t.length)throw Error('Timetable revision mismatch')
 return clock.steps.map((values,i)=>{
  if(values.length!==2*book.t[i][1].length-3)throw Error('Unexpected stop count')
  let minute=book.firstMinute[i]
  const times=[minute,minute]
  for(const step of values){
   if(!Number.isInteger(step)||step<0)throw Error('Invalid time step')
   times.push(minute+=step)
  }
  if(minute!==book.firstMinute[i]+book.minutes[i])throw Error('Unexpected arrival time')
  times.push(minute)
  return times
 })
}
async function readClocks(book){
 let rows
 try{rows=inflateClocks(book,await pull('cr-clock'))}
 catch{
  // The full, downloadable archive remains a fallback on a stale cache.
  const source=await pull('cr')
  if(source.date!==book.date||source.t.length!==book.t.length)throw Error('Unexpected timetable date')
  rows=source.t.map(([name,stops,times],i)=>{
   const t=book.t[i]
   if(t[0]!==name||t[1].length!==stops.length||stops.some((j,k)=>t[1][k]!==j)||
      times[1]!==book.firstMinute[i]||times.at(-2)-times[1]!==book.minutes[i])throw Error('Train record mismatch')
   return times
  })
 }
 rows.forEach((times,i)=>{book.t[i][2]=times})
 book.clockId=null
}
export function ensureClocks(book){
 if(!book.clockId)return Promise.resolve()
 if(!activeClocks.has(book))activeClocks.set(book,readClocks(book).finally(()=>activeClocks.delete(book)))
 return activeClocks.get(book)
}

// Late-arriving transliterations also become searchable in guides that are already open.
if(typeof document!=='undefined')document.addEventListener('atlasnames',()=>{
 for(const record of lookup.values())record.then(book=>{
  book.si.forEach((terms,i)=>{
   const alias=englishName(book.s[i][0])
   if(alias)terms[4]=simple(alias)
  })
  book.li.forEach((terms,i)=>{
   const line=book.l[i],n=simple(routeName(line)),k=simple(line[0])
   terms[3]=strip(n)+' '+strip(k)+' '+simple(englishName(routeName(line)))+' '+simple(englishName(line[0]))
  })
 },()=>{})
})
