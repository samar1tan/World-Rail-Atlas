import {readFileSync,readdirSync,statSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import path from 'node:path'
import assert from 'node:assert/strict'
const dist=path.resolve(process.argv[2]||'dist')
const {decode,bnd,measured}=await import(dist+'/world/core.js')
const {events,plans,keyPoints,features}=await import(dist+'/world/content.js')
const data=k=>JSON.parse(gunzipSync(readFileSync(dist+'/world/'+k+'.bin')))
const {indexOnly}=await import(dist+'/world/partial.js')
const listings=new Set()
const w=data('world'),all=data('trips'),strong=data('journeys'),town=data('towns'),stops=data('stops')
const bin=readdirSync(dist+'/world').filter(p=>p.endsWith('.bin'))
const docs=readFileSync(dist+'/data-world.html','utf8')
let warnings={},bad=0
function warn(m,v){if(!warnings[m])warnings[m]=[];warnings[m].push(v)}
const verify=(cond,s,v='')=>{if(!cond){if(bad<12)console.log('FAIL',s,String(v).slice(0,130));bad++}}
const testPath=(v,name,key,scale=100000)=>{
 const q=decode(v,scale)
 verify(q.length>=2&&q.every(p=>p.every(z=>Number.isFinite(z))),name,key)
 const m=measured(q)
 if(!m.d||m.d<.000001)warn('short '+name,key)
 return m
}
for(const p of bin)verify(docs.includes('./world/'+p),'not in data download list',p)
assert(w.ns===stops.length&&town.length===w.nu&&all.length===strong.length)
let hh=0,ns=0
const counts=new Map()
for(const [,code] of stops){
 assert(w.co[code],code)
 counts.set(code,(counts.get(code)||0)+1)
}
for(const [code,desc] of Object.entries(w.co))verify((counts.get(code)||0)===desc[7],'regional station count',code)
assert.equal(stops.find(row=>row[0]==='Woodlands Train Checkpoint')?.[1],'SG')
for(const [i,t]of all.entries()){
 verify(t.c.length&&t.c.every(k=>w.co[k]),'route geography',i)
 verify(typeof t.t==='string'&&typeof t.n==='string'&&typeof t.m==='string'&&typeof t.key==='string'&&/^[a-z0-9._-]+$/i.test(t.key)&&t.y>0&&t.k>=0&&t.k<7&&t.o,'route index',i)
 testPath(t.g,'overview',i,10000)
 let [p,prof,sta]=strong[i],m=testPath(p,'trip',i)
 verify(prof&&prof.length===100&&prof.every(n=>typeof n==='number'),'profile',i)
 verify(sta.every(([j,f],l)=>stops[j]&&f>=0&&f<=100000&&(!l||sta[l-1][1]<=f)),'station near trip',i)
 verify(t.bnd[0]<=t.bnd[2]&&t.bnd[1]<=t.bnd[3],'trip bounds',i)
 if(!(m.pt(.524).every(v=>Number.isFinite(v))))warn('NaN in interpolation',i)
}
for(const [i,rows]of Object.entries(keyPoints)){
 const route=all[i],m=measured(decode(strong[i][0],1e5))
 const order=rows.map(([n,x,y])=>{let j=0,r=1e12;m.p.forEach(([a,b],l)=>{const d=Math.hypot(a-x,b-y);if(d<r){r=d;j=l}});return [n,Math.round(1000*m.l[j]/m.d),r]})
 if(order.some(([n,f],j)=>j&&order[j-1][1]>f||!j&&f>60||j===rows.length-1&&f<940))warn('landmark sequence',route.key+' '+JSON.stringify(order.map(t=>t.slice(0,2))))
}
let ids=new Set()
for(let k=0;k<8;k++){
 const pack=data('metro'+k)
 for(const v of town.filter(p=>p.pack===k)){
  verify(v.id in pack&&w.co[v.c],'city region or pack',v.key)
  let d=pack[v.id]
  verify(!ids.has(v.id),'city duplicate',v.key);ids.add(v.id)
  verify(d.s.length>0&&d.g.length>0,'empty city',v.key)
  const lmap=new Set(v.lines.map(l=>l[0]))
  for(const row of d.s)verify(row[3].every(q=>lmap.has(q[0])),'stop link',v.key)
  for(const seg of d.g){
   verify(seg[1].every(q=>lmap.has(q[0])),'missing line',v.key)
   testPath(seg[0],'metro segment',v.key)
  }
  for(const l of v.lines){
   verify(typeof l[1]==='string'&&typeof l[2]==='string'&&/^#[0-9a-f]{6}$/i.test(l[4]),'line name/style',l)
   let rows=d.d[l[0]]
   if(!rows){verify(false,'no metro line',v.key+' '+l[0]);continue}
   const [order,n,way]=rows
   verify(order.every(id=>d.s[id]),'metro station link',v.key+' '+l[0])
   if(l[7]===0){
    hh++
    if(!way||!way[0]||way[1].length<2)listings.add(l[0])
    if(way?.[0]){testPath(way[0],'metro trip',v.key+' '+l[0]);verify(way[1].every(([i,f])=>d.s[i]&&f>=0&&f<=100000),'metro tour station',v.key+' '+l[0])}
   }
  }
  ns+=v.cnt
 }
}
assert.deepEqual(listings,indexOnly,'Mark listings with incomplete station order as index-only')
verify(ids.size===town.length,'unassigned pack')
verify(hh===w.un&&w.ua===ns,'urban totals')
for(const e of plans)verify(e.c.every(c=>w.co[c])&&e.url&&e.pts.length>=2&&e.pts.flat().every(x=>Number.isFinite(x)),'plan',e.n)
for(const e of events)verify(w.co[e.c]&&e.url,'event',e.n)
for(const f of features)verify(all[f],'feature',f)
for(const [name,ls]of Object.entries(warnings))console.log('WARN',name,ls.length,ls.slice(0,3).join(' ').slice(0,360))
console.log({bad,ns,hh,city:ids.size,routes:all.length,stops:stops.length,events:events.length,plans:plans.length,indexOnly:listings.size,bins:bin.length})
process.exitCode=bad?1:0
