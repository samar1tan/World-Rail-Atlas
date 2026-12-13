
import {db,PN,YEARS,fmt,point,decode} from './data.js';
import {icon} from './icons.js';
const series=[0,515.4,1069.1,1831.5,1952.5,2175.9,2387.7,2764.5,2830.5,2955.5];
export function chart(yr){
 const i=YEARS.indexOf(yr);
 return `<div class="growth">
 <div class="curveHead"><b>全国新干线里程</b><span><b>${fmt(series[i])}</b> km</span></div>
 <div class="curve">${series.map((n,k)=>`<button data-act="year" data-id="${YEARS[k]}" title="${YEARS[k]} 年 · ${fmt(n)} km" class="${i===k?'selected':k<i?'before':''}" aria-label="${YEARS[k]} 年，${fmt(n)} 公里"><i style="height:${Math.max(n/2955.5*100,4)}%"></i></button>`).join('')}</div>
 <div class="curveNotes"><span>1950</span><span>1997</span><span>2024</span></div>
 </div>`
}
const color={新站:'#087e61',停用:'#ce4b31',复驶:'#176cc2',新服务:'#7851ba'};
export const changes=[
 ['仁山与二股两站停用','03.14','停用',1,[377,333],'北海道函馆线的两座车站在春季调整中停用。两站之间相距很远，线路仍有列车运行。','https://www.jrhokkaido.co.jp/CM/Info/news_sc/pdf/timetable_change_202603_sc.pdf','仁山 二股 函馆本线'],
 ['手柄山平和公园站开业','03.14','新站',122,[5747,5805],'JR 西日本在山阳线姬路至英贺保之间增设手柄山平和公园站，为公园增加了铁路入口。','https://www.westjr.co.jp/press/article/items/260226_00_press_tegarayamaheiwakinenkoueneki.pdf','手柄山平和公園 てがらやま 姬路'],
 ['福井增设しきぶ站','03.14','新站',203,[2708,2654],'福井县越前市的王子保和武生之间，Hapi-Line Fukui 增设了しきぶ站。','https://hapi-line.co.jp/news/archives/251','式部 しきぶ ハピライン しきぶ駅'],
 ['广岛路面电车开始环行','03.28','新服务',388,[7128,7136,7086],'广岛电铁新增循环线，电车经广电本社前、皆实町六丁目、的场町及纸屋町东在市中心环行。','https://www.hiroden.co.jp/topics/2026/0328-loopline_toppage.html','广岛电铁 循环线 広島電鉄 循環線'],
 ['留萌线全线结束运营','04.01','停用',10,[84,81,77,69,63],'3 月 31 日末班车驶过后，深川至石狩沼田之间最后一段也退出运营。深川站仍由函馆线使用。','https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20260209_HP_AS_rumoiline.pdf','留萌本線 留萌本线 廃止 深川'],
 ['西黑崎站废止','07.31','停用',497,[7683,7682],'位于北九州的西黑崎站在暂停营业后正式废止。附近的黑崎站前站继续运营。','https://www.chikutetsu.co.jp/data/topics/408_20260528nishikurosakihaishi.pdf','西黒崎 筑丰电铁'],
 ['球磨川铁道全线复驶','09.20','复驶',189,[8800,8803,8783,8781],'汤前线恢复全线运营。川村站迁址并改名为相良十岛，东多良木站原址改名为多良木青莲寺。','https://kumagawa-rail.com/2026/09/19/4880/','くま川鉄道 相良十岛 相良十島 多良木青莲寺 多良木青蓮寺']
].map(([n,date,type,lid,stations,desc,url,keywords],id)=>({n,date,type,lid,stations,desc,url,keywords,id,color:color[type]}));
export function changeRow(p){
 return `<button class="changeRow" data-act="change" data-id="${p.id}" style="--lc:${p.color}"><span><strong>${p.id+1}</strong>${p.date}</span><div><b>${p.n}</b><small>${PN[db.s[p.stations[0]].p]} · ${db.l[p.lid].co.n}</small></div>${icon('chevron-right',15)}</button>`
}
export function changesBody(p){
 if(!p)return `<div class="planHead"><h1>2026 铁道动态</h1><p>在 2025 年末路网上，标出 7 项后续变化。点标记查看当地线路。</p>
 <div class="eventKeys">${Object.entries(color).map(([n,c])=>`<span style="--lc:${c}"><i></i>${n}</span>`).join('')}</div></div>
 <div class="scroll listScroll">${changes.map(changeRow).join('')}<p class="fine">精选变动，未纳入 2025 年末的统计。地图上的站名保留基准年份的写法。</p></div>`;
 const l=db.l[p.lid];
 let note=p.type==='新站'?'地图标出增站区间的两端，未标新站的精确坐标。':p.id===3?'地图标出部分途经站。完整环行路线请查看运营方线路图。':p.id===6?'站名与位置按变更前标示。':'图中标出相关车站，底图为变更前的路网。';
 return `<div class="scroll story"><div class="storybody changeStory" style="--lc:${p.color}">
 <span class="kicker" style="color:var(--lc)">2026.${p.date}　·　${p.type}</span>
 <h1>${p.n}</h1><p>${p.desc}</p><div class="eventStops">${p.stations.map(i=>`<button data-act="station" data-id="${i}"><i></i>${db.s[i].n}${icon('chevron-right',15)}</button>`).join('')}</div>
 <p class="fine">${note}</p>
 <a href="${p.url}" target="_blank" rel="noopener noreferrer">运营方公告 ${icon('external-link',14)}</a></div></div>`
}
export function updateGeometry(p){
 if(p.view)return p.view;
 const l=db.l[p.lid];
 const pts=p.stations.map(i=>db.s[i].pos);
 let path=new Path2D();
 if(p.type==='新站'){
  const j=Math.min(...p.stations.map(i=>l.st.indexOf(db.s[i])));
  if(!l.journeys?.[j])return {pts,path};
  decode(l.journeys[j]).forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
 }
 if([4,6].includes(p.id))path=l.dpath||l.path;
 if(p.id===5)pts.push(point(130.7595,33.8653));
 p.view={pts,path};
 return p.view
}

