// A diagram is an undirected relation between station records.
// Never join on coordinates, names, walking proximity, or a journey's vicinity list.
export function buildGraph(stations,lines){
 const at=stations.map(()=>[])
 const tracks=lines.map((row,id)=>{
  if(row.skip||row.seq.length<2)return []
  const ids=new Set(row.seq)
  if(ids.size<2)return []
  for(const j of ids)at[j].push(id)
  const ring=row.ring||row.seq[0]===row.seq.at(-1)
  if(!ring)return row.seq
  const a=row.seq[0]===row.seq.at(-1)?row.seq.slice(0,-1):row.seq
  return a.concat(a)
 })
 return {stations,lines,at,tracks}
}

// Each breadth-first layer adds one line. Two sweeps over a line retain the
// approach with the fewest listed intervals among equal-depth predecessors.
export function connections({at,tracks},from,to,maxLines=5){
 if(from===to||!at[from]?.length||!at[to]?.length)return []
 const seen=new Set([from]),visited=new Set(),ends=[]
 let frontier=new Map([[from,{cost:0}]])
 for(let level=0;level<maxLines&&frontier.size;level++){
  const candidates=new Set(),next=new Map()
  for(const station of frontier.keys())for(const i of at[station])if(!visited.has(i))candidates.add(i)
  for(const id of candidates){
   visited.add(id)
   const seq=tracks[id]
   let end=null
   for(const step of [1,-1]){
    let start=null,pos=0
    for(let j=step===1?0:seq.length-1;j>=0&&j<seq.length;j+=step){
     const s=seq[j],entry=frontier.get(s)
     if(entry&&(!start||entry.cost<=start.cost+Math.abs(j-pos))){start=entry;pos=j}
     if(!start||seen.has(s))continue
     const cost=start.cost+Math.abs(j-pos)
     const keep=s===to?end:next.get(s)
     if(keep&&keep.cost<=cost)continue
     const reached={id,pos,last:j,cost,prev:start}
     if(s===to)end=reached
     else next.set(s,reached)
    }
   }
   if(end)ends.push(end)
  }
  if(ends.length)break
  for(const j of next.keys())seen.add(j)
  frontier=next
 }
 return ends.sort((a,b)=>a.cost-b.cost||a.id-b.id).map(end=>{
  const path=[]
  for(let n=end;n.prev;n=n.prev){
   const {id,pos,last}=n,seq=tracks[id].slice(Math.min(pos,last),Math.max(pos,last)+1)
   path.unshift({id,seq:pos<last?seq:seq.reverse()})
  }
  return path
 })
}

export function stationSearch(stations,normalize,priority){
 const byName=new Map(),keys=stations.map((s,i)=>{
  const terms=[s.name,...s.aliases||[]].map(normalize).filter(Boolean)
  for(const v of new Set(terms)){
   if(!byName.has(v))byName.set(v,[])
   byName.get(v).push(i)
  }
  return terms
 })
 const order=priority||stations.map((_,j)=>j),rank=[]
 order.forEach((j,i)=>rank[j]=i)
 return function match(raw,limit=9){
  const v=normalize(raw)
  if(!v)return {exact:[],hits:order.slice(0,limit)}
  const exact=(byName.get(v)||[]).slice().sort((a,b)=>rank[a]-rank[b])
  const hits=exact.slice(0,limit),extra=[]
  if(hits.length<limit)for(const j of order){
   const terms=keys[j]
   if(exact.includes(j))continue
   if(terms.some(k=>k.startsWith(v)))hits.push(j)
   else if(extra.length<limit&&terms.some(k=>k.includes(v)))extra.push(j)
   if(hits.length===limit)break
  }
  return {exact,hits:hits.concat(extra).slice(0,limit)}
 }
}

// Examples prefer the curated pairs and then well-served stations in this book.
// Proximity-only rows never seed a suggestion.
export function examples(graph,priority,pairs=[],start=null){
 const result=[],used=new Set(),{lines,at,stations}=graph
 function take(a,b){
  if(!at[a]?.length||!at[b]?.length||a===b||start!=null&&a!==start)return
  const key=[stations[a].name,stations[b].name].sort().join('|')
  if(stations[a].name===stations[b].name||used.has(key))return
  if(!at[a].some(i=>at[b].includes(i))&&!connections(graph,a,b,3).length)return
  used.add(key);result.push([a,b])
 }
 for(const [a,b]of pairs){
  if(start===b)take(b,a)
  else take(a,b)
  if(result.length===3)return result
 }
 const first=start==null?priority.slice(0,42):[start]
 for(const a of first){
  const dest=new Set(at[a].flatMap(i=>lines[i].seq))
  for(const b of priority){
   if(dest.has(b)&&!result.some(([x,y])=>x===b||y===b))take(a,b)
   if(result.length===3)return result
   if(start==null&&result.at(-1)?.[0]===a)break
  }
 }
 return result
}

// Optional GTFS bits are kept only at passenger stops. A "1" prevents
// boarding, a "2" prevents alighting and a "4" flags an on-request stop.
export function stopRule(row,pos){
 const code=+(row?.[5]?.[pos]||0)
 const note=code&1?'只下不上':code&2?'只上不下':''
 return [note,code&4?'按需停靠':''].filter(Boolean).join(' · ')
}
export function directSegments(records,byTrain,origins,destinations){
 const found=[],ends=new Set(destinations)
 for(const j of new Set(origins))for(const [id,start] of byTrain[j]||[]){
  const [,seq,t,,,access]=records[id]
  if(access?.[start]&1)continue
  const end=seq.findIndex((v,i)=>i>start&&v!==j&&ends.has(v)&&!(access?.[i]&2))
  if(end>start)found.push([id,start,end,t[2*start+1]%1440,t[2*end]-t[2*start+1]])
 }
 return found
}

export function segmentData(records,result){
 const [i,a,b]=result,[name,seq,minutes]=records[i]
 const t0=minutes[2*a+1],t1=minutes[2*b]
 const stops=seq.slice(a,b+1).map((j,n)=>({
  j,rule:stopRule(records[i],a+n),minute:n?minutes[2*(a+n)]:t0,depart:n===b-a?t1:minutes[2*(a+n)+1],
  fraction:n===b-a?1:(minutes[2*(a+n)]-t0)/Math.max(t1-t0,1)
 }))
 stops[0].fraction=0
 return {i,name,stops,t0,t1,duration:t1-t0,via:stops.slice(1,-1)}
}
