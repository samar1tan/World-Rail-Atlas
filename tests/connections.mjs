import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dir=resolve(process.argv[2]||'dist')
const {buildGraph,connections,examples,stationSearch,directSegments,segmentData,stopRule}=await import(dir+'/world/connections.js')
const {shelf,prepare,simple,searchBook}=await import(dir+'/world/catalog.js')
const {milestones,presentPairs}=await import(dir+'/world/milestones.js')
const {events,plans}=await import(dir+'/world/content.js')
const {makeGuide,readPair}=await import(dir+'/world/links.js')
const get=name=>JSON.parse(gunzipSync(readFileSync(dir+'/world/'+name+'.bin')))
const limited=[['Local',[1,2,3,4],[0,0,6,7,12,15,18,18],'','','0124']]
const at=[[],[[0,0]],[[0,1]],[[0,2]],[[0,3]]]
assert.equal(directSegments(limited,at,[2],[4]).length,0)
assert.equal(directSegments(limited,at,[1],[3]).length,0)
assert.equal(directSegments(limited,at,[3],[4]).length,1)
assert(stopRule(limited[0],3))
assert.equal(directSegments(limited,at,[1],[3,4])[0][2],3)
const stations=Array.from({length:15},(_,i)=>({name:String(i)}))
const graph=buildGraph(stations,[
 {seq:[0,1,2,3]},{seq:[3,4,2,5]},{seq:[5,6,7]},{seq:[7,8,9,10],ring:true},
 {seq:[0,11,10],skip:true},{seq:[12,9,8,10,10,8,13]},{seq:[14,13,8,14]}
])
const route=(a,b,n)=>connections(graph,a,b,n)[0]?.map(q=>q.seq)
assert.deepEqual(route(0,5),[[0,1,2],[2,5]])
assert.deepEqual(route(5,0),[[5,2],[2,1,0]])
assert.deepEqual(route(7,10),[[7,10]])
assert.deepEqual(route(13,8),[[13,8]])
assert.deepEqual(route(0,10,3),undefined)
assert.equal(route(1,11),undefined)
assert.equal(route(1,1),undefined)
assert.equal(route(-1,2),undefined)
assert.deepEqual(readPair(new URLSearchParams('from=0&to=1'),3),[0,1])
for(const qs of ['from=-1&to=1','from=1&to=20','from=1','from=0&to=x','from=3&to=3'])assert.equal(readPair(new URLSearchParams(qs),10),undefined)
assert.deepEqual(stationSearch([{name:'东京'},{name:'东京'},{name:'东京东'}],simple,[1,0,2])('东京站').exact,[1,0])
// Check against exhaustive relaxations of small, seeded networks with loops and repeated calls.
let seed=321
const roll=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n
for(let round=0;round<45;round++){
 const g=buildGraph(stations,Array.from({length:7},()=>({seq:Array.from({length:roll(7)+2},()=>roll(15)),ring:roll(3)===0})))
 for(let a=0;a<6;a++){
  const cost=stations.map(()=>Infinity),depth=stations.map(()=>Infinity)
  cost[a]=0;depth[a]=0
  for(let k=1;k<=5;k++){
   const prev=cost.slice()
   for(const seq of g.tracks)for(const [i,u]of seq.entries())for(const [j,v]of seq.entries()){
    if(depth[u]!==k-1||depth[v]<k)continue
    depth[v]=k
    cost[v]=Math.min(cost[v],prev[u]+Math.abs(i-j))
   }
  }
  for(let b=0;b<15;b++)if(a!==b){
   const answer=connections(g,a,b)[0]
   assert.equal(answer?.length??Infinity,depth[b])
   assert.equal(answer?.reduce((n,q)=>n+q.seq.length-1,0)??Infinity,cost[b])
  }
 }
}
let total=0,scheduled=0,pairs=0
function check(g,priority,starred,code){
 const picks=examples(g,priority,starred)
 assert(picks.length>0,code)
 for(const [a,b]of picks){
  const choices=connections(g,a,b)
  assert(choices.length>0,code)
  for(const route of choices){
   let cur=a
   for(const {id,seq}of route){
    const l=g.lines[id]
    assert(!l.skip)
    assert(seq.length>=2)
    assert.equal(seq[0],cur)
    assert(seq.every(i=>l.seq.includes(i)))
    cur=seq.at(-1)
   }
   assert.equal(cur,b)
  }
  pairs++
 }
 total++
}
for(const [code,m]of Object.entries(shelf)){
 if(!m.pack)continue
 const d=prepare(code,get(m.pack))
 const lines=d.l.map(r=>({seq:r[2],skip:['track','trip'].includes(r[8])}))
 const names=d.s.map((t,j)=>({name:t[0],aliases:d.si[j].slice(1)}))
 const g=makeGuide({stations:names,code,lines,priority:d.priority,normalize:simple})
 check(g.graph,d.priority,g.starred,code)
 assert((milestones[code]||[]).length||events.some(e=>e.c===code),code+' missing historical event')
 assert(d.future?.length||plans.some(p=>p.c.includes(code)),code+' missing project')
 for(const [i,m]of (milestones[code]||[]).entries()){
  assert(m[0]>=1800&&m[0]<2027&&m[1]&&m[2]&&m[5].length>=2&&new URL(m[3]).protocol==='https:',code)
  const ids=presentPairs[code+(i?i+1:'')]
  if(ids)assert(connections(g.graph,...ids).length,code+' missing station comparison')
 }
 if(d.t.length){
  scheduled++
  for(const [i,t]of d.t.entries()){
   const mask=t[5],ids=t[1]
   if(mask){assert.equal(mask.length,ids.length,code+t[0]);assert(/^[0-7]+$/.test(mask))}
   if(i>=120)continue
   const start=ids.findIndex((_,u)=>!(mask?.[u]&1))
   if(start<0)continue
   let last=ids.length-1
   while(last>start&&(mask?.[last]&2||ids[last]===ids[start]))last--
   if(start===last)continue
   const route=directSegments(d.t,d.byTrain,[ids[start]],[ids[last]])
   assert(route.some(r=>i===r[0]),code+' '+t[0])
   assert(route.every(([id,a,b])=>!(d.t[id][5]?.[a]&1)&&!(d.t[id][5]?.[b]&2)))
  }
  const [,seq]=d.t[0],a=seq[0],b=seq.findLast?seq.findLast(k=>k!==a):seq.find(k=>k!==a)
  const r=directSegments(d.t,d.byTrain,[a],[b])
  assert(r.some(k=>k[0]===0))
  for(const leg of r){
   const x=segmentData(d.t,leg)
   assert(x.duration>=0)
   assert.equal(x.duration,leg[4])
   assert.equal(x.stops[0].j,a)
   assert.equal(x.stops.at(-1).j,b)
  }
 }
 if(code==='FR')assert(d.t.every(t=>!/^Car\s/i.test(t[0])))
 if(code==='CN'){
  const visited=new Set(d.t.flatMap(t=>t[1]))
  assert.equal(visited.size,3227)
  for(const j of visited)assert(d.byLine[j].length,d.s[j][0])
  for(const [pre,cur]of Object.entries(d.aliasTo)){
   assert(!d.priority.includes(+pre))
   assert(d.priority.includes(cur))
   assert(searchBook(d,d.s[pre][0],'s').some(t=>t.i===cur))
  }
  for(const label of ['赣州','贛州','Ganzhou','赣州市']){
   const hits=searchBook(d,label,'l').slice(0,6).map(t=>t.i)
   assert.deepEqual([...hits].sort((a,b)=>a-b),[29,53,54,615,616,617],label)
  }
  for(const [name,n] of [['雄商高铁',16],['西康高铁',5],['哈伊高铁',9],['琶莲城际',4]]){
   const hit=searchBook(d,name,'l')[0]
   assert.equal(d.l[hit.i][2].length,n)
  }
  const [a,b]=['赣州西','深圳北'].map(n=>g.match(n).exact[0])
  const r=directSegments(d.t,d.byTrain,[a],[b])
  assert.equal(r.length,28)
  assert.equal(d.t[178][0],'G269')
  assert.equal(d.t[1612][0],'G2723')
  const [x,y]=['G269','G2723'].map(no=>segmentData(d.t,r.find(v=>d.t[v[0]][0]===no)))
  assert.equal(x.via.length,0)
  assert.deepEqual(y.via.map(t=>d.s[t.j][0]),['龙南东','惠州北','东莞南'])
  assert.equal(y.duration-x.duration,28)
  const z=d.t.findIndex(t=>t[0]==='Z21')
  assert(segmentData(d.t,[z,0,d.t[z][1].length-1]).duration>1440)
 }
}
const read=name=>JSON.parse(readFileSync(dir+'/data/'+name+'.json','utf8'))
const atlas=read('atlas')
const js=atlas.s.map(s=>({name:s[0]})),jl=atlas.l.concat(read('services')).map((l,i)=>({seq:l[4].slice(0,l[5]),ring:[113,596,604].includes(i)}))
const jp=buildGraph(js,jl)
check(jp,js.map((_,i)=>i),[[3445,3162],[3162,6111],[3329,3343]],'JP')
const ginza=connections(jp,3445,3162).find(v=>v[0].id===410)
assert.equal(ginza[0].seq.length,19)
assert.equal(total,Object.keys(shelf).length)
assert.equal(scheduled,17)
console.log({books:total,examplePairs:pairs,withSchedules:scheduled,smallGraphChecks:45*6*14})
