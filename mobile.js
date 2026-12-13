import {db,areaTitle,plans,stories,PN,TC,TYPES,OC,OT,viewLines,stats,prefList,fmt,displayName,shortCo,stationCode,isMetro} from './data.js';
import {icon} from './icons.js';
import {changes} from './years.js';
import {cover} from './art.js';
export function mobileBar(s){
 const line=db.l[s.line],station=db.s[s.station],op=db.o[s.op];
 const back=!!(line||station||op||s.year!==2025||s.r!==-1);
 let title=areaTitle(s),sub='',illustration=cover(s.r),doMain='regionlist',action='sheet',cta='地图图层',extra='',ic='layers';
 const ln=s.year===2025&&line;
 if(station){
  title=station.n;sub=PN[station.p]+' · '+station.city+'　'+station.ls.length+' 条线路';cta='换乘与邻近车站';ic='waypoints';doMain='sheet';illustration=''
 }else if(ln){
  title=displayName(line);sub=shortCo(line)+' · '+(s.pastGinza?'1927 年首段 · 4':line.st.length)+' 站';cta='沿线车站';ic='list';doMain='sheet';illustration=''
  }else if(op&&s.vs>=0){
  const b=db.o[s.vs];title=op.n+' × '+b.n;sub='运营公司对比';cta='查看对比';doMain='sheet';illustration='';ic='columns-2';
  extra='<button data-act="pairPicker">更换公司</button>'
 }else if(op){
  title=op.n;sub=op.ls.length+' 条线路 · '+op.ja;cta='旗下线路';doMain='sheet';illustration=''
 }else if(s.year<2025){
  title=stories[s.year][0];sub=s.year+' 年路网　橙色为偏离现状的铁路';cta='年代详情';ic='history';doMain='sheet';illustration='';
  extra=`<button data-act="compare">${icon('columns-2',16)}${s.compare?'退出对照':'今昔对照'}</button>`
 }else if(s.year===2026){
  const e=changes[s.event];title=e?.n||'2026 铁道动态';sub=e?e.date+' · '+e.type+'　'+db.l[e.lid].co.n:'7 项变化 · 2025 年末路网底图';cta=e?'查看动态':'变化列表';ic='history';doMain='sheet';illustration=''
 }else if(s.year===3000){
  title=plans[s.project]?.n||'未来规划';sub=s.project<0?'9 个项目 · 虚线为示意走向':plans[s.project].status+' · '+plans[s.project].date;cta=s.project<0?'项目列表':'项目详情';ic='list';doMain='sheet';illustration=''
 }else{
  const [a,b,c]=stats(viewLines(s),prefList(s));sub=`${fmt(a)} 线路　${fmt(b)} 车站　${fmt(c)} 运营方`;
  if(s.r>=0){cta=s.p?'地区线路':'选择都道府县';ic='map-pin'}
  extra=`<button data-act="${s.r>=0?'filters':'local'}">${icon(s.r>=0?'layers':'route',16)}${s.r>=0?'地图图层':'线路索引'}</button>`
 }
 if(isMetro(s)&&!ln&&!station){title='东京地铁线路';sub='东京 Metro 9 线　都营 4 线';cta='查看地铁线';extra='<button data-act="metroToggle">全部铁路</button>'}
 const backA=s.year===2026&&s.event>=0?'updates':s.year===3000&&s.project>=0?'future':s.year!==2025?'today':station?'closeStop':op||line?'back':s.p?'region':'home';
 const act=back?`<button class="mbBack" data-act="${backA}" data-id="${s.r}" aria-label="返回">${icon('chevron-left',19)}</button>`:'';
 const style=ln?'--lc:'+line.color:'';
 return `<div class="mSummary" style="${style}"><div class="mTitle">${act}<button data-act="${doMain}"><b>${title}</b>${icon('chevron-down',16)}<small>${s.vs>=0&&op?'<span style="color:'+(op.id<6&&s.vs<6?OC[op.id]:'#146cc0')+'">● '+op.ls.length+' 条</span>　<span style="color:'+(op.id<6&&s.vs<6?OC[s.vs]:'#de6632')+'">● '+db.o[s.vs].ls.length+' 条</span>':sub}</small></button>${illustration}</div>
 <div class="mAction"><button data-act="${action}">${icon(ic,16)}${cta}</button>${extra}${s.year===2025&&s.line<0&&s.station<0&&s.op<0?`<button data-act="regionlist">${icon('map',16)}地区</button>`:`<button data-act="share">${icon('share-2',16)}分享</button>`}</div></div>`
}

