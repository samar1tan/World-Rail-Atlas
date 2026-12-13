import {ready,englishName,translate,stationLabel,english} from './world/language.js'
import {makeGuide,openLinks as japanOpen,closeLinks,readPair} from './world/links.js';
import {chart,changes,changeRow,changesBody} from './years.js';
import {pairPicker,metrics,paired} from './operators.js';
import {bands,sec,follow,routeColor,routeName,loop,rideEnd,initJourneys} from './journey.js';
import {mobileBar} from './mobile.js';
import {$,db,initDB,R,PN,PJ,TC,OC,OT,TYPES,cats,GROUPS,YEARS,plans,stories,esc,fmt,pad,clamp,rank,byRank,regionOf,pShort,stats,viewLines,shortCo,displayName,areaTitle,prefList,allSel,badge,typeDetail,stationCode,lineNotes,linkIds,related,point,dist,noteSources,isMetro} from './data.js';
import {icon} from './icons.js';
import {train,cover,metroRound,sample,vignette} from './art.js';
import {RailMap} from './map.js';
import {explainer,references,art,early} from './library.js';
const baseState=()=>({r:-1,p:0,line:-1,station:-1,op:-1,vs:-1,year:2025,project:-1,event:-1,mode:0,filters:allSel(0),panel:'legend',collapsed:false,focus:false,compare:false,split:.5,pastGinza:false});
const st=baseState();
const isSmall=()=>matchMedia('(max-width:760px)').matches;
const today=()=>st.year===2025, future=()=>st.year===3000;
const elSide=$('#side'),dock=$('#dock'),modal=$('#modal');
const act=(name,id)=>`data-act="${name}"${id!==undefined?` data-id="${id}"`:''}`;
const btn=(a,b,label,ic,id,size=19)=>`<button type="button" class="${b}" ${act(a,id)} title="${label}" aria-label="${label}">${icon(ic,size)}</button>`;
const chip=(name,a,id,cl='',prefix='')=>`<button type="button" class="chip ${cl}" ${act(a,id)}>${prefix}${name}</button>`;
const tab=(name,a,id,yes)=>`<button class="${yes?'chosen':''}" aria-pressed="${!!yes}" ${act(a,id)}>${name}</button>`;
const ttl=(title,tag='h3',cl='')=>`<${tag} class="${cl}">${title}</${tag}>`;
const textLink=(a,n,id,cl='')=>`<button class="textLink ${cl}" ${act(a,id)}>${n}</button>`;
const link=(url,n)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${n}${icon('external-link',14)}</a>`;
const lab=(s,sub,children='')=>`<div class="subhead"><div><h3>${s}</h3>${sub?`<p>${sub}</p>`:''}</div>${children}</div>`;
const avatar=(l,tiny=false)=>l.code?metroRound(l.code,l.color,tiny?'tiny':''):`<span class="vehicle ${tiny?'tiny':''}" style="--lc:${l.color}">${icon(l.t===3?'train-front-tunnel':l.t===4?'tram-front':l.v===13?'cable-car':'train-front',tiny?15:20)}</span>`;
const crumb=(text,action,id)=>`<button ${act(action,id)}>${text}</button>`;
const allNumbers=['线路','车站','运营方'];
let map,autoTime=0,autoRide=0,progress=0,searchIdx=0,saved=[],toastTm,backStack=[],queryTab='all',currentDialog='',rideTick=0,following=false,followed=-1,rideSpeed=1;
const notice=m=>{clearTimeout(toastTm);$('#notice').textContent=m;$('#notice').classList.add('up');toastTm=setTimeout(()=>$('#notice').classList.remove('up'),2300)};
try{saved=JSON.parse(localStorage.getItem('railbooksV1')||'[]').filter(t=>typeof t==='string')}catch{}
const has=(kind,id)=>saved.includes(kind+id);
function saveBtn(kind,id){return btn('save','iconbtn saveit '+(has(kind,id)?'kept':''),has(kind,id)?'取消收藏':'加入收藏','bookmark',kind+id)}
function head(){
 $('#nav').innerHTML=[['map','探索地图','map'],['route','线路索引','index'],['book-open','铁道百科','book']].map(([i,n,a])=>`<button ${act(a)} aria-label="${n}" class="nav-${a} ${a==='map'?'chosen':''}">${icon(i)}<span>${n}</span></button>`).join('');
 $('#headtools').innerHTML=`<button class="searchbar" aria-label="搜索线路、车站、公司" data-act="search">${icon('search',19)}<span>搜索线路、车站、公司</span><kbd>/</kbd></button>
 <div class="tooldiv"></div><button data-act="connections" class="jp-links" aria-label="查询两站线路关系" title="查询两站线路关系">${icon('arrow-left-right',19)}<span>两站</span></button>${btn('saved','iconbtn bookmarks','我的收藏','bookmark',undefined,21)}${btn('about','iconbtn aboutbtn','使用帮助与数据来源','circle-help',undefined,21)}`;
 $('#mini').innerHTML=`<button data-act="pref" data-id="47" title="冲绳县" aria-label="冲绳县"><svg viewBox="0 0 130 88" class="inset" aria-hidden="true"></svg><span>冲绳${icon('chevron-right',13)}</span></button>`;
 $('#tools').innerHTML=`<button class="compass" data-act="north" title="正北朝上 / 适应屏幕" aria-label="正北朝上或适应屏幕"><div id="needle"><b>N</b><svg width="22" height="30" viewBox="0 0 22 30"><path fill="#e73c35" d="M11 0L19 17 11 14 3 17Z"/><path fill="#243850" d="M3 18L11 15 19 18 11 30Z"/></svg></div></button>
 <div class="toolgroup zooms">${btn('zin','','放大','plus',undefined,22)}${btn('zout','','缩小','minus',undefined,22)}</div>
 <div class="toolgroup">${btn('fit','','回到当前范围','locate-fixed',undefined,21)}${btn('options','','地图选项','layers',undefined,20)}${btn('focus','','专注地图','maximize',undefined,19)}</div>`;
 $('#handle').innerHTML=icon('grip-vertical',24);
 $('#splitter').insertAdjacentHTML('beforeend','<span class="then"></span><span class="now">2025</span>');
}
function miniMap(){
 const c=$('.inset');
 if(!c)return;
 let p=point(127.83,26.46),s=98;
 let d='',r='';
 for(const w of db.land[0][46]){
  let x=0,y=0,i=0;
  const val=()=>{let n=0,b=0,t;do{t=w.charCodeAt(i++)-63;n|=(t&31)<<b;b+=5}while(t>=32);return n&1?~(n>>1):n>>1};
  let a=[];
  while(i<w.length){x+=val();y+=val();a.push([Math.round((x/1e5-p[0])*s+64),Math.round((y/1e5-p[1])*s+43)])}
  if(a.some(([u,v])=>u>0&&u<130&&v>0&&v<88))d+='M'+a.join('L')+'Z'
 }
 const pts=db.l[457].pts.map(([x,y])=>[(x-p[0])*s+64,(y-p[1])*s+43]);
 c.innerHTML=`<path d="${d}" fill="#e7f1dd" stroke="#9ebeb6" stroke-width="1"/><polyline points="${pts.join(' ')}" fill="none" stroke="#079dae" stroke-width="3" stroke-linecap="round"/>`;
}
function counts(ls=rows(),pref=prefList(st)){
 const values=stats(ls,pref);
 return `<div class="stats">${values.map((v,i)=>`<button data-act="${['local','stationlist','oplist'][i]}" title="浏览${allNumbers[i]}"><strong>${fmt(v)}</strong><small>${allNumbers[i]}</small></button>`).join('')}</div>`
}
const rows=()=>viewLines(st).sort(byRank);
function areaHeader(){
 return `<div class="intro"><div class="areaHead"><h1>${areaTitle(st)}</h1><button class="switch" data-act="regionlist">切换地区${icon('chevron-down',15)}</button></div>${counts()}</div>`
}
function legend(){
 const all=rows(),mode=st.mode,cc=mode?OC:TC,words=mode?OT:TYPES;
 return `<div class="legend"><div class="segment dimension">${tab('线路类型','mode',0,mode===0)}${tab('运营公司','mode',1,mode===1)}</div>
 <div class="checks ${mode?'companies':''}">${words.map((name,i)=>{
  let count=all.filter(l=>(mode?l.co.group:l.t)===i).length;
  const on=st.filters.includes(i);
  return `<div class="filterRow ${on?'':'off'} ${count?'':'zero'}" style="--lc:${cc[i]}">
  <button class="ftext" ${act('only',i)} aria-label="单独显示${name}" title="单独显示${name}" ${count?'':'disabled'}>
   ${mode?`<b class="JRmark">${i<6?'JR':icon('building-2',18)}</b>`:train(i)}
   <span class="ftname">${name}</span>${sample(cc[i])}<span class="total">${count}</span>
  </button>
  <button class="fcheck" role="checkbox" aria-checked="${on}" aria-label="显示${name}" ${act('filter',i)} ${count?'':'disabled'}><span>${icon('check',13)}</span></button></div>`
 }).join('')}</div>
 <div class="finfo">${st.filters.length===words.length?textLink('concept',icon('info',15)+' 分类说明',mode):textLink('reset',icon('rotate-ccw',15)+' 恢复全部')}
 ${mode?textLink('oplist','全部运营方'+icon('chevron-right',14)):textLink('reset',icon('rotate-ccw',14)+' 重置',undefined,'neutral')}</div></div>`
}
function row(l,what='line',extra=''){
 const i=l.id,loc=l.parts?'运行路径':l.st.length+' 站';
 return `<button class="lineRow" ${act(what,i)} title="${l.ja} · ${l.co.ja}" style="--lc:${l.color}">${avatar(l)}
 <span><b>${displayName(l)}</b><small>${extra||shortCo(l)}</small></span><span class="lineN">${loc}</span>${icon('chevron-right',15)}</button>`
}
function opRow(o){
 const c=OC[o.group];return `<button class="lineRow" ${act('op',o.id)} style="--lc:${c}"><span class="opIcon">${o.id<6?'JR':icon('building-2',19)}</span>
 <span><b>${o.n}</b><small lang="ja" translate="no">${o.ja}</small></span><span class="lineN">${o.ls.length} 条</span>${icon('chevron-right',15)}</button>`
}
function stationRow(t){
 return `<button class="lineRow" ${act('station',t.id)} style="--lc:#526678"><span class="opIcon">${icon('map-pin',19)}</span><span><b>${t.n}</b><small>${PN[t.p]} · ${t.city}</small></span><span class="lineN">${t.ls.length} 条</span>${icon('chevron-right',15)}</button>`
}
function topBar(label,el='',fallback='back'){
 return `<div class="backbar"><button data-act="${fallback}">${icon('chevron-left',18)}${label}</button><div>${el}</div></div>`
}
const footer=(label,action,ic='list',id)=>`<div class="foot"><button class="bigButton" ${act(action,id)}>${icon(ic,18)}${label}</button></div>`;
function regional(){
 const group=R[st.r],p=st.p,metro=isMetro(st);
 const lines=rows(),ps=group.p;
 const top=Array.from(new Set([...(metro?[410,411,409,413,416,415,407,414,408,420,421,418,419]:p===13?[410,596,83,422,199,428,407,411,409]:group.list),...lines.map(l=>l.id)])).map(i=>db.l[i]).filter(l=>!p||l.p.has(p)).slice(0,8);
 const interested=p===13?`<div class="metroStrip">${[410,411,409,413,416,415,407,414,408,420,421,418,419].map(id=>`<button ${act('line',id)} title="${db.l[id].n}" aria-label="${db.l[id].n}">${avatar(db.l[id])}</button>`).join('')}</div>`:'';
 return `<div class="localinfo">${p?'':lab(group.p.length===1?'地区':'都道府县',null)}
 ${p?'':`<div class="prefGrid">${ps.map(i=>chip(PN[i],'pref',i)).join('')}</div>`}
 ${interested?lab('东京地铁线路','东京 Metro 9 线 · 都营 4 线',textLink('metroToggle',metro?'显示全部':'只看地铁'))+interested:''}
 ${metroReturn(p)}
 ${lab('代表线路',null,textLink('filters',icon('sliders-horizontal',14)+' 图层'))}
 <div class="rowlist">${top.map(l=>row(l)).join('')}</div></div>`
}
function overview(){
 let region=st.r>=0,main=!region||st.panel==='legend';
 return `<div class="sctop">${cover(st.r)}${areaHeader()}</div><div class="scroll mainScroll">${main?legend():regional()}</div>${footer(main&&region?'返回地区概览':region?'浏览地区线路':st.mode?'对比两家运营公司':'浏览全部线路',main&&region?'overview':region?'local':st.mode?'pairPicker':'index',main&&region?'map':st.mode?'columns-2':'route')}`
}
function operator(){
 if(paired(st))return topBar('运营公司对比',btn('share','iconbtn','复制视图链接','share-2'))+metrics(st)+footer('更换对比公司','pairPicker','columns-2');
 let o=db.o[st.op],color=OC[o.group],ls=o.ls;
 const vals=TYPES.map((n,j)=>[n,ls.filter(l=>l.t===j).length,j]).filter(x=>x[1]);
 const pref=Array.from(new Set(ls.flatMap(l=>[...l.p]))).sort((a,b)=>a-b);
 return `${topBar('运营公司',saveBtn('o',o.id)+btn('share','iconbtn','复制视图链接','share-2'))}
 <div class="operatorHeader" style="--lc:${color}"><div class="titlewrap"><span class="opIcon">${o.id<6?'JR':icon('building-2',23)}</span><div><h1>${o.n}</h1><small lang="ja" translate="no">${o.ja}</small></div></div><div class="chipset">${chip(o.group<6?'JR 客运公司':OT[o.group],'concept',1)}${chip(pref.length+' 个都道府县','opPref',o.id)}${chip('对比公司','pairPicker',o.id)}</div>
 <div class="stackbar">${vals.map(([_,v,i])=>`<i style="width:${v/ls.length*100}%;background:${TC[i]}"></i>`).join('')}</div><div class="subtypes">${vals.map(([n,v,i])=>`<span><i style="background:${TC[i]}"></i>${n} ${v}</span>`).join('')}</div></div>
 <div class="scroll listScroll">${[103,105].includes(o.id)?`<p class="fine">${o.id===103?'旅客熟悉的 9 条地铁线路，丸之内线支线在数据中单独统计。':'包括 4 条都营地铁线、都电荒川线和日暮里·舍人线。'}</p>`:''}${lab('旗下线路',null,'<small>'+ls.length+' 条</small>')}<div class="rowlist">${ls.map(l=>row(l,'line',l.st[0].n+' — '+l.st[l.count-1].n)).join('')}</div></div>
 ${footer('切换运营公司','oplist','building-2')}`
}
function routeView(){
 const l=db.l[st.line],co=l.co,color=l.color,active=st.station,others=l.parts?l.parts:linkIds[l.id]||[];
 const hasStory=!!lineNotes[l.id]||changes.some(p=>p.lid===l.id)||others.length>0||(related[l.id]||[]).length;
 const early=st.pastGinza&&l.id===410;
 let stList=l.st.map((z,i)=>{
  if(early&&i<15)return '';
  const code=stationCode(l,i),trans=z.ls.filter(t=>t!==l&&!l.parts?.includes(t.id));
  if(l.id===410)trans.push(...z.walk.flatMap(t=>t.ls).filter(t=>!trans.includes(t)));
  const v=early?'':trans.slice(0,4).map(t=>`<span class="xfer ${z.walk.some(s=>s.ls.includes(t))?'walking':''}" title="${displayName(t)}" style="--tc:${t.color}">${t.code||badge(t)}</span>`).join('');
  return `${i===l.count?'<div class="branch">支线与其他区间</div>':''}
  <button style="--lc:${routeColor(l,i)}" class="stop ${i>=l.count?'branchstop':''} ${active===z.id?'sel':''} ${st.pastGinza&&i<15?'notyet':''}" ${act('station',z.id)} data-order="${i}">
  <span class="stopNum">${early?pad(i-14):code||pad(i+1)}</span><span class="node"><i></i></span><b>${z.n}</b><span class="transfers">${v}${!early&&trans.length>4?'+'+(trans.length-4):''}</span>${icon('chevron-right',14)}
  </button>`
 }).join('');
 return `${topBar(st.op>=0?co.n:areaTitle(st),saveBtn('l',l.id)+btn('share','iconbtn','复制视图链接','share-2'))}
 <div class="routeHeader" style="--lc:${color}"><div class="titlewrap">${avatar(l)}<div><h1>${displayName(l)}</h1><small lang="ja" translate="no">${l.ja}</small></div></div>
 <div class="lineChips">${l.id>=606?chip(shortCo(l),'book',3):l.id===597?chip(shortCo(l),'book',1):chip(shortCo(l),'op',co.id)}${chip(typeDetail(l),'concept',0)}${l.st.length>1?chip('查两站关系','viaLine',l.id,'',icon('route',14)):''}</div>
 <div class="lineStats"><div><b>${early?4:l.st.length}</b> 站</div>
 ${l.parts&&l.id!==601?'':`<div title="${l.kmOfficial?'营业里程':'地图线形测算长度，含支线'}">${l.kmOfficial?'':'约 '}<b>${early?2.2:l.kmOfficial||l.km}</b> km</div>`}
 ${l.open?`<div title="最早开通年份"><b>${l.open}</b> 年起</div>`:''}</div>
 ${l.id===410?`<div class="segment gtime">${tab('1927 · 首段','ginza',1,!!st.pastGinza)}${tab('全线 · 19 站','ginza',0,!st.pastGinza)}</div>`:''}
 </div>
 <div class="scroll listScroll routeScroll" style="--lc:${color}">
 ${early?art(1)+'<div class="lineNote"><p>1927 年 12 月 30 日，上野至浅草开通。橙色为当年的 4 座车站与区间，按今天的线形示意。</p></div>':hasStory?`<div class="lineNote">${lineNotes[l.id]?`<p>${lineNotes[l.id]}</p>`:''}
 ${changes.filter(p=>p.lid===l.id).map(p=>textLink('change',icon('history',14)+' 查看 2026 变化',p.id,'eventLink')).join('')}
 ${sec(l)?bands(l):others.length?`<div class="inlineList"><small>${l.parts?'经过线路':'相关路径'}</small>${others.map(i=>textLink('line',displayName(db.l[i]),i)).join('')}</div>`:''}</div>`:''}
 <div class="stHead"><b>${early?'最初的 4 站':l.id===598||l.id===599?'主要停靠站':'沿线车站'}</b>${early?textLink('ginza','看今天的全线',0):textLink('stationlist','查找车站'+icon('search',14))}</div>
 <div class="stoplist">${stList}</div>
 <p class="fine">${early?'选择车站查看现在的换乘。':l.id===410?'虚线圈表示步行至异名车站换乘。站号按现行编号显示。':'站点按地图拓扑排列，含部分支线与共线区间。仅供认识路网，不表示列车的实际停站。'}</p>
 ${noteSources[l.id]?link(early?'https://www.tokyometro.jp/safety/customer/service/pdf/ginza_line_panph_2017.pdf#page=4':noteSources[l.id],'查看官方资料'):''}
 ${!early&&related[l.id]?.length?lab('相连线路')+related[l.id].map(i=>row(db.l[i])).join(''):''}</div>`
}
function stopView(){
 const z=db.s[st.station];if(!z)return '';
 const l=db.l[st.line],idx=l?.st.indexOf(z);
 const same=z.ls.filter(q=>q!==l&&!l?.parts?.includes(q.id)).sort(byRank);
 let services=z.services.filter(q=>q!==l);
 const close=btn('closeStop','iconbtn','关闭车站','x');
 const nearby=db.s.filter(t=>t.id!==z.id&&!z.walk.includes(t)&&dist(t.pos,z.pos)*111.32*Math.cos(Math.atan(Math.sinh(z.pos[1]*Math.PI/180)))<.55).sort((a,b)=>dist(a.pos,z.pos)-dist(b.pos,z.pos)).slice(0,4);
 const area=PN[z.p]+(z.city?' · '+z.city:'');
 const extra=nearby.length?`<div class="nearby"><small>邻近站 · 直线距离约 550 米内</small><div>${nearby.map(q=>chip(q.n,'station',q.id)).join('')}</div></div>`:'';
 const head=`<div class="stopHead"><div><small>${l?stationCode(l,idx)+'　':''}${area}</small><h2>${z.n}<small lang="ja" translate="no">${z.ja===z.n?'':z.ja}</small></h2></div>${saveBtn('s',z.id)}${l?close:btn('share','iconbtn','复制视图链接','share-2')}</div>`;
 return `${!l?topBar('地图','', 'closeStop'):''}${head}<div class="scroll stopContent">
 ${l?`<div class="stopNav">${idx>(st.pastGinza?15:0)?chip(l.st[idx-1].n,'station',l.st[idx-1].id,'',icon('chevron-left',14)):'<span></span>'}
 <span style="color:${l.color}">${l.n}</span>${idx<l.st.length-1?chip(l.st[idx+1].n+icon('chevron-right',14),'station',l.st[idx+1].id):'<span></span>'}</div>`:''}
 ${st.pastGinza?'<p class="fine">下方为现在的换乘信息</p>':''}
 <div class="lineChips">${chip('从本站查两站','connectStop',z.id,'',icon('route',15))}</div>
 ${lab(l?'同站换乘':'经过线路',null,'<small>'+same.length+' 条</small>')}
 ${same.length?same.map(t=>row(t)).join(''):'<p class="fine">未收录其他同名同站线路。</p>'}
 ${z.walk.length?lab('步行换乘',null,link(noteSources[410],'银座线站表'))+z.walk.map(w=>`<button class="walkLink" ${act('station',w.id)}>${icon('footprints',16)}<div><b>${w.n}</b><small>${w.ls.map(t=>t.code||t.co.n).join(' · ')}</small></div><div>${w.ls.filter(t=>t.code).map(t=>avatar(t,true)).join('')}</div>${icon('chevron-right',14)}</button>`).join(''):''}
 ${services.length?lab('运行路径')+services.map(t=>row(t)).join(''):''}
 ${extra}
 <p class="fine">同名近站按来源分组。实际换乘方式以车站指引为准。</p></div>`
}
function storyView(){
 const [title,desc,r,l]=stories[st.year];
 return `${topBar('回到 2025 年',btn('share','iconbtn','复制视图链接','share-2'),'today')}
 <div class="scroll story">${st.year===1950?art(2):st.year<=1987?art(3):cover(r)}<div class="storybody"><span class="kicker">铁路变迁　/　${st.year}</span><h1>${title}</h1><p>${desc}</p>
 ${chart(st.year)}<div class="segmentsDate"><span>${sample('#19886a')}沿线仍有铁路</span><span>${sample('#de7d1f')}今已远离路网</span><span>${sample('#e62e3c')}当年新干线</span></div>
 <button class="compareButton ${st.compare?'active':''}" data-act="compare">${icon('columns-2',19)}${st.compare?'退出分屏对照':'与 2025 年对照'}</button>
 <p class="fine">${st.compare?'拖动分界线，左侧是所选年份，右侧是 2025 年。':''}历史图按铁路与 2025 年轨道的空间接近程度着色。橙色表示偏离约 1 公里以上，也可能是改线。适合在全国或地区尺度观察。</p>
 ${lab('从今天看这条线')+row(db.l[l])}
 <div class="inlineList">${textLink('book','从 1872 年开始看',4)}${textLink('about','数据说明')}</div></div></div>
 ${footer('查看当年全国图','historicHome','map')}`
}
function eventView(){
 const p=changes[st.event];
 return topBar(p?'全部动态':'回到 2025 年',btn('share','iconbtn','复制视图链接','share-2'),p?'updates':'today')+changesBody(p)+(p?footer(p.id===3?'广岛电铁的线路':'看 2025 年末的'+db.l[p.lid].n,p.id===3?'op':'line','map',p.id===3?93:p.lid):footer('查看未来规划','future','route'))
}
function planRow(p){
 return `<button class="planRow" ${act('plan',p.id)} style="--lc:${p.color}"><b>${p.n}</b><span>${p.status}</span><small>${p.a} — ${p.b}</small>${icon('chevron-right',16)}</button>`
}
function planView(){
 let p=plans[st.project];
 if(!p)return `${topBar('回到 2025 年',btn('share','iconbtn','复制视图链接','share-2'),'today')}
 <div class="planHead"><h1>未来规划</h1><p>虚线标出 9 项铁路工程和规划的大致走向。</p>
 <div class="segmentsDate"><span>${sample('#e8492e')}建设中</span><span>${sample('#7850aa')}规划或未动工</span></div></div>
 <div class="scroll listScroll projects">${plans.map(planRow).join('')}<p class="fine">选录项目。进度与目标日期以铁路公司公告为准。</p></div>`;
 return `${topBar('全部工程',btn('share','iconbtn','复制视图链接','share-2'),'future')}<div class="scroll story">${cover(p.id===0?0:p.id===1?3:p.id<5?2:4)}<div class="storybody" style="--lc:${p.color}"><span class="kicker" style="color:var(--lc)">${p.status}</span><h1>${p.n}</h1><div class="futureRoute"><b>${p.a}</b><i></i><b>${p.b}</b></div>
 <p>${p.desc}</p><div class="def"><span>运营方</span><b>${p.op}</b><span>时程</span><b>${p.date}</b></div>
 <p class="fine">图中用虚线连接主要地点，表示大致走向。站位与线形可能调整。</p>${link(p.url,'查看项目资料')}</div></div>${footer('回到 2025 年路网','today','map')}`
}


function timeline(){
 if(st.line>=0&&today()){
  let l=db.l[st.line];
  return `<div class="ride" style="--lc:${l.color}">
  <button class="play" data-act="ride" aria-label="${autoRide?'暂停巡游':'沿线巡游'}" title="${autoRide?'暂停巡游':'沿线巡游'}" ${l.st.length<2?'disabled':''}>${icon(autoRide?'pause':'play',18)}</button>
  <div class="rideLeft"><small id="rideStage">沿线巡游</small><b id="rideName"></b></div>
  <div class="railbar"><input id="routeRange" type="range" min="${st.pastGinza?15:0}" max="${rideEnd(l)}" step=".01" value="${progress}" aria-label="沿线巡游位置">
  <div><span>${l.st[st.pastGinza?15:0].n}</span><span>${loop(l)?'↻ '+l.st[0].n:l.st.at(-1).n}</span></div></div>
  <button class="speed" data-act="rideSpeed" aria-label="切换巡游速度" title="切换巡游速度">${rideSpeed}×</button>
  ${btn('rideReset','iconbtn','返回线路全景','scan')+btn('exitRide','iconbtn','返回路网时间轴','history')}</div>`
 }
 const idx=YEARS.indexOf(st.year);
 let marks=YEARS.map((y,i)=>`<button title="${y===3000?'建设与规划':y+' 年　'+(stories[y]?.[0]||(y===2026?'铁道动态':'全国路网'))}" class="tick ${i===idx?'selected':''} ${i<=idx?'passed':''} ${[0,1,3,5,7,10,12].includes(i)?'withtext':''}" ${act('year',y)} style="left:${i/(YEARS.length-1)*100}%" aria-label="${y===3000?'未来规划':y+' 年'}"><i></i><span>${y===3000?'规划':y}</span></button>`).join('');
 return `<div class="timebox">
 <button class="play" data-act="play" title="${autoTime?'暂停':'播放路网变迁'}" aria-label="${autoTime?'暂停':'播放路网变迁'}">${icon(autoTime?'pause':'play',18)}</button>
 <button class="timeTitle" data-act="years"><b>${future()?'未来':st.year}</b><small>${future()?'规划':today()?'年末':st.year===2026?'动态':'历史'}</small></button>
 <div class="timeLine" style="--v:${Math.min(YEARS.length-2,idx)*100/(YEARS.length-1)}%"><div class="timeTrack"><i></i></div>
 ${marks}<input type="range" min="0" max="${YEARS.length-1}" id="yearsRange" step="1" value="${idx}" aria-label="选择路网年代" aria-valuetext="${future()?'未来规划':st.year+' 年'}"></div></div>`
}
function renderDock(){
 const old=dock.querySelector('#yearsRange');
 if(old&&st.line<0){
  const t=document.createElement('template');t.innerHTML=timeline();
  const idx=YEARS.indexOf(st.year);old.value=idx;old.setAttribute('aria-valuetext',future()?'未来规划':st.year+' 年');
  const src=t.content.querySelector('.timebox');
  dock.querySelector('.timeTitle').innerHTML=src.querySelector('.timeTitle').innerHTML;
  const play=dock.querySelector('.play');
  play.innerHTML=src.querySelector('.play').innerHTML;
  play.setAttribute('aria-label',src.querySelector('.play').title);play.title=src.querySelector('.play').title;
  const track=dock.querySelector('.timeLine');
  track.style.setProperty('--v',Math.min(YEARS.length-2,idx)*100/(YEARS.length-1)+'%');
  track.querySelectorAll('.tick').forEach((t,i)=>{t.classList.toggle('passed',i<=idx);t.classList.toggle('selected',i===idx)});
  return
 }
 dock.innerHTML=timeline();dock.classList.toggle('isride',st.line>=0);
 if(st.line>=0)showRide(false)
}
function crumbs(){
 const r=st.r,p=st.p;
 const items=[crumb('全国','home')];
 if(r>=0)items.push(crumb(R[r].n,st.year<2025?'historicArea':'region',r));
 if(p)items.push(crumb(PN[p],'pref',p));
 if(paired(st))items.push(crumb('公司对比','pairPicker'));else if(st.op>=0)items.push(crumb(db.o[st.op].n,'op',st.op));
 if(st.line>=0)items.push(crumb(db.l[st.line].n,'fit'));
 if(st.station>=0)items.push(crumb(db.s[st.station].n,'fit'));
 if(st.year!==2025)items.push(crumb(future()?'规划':st.year+' 年','years'));
 $('#crumbs').innerHTML=items.length>1?items.join(icon('chevron-right',14)):'';
}
function renderSide(keepScroll=false){
 let top=elSide.querySelector('.scroll')?.scrollTop||0;
 const line=st.line>=0,stop=st.station>=0,op=st.op>=0;
 let main=today()&&!op&&!line&&!stop;
 let regular=main&&(st.r<0||st.panel==='legend');
 elSide.className='panel '+(regular?'overview '+(st.mode?'operator-mode':''):main?'regional':line?'routeSide':op?'opSide':stop?'stationSide':'dateSide');
 elSide.innerHTML=`<button class="mgrab" data-act="sheet"><i></i><span>展开或收起</span></button>`+mobileBar(st)+(st.year<2025?storyView():future()?planView():st.year===2026?eventView():line?routeView():op&&!stop?operator():stop?stopView():overview());
 $('#toggle').innerHTML=btn('collapse','switchSide',st.collapsed?'显示面板':'收起面板',st.collapsed?'panel-left-open':'panel-left-close',undefined,18);
 if(line&&stop&&isSmall()){elSide.innerHTML=elSide.querySelector('.mgrab').outerHTML+mobileBar(st)+stopView()}
 $('#stationbox').innerHTML=line&&stop&&!isSmall()?`<section class="panel stopCard">${stopView()}</section>`:'';
 $('#splitter').hidden=!st.compare||st.year>=2025;
 if(st.compare){$('#splitter .then').textContent=st.year;$('#splitter').setAttribute('aria-valuenow',Math.round(st.split*100))}
 $('#main').className=[st.collapsed?'folded':'',st.focus?'focused':'',st.expanded?'openSheet':'',line?'showLine':'',stop?'showStation':'',regular?'basic':'',st.op>=0?'opView':'',st.year!==2025?'timeView':''].join(' ');
 $('#main').style.setProperty('--line',line?db.l[st.line].color:'#e83735');
 if(keepScroll&&elSide.querySelector('.scroll'))elSide.querySelector('.scroll').scrollTop=top;
 if(line&&stop)elSide.querySelector('.stop.sel')?.scrollIntoView({block:'nearest'});
 crumbs()
}
function render({fit=true,instant=false,keepScroll=false}={}){
 renderSide(keepScroll);renderDock();
 if(!map)return;
 map.hideHint();
 if(fit)map.fit(instant);else{map.space();map.render()}
 shareState()
}
function nav(next,{remember=true,fit=true,instant=false,keepScroll=false}={}){
 if(remember){backStack.push({...st});if(backStack.length>36)backStack.shift()}
 stopPlays();
 st.expanded=false;st.collapsed=false;map.hStation=-1;
 Object.assign(st,next);
 if(!keepScroll)progress=st.line>=0&&st.station>=0?db.l[st.line].st.findIndex(z=>z.id===st.station):st.pastGinza?15:0;
 render({fit,instant,keepScroll});
}
function area(r=-1,p=0){
 return {...baseState(),r,p,mode:st.mode,filters:allSel(st.mode),panel:r>=0?'region':'legend'}
}
function routeLink(id){
 const l=db.l[id];let sel={};
 
 if(st.op<0||paired(st)){
  
  const ps=Array.from(l.p),all=Array.from(new Set(ps.map(regionOf)));
  if(ps.length===1)sel={p:ps[0],r:regionOf(ps[0])};
  else if(all.length===1)sel={p:0,r:all[0]};
  else if(st.r>=0&&!all.includes(st.r))sel={p:0,r:-1};
  else if(st.p&&!ps.includes(st.p))sel={p:0}
 }else if(st.op!==l.op)sel={p:0,r:-1,op:-1};
 if(paired(st))sel={p:0,r:-1,op:l.op,vs:-1};
 return {...sel,vs:-1,year:2025,line:id,station:-1,project:-1,event:-1,compare:false,pastGinza:false}
}
function goBack(){
 if(backStack.length){const prev=backStack.pop();nav(prev,{remember:false});return}
 if(st.line>=0||st.station>=0)nav(area(st.r,st.p),{remember:false});
 else if(st.p)nav(area(st.r,0),{remember:false});
 else nav(baseState(),{remember:false})
}
function mobileSetup(){
 matchMedia('(max-width:760px)').addEventListener('change',()=>{st.expanded=false;render({instant:true})});
 let startY=0,endY=0;
 elSide.addEventListener('touchstart',e=>{startY=endY=e.touches[0].clientY},{passive:true});
 elSide.addEventListener('touchmove',e=>{endY=e.touches[0].clientY},{passive:true});
 elSide.addEventListener('touchend',e=>{
  if(!isSmall()||e.target.closest('input'))return;
  if(startY-endY>38&&!st.expanded)doIt('sheet');
  else if(startY-endY< -42&&st.expanded&&(!e.target.closest('.scroll')||!e.target.closest('.scroll').scrollTop))doIt('sheet');
 });
}
function shareState(){
 const q=new URLSearchParams();
 for(let k of ['r','p','op','vs','line','station','year','project','event','mode','compare','pastGinza'])if(st[k]!==baseState()[k])q.set(k,Numeric(st[k]));
 if(st.filters.length!==allSel(st.mode).length)q.set('show',st.filters.join(','));
 let hash=q.toString();
 history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));
 document.title=(st.line>=0?displayName(db.l[st.line]):st.station>=0?db.s[st.station].n:st.op>=0?db.o[st.op].n:st.r>=0?areaTitle(st):'日本铁道图鉴')+' · '+(st.line>=0||st.station>=0||st.r>=0||st.op>=0?'日本铁道图鉴':'Japan Rail Atlas')
}
function Numeric(v){return typeof v==='boolean'?+v:v}
function restore(){
 const q=new URLSearchParams(location.hash.slice(1));let s=baseState();
 const n=(id,def,limit)=>q.has(id)&&Number.isInteger(+q.get(id))&&+q.get(id)>=0&&+q.get(id)<limit?+q.get(id):def;
 s.mode=n('mode',0,2);s.filters=allSel(s.mode);
 if(q.has('show'))s.filters=q.get('show')?[...new Set(q.get('show').split(',').map(Number).filter(i=>s.filters.includes(i)))]:[];
 s.r=n('r',-1,8);s.p=n('p',0,48);if(s.p)s.r=regionOf(s.p);if(s.r>=0)s.panel='region';
 s.year=YEARS.includes(+q.get('year'))?+q.get('year'):2025;
 if(s.year===2025){
  s.op=n('op',-1,db.o.length);s.line=n('line',-1,db.l.length);s.station=n('station',-1,db.s.length);
  if(s.line>=0&&s.station>=0&&!db.l[s.line].st.includes(db.s[s.station]))s.station=-1;
  if(s.op>=0&&s.line<0&&s.station<0){s.vs=n('vs',-1,db.o.length);if(s.op===s.vs)s.vs=-1;if(s.vs>=0){s.r=-1;s.p=0;s.mode=1;s.filters=allSel(1)}}
  if(s.line===410)s.pastGinza=!!n('pastGinza',0,2)&&(s.station<0||db.l[410].st.findIndex(z=>z.id===s.station)>=15);
 }else if(s.year===3000)s.project=n('project',-1,plans.length);
 else if(s.year===2026)s.event=n('event',-1,changes.length);
 else s.compare=!!n('compare',0,2);
 Object.assign(st,s,{expanded:false});progress=s.line>=0&&s.station>=0?db.l[s.line].st.findIndex(z=>z.id===s.station):s.pastGinza?15:0;
}


function pauseTime(){clearInterval(autoTime);autoTime=0}
function pauseRide(){cancelAnimationFrame(autoRide);autoRide=0;rideTick=0}
function stopPlays(){pauseTime();pauseRide();following=false;followed=-1;if(map)follow(map,0,false)}
function setYear(year,automatic=false){
 if(!automatic)stopPlays();
 const old=st.year,change=st.r>=0&&old===2025&&year!==2025&&map.scale>290;
 let keep=st.line<0&&st.station<0&&st.op<0&&st.project<0&&st.event<0&&!change&&old<=2025&&year<=2025;
 if(old===2025&&year!==old)backStack.push({...st});
 Object.assign(st,{year,compare:year<2025&&st.compare,line:-1,station:-1,op:-1,vs:-1,project:-1,event:-1,pastGinza:false,expanded:false,collapsed:false});
 if(year>2025){st.p=0;st.r=-1}
 if(year===2025)st.panel=st.r>=0?'region':'legend';
 render({fit:!keep||map.scale>230,instant:automatic});
}
function showRide(onMap=true){
 const l=db.l[st.line];if(!l)return;
 const i=Math.round(progress)%l.st.length,q=$('#routeRange'),z=l.st[i];
 if(q){
  q.value=progress;q.style.setProperty('--rl',(progress-+q.min)*100/Math.max(1,+q.max-+q.min)+'%');
  if(followed!==i||!onMap||sec(l)){
   q.setAttribute('aria-valuetext',z.n);$('#rideName').textContent=z.n;$('#rideName').title=z.n;
   const text=routeName(l,progress),stage=$('#rideStage');
   if(stage.textContent!==translate(text)){stage.textContent=translate(text);stage.title=translate(text)}
   if(sec(l))q.closest('.ride').style.setProperty('--lc',routeColor(l,progress))
  }
 }
 if(!onMap)return;
 following=true;follow(map,progress,true);
 const change=followed!==i;
 if(change||map.hStation!==z.id){
  followed=i;
  const item=elSide.querySelector(`[data-order="${i}"]`);
  if(item&&!item.classList.contains('riding')){
   elSide.querySelector('.riding')?.classList.remove('riding');
   item.classList.add('riding');
   if(!isSmall()||st.expanded)item.scrollIntoView({block:'nearest'})
  }
  map.hStation=z.id;const pp=map.pix(l.pts[i]),sp=map.spaceBox;
  if(change&&(pp[0]<sp.x+18||pp[0]>sp.x+sp.w-18||pp[1]<sp.y+25||pp[1]>sp.y+sp.h-25))map.centerAt(l.pts[i]);
  map.render()
 }
}
function animate(t){
 const l=db.l[st.line];if(!l)return;
 if(!rideTick)rideTick=t;
 progress=clamp(progress+Math.min(100,t-rideTick)*rideSpeed/(l.st.length>50?820:1460),0,rideEnd(l));
 rideTick=t;showRide();
 if(progress>=rideEnd(l)){pauseRide();renderDock();return}
 autoRide=requestAnimationFrame(animate)
}
let jpGuide
function japanBetween(source=null,target=null,line=null){
 stopPlays();renderDock();closeModal()
 if(!jpGuide){
  const byId=[]
  for(const t of catalogue)if(t.kind==='station')byId[t.id]=t.str.split(/\s+/)
  const stations=db.s.map(t=>({
   name:t.n,aliases:[t.ja,t.sourceName||'',englishName(t.n),...(byId[t.id]||[])],
   detail:[PN[t.p],t.city,t.ls.slice(0,2).map(displayName).join(' / ')].filter(Boolean).join(' · ')
  }))
  const lines=db.l.map(l=>({
   name:displayName(l),color:l.color,seq:l.st.slice(0,l.count).map(z=>z.id),ring:loop(l),
   info:[shortCo(l),typeDetail(l),l.st.length>l.count?'仅主段':''].filter(Boolean).join(' · ')
  }))
  const priority=db.s.map(z=>z.id).sort((i,j)=>db.s[j].ls.length-db.s[i].ls.length||i-j)
  const normalize=v=>norm(v||'').replace(/[站駅]$/,'')
  jpGuide=makeGuide({code:'JP',label:'日本铁路 · 2025 年资料',stations,lines,priority,normalize,
   note:'支线附表与异名步行联络未参与。',onStation:j=>doIt('station',j),
   onLine:(i,j)=>{nav({...routeLink(i),station:-1});const n=db.l[i].st.findIndex(v=>v.id===j);if(n>0){progress=n;showRide()}},
   onShare:(a,b)=>(location.origin+location.pathname)+'#'+new URLSearchParams({view:'routes',from:a,to:b})})
 }
 if(line!=null){
  const l=db.l[line],start=st.pastGinza&&line===410?15:0
  source=l.st[start]?.id;target=l.st[loop(l)?Math.floor(l.count/2):l.count-1]?.id
 }
 japanOpen(jpGuide,source,target,line)
}
function restorePair(q){
 closeLinks()
 if(q.get('view')!=='routes')return
 const v=readPair(q,db.s.length)
 if(v)japanBetween(...v)
}

function doIt(a,id,pos){
 if(a==='connections')return japanBetween(st.station>=0?st.station:null)
 if(a==='viaLine')return japanBetween(null,null,id)
 if(a==='connectStop')return japanBetween(id)
 if(a==='blank'){$('#options').hidden=true;return}
 if(['book','concept','pairPicker','early','cross','index','local','regionlist','years','search','about','oplist','stationlist','saved','opPref','groupPlan'].includes(a)){
  if(autoTime||autoRide){pauseTime();pauseRide();renderDock()}
  return dialogFor(a,id)
 }
 if(['querytab','booktab','bookpick','clearquery','dismiss','dbback','selectop','opMode','localcat'].includes(a))return dialogAction(a,id);
 if(a==='pair'||a==='confirmPair'){
  const [x,y]=a==='pair'?id.split(',').map(Number):[+$('#companyOne').value,+$('#companyTwo').value];
  if(x===y){$('#companyTwo').focus();return}
  closeModal();nav({...baseState(),op:x,vs:y,mode:1,filters:allSel(1)});return
 }
 if(a==='save'){
  const keep=!saved.includes(id);
  saved=keep?[id,...saved]:saved.filter(x=>x!==id);
  try{localStorage.setItem('railbooksV1',JSON.stringify(saved))}catch{}
  document.querySelectorAll(`[data-act="save"][data-id="${id}"]`).forEach(el=>{el.classList.toggle('kept',keep);el.title=keep?'取消收藏':'加入收藏';el.setAttribute('aria-label',el.title)});
  notice(keep?'已保存到本机收藏':'已取消收藏');return
 }
 if(a==='share'){
  shareState();
  const fallback=()=>openDialog('share','分享当前视图',`<p>复制链接，打开相同的线路、地区或年代。</p><input type="text" class="copyInput" value="${esc(location.href)}" readonly>`,'compact');
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(location.href).then(()=>notice('已复制当前视图链接'),fallback);else fallback();
  return
 }
 closeModal();map.hideHint();
 if(a!=='options'&&a!=='settings')$('#options').hidden=true;
 map.hRegion=-1;map.hPref=0;map.hLine=-1;map.hStation=-1;
 switch(a){
  case 'map':case 'home':backStack=[];map.forceNorth=false;map.showRegions=true;nav(baseState(),{remember:false});break;
  case 'back':goBack();break;
  case 'region':case 'pref':{
   const p=a==='pref'?id:0,r=a==='region'?id:regionOf(id);
   nav(area(r,p));break;
  }
  case 'metroToggle':nav({...area(2,13),mode:0,filters:isMetro(st)?allSel(0):[3]});break;
  case 'filters':st.panel='legend';st.expanded=isSmall();render({fit:false});break;
  case 'overview':st.panel='region';render({fit:false});break;
  case 'line':nav(routeLink(id));break;
  case 'op':nav({...baseState(),op:id,mode:1,filters:allSel(1)});break;
  case 'station':{
   let z=db.s[id],l=db.l[st.line],inLine=l&&l.st.includes(z);
   if(inLine){
    stopPlays();st.station=id;st.expanded=false;let ii=l.st.indexOf(z);progress=ii;
    render({fit:false,keepScroll:true});let xy=map.pix(l.pts[ii]),f=map.spaceBox;
    if(xy[0]<f.x+60||xy[0]>f.x+f.w-236||xy[1]<f.y+60||xy[1]>f.y+f.h-60||map.scale<950)map.centerAt(l.pts[ii],Math.max(map.scale,2000),isSmall()?60:0);
    else map.render()
   }else nav({...area(regionOf(z.p),z.p),station:id});
   break
  }
  case 'closeStop':if(st.line<0)goBack();else{st.station=-1;render({fit:true,keepScroll:true})}break;
  case 'ginza':stopPlays();st.pastGinza=!!id;st.station=-1;progress=id?15:0;render({fit:true,keepScroll:false});break;
  case 'mode':case 'filter':case 'only':case 'reset':{
   if(a==='mode'){st.mode=id;st.filters=allSel(id)}
   if(a==='reset')st.filters=allSel(st.mode);
   if(a==='only')st.filters=st.filters.length===1&&st.filters[0]===id?allSel(st.mode):[id];
   if(a==='filter')st.filters=st.filters.includes(id)?st.filters.filter(v=>v!==id):[...st.filters,id].sort();
   render({fit:false,keepScroll:a!=='mode'});break
  }
  case 'options':{
   let o=$('#options');o.hidden=!o.hidden;if(!o.hidden)optionList();break
  }
  case 'settings':map[id]=!map[id];optionList();map.render();break;
  case 'north':map.forceNorth=!map.forceNorth;if(map.atFit)map.fit();else map.move({c:map.center,sc:map.scale,r:map.forceNorth?0:map.calcFit().r});break;
  case 'zin':case 'zout':map.zoomAt(map.scale*(a==='zin'?1.65:.606),map.origin);break;
  case 'fit':map.fit();break;
  case 'collapse':st.collapsed=!st.collapsed;st.expanded=false;render({fit:false});break;
  case 'sheet':st.expanded=!st.expanded;st.collapsed=false;$('#main').classList.toggle('openSheet',st.expanded);if(isSmall())$('#main').classList.remove('folded');break;
  case 'focus':st.focus=!st.focus;render({fit:map.atFit});$('#tools [data-act="focus"]').innerHTML=icon(st.focus?'minimize':'maximize',19);break;
  case 'year':setYear(id);break;
  case 'today':setYear(2025);break;
  case 'future':setYear(3000);break;
  case 'updates':setYear(2026);break;
  case 'change':nav({...baseState(),event:id,year:2026});break;
  case 'compare':pauseTime();st.compare=!st.compare;st.expanded=false;render({fit:false});break;
  case 'historicHome':nav({p:0,r:-1});break;
  case 'historicArea':nav({r:id,p:0});break;
  case 'plan':nav({...baseState(),project:id,year:3000});break;
  case 'play':{
   if(autoTime){pauseTime();renderDock();return}
   if(st.year>=2025)setYear(1950,true);
   autoTime=setInterval(()=>{
    let i=YEARS.indexOf(st.year)+1;
    if(i>=YEARS.length-1){pauseTime();renderDock();return}
    setYear(YEARS[i],true);
    if(st.year===2026){pauseTime();renderDock()}
   },2600);renderDock();break
  }
  case 'ride':{
   if(autoRide){pauseRide();renderDock();break}
   if(st.station>=0){st.station=-1;renderSide(true);shareState()}
   if(progress>=rideEnd(db.l[st.line]))progress=st.pastGinza?15:0;
   st.expanded=false;$('#main').classList.remove('openSheet');
   autoRide=requestAnimationFrame(animate);renderDock();showRide();break
  }
  case 'rideSpeed':{
   rideSpeed=({1:2,2:4,4:0.5,0.5:1})[rideSpeed];const el=dock.querySelector('.speed');if(el)el.textContent=rideSpeed+'×';break
  }
  case 'rideReset':stopPlays();st.station=-1;progress=st.pastGinza?15:0;render({fit:true});break;
  case 'exitRide':nav(area(st.r,st.p));break;
  
  case 'firstMetro':nav({...routeLink(410),pastGinza:true});break;
  case 'applyFilter':nav({...baseState(),filters:[id]});break;
  case 'companyView':nav({...baseState(),mode:1,filters:allSel(1)});break;
  case 'metroView':nav({...area(2,13),mode:0,filters:[3],panel:'region'});break;
 }
}
function optionList(){
 const el=$('#options');
 el.innerHTML=`<b>地图显示</b><div class="miniZoom">${btn('zin','','放大','plus')+btn('zout','','缩小','minus')}</div>${[['showRegions','地区入口'],['labelsOn','地名与站名'],['terrainOn','地形晕渲'],['streetsOn','街道与水系']].map(([k,n])=>`<button role="switch" aria-checked="${map[k]}" ${act('settings',k)}>${n}<i></i></button>`).join('')}<hr>${textLink('share',icon('share-2',16)+' 复制视图链接')}`
}


const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s·・()._\/—‐-]/g,'').replaceAll('線','线').replaceAll('鉄','铁').replaceAll('駅','站').replaceAll('ノ','之').replaceAll('の','之').replaceAll('ヶ','之').replaceAll('々','').replaceAll('メトロ','metro');
const areaAliases={13:'Tokyo 东京 東京 关东圈 首都圈',27:'Osaka 关西 京阪神',14:'Kanagawa Yokohama 横滨',26:'Kyoto',1:'Hokkaido Sapporo 札幌',47:'Okinawa Naha 那霸',34:'Hiroshima',40:'Fukuoka Hakata 博多',23:'Nagoya Aichi 名古屋',4:'Sendai 仙台',28:'Kobe 神户'};
const aliases={0:'Hokkaido shinkansen',14:'Joetsu shinkansen',15:'Hokuriku shinkansen',16:'Tohoku shinkansen はやぶさ 隼 Hayabusa',41:'山手 Yamanote',83:'Tokaido shinkansen Tokyo Kyoto Osaka 东海道 のぞみ 希望号 Nozomi ひかり こだま',97:'Sanyo shinkansen 山阳',113:'Osaka Loop 大阪环线',156:'Kyushu shinkansen',199:'Yurikamome 台场 海鸥线',346:'Midosuji',406:'Tokyo Monorail',407:'Hanzomon',408:'Fukutoshin',409:'Hibiya',410:'Ginza ぎんざ 日本首条地铁 1000系 G01 G09 G19',411:'Marunouchi 丸之内 丸之内线',413:'Tozai',414:'Namboku',415:'Yurakucho',416:'Chiyoda',418:'Shinjuku',419:'Oedo',420:'Asakusa',421:'Mita',422:'Arakawa Toden 都电 樱花',428:'Toyoko',456:'Enoden 江之岛电铁',457:'冲绳单轨 Yui Rail 那霸',585:'Tsukuba Express',596:'山手线 山手線 Yamanote JY 东京环线',597:'Hokuriku',598:'Akita こまち 小町',599:'Yamagata つばさ 翼',600:'Keihin tohoku 京滨东北线 根岸线',602:'横滨市营地下铁 横滨市营地铁',605:'Chuo Sobu 中央总武 各停',606:'直通 副都心线 东上 东急 东横 和光市',607:'直通 副都心线 西武 池袋 东急 东横 练马'};
const enStations='Shibuya Omotesando Gaienmae Aoyama-itchome Akasaka-mitsuke Tameike-sanno Toranomon Shimbashi Ginza Kyobashi Nihombashi Mitsukoshimae Kanda Suehirocho Ueno-hirokoji Ueno Inaricho Tawaramachi Asakusa'.split(' ');
let catalogue=[];
function indexData(){
 let add=(kind,id,n,terms,aliases='',weight=0)=>catalogue.push({kind,id,n,k:norm(n),terms:norm(terms+' '+aliases+' '+englishName(n)),str:terms+' '+aliases,weight});
 R.forEach(g=>add('region',g.id,g.n,g.en,({1:'東北',2:'関東 关东圈 首都圈',4:'关西 関西 京阪神',7:'九州与冲绳'}[g.id]||''),3));
 PN.forEach((n,i)=>{if(i)add('pref',i,n,PJ[i],areaAliases[i]||'',5)});
 db.o.forEach(o=>add('op',o.id,o.n,o.ja,({103:'东京地下铁 东京地铁 東京メトロ Tokyo metro',105:'都营地铁 都营地下铁 Toei 都営 交通局',77:'大阪地铁 Osaka Metro 大阪地下铁',1:'JR East JR東日本',3:'JR West JR西日本',2:'JR Central JR东海',37:'京急 Keikyu',38:'京王 Keio',36:'京成 Keisei'})[o.id]||'',o.id<6?5:0));
 let codes={};
 db.l.forEach(l=>{
  add('line',l.id,l.n,l.ja+' '+l.co.n+' '+l.co.ja+' '+l.code+' '+l.co.n+l.n+' '+(l.t===3?'地铁 地下鉄':'')+' '+(l.t===0?'新幹線 Shinkansen':''),aliases[l.id]||'',rank(l.id)<50?6:0);
  l.st.forEach((s,i)=>{let v=stationCode(l,i);if(v)codes[s.id]=(codes[s.id]||'')+' '+v+(l.id===410?' '+enStations[i]:'')})
 });
 const cityEn={'东京':'Tokyo','京都':'Kyoto','大阪':'Osaka','新宿':'Shinjuku','横滨':'Yokohama','名古屋':'Nagoya','博多':'Hakata','札幌':'Sapporo','新大阪':'Shin Osaka','新横滨':'Shin Yokohama','池袋':'Ikebukuro','秋叶原':'Akihabara','那霸机场':'Naha','品川':'Shinagawa'};
 db.s.forEach(t=>add('station',t.id,t.n,(t.sourceName||'')+' '+t.ja+' '+(codes[t.id]||'')+' '+(cityEn[t.sourceName||t.n]||''),t.n+'站 '+(t.sourceName||'')+'站 '+t.ja+'駅',Math.min(t.ls.length,6)));
 changes.forEach(p=>add('change',p.id,p.n,p.keywords+' 2026 动态 '+p.type));
 plans.forEach(p=>add('plan',p.id,p.n,p.a+' '+p.b+' '+p.op+' 规划',p.id===1?'磁浮 中央新幹線 リニア Chuo Maglev':''))
}
const idxToRow={
 line:i=>row(db.l[i]),station:i=>stationRow(db.s[i]),op:i=>opRow(db.o[i]),
 pref:i=>`<button class="lineRow" ${act('pref',i)}><span class="opIcon">${icon('map-pin',19)}</span><span><b>${PN[i]}</b><small>${R[regionOf(i)].n} · 都道府县</small></span>${icon('chevron-right',16)}</button>`,
 region:i=>`<button class="lineRow" ${act('region',i)}><span class="opIcon">${icon('map',19)}</span><span><b>${R[i].n}</b><small>${R[i].en} · 地区</small></span>${icon('chevron-right',16)}</button>`,
 change:i=>changeRow(changes[i]),plan:i=>planRow(plans[i])
};
let localSource=[],filterCategory=-1,searchSize=72,dialogId,localLabel='';
const empty=(h,desc='')=>`<div class="empty">${icon('search',28)}<b>${h}</b><p>${desc}</p></div>`;
function makeResults(){
 const query=$('#query');if(!query)return;
 const q=norm(query.value),r=$('#results');
 let items=localSource.filter(t=>(queryTab==='all'||(queryTab==='place'?(t.kind==='region'||t.kind==='pref'):queryTab==='plan'?['plan','change'].includes(t.kind):t.kind===queryTab))&&(filterCategory<0||t.kind==='line'&&(filterCategory===6?!!db.l[t.id].parts:db.l[t.id].t===filterCategory)));
 if(q){
  const scored=[];
  for(let t of items){
   const a=t.k,b=t.terms;
   let score=q===a?120:q===b?108:a.startsWith(q)?91:(a+'站'===q&&t.kind==='station')?109:a.includes(q)?80:b.startsWith(q)?70:b.includes(q)?46:-1;
   if(score<0)continue;
   if(t.kind==='station'&&/^[a-z]{1,2}\d\d$/.test(q))score+=120;
   if(t.kind==='line'&&db.l[t.id].parts&&[596,597].includes(t.id))score+=32;
   scored.push([score+t.weight,t])
  }
  items=scored.sort((a,b)=>b[0]-a[0]).map(t=>t[1]);
 }else if(currentDialog==='search'&&queryTab==='all'){
  r.innerHTML=`${lab('从这里开始')}<div class="chipset">${[410,596,83,422,456].map(i=>chip(db.l[i].n,'line',i,'',avatar(db.l[i],true))).join('')}</div>${lab('热门地区')}<div class="chipset">${[13,27,26,1,47].map(i=>chip(PN[i],'pref',i)).join('')}</div>${lab('运营公司')+opRow(db.o[1])+opRow(db.o[103])}`;return
 }
 if(!q&&['oplist','index','search'].includes(currentDialog)&&queryTab==='line')items.sort((a,b)=>rank(a.id)-rank(b.id));
 if(!q&&queryTab==='station')items.sort((a,b)=>db.s[b.id].ls.length-db.s[a.id].ls.length);
 let count=items.length;
 r.innerHTML=count?`<div class="resHead">${currentDialog==='index'&&filterCategory===-1&&!q?'596 条线路记录 · 12 条运行路径':localLabel||'搜索结果'}<span>${fmt(count)} 项</span></div><div class="resultsList">${items.slice(0,searchSize).map(t=>idxToRow[t.kind](t.id)).join('')}</div>${count>searchSize?'<button class="more" data-act="loadMore">显示更多</button>':''}`:empty('没有匹配的结果','试试更短的线路名、车站名或日文原名。');
 if(searchSize===72)r.scrollTop=0
}
function tabsHtml(){
 let words={all:'全部',line:'线路',station:'车站',op:'运营方',place:'地区',plan:'动态与规划'};
 return `<div class="querytabs">${Object.entries(words).map(([i,n])=>tab(n,'querytab',i,queryTab===i)).join('')}</div>`
}
const catHtml=(key=currentDialog)=>`<div class="catSwitch">${['全部类型',...TYPES,...(key==='index'?['运行路径']:[])].map((x,i)=>tab(x,'localcat',i-1,filterCategory===i-1)).join('')}</div>`;
function openDialog(key,title,body,kind=''){
 currentDialog=key;
 modal.className=kind;
 modal.innerHTML=`<div class="modalInner"><div class="modalBar"><h2 id="modalTitle">${title}</h2>${btn('dismiss','iconbtn','关闭','x',undefined,21)}</div>${body}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('#nav').querySelectorAll('button').forEach(el=>el.classList.toggle('chosen',el.dataset.act===(key==='book'||key==='concept'?'book':['index','local','oplist'].includes(key)?'index':'map')));
}
function closeModal(){
 if(modal.open)modal.close();
 currentDialog='';
 $('#nav').querySelectorAll('button').forEach(el=>el.classList.toggle('chosen',el.dataset.act==='map'))
}
function dialogFor(key,id){
 dialogId=id;
 if(['search','index','local','oplist','stationlist'].includes(key)){
  const n={search:'搜索日本铁路',index:'线路索引',local:areaTitle(st)+'线路',oplist:'运营公司',stationlist:st.line>=0?db.l[st.line].n+'车站':areaTitle(st)+'车站'}[key];
  searchIdx=-1;queryTab=key==='oplist'?'op':key==='stationlist'?'station':key==='search'?'all':'line';
  localLabel=key==='search'?'':n;
  filterCategory=-1;searchSize=72;
  let pool=null;
  if(key==='local'||key==='stationlist'||key==='oplist'){
   let ls=key==='oplist'&&(st.op>=0||st.line>=0)?db.lines:rows(),pp=prefList(st);
   pool=new Set(key==='local'?ls.map(l=>l.id):key==='oplist'?ls.map(l=>l.op):(st.line>=0?db.l[st.line].st:ls.flatMap(l=>l.st).filter(s=>!pp||pp.includes(s.p))).map(t=>t.id));
  }
  localSource=catalogue.filter(t=>key==='search'||(t.kind===queryTab&&(!pool||pool.has(t.id))));
  openDialog(key,n,`<div class="queryBox">${icon('search',20)}<input type="search" id="query" autocomplete="off" autocapitalize="off" placeholder="${key==='search'?'线路、车站、公司或地区…':key==='oplist'?'输入公司名称…':key==='stationlist'?'输入站名…':'线路名、站号前缀或公司…'}" aria-label="${n}"></div>
  <div id="qtab">${key==='search'?tabsHtml():queryTab==='line'?catHtml(key):''}</div>
  <div class="scroll" id="results" aria-live="polite"></div>`,'findDialog');
  makeResults();
  if(!isSmall()||key==='search')$('#query').focus();return
 }
 if(key==='book'||key==='concept'){
  let chapter=key==='concept'?(id===1?1:0):id??0;
  openDialog(key,'铁道百科',explainer(chapter),'bookDialog');return
 }
 if(key==='pairPicker'){openDialog(key,'对比两家运营公司',pairPicker(st.op,st.vs),'compareDialog');return}
 if(key==='early'){openDialog(key,'铁道年表',early(),'aboutDialog');return}
 if(key==='about'){openDialog(key,'地图指南与数据来源',references(),'aboutDialog');return}
 if(key==='saved'){
  const items=saved.map(key=>{
   let code=+key.slice(1);
   return `<div class="favRow">${({l:idxToRow.line,s:idxToRow.station,o:idxToRow.op}[key[0]])(code)}${saveBtn(key[0],code)}</div>`
  });
  openDialog(key,'我的收藏',`<div class="scroll favList">${items.length?items.join(''):`<div class="empty">${icon('bookmark',36)}<b>收藏喜欢的线路、车站与公司</b><p>在详情面板点击书签，收藏会保存在这台设备上。</p></div><h3>从这些线路开始</h3>${[410,596,83].map(i=>row(db.l[i])).join('')}`}</div>`);return
 }
 if(key==='regionlist'){
  openDialog(key,'选择地区',`<div class="scroll placeList"><button class="regionHome" data-act="home">${icon('map',18)}日本全境</button><div class="regGrid">${R.map(r=>`<article><button class="regTitle" ${act('region',r.id)}>${vignette(r.id)}<span><b>${r.id===7?'九州与冲绳':r.n}</b><small>${r.en}</small></span>${icon('chevron-right',16)}</button><div class="chipset">${r.p.map(p=>chip(PN[p],'pref',p)).join('')}</div></article>`).join('')}</div></div>`,'placesDialog');return
 }
 if(key==='cross'){openDialog(key,'此处经过的线路',`<div class="scroll">${id.map(l=>row(db.l[l])).join('')}</div>`);return}
 if(key==='years'){
  openDialog(key,'路网时间轴',`<div class="scroll yearList"><div class="timeLinks">${chip('1872 · 铁路开端','early',0)}${chip('1927 · 地铁开端','firstMetro')}</div>${YEARS.map(y=>`<button ${act('year',y)} class="${y===st.year?'active':''}"><b>${y===3000?'未来':y}</b><span>${stories[y]?.[0]||(y===2025?'全国铁路基准图':y===2026?'铁道动态选录':'建设与规划')}</span>${icon('chevron-right',16)}</button>`).join('')}</div>`);return
 }
 if(key==='opPref'){
  openDialog(key,db.o[id].n+' · 车站所在地',`<div class="chipset scroll">${Array.from(new Set(db.o[id].ls.flatMap(l=>[...l.p]))).sort((a,b)=>a-b).map(p=>chip(PN[p],'pref',p)).join('')}</div>`);return
 }
 if(key==='groupPlan'){
  let home=plans[id].pts[0];openDialog(key,'附近的建设与规划',`<div class="scroll">${plans.filter(p=>p.id===id||dist(map.pix(p.pts[0]),map.pix(home))<50).map(planRow).join('')}</div>`);return
 }
}
function dialogAction(a,id){
 if(a==='dismiss')return closeModal();
 if(a==='booktab')return dialogFor('book',id);
 if(a==='bookpick'){
  const prev=modal.querySelector('.learn'),tab=+prev.dataset.topic,pos=prev.scrollTop;
  const t=document.createElement('template');t.innerHTML=explainer(tab,id);
  const next=t.content.querySelector('.learn');prev.replaceWith(next);next.scrollTop=pos;
  next.querySelector('.checked')?.focus({preventScroll:true});return
 }
 if(a==='querytab'){searchIdx=-1;queryTab=id;$('#qtab').innerHTML=tabsHtml()}
 if(a==='localcat'){searchIdx=-1;filterCategory=id;$('#qtab').innerHTML=catHtml()}
 searchSize=72;makeResults()
}
function bind(){
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(e.target===modal&&e.clientX>0){const b=modal.getBoundingClientRect();if(!e.target.closest('.modalInner')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))closeModal();return}
  if(!el){if(!e.target.closest('#options'))$('#options').hidden=true;return}
  let {act:a,id}=el.dataset;
  if(a==='loadMore'){searchSize+=72;makeResults();return}
  if(id!==undefined&&/^-?\d+$/.test(id))id=+id;
  const isSaved=currentDialog==='saved';
  doIt(a,id);
  if(a==='save'&&isSaved)dialogFor('saved')
 });
 document.addEventListener('change',e=>{
  if(e.target.matches('#companyOne,#companyTwo')){
   const identical=$('#companyOne').value===$('#companyTwo').value,b=modal.querySelector('[data-act="confirmPair"]');
   b.disabled=identical;b.innerHTML=identical?'请选择不同的公司':icon('map',17)+'在地图上对比'
  }
 });
 document.addEventListener('input',e=>{
  if(e.target.id==='query'){searchSize=72;searchIdx=-1;makeResults()}
  if(e.target.id==='routeRange'){
   if(autoRide){pauseRide();let b=$('#dock .play');b.innerHTML=icon('play',18);b.title='沿线巡游';b.setAttribute('aria-label',b.title)}
   if(st.station>=0){st.station=-1;st.expanded=false;renderSide(true);shareState()}
   progress=Number(e.target.value);showRide()
  }
  if(e.target.id==='yearsRange'){
   const y=YEARS[Number(e.target.value)];
   setYear(y);$('#yearsRange').focus({preventScroll:true})
  }
 });
 document.addEventListener('keydown',e=>{
  if($('#linkdlg')?.open)return
  if(modal.open){
   if(e.target.id==='query'){
    let els=Array.from($('#results').querySelectorAll('.lineRow,.planRow,.changeRow,.chip'));
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
     e.preventDefault();searchIdx=clamp(searchIdx+(e.key==='ArrowUp'?-1:1),0,els.length-1);
     els.forEach((x,i)=>x.classList.toggle('searchFocus',i===searchIdx));els[searchIdx]?.scrollIntoView({block:'nearest'})
    }
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();els[Math.max(0,searchIdx)]?.click()}
   }
   return
  }
  if(e.key==='Escape'){if(!$('#options').hidden)$('#options').hidden=true;else if(st.focus)doIt('focus');else if(st.expanded)doIt('sheet');else if(st.station>=0)doIt('closeStop');else if(st.year!==2025)doIt('today');else if(st.line>=0||st.r>=0||st.op>=0)goBack()}
  if((e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'))&&!e.target.closest('input')){e.preventDefault();doIt('search')}
 });
 modal.addEventListener('cancel',()=>closeModal());
 window.addEventListener('hashchange',()=>{const args=new URLSearchParams(location.hash.slice(1));stopPlays();restore();render();restorePair(args)});
 let bar=$('#splitter');
 const split=e=>{let f=map.spaceBox;st.split=clamp((e.clientX-f.x)/f.w,.05,.95);map.render()};
 bar.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();st.split=e.key==='Home'?.05:e.key==='End'?.95:clamp(st.split+(e.key==='ArrowLeft'?-.05:.05),.05,.95);map.render()
 });
 bar.addEventListener('pointerdown',e=>{bar.setPointerCapture(e.pointerId);split(e)});
 bar.addEventListener('pointermove',e=>{if(bar.hasPointerCapture(e.pointerId))split(e)});
 $('#main').addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;
  const button=e.target.closest('[data-act]');if(!button)return;
  const i=+button.dataset.id;
  if(button.classList.contains('stop')){map.hStation=i;map.render()}
  if(button.dataset.act==='line'){map.hLine=i;map.render()}
  if(button.classList.contains('pin')){
   if(button.dataset.act==='region')map.hRegion=i;else map.hPref=i;map.render()
  }
 });
 $('#main').addEventListener('pointerout',e=>{
  const el=e.target.closest('.stop,.lineRow,.pin,.metroStrip button');
  if(!el||el.contains(e.relatedTarget))return;
  map.hStation=map.hLine=map.hRegion=-1;map.hPref=0;map.render()
 });
 mobileSetup()
}
async function init(){
 head();try{await initDB()}catch{await new Promise(r=>setTimeout(r,480));await initDB()}await ready;
 if(english)for(const s of db.s){s.sourceName=s.n;s.n=stationLabel(s.id,s.n)}
 restore();saved=saved.filter(k=>/^[lso]\d+$/.test(k)&&db[k[0]]?.[Number(k.slice(1))]);indexData();renderSide();renderDock();miniMap();
 map=new RailMap(st,doIt);map.post=()=>{if(following)follow(map,progress,true)};bind();map.render();const args=new URLSearchParams(location.hash.slice(1));shareState();restorePair(args);
 document.addEventListener('atlasnames',()=>{
  for(const s of db.s)s.n=stationLabel(s.id,s.sourceName||s.n)
  catalogue=[];indexData()
  render({fit:false,keepScroll:true})
 },{once:true})
 $('#load').remove();
}
init().catch(e=>{console.error(e);$('#load').innerHTML='<b>地图加载未完成</b><button class="bigButton" onclick="location.reload()">重新加载</button>'})


function metroReturn(p){
 const v={13:['tokyo','查看东京城轨图'],27:['osaka','查看大阪城轨图'],23:['nagoya','查看名古屋城轨图']}[p]
 return v?`<a class="metroReturn" href="./#city=${v[0]}">${icon('map',16)}<span>${v[1]}</span>${icon('chevron-right',15)}</a>`:''
}
