
import {$,db,decode,fetchData,dist,clamp,displayName} from './data.js';
import {icon} from './icons.js';
export const loop=l=>[113,596,604].includes(l?.id);
export const rideEnd=l=>l.st.length-1+Number(loop(l));
export const metasections={
 596:[[0,8,49,'#21724d','东北线'],[8,24,41,'#8bb92a','山手线'],[24,30,50,'#e49228','东海道线']],
 597:[[0,2,16,'#008a5e'],[2,5,14,'#43995e'],[5,12,15,'#147f83','北陆 · 东日本'],[12,23,96,'#2762b3','北陆 · 西日本']],
 598:[[0,10,16,'#e94240'],[10,14,61,'#23965a'],[14,15,39,'#188378']],
 599:[[0,5,16,'#e94240'],[5,15,39,'#23965a']],
 600:[[0,21,49,'#21724d'],[21,35,50,'#e49228'],[35,46,52,'#089bc2']],
 601:[[0,5,415,'#c8a546'],[5,15,408,'#995b36']],
 602:[[0,16,448,'#408cc1'],[16,31,449,'#1661ae']],
 603:[[0,2,16,'#008a5e'],[2,11,14,'#1676ae']],
 604:[[0,11,304,'#8751aa'],[11,28,307,'#aa427d']],
 605:[[0,17,19,'#ed842a'],[17,38,70,'#d4a720']],
 606:[[0,19,440,'#2352aa'],[19,34,601,'#975438','副都心线'],[34,54,428,'#d93745'],[54,59,451,'#1680d2']],
 607:[[0,20,514,'#e0781b'],[20,22,517,'#c65e19'],[22,32,601,'#975438','副都心线'],[32,52,428,'#d93745'],[52,57,451,'#1680d2']]
};
export const sec=l=>metasections[l?.id];
export const sectionAt=(l,z)=>sec(l)?.find(e=>e[0]<=z&&z<e[1])||sec(l)?.at(-1);
export const routeColor=(l,i)=>sectionAt(l,i)?.[3]||l.color;
export const routeName=(l,i)=>{const a=sectionAt(l,i);return a?a[4]||db.l[a[2]].n:'沿线巡游'};
export function bands(l){
 const a=sec(l);if(!a)return '';
 const title=l.id>=606?'四家运营方直通':l.id===598||l.id===599?'新干线与在来线':'经过线路';
 return `<section class="bands"><small>${title}</small><div class="journeyBand">${a.map(([u,v,id,c,n])=>`<i style="--lc:${c};flex:${v-u}"></i>`).join('')}</div>
 <div class="legends">${a.map(([u,v,id,c,n])=>`<button data-id="${id}" data-act="line" style="--lc:${c}" title="${l.st[u].n} — ${l.st[v%l.st.length].n}"><i></i>${n||displayName(db.l[id])}</button>`).join('')}</div></section>`
}
let req;
export function initJourneys(map){
 if(!req)req=fetchData('rides').then(data=>{
  data.forEach((row,i)=>{
   const l=db.l[i];l.journeys=row;
   l.sections=sec(l)?.map(([a,b,id,c])=>{
    const path=new Path2D();
    for(const str of row.slice(a,b)){
     if(!str)continue;
     const pts=decode(str);path.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)path.lineTo(...pts[j])
    }
    return {c,path}
   })
  });
  map.render()
 }).catch(()=>{req=null});
 return req
}
function at(l,p){
 let i=Math.floor(p),k=p-i;
 if(k<.001)return l.pts[i%l.st.length];
 const encoded=l.journeys?.[i];
 if(!encoded)return l.pts[Math.round(p)%l.st.length];
 if(!l.cache)l.cache={};
 if(!l.cache[i]){
  let coords=decode(encoded),arc=[0];
  for(let j=1;j<coords.length;j++)arc.push(arc[j-1]+dist(coords[j-1],coords[j]));
  l.cache[i]={coords,arc}
 }
 const {coords,arc}=l.cache[i];
 if(coords.length<2)return coords[0]||l.pts[i];
 const t=arc.at(-1)*k;
 let left=1,right=arc.length-1;
 while(left<right){let mid=(left+right)>>1;if(arc[mid]<t)left=mid+1;else right=mid}
 const a=coords[left-1],b=coords[left],r=clamp((t-arc[left-1])/(arc[left]-arc[left-1]||1),0,1);
 return [a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r]
}
let marker;
export function follow(map,p,active){
 if(!marker){marker=document.createElement('div');marker.id='trainCursor';marker.setAttribute('aria-hidden','true');marker.innerHTML=icon('train-front',18)+'<i></i>';$('#geo').append(marker)}
 const l=db.l[map.s.line];
 if(!active||!l||map.s.station>=0){marker.hidden=true;return}
 const pt=at(l,p);if(!pt){marker.hidden=true;return}
 const [x,y]=map.pix(pt);
 marker.hidden=false;
 marker.style.setProperty('--lc',routeColor(l,p));
 marker.style.transform=`translate3d(${x-15}px,${y-40}px,0)`;
}

