
import {db,PN,OT,OC,stats,fmt,strank,displayName} from './data.js';
import {icon} from './icons.js';
export const paired=s=>s.op>=0&&s.vs>=0&&s.year===2025&&s.line<0&&s.station<0;
export const palette=(a,b)=>a<6&&b<6?[OC[a],OC[b]]:['#146cc0','#de6632'];
export const pairColor=(s,i)=>palette(s.op,s.vs)[i===s.op?0:1];
const samples=[
 [103,105,'东京地铁的两套系统'],[1,2,'本州东部的 JR 分界'],[38,84,'从新宿向西的两家私铁'],[106,37,'东京与横滨之间'],[162,163,'大阪与神户之间'],[77,40,'大阪和京都的地铁'],[3,4,'本州和四国的连接'],[102,121,'跨座与悬挂式单轨']
];
export function pairPicker(a,b){
 if(!db.o[a])a=103;
 if(!db.o[b]||a===b)b=samples.find(x=>x[0]===a)?.[1]??(a<6?1:103);
 const opts=(j)=>[0,1,2,3].map((g,i)=>{
  const names=['JR 旅客公司','民营铁路','公营铁路','第三部门'];
  const group=db.o.filter(x=>(x.group<6?0:x.group-5)===i).sort((p,q)=>i?q.ls.length-p.ls.length:p.id-q.id);
  return `<optgroup label="${names[g]}">${group.map(x=>`<option value="${x.id}" ${j===x.id?'selected':''}>${x.n}</option>`).join('')}</optgroup>`
 }).join('');
 const cards=samples.map(([x,y,n])=>{
  const [i,j]=palette(x,y);
  return `<button data-act="pair" data-id="${x},${y}" class="pairCard">
   <span class="pairTheme">${n}${icon('chevron-right',16)}</span>
   <span><i style="background:${i}"></i>${db.o[x].n}</span><span><i style="background:${j}"></i>${db.o[y].n}</span>
  </button>`
 }).join('');
 return `<div class="scroll pairPicker"><div class="pairSelect">
 <select id="companyOne" aria-label="第一家运营方">${opts(a)}</select>${icon('columns-2',19)}
 <select id="companyTwo" aria-label="第二家运营方">${opts(b)}</select></div>
 <button class="bigButton" data-act="confirmPair">${icon('map',17)}在地图上对比</button>
 <h3>从这些组合开始</h3><div class="pairCards">${cards}</div></div>`
}
export function metrics(s){
 const a=db.o[s.op],b=db.o[s.vs],c=palette(s.op,s.vs);
 const count=o=>{let sts=o.ls.flatMap(l=>l.st);return [o.ls.length,new Set(sts.map(z=>z.id)).size,new Set(sts.map(z=>z.p)).size]};
 const x=count(a),y=count(b);
 const pair=[a,b].map((o,i)=>`<button data-act="op" data-id="${o.id}" class="pairName" style="--lc:${c[i]}"><i></i><b>${o.n}</b><small>${o.group<6?'JR 旅客公司':OT[o.group]}</small></button>`).join('');
 const bar=['线路记录','车站','都道府县'].map((n,i)=>{
  const k=Math.max(x[i],y[i],1);
  return `<div class="metric"><b>${fmt(x[i])}</b><small>${n}</small><b>${fmt(y[i])}</b><div><i style="background:${c[0]};width:${100*x[i]/k}%"></i></div><div><i style="background:${c[1]};width:${100*y[i]/k}%"></i></div></div>`
 }).join('');
 const shared=[...new Set(a.ls.flatMap(l=>l.st))].filter(z=>z.ls.some(l=>l.op===b.id)).sort((u,v)=>strank(v)-strank(u));
 return `<div class="pairBody"><div class="pairedNames">${pair}</div>${bar}</div>
 <div class="scroll pairScroll">${[s.op,s.vs].includes(103)&&[s.op,s.vs].includes(105)?`<p class="fine twinNote">东京 Metro 的 9 条地铁线中，丸之内线支线另计。东京都交通局含 4 条地铁线、都电荒川线和日暮里·舍人线。</p>`:''}
 <div class="subhead"><h3>共同车站</h3><small>${shared.length} 个同名站组</small></div>
 ${shared.length?`<div class="chipset">${shared.map(z=>`<button class="chip" data-act="station" data-id="${z.id}">${z.n}</button>`).join('')}</div>`:'<p class="fine">在本图鉴中，两家没有共同的同名站组。</p>'}
 <div class="subhead"><h3>按公司看线路</h3></div>
 ${[a,b].map((o,i)=>`<div class="opSet" style="--lc:${c[i]}">
  <button data-act="op" data-id="${o.id}"><i></i>${o.n}${icon('chevron-right',14)}</button>
  <div class="chipset">${o.ls.slice(0,5).map(l=>`<button class="chip" data-act="line" data-id="${l.id}">${displayName(l)}</button>`).join('')}</div>
 </div>`).join('')}
 <p class="fine">按 2025 年末收录的线路记录和站组计数。两条线路共用轨道时，地图颜色可能重叠。</p></div>`
}

