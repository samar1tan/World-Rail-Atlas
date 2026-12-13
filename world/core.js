import {icon} from '../icons.js'
export {icon}
export const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)]
export const small=()=>window.matchMedia('(max-width:780px)').matches, reduced=()=>window.matchMedia('(prefers-reduced-motion:reduce)').matches
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),fmt=x=>Number(x).toLocaleString('en-US',{maximumFractionDigits:1})
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const normal=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
export const act=(key,id='',aux='')=>`data-do="${key}" data-v="${esc(id)}"${aux!==''?' data-z="'+esc(aux)+'"':''}`
export const btn=(key,label,ic,v='',cl='',size=19,z='')=>`<button ${act(key,v,z)} aria-label="${esc(label)}" title="${esc(label)}" class="ib ${cl}">${icon(ic,size)}</button>`
export const link=(url,txt,cl='source')=>`<a class="${cl}" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(txt)}${icon('external-link',14)}</a>`
export const japan=(label,hash='',cl='japan')=>`<a class="${cl}" href="./japan.html${esc(hash)}" title="进入日本铁道图鉴">${label}</a>`
export const D=Math.PI/180, EARTH=6371.009
export const DB={cities:[],towns:{},routes:[],co:{},urb:{},maps:{},stops:[],stats:{},ops:[],stopByCo:new Map()}
export const base=()=>({a:-1,c:'',r:-1,r2:-1,op:'',op2:'',u:-1,line:-1,network:'',hub:false,track:-1,origin:-1,viaHub:false,stop:-1,st:-1,axis:0,keep:[],cross:false,year:2026,plan:-1,compare:false,split:.5,globe:false,versus:'',metric:0,period:0})
export const S=base(),A={down:false,open:false,mode:'',hideUI:false,saved:[],ride:null,progress:0,speed:1,select:null,view:'',drawer:'',playing:false,trip:null,loading:false,colors:true,settings:{mesh:true,ng:false,du:false,relief:true,rivers:true,names:true,cities:true,stations:true,street:false},instant:false}
export const C=[
 ['亚洲','ASIA',[27,0,146,65],[84,49],[94,68],1,'从青藏高原到东京湾'],
 ['欧洲','EUROPE',[-11,35,39,62],[11,51],[-11,65],0,'从海峡隧道到阿尔卑斯山'],
 ['北美洲','NORTH AMERICA',[-135,18,-52,58],[-100,43],[-117,62],3,'从大西洋到太平洋'],
 ['南美洲','SOUTH AMERICA',[-84,-55,-32,13],[-57,-22],[-94,-24],4,'越过安第斯山，沿河谷下行'],
 ['非洲','AFRICA',[-19,-35,52,38],[21,3],[2,-14],2,'从地中海沿岸到好望角'],
 ['大洋洲','OCEANIA',[111,-47,179,-10],[143,-30],[147,-46],5,'横穿内陆，抵达海岸']
]
export const types=[
 ['高速列车','#ec3b37','zap','各地的高速列车与高速铁路服务。列车可能在普通线路上继续行驶。'],
 ['常规列车','#2875bb','train-front','城际、长途与地方客运线路，既有电力列车，也有内燃列车。'],
 ['夜行列车','#7c52b6','moon','横跨夜晚的旅程。不同车次提供的座席与铺位各不相同。'],
 ['观光铁路','#138762','mountain','由山川、海岸或沿线风景串起的旅程。'],
 ['山地铁路','#af6537','mountain-snow','山谷、急弯与陡坡之间的铁路，包括部分齿轨与缆索系统。'],
 ['历史铁路','#cb8520','history','保留历史车辆、设施或运营传统的线路。'],
 ['豪华列车','#ba4681','gem','强调客房、餐饮和沿途停留体验的列车。']
]
export const speeds=[['300 km/h 及以上','#e63335','zap'],['250 – 299 km/h','#e97726','gauge'],['200 – 249 km/h','#9950a1','gauge'],['160 – 199 km/h','#2774be','gauge'],['低于 160 km/h','#0b876d','gauge'],['速度未收录','#74899b','circle-help']]
export const ages=[['19 世纪','#925735','history'],['1900 – 1949','#b07d18','history'],['1950 – 1979','#28866b','history'],['1980 – 1999','#2178bf','history'],['2000 – 2009','#7950b7','history'],['2010 年起','#e33f40','history']]
export const palettes=[types,speeds,ages], axes=['列车类型','最高速度','关联年代']
export const modes=['轨道','高速','城际','通勤','城市铁路','轻轨','快速公交','自动导轨','公交','电车']
export const mcolor=['#164978','#ed4947','#4b72a0','#178d6d','#276abe','#7261bd','#999','#c88731','#777','#ba5940']
export const opnames={'China Railway':'中国铁路','JR East':'JR 东日本','JR West':'JR 西日本','JR Central':'JR 东海','JR Kyushu':'JR 九州','JR Hokkaido':'JR 北海道','JR Shikoku':'JR 四国','Amtrak':'美国国铁','VIA Rail':'加拿大维亚铁路','SNCF':'法国国铁','SNCF Voyageurs':'法国国铁客运','Trenitalia':'意大利铁路','Renfe':'西班牙国家铁路','SBB':'瑞士联邦铁路','SBB CFF FFS':'瑞士联邦铁路','DB Fernverkehr':'德国铁路长途客运','DB Regio':'德国铁路区域客运','Deutsche Bahn':'德国铁路','RZD':'俄罗斯铁路','ÖBB':'奥地利联邦铁路','Eurostar':'欧洲之星','Indian Railways':'印度铁路','Korail':'韩国铁道公社','KORAIL':'韩国铁道公社','ONCF':'摩洛哥国家铁路局','CFR Călători':'罗马尼亚铁路客运','České dráhy':'捷克铁路','PKP Intercity':'波兰城际铁路','SNCB':'比利时国家铁路','VR':'芬兰铁路','Hellenic Train':'希腊列车','RhB · MGB':'雷蒂亚铁路与马特洪峰哥达铁路','Journey Beyond':'澳洲 Journey Beyond','SRT':'泰国国家铁路','China Railway Guangzhou · MTR':'中国铁路广州局与港铁','China Railway Chengdu Group':'中国铁路成都局','THSRC':'台湾高铁','LCR':'老中铁路','MTR':'港铁'}
export const opn=s=>opnames[s]||s,cn=c=>DB.co[c]?.[0]||c
export const belongs=(cc,c)=>cc===c||c==='CN'&&['HK','MO','TW'].includes(cc)
export const covers=(t,c)=>t.c.some(k=>belongs(k,c))
export const continent=c=>DB.co[c]?.[2]??-1
export const flag=c=>''
export const opcol=['#e13736','#236fc3']
export function decode(s,n=10000){
 const p=[];let a=0,b=0,k=0,v=0,shift=0
 for(let j=0;j<s.length;j++){
  const c=s.charCodeAt(j)-63;v|=(c&31)<<shift;shift+=5
  if(c<32){let d=(v&1)?~(v>>1):v>>1;if(k) p.push([a/n,(b+=d)/n]);else a+=d;k=1-k;shift=v=0}
 }
 return p
}
export function bnd(a){
 const out=[1e8,1e8,-1e8,-1e8]
 for(const p of a){if(p[0]<out[0])out[0]=p[0];if(p[1]<out[1])out[1]=p[1];let x=p[2]??p[0],y=p[3]??p[1];if(x>out[2])out[2]=x;if(y>out[3])out[3]=y}
 return out
}
export const intersect=(p,q)=>p[0]<=q[2]&&p[1]<=q[3]&&p[2]>=q[0]&&p[3]>=q[1]
export const inBox=(x,y,b,r=0)=>x>=b[0]-r&&x<=b[2]+r&&y>=b[1]-r&&y<=b[3]+r
export const length=(p,q)=>2*EARTH*Math.asin(Math.min(1,Math.hypot(Math.sin((p[1]-q[1])*D/2),Math.sin((p[0]-q[0])*D/2)*Math.sqrt(Math.cos(p[1]*D)*Math.cos(q[1]*D)))))
export function measured(p){
 let d=0;const l=p.map((q,i)=>i?(d+=length(q,p[i-1])):0)
 const pt=t=>{
  const a=d*clamp(t,0,1);let j=0,h=l.length-1
  while(h-j>1){let mid=(h+j)>>1;l[mid]<a?j=mid:h=mid}
  let x=(a-l[j])/(l[h]-l[j]||1)
  return [p[j][0]*(1-x)+p[h][0]*x,p[j][1]*(1-x)+p[h][1]*x]
 }
 return {p,d,l,pt}
}
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const eta=s=>s.replace(/ 时 ?/g,'小时').replace(/ 分/g,'分').replace(/ 天/g,'天')
const promises={}
const nextTask=()=>globalThis.scheduler?.yield?.()||new Promise(resolve=>setTimeout(resolve,0))
export async function unpack(name){
 for(let attempt=0;attempt<2;attempt++){
  try{return await readFilePart(name)}
  catch(e){if(attempt||typeof location==='undefined'||location.protocol==='file:')throw e;await new Promise(r=>setTimeout(r,320))}
 }
}
async function readFilePart(name){
 const r=await fetch('./world/'+name+'.bin',globalThis.AbortSignal?.timeout?{signal:AbortSignal.timeout(19000)}:{})
 if(!r.ok)throw Error(name+' '+r.status)
 const stream=r.body.pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).json()
}
export function pull(name){
 if(!promises[name])promises[name]=unpack(name).catch(e=>{delete promises[name];throw e})
 return promises[name]
}
export function decodeMap(pack){
 const make=s=>{const p=decode(s);return {p,b:bnd(p)}}
 const countries=Object.entries(pack.p).map(([c,p])=>({c,parts:p.map(make)}))
 return {countries,lakes:pack.l.map(make),water:pack.w.map(make)}
}
export async function decodeCoast(pack){
 let count=0
 async function group(parts){
  const items=[]
  for(const s of parts){
   const p=decode(s)
   items.push({p,b:bnd(p)})
   count+=s.length
   if(count>78000){count=0;await nextTask()}
  }
  return items
 }
 const countries=[]
 for(const [c,raw] of Object.entries(pack.p)){
  const parts=await group(raw)
  countries.push({c,parts})
 }
 return {countries,lakes:await group(pack.l),water:await group(pack.w)}
}
export async function initData(){
 const preview=typeof __seed!=='undefined'&&!!__seed['overview-land']
 DB.overview=preview
 const packs=preview?['world','overview-trips','towns','overview-land']:['world','trips','towns','land']
 let [world,routes,cities,land]=await Promise.all(packs.map(pull))
 Object.assign(DB,world,{routes,cities,land:decodeMap(land)})
 DB.areas=Object.keys(DB.co).filter(c=>DB.co[c].slice(6).some(Boolean)).sort((a,b)=>DB.co[b][6]-DB.co[a][6]||DB.co[b][7]-DB.co[a][7])
 const group=new Map()
 routes.forEach((t,i)=>{
  t.id=i;t.points=decode(t.g);t.groups=[t.k,!t.v?5:t.v>=300?0:t.v>=250?1:t.v>=200?2:t.v>=160?3:4,t.y<1900?0:t.y<1950?1:t.y<1980?2:t.y<2000?3:t.y<2010?4:5]
  t.multi=new Set(t.c.map(c=>['TW','MO','HK'].includes(c)?'CN':c)).size>1
  t.areas=[...new Set(t.c.map(continent))]
  t.index=normal([t.n,t.en,t.a,t.b,t.alias,t.key,t.o,opn(t.o),...t.c.map(cn),t.m].join(' '))
  if(!group.has(t.o))group.set(t.o,{n:t.o,r:[]})
  group.get(t.o).r.push(t)
 })
 DB.ops=[...group.values()].sort((a,b)=>b.r.length-a.r.length)
 DB.opmap=group
 DB.routesByKey=new Map(routes.map(t=>[t.key,t]))
 DB.localLines=[]
 for(const v of cities){
  DB.towns[v.id]=v
  v.current=v.lines.filter(s=>s[7]===0)
  v.sys=[...new Set(v.current.map(k=>k[5]).filter(Boolean))]
  v.index=normal([v.n,v.key,v.en,cn(v.c),v.c].join(' '))
  for(let l of v.lines)DB.localLines.push({l,v,index:normal(v.n+l[1]+v.en+l[2]+l[5]+v.n+l[1].replace(' 号线',''))})
 }
 DB.citymap=new Map(cities.map(v=>[v.key,v]))
 DB.routesNow=routes.length
 // The China overview aggregates all local railway collections. Region detail remains searchable separately.
 const china=DB.co.CN
 china[6]=routes.filter(t=>covers(t,'CN')).length
 china[7]=['CN','HK','MO','TW'].reduce((a,c)=>a+DB.co[c][7],0)
 china[8]=cities.filter(v=>belongs(v.c,'CN')).length
}
export const tr=()=>DB.routes[S.r],tr2=()=>DB.routes[S.r2],town=()=>DB.towns[S.u],urban=()=>DB.urb[S.u]
export const local=()=>town()?.lines.find(l=>l[0]===S.line)
export const inEra=(l,y=S.year)=>y>=2026?!(l[2]&&l[2]<=2025):!!l[1]&&l[1]<=y&&(!l[2]||l[2]>y)
export const mActive=(l,y=S.year)=>inEra(l,y)&&(S.line>=0?l[0]===S.line:!S.network||urban()?.network[l[0]]===S.network)
export const mExists=(line,y=S.year)=>y===2026?line[7]===0:urban()?.active[line[0]]?.some(l=>inEra(l,y))
export const inArea=(t)=>S.op?t.o===S.op||t.o===S.op2:S.versus?covers(t,S.c)||covers(t,S.versus):S.c?covers(t,S.c):S.a>=0?t.areas.includes(S.a):true
export const visible=(t,y=S.year)=>t.y<=Math.min(y,2026)&&(!S.cross||t.multi)&&(!S.keep.length||S.keep.includes(t.groups[S.axis]))&&inArea(t)
export function selected(y=S.year){return DB.routes.filter(t=>visible(t,y))}
export const color=t=>S.versus?(covers(t,S.c)?opcol[0]:opcol[1]):S.op?(t.o===S.op?opcol[0]:opcol[1]):tr2()?(t.id===S.r?opcol[0]:opcol[1]):palettes[S.axis][t.groups[S.axis]][1]
export const focusList=()=>S.c?DB.cities.filter(u=>belongs(u.c,S.c)):S.a>=0?DB.cities.filter(u=>continent(u.c)===S.a):DB.cities
export const areaList=()=>DB.areas.filter(c=>S.a<0||continent(c)===S.a)
export const cardName=()=>S.hub?'赣州铁路枢纽':DB.tracks?.[S.track]?.name||tr()?.n||town()?.n||(S.c?cn(S.c):S.a>=0?C[S.a][0]:S.op?opn(S.op):'世界')
export const mapOnly=()=>!S.hub&&S.track<0&&S.r<0&&S.u<0&&S.stop<0&&S.plan<0&&!S.versus
export function loadStops(){
 if(DB.stopPromise)return DB.stopPromise
 DB.stopPromise=pull('stops').then(async res=>{
  DB.stops=res
  const grid=new Map(),index=new Array(res.length),groups=new Map()
  for(let i=0;i<res.length;i++){
   const p=res[i],c=p[1],k=Math.floor(p[2])+400*Math.floor(p[3])
   if(!groups.has(c))groups.set(c,[])
   groups.get(c).push(i)
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(i)
   index[i]=normal(p[0]+' '+(p[4]||''))
   if(i%4200===4199)await nextTask()
  }
  Object.assign(DB,{grid,stopIndex:index,stopByCo:groups})
  return res
 }).catch(e=>{DB.stopPromise=null;throw e})
 return DB.stopPromise
}
export function around(x,y,r=.7){
 let a=[];if(!DB.grid)return a
 for(let j=Math.floor(x-r);j<=x+r;j++)for(let k=Math.floor(y-r);k<=y+r;k++){
  const v=DB.grid.get(j+k*400);if(v)for(let i of v)a.push(i)
 }
 return a
}
export async function loadCity(v){
 if(!v||DB.urb[v.id])return DB.urb[v?.id]
 const pack=await pull('metro'+v.pack)
 const raw=pack[v.id]
 if(DB.urb[v.id])return DB.urb[v.id]
 const active={},network={},keyLine={}
 for(const l of v.lines){network[l[0]]=l[5];keyLine[l[0]]=l;active[l[0]]=[]}
 const sections=raw.g.map(([s,ls,d])=>{
  const p=decode(s,100000)
  for(const l of ls)active[l[0]].push(l)
  return {p,b:bnd(p),ls,d}
 })
 const detail={s:raw.s,g:sections,paths:raw.d,active,network,keyLine}
 return DB.urb[v.id]=detail
}
export async function tripData(t){
 if(!t||t.way)return t?.way
 let data
 if(location.protocol!=='file:'){
  try{
   const [a,refs]=await pull('slices/j'+Math.floor(t.id/40))
   for(const [id,v] of refs)if(!DB.stops[id])DB.stops[id]=v
   data=a[t.id%40]
  }catch{}
 }
 if(!data){
  const [all]=await Promise.all([pull('journeys'),loadStops()])
  data=all[t.id]
 }
 const [p,e,st]=data
 t.way={...measured(decode(p,100000)),e,st}
 return t.way
}
export const areaFor=c=>({c,a:continent(c)})
export function stopsInCity(all=false,y=S.year){
 const u=urban()
 if(!u)return []
 const test=l=>all?inEra(l,y):mActive(l,y)
 return u.s.map((p,i)=>({p,i,links:p[3].filter(test)})).filter(t=>t.links.length)
}
export const plain=s=>String(s).replace(/[\u0000-\u001F]+/g,' ').trim()
export const defer=(k,fn,ms=0)=>{clearTimeout(A['idle_'+k]);A['idle_'+k]=setTimeout(fn,ms)}
export function toast(msg){
 $('#toast').textContent=msg;$('#toast').classList.add('up');defer('msg',()=>$('#toast').classList.remove('up'),2400)
}
export const asynccatch=(fn)=>e=>{console.warn('资源读取失败',e?.message);fn?.();toast('部分地图数据未载入，请稍后重试')}
export function idle(fn,delay=0){setTimeout(()=>('requestIdleCallback' in window?requestIdleCallback(fn,{timeout:2000}):fn()),delay)}

// At world scale a sub-pixel outline is enough. Fetch denser shapes only
// after zooming. Keep the working overview in place on a slow connection.
let sharpening=false,nextTry=0
export function refineAtlas(map){
 if(!DB.overview||sharpening||map.moving||Date.now()<nextTry)return
 sharpening=true
 const coastline=DB.fullLand?Promise.resolve():pull('land').then(decodeCoast).then(land=>{
  DB.land=land;DB.fullLand=true
  map.globe.invalid=true;map.mark()
 })
 const routes=DB.fullTrips?Promise.resolve():pull('overview-shapes').then(async rows=>{
  const updates=[]
  for(const [i,code]of rows){
   const route=DB.routes[i],p=decode(code),original=route?.points
   if(!p.length||!original?.length||p[0][0]!==original[0][0]||p[0][1]!==original[0][1]||
      p.at(-1)[0]!==original.at(-1)[0]||p.at(-1)[1]!==original.at(-1)[1])throw Error('Incompatible rail geometry')
   updates.push([route,code,p])
   if(updates.length%240===0)await nextTask()
  }
  for(const [route,code,p]of updates){route.g=code;route.points=p}
  DB.fullTrips=true;map.globe.invalid=true;map.mark()
 })
 Promise.allSettled([coastline,routes]).then(()=>{
  sharpening=false
  DB.overview=!(DB.fullLand&&DB.fullTrips)
  if(DB.overview)nextTry=Date.now()+15000
 })
}
