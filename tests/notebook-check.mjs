import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const dist=resolve(process.argv[2]||'dist')
const {shelf,prepare,searchBook}=await import(dist+'/world/catalog.js')
const data=k=>JSON.parse(gunzipSync(readFileSync(dist+'/world/'+k+'.bin')))
const stops=data('stops'),track=data('trackindex')
let lines=0,count=0,cars=0,linked=0
for(const [cc,meta]of Object.entries(shelf)){
 if(!meta.pack)continue
 const v=data(meta.pack),d=prepare(cc,v)
 assert.equal(d.s.length,meta.s)
 assert.equal(d.l.length,meta.l)
 assert.equal(d.t.length,meta.t||0)
 for(const [i,u] of d.s.entries()){
  assert(u[0]&&typeof u[0]==='string')
  assert(u[5]===null&&u[6]===null||Number.isFinite(u[5])&&Number.isFinite(u[6]))
  if(u[7]>=0){assert(stops[u[7]]);linked++}
 }
 for(const [i,l]of d.l.entries()){
  assert(l[0]&&l[1]>=0&&l[1]<=10&&l[2].length>1,cc+i)
  assert(l[2].every(j=>d.s[j]),cc+' line '+i)
  if(l[3]?.length)assert(l[3].length===l[2].length&&l[3].every(k=>Number.isFinite(k)||k===null&&cc==='CN'&&l[11])&&l[3].filter(k=>k!==null).every((k,j,a)=>Number.isFinite(k)&&(!j||k>=a[j-1])),l[0])
  if(l[6]>=0)assert(track[l[6]])
 }
 for(const [n,seq,t]of d.t){
  assert(n&&seq.length>1&&seq.every(j=>d.s[j]))
  assert.equal(seq.length*2,t.length)
  assert(t.every((k,j)=>Number.isInteger(k)&&k>=0&&(!j||k>=t[j-1])),n)
 }
 lines+=d.l.length;count+=d.s.length;cars+=d.t.length
 if(cc==='CN'){
  const id=searchBook(d,'GOG')[0].i
  assert.equal(d.s[id][0],'赣州西')
  assert.equal(d.byTrain[id].length,131)
  assert.equal(d.byTrain[id].filter(([k,i])=>d.t[k][1].slice(i+1).some(j=>d.s[j][0]==='深圳北')).length,28)
  assert.equal(d.t[searchBook(d,'G1')[0].i][0],'G1')
  assert.equal(searchBook(d,'南昌局')[0].i,'南昌')
  assert.equal(d.s[d.t[searchBook(d,'Z21')[0].i][1].at(-1)][0],'拉萨')
 }
}
console.log({chapters:Object.keys(shelf).length,lines,stations:count,services:cars,indexed:linked})
const art=data('bookart'),names=data('booksearch'),spots=data('bookall')
assert.equal(Object.keys(shelf).length,40)
assert.equal(Object.keys(art).length,40)
for(const [c,k,i,n,a,t]of names){
 assert(shelf[c]&&k==='l'&&shelf[c].l>i&&n&&t)
}
for(const [c,k,i,n]of spots)assert(shelf[c]&&shelf[c][k]>i&&n)
for(const [cc,meta]of Object.entries(shelf)){
 if(cc==='JP')continue
 const d=prepare(cc,data(meta.pack))
 for(const [name,id,ids]of d.w||[])assert(name&&track[id]&&ids.every(i=>d.s[i]))
 for(const [name,slug,en,count,ids,local]of d.cities||[])assert(name&&slug&&ids.every(i=>d.s[i])&&local.every(i=>d.l[i]))
 for(const [k,i]of d.picks||[])assert(d[k]?.[i])
 assert(d.reg.size>0&&d.ops.size>0)
 for(const t of d.l)if(t[11])assert(/^https:\/\//.test(t[11]))
 if(cc==='DE')assert.equal(d.s[searchBook(d,'柏林中央站')[0].i][0],'柏林中央站')
 if(cc==='HK')assert(d.l.some(l=>l[0].includes('港岛线')))
}
