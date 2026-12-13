import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dist=resolve(process.argv[2]||'dist')
const {decode,plans}=await import(dist+'/data.js')
const data=name=>JSON.parse(readFileSync(dist+'/data/'+name+'.json','utf8'))
const {l,s,o}=data('atlas'),services=data('services'),rides=data('rides'),all=l.concat(services)
assert.equal(rides.length,all.length)
assert.equal(l.length,596)
assert.equal(services.length,12)
assert.equal(s.length,9046)
assert.equal(plans.length,9)
assert.equal(new Set(s.map(p=>p[4])).size,47)
for(const [i,line]of all.entries()){
 const [name,original,operator,type,ids,count,km,roads,positions]=line
 assert.ok(name&&o[operator]&&type>=0&&type<6&&ids.length>0)
 assert.ok(ids.every(j=>s[j]))
 const p=decode(positions)
 assert.equal(p.length,ids.length)
 assert.ok(p.flat().every(Number.isFinite))
 assert.ok(roads.length>0&&roads.every(a=>decode(a).length>=2))
 assert.ok([ids.length,ids.length-1].includes(rides[i].length))
 for(const [j,ride] of rides[i].entries()){
  if(!ride)continue
  const shape=decode(ride)
  assert.ok(shape.length>=2&&shape.flat().every(Number.isFinite))
  assert.deepEqual(shape[0],p[j])
  assert.deepEqual(shape.at(-1),p[(j+1)%p.length])
 }
}
const line=all[410]
assert.equal(line[0],'银座线')
assert.equal(line[4].length,19)
assert.deepEqual(line[4].slice(15).map(i=>s[i][0]),['上野','稻荷町','田原町','浅草'])
console.log({operators:o.length,lines:l.length,services:services.length,stationGroups:s.length,plans:plans.length})
