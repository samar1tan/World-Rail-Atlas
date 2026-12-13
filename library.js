import {db,TC,TYPES,OT,OC,cats,stories,YEARS,displayName,esc,fmt} from './data.js';
import {icon} from './icons.js';
import {train,cover,sample} from './art.js';
const topics=['线路与车辆','谁在运营','两种轨距','跨线直通','铁道年表'];
const btn=(act,id,n,cl='',style='')=>`<button data-act="${act}" data-id="${id}" class="${cl}" style="${style}">${n}</button>`;
const a=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}${icon('external-link',14)}</a>`;
const jump=(i,n)=>btn('line',i,icon('map',16)+(n||db.l[i].n),'jump');
const header=(title,text)=>`<h2>${title}</h2><p class="lede">${text}</p>`;
const src=(items)=>`<div class="reading">${items.map(([url,n])=>a(url,n)).join('')}</div>`;
const km='https://www.tokyometro.jp/corporate/enterprise/passenger_rail/transportation/lines/index.html';
const go='https://www.tokyometro.jp/station/line_ginza/index.html';
const history='https://www.tokyometro.jp/corporate/profile/history/index.html';
const ginzacar='https://www.tokyometro.jp/corporate/enterprise/passenger_rail/cars/working/ginza_1000/index.html';
const meter='https://www.tokyometro.jp/corporate/business/procurement/pdf/overview_rolling_stock_fleet_jp.pdf';
const split='https://www.mlit.go.jp/hakusyo/transport/shouwa62/topic/006.html';
const widthDoc='https://www.mlit.go.jp/policy/shingikai/content/002050177.pdf#page=8';
const throughDoc='https://www.tokyu.co.jp/company/news/pdf/130115-1.pdf';
const first='https://www.mlit.go.jp/hakusyo/mlit/h25/hakusho/h26/html/n1111000.html';
const firstStation='https://media.jreast.co.jp/articles/519';
const bulletHistory='https://www.mlit.go.jp/Road25/policy/pdfs/tetsudo-02.pdf';
const JRtime='https://www.jreast.co.jp/company/ir/library/factbook/pdf/data.pdf';
const art=(id)=>`<div class="eraArt"><img alt="" src="./assets/eras.webp" style="left:${id%2?-101:-1}%;top:${id>1?-101:-1}%"></div>`;
const tool=(id,t,txt,ico)=>`<div><small>${icon(ico,15)}${t}</small><b>${txt}</b></div>`;
const sampleCases=[
 [410,'银座线','地铁','1000 系电车','第三轨供电','车厢从两条走行轨旁的供电轨取电。按城市交通系统看是地铁，按动力看是电车。','#ef9d16'],
 [596,'山手线','JR 在来线','E235 系电车','架空电线','列车沿地面和高架绕东京市区行驶，靠车顶受电弓从上方取电。','#7eb42e'],
 [422,'都电荒川线','路面电车','8900 型等','架空电线','全线有 30 座停靠站。约 86% 的里程使用专用轨道，仅一部分路段与公路混行。','#278355'],
 [16,'东北新干线','高速铁路','E5 系等电车','架空电线','高速列车也可以是电车。E5 系在宇都宫至盛冈区间的最高运营速度为 320 km/h。','#008975'],
 [406,'东京单轨','跨座式单轨','单轨电车','轨道梁侧供电','车身跨坐在单根轨道梁上。湘南单轨则把车厢吊在轨道梁下方。','#1288c3'],
 [460,'湘南单轨','悬挂式单轨','单轨电车','轨道梁内供电','走行装置藏在上方的箱梁里，车厢从梁底悬挂下来。与东京单轨的支撑方式正好相反。','#db4c50'],
 [1,'函馆线','JR 在来线','H100 型内燃动车','车载柴油发电','小樽至长万部等区间可见 H100 型。柴油机带动发电机，电动机再驱动车轮。它属于电力传动的内燃动车。','#79ab27']
];
function cutaway(id){
 const [lid,_,__,___,____,_____,color]=sampleCases[id];
 const elevated=id===1||id===3||id===4||id===5,sub=id===0,mono=id===4||id===5,under=id===5;
 const y=sub?90:elevated?82:100;
 const level=y+15;
 const windows=Array.from({length:7},(_,j)=>`<rect x="${j*24+194}" y="102" width="14" height="12" rx="2" fill="#344f68"/><rect x="${j*24+194}" y="104" width="13" height="3" fill="#738c9c"/>`).join('');
 const buildings=Array.from({length:22},(_,i)=>{
  const h=20+(i*49%61);return `<rect x="${i*22-12}" y="${158-h}" width="${19+i%4}" height="${h}" fill="${['#c2dde3','#cddfdc','#aacdd7'][i%3]}"/><rect x="${i*22-9}" y="${164-h}" width="11" height="2" fill="#edf6f6"/>`
 }).join('');
 const monoBeam=`<path d="M0 0H460v16H0Z" fill="#889aaa"/><path d="M0 5H460v7H0Z" fill="#b0c2cc"/>`;
 return `<svg class="cutaway" viewBox="0 0 460 180" aria-label="${sampleCases[id][1]}的轨道与列车示意图">
 <rect width="460" height="180" fill="${sub?'#c4d3da':'#e0f1fc'}"/><circle cx="394" cy="33" r="20" fill="#ffcf82"/>
 <path d="M0 94Q64 52 89 64T206 78T355 78T460 50V159H0Z" fill="#b5d9d2"/>
 ${buildings}<rect y="157" width="460" height="23" fill="#97b8aa"/>
 ${sub?' <path d="M0 29H460V180H0Z" fill="#6f889a"/><path d="M0 37H460V154H0Z" fill="#bed0d9"/><path d="M0 40H460V139H0Z" fill="#dee8e9"/><path d="M0 55H460M0 65H460M0 75H460M0 85H460M0 95H460M0 105H460M0 115H460" stroke="#c0d2dd"/><path stroke="#fff" stroke-width="4" d="M16 46H99M136 46H219M256 46H339M376 46H448"/><rect y="150" width="460" height="30" fill="#546978"/>':''}
 ${sub?'':under?`<path d="M48 160V28h64m280 132V28h44" stroke="#7b919e" stroke-width="13" fill="none"/>`:elevated?`<path d="M40 129V180M406 129V180" stroke="#95a9b5" stroke-width="22"/><path d="M0 134H460" stroke="#bed1dc" stroke-width="13"/>`:`<path d="M0 148H460V180H0Z" fill="#939fae"/><path d="M0 170H460" stroke="#fff" stroke-width="2" stroke-dasharray="24 12"/>`}
 ${mono?`<g transform="translate(0 ${under?25:121})">${monoBeam}</g>`:`<path d="M0 ${sub?135:elevated?124:147}H460" stroke="#384c60" stroke-width="4"/>`}
 ${!sub&&!mono&&id!==6?`<path d="M54 ${elevated?126:148} V21h35M414 ${elevated?126:148}V21h-35" stroke="#526b7d" stroke-width="4" fill="none"/><path d="M0 37H460" stroke="#3d5766" stroke-width="2.2"/><path d="M210 ${id===3?77:elevated?71:94}L233 55 217 37M202 37h34" fill="none" stroke="#24394c" stroke-width="3"/>`:''}
 <g transform="translate(0 ${under?-26:sub?2:elevated?-10:12})">
 ${under?'<path d="M149 68V93M319 68V93" stroke="#25384b" stroke-width="14"/>':''}
 <g fill="#202f41">${under?'':'<circle cx="147" cy="126" r="7"/><circle cx="165" cy="126" r="7"/><circle cx="308" cy="126" r="7"/><circle cx="326" cy="126" r="7"/>'}</g>
 <path d="${id===3?'M72 126Q70 119 108 111L151 94Q170 86 185 86H351Q358 86 358 92V127H72Z':'M100 122V91Q100 81 114 81H350Q358 81 358 92V127H107Q100 127 100 122Z'}" fill="${sub?'#ffce39':'#f5fbff'}" stroke="#243e54" stroke-width="2.5"/>
 <path d="${id===3?'M99 120H357V124H88Z':'M101 114H357V121H101Z'}" fill="${color}"/>
 <path d="${id===3?'M112 111L154 94H178L162 111Z':'M105 96Q105 90 111 90H138V110H105Z'}" fill="#24394b"/>
 ${id===3?'':'<rect x="144" y="87" width="26" height="39" rx="2" fill="#adc1cb"/><rect x="147" y="91" width="20" height="17" rx="2" fill="#415974"/>'}
 <g transform="translate(0 -7)">${windows}</g>
 </g>
 ${sub?'<path d="M0 147H460" stroke="#e78c23" stroke-width="6"/><path d="M0 165H460" stroke="#7f9299" stroke-dasharray="23 11" stroke-width="9"/>':''}
 </svg>`
}
function kinds(pick){
 const [id,n,typ,model,power,txt,c]=sampleCases[pick],l=db.l[id];
 return `${header('地铁，也是电车吗？','“电车”说的是车辆怎样获得动力，“地铁”说的是交通系统。可以从几个角度看同一趟车。')}
 <div class="librarySelect">${sampleCases.map(([i,label],j)=>btn('bookpick',j,label,pick===j?'checked':'')).join('')}</div>
 <div class="trainLab" style="--lc:${c}">${cutaway(pick)}
 <div class="trainProps">${tool(id,'运营方',l.co.n,'building-2')+tool(id,'线路',typ,'route')+tool(id,'车辆',model,'train-front')+tool(id,'动力来源',power,'zap')}</div></div>
 <p class="desctext">${txt}</p>
 <div class="deepBtns">${jump(id,'在地图看'+n)}${pick===0?btn('firstMetro',0,'1927 年首段','neutralBtn'):''}</div>
 <h3>全国图例</h3><div class="typeKey">${cats.map(([text],i)=>btn('applyFilter',i,train(i)+`<div><b>${TYPES[i]}${sample(TC[i])}</b><small>${text}</small></div>`)).join('')}</div>
 <p class="fine">图例按主要功能归类，每条记录只计入一类。普通铁路以外的专用系统单列。地图上的“JR 在来线”只包含 JR 各公司的非新干线记录。</p>
 ${src([[ginzacar,'银座线 1000 系'],[meter,'东京 Metro 车辆参数'],['https://www.jreast.co.jp/train/local/e235.html','E235 系'],['https://www.jreast.co.jp/train/shinkan/e5.html','E5 系'],['https://www.kotsu.metro.tokyo.jp/about/information/statistics/pdf/statistics_2024_05.pdf','都电统计'],['https://www.tokyo-monorail.co.jp/csr/pdf/request.pdf#page=4','跨座式单轨'],['https://www.jstage.jst.go.jp/article/ieejias1987/113/6/113_6_718/_pdf#page=4','两种单轨结构'],['https://www.jrhokkaido.co.jp/corporate/safe/pdf_06/safetyreport2024_1.pdf#page=29','北海道 H100 型']])}`
}
function companies(){
 const ls=db.lines,counts=OT.map((n,i)=>ls.filter(l=>l.co.group===i).length),sum=counts.slice(0,6).reduce((a,b)=>a+b);
 const jr=counts.slice(0,6).map((v,i)=>btn('op',i,`<span class="opIcon">JR</span><b>${OT[i]}</b><small>${v} 条</small><div class="opBar"><i style="width:${v/Math.max(...counts.slice(0,6))*100}%"></i></div>`,'jrBranch','--lc:'+OC[i])).join('');
 return `${header('六家 JR，怎么分？','1987 年 4 月，日本国铁分拆。客运由六家区域公司接手，全国货运交给 JR 货物。')}
 <div class="branchTree"><div class="rootNode">原国铁的客运业务</div><div class="jrBranches">${jr}</div></div>
 <div class="deepBtns">${btn('companyView',0,icon('map',16)+' 按运营方看全国','jump')+btn('pairPicker',0,icon('columns-2',16)+' 对比两家公司','neutralBtn')+btn('oplist',0,'浏览运营方','neutralBtn')}</div>
 <h3>全国客运线路的运营构成</h3>
 <div class="splitCompany">${[sum,...counts.slice(6)].map((x,i)=>`<b style="flex:${x};background:${['#218054',...OC.slice(6)][i]}">${x}</b>`).join('')}</div>
 <div class="keyLegend">${['JR 客运','民营','公营','第三部门'].map((w,i)=>`<span>${sample(['#218054',...OC.slice(6)][i])}${w}</span>`).join('')}</div>
 <p class="fine">按地图收录的运营方与线路名组合计数，不代表里程或客流。民营包括普通私铁与东京 Metro 等。第三部门通常由地方政府和民间共同出资。</p>
 <div class="companySamples">${[103,105,106,38,77,19].map(i=>btn('op',i,db.o[i].n+' · '+OT[db.o[i].group],'chip')).join('')}</div>
 ${src([[split,'国铁改革'],['https://nlftp.mlit.go.jp/ksj/gml/codelist/InstitutionTypeCd.html','运营方分类']])}`
}
function gauge(pick){
 const profile=(col,q,v,t,n)=>`<div class="gauge"><b>${n}</b>${train(t,col)}
 <div class="trackProfile" style="--lc:${col};--w:${q}%"><i></i><i></i><i></i><i></i><span>${v} mm</span></div><small>${v==='1,435'?'标准轨':'窄轨'}</small></div>`;
 let ex=pick===1;
 return `${header('高速列车如何驶入在来线？','轨距是左右两轨内侧的距离。许多 JR 在来线采用窄轨，全规格新干线用标准轨。')}
 <div class="gaugeBox">${profile('#239d66',51,'1,067',1,'常见的 JR 在来线')+profile('#e93538',68.6,'1,435',0,'全规格新干线')}</div>
 <p class="desctext">把在来线轨距拓宽到 1,435 毫米，适合两边线路的列车就能继续开。山形、秋田新干线都采用这种方式，常被称为“迷你新干线”。</p>
 <div class="librarySelect">${btn('bookpick',0,'秋田 · 小町',!ex?'checked':'')+btn('bookpick',1,'山形 · 翼',ex?'checked':'')}</div>
 <div class="railPair"><span>东京</span><span>${ex?'福岛':'盛冈'}</span><span>${ex?'新庄':'秋田'}</span></div>
 <div class="barPair"><i></i><i></i><i></i></div>
 <div class="railPair sub"><small>东北新干线</small><small>${ex?'奥羽线':'田泽湖线 · 奥羽线'}</small></div>
 <div class="deepBtns">${jump(ex?599:598,'沿全程查看')+jump(ex?39:61,'只看'+(ex?'奥羽线':'田泽湖线'))}</div>
 <p class="fine">轨距相同也不一定能直通。还要考虑车辆大小、供电和信号系统。银座线也使用标准轨，车辆从第三轨取电。</p>
 ${src([[widthDoc,'轨距改造示意'],['https://www.jreast.co.jp/train/shinkan/e6.html','E6 系直通运行'],[meter,'银座线设备']])}`
}
function through(pick){
 const seibu=pick===1,steps=seibu?[[514,'饭能','练马','#e0781b'],[517,'练马','小竹向原','#e0781b']]:[[440,'森林公园','和光市','#2352aa']];
 steps.push([601,seibu?'小竹向原':'和光市','涩谷','#975438'],[428,'涩谷','横滨','#d93745'],[451,'横滨','元町·中华街','#1680d2']);
 return `${header('换了线路，乘客可以不下车','直通列车跨越不同公司与线路。以首都圈这组线路为例，从北端出发，跟随列车一路开到横滨。')}
 <div class="librarySelect">${btn('bookpick',0,'东武东上线方向',!seibu?'checked':'')+btn('bookpick',1,'西武池袋线方向',seibu?'checked':'')}</div>
 <div class="throughFlow">${steps.map(([id,from,_,c],i)=>`<div><label>${from}</label>${btn('line',id,`<span class="railStripe"></span>${train(id===601?3:2,c)}<span><b>${id===601?'副都心线':db.l[id].n}</b><small>${db.l[id].co.n}</small></span>${icon('chevron-right',16)}`,'stage','--lc:'+c)}</div>`).join('')}<div class="end"><label>元町·中华街</label></div></div>
 <p class="desctext">在涩谷，地下铁副都心线衔接东急东横线。在横滨，东横线又接入港未来线。列车终点、经停站随班次而变。</p>
 <div class="deepBtns">${jump(seibu?607:606,'看直通全程')+btn('metroView',0,icon('map',16)+' 东京地铁网','neutralBtn')}</div>
 ${src([[throughDoc,'五家运营方联合资料'],['https://www.tokyu.co.jp/history/pdf/tokyu100th_data_14_sotyoku.pdf','东急直通关系图'],[km,'共用区间说明']])}`
}
function chronology(){
 return `${header('从东京湾岸开始','从第一条客运铁路到地下铁，再到横穿列岛的高速干线。选择一个年份，进入对应地图。')}
 <div class="eraCards">
 ${btn('early',0,art(0)+'<div><small>1872</small><b>新桥至横滨</b><span>约 29 公里的起点</span></div>')+
 btn('firstMetro',0,art(1)+'<div><small>1927</small><b>上野至浅草</b><span>日本地下铁首段开通</span></div>')}
 </div><div class="yearList">${YEARS.map(y=>btn('year',y,`<b>${y===3000?'未来':y}</b><span>${stories[y]?.[0]||(y===2025?'全国客运路网':y===2026?'铁道动态选录':'新线与延伸计划')}</span>${icon('chevron-right',16)}`)).join('')}</div>
 ${src([[first,'日本铁路早期历史'],[history,'东京地下铁沿革'],[bulletHistory,'新干线里程变迁'],[JRtime,'JR 东日本资料集']])}`
}
export function explainer(tab=0,pick=0){
 return `<div class="topicTabs">${topics.map((t,i)=>btn('booktab',i,t,i===tab?'chosen':'')).join('')}</div><div class="scroll learn" data-topic="${tab}">${[kinds,companies,gauge,through,chronology][tab](pick)}</div>`;
}
export function references(){
 const national='https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-';
 return `<div class="scroll refBody"><div class="quick"><h3>第一次看日本铁路</h3>
 <div class="steps">${btn('home',0,'全国')+icon('chevron-right',15)+btn('region',2,'关东')+icon('chevron-right',15)+btn('pref',13,'东京都')+icon('chevron-right',15)+btn('line',410,'银座线')}</div></div>
 <div class="helpGrid">
 ${[['hand','拖动地图，滚轮或双指缩放。点指北针切换正北，点定位图标回到当前范围。'],['layers','点图例名称只看一类，再点一次恢复。右侧勾选框可叠加多类。'],['route','点线路查看站序，点车站查看换乘。巡游按站序演示。支线、缺失连接等路段会跳至下一站，与实车时刻无关。'],['history','拖动时间轴看路网变迁。点击年份打开年表，点历史图上的城市可放大地区，也能分屏对照。'],['search','按 / 搜索中文与日文名称，部分线路也支持字母站号。'],['bookmark','书签仅存在当前浏览器。分享链接保留地区、筛选、线路或年份。']].map(([i,t])=>`<div>${icon(i,19)}<p>${t}</p></div>`).join('')}
 </div><h3>范围与统计口径</h3>
 <p>主体为 2025 年 12 月 31 日的全国客运铁路、轨道与车站快照，不含纯货运线。另选 7 项 2026 年变动单独标示。年末以后可能已有其他开闭站、改名、停运等变化，出行前请核对运营方公告。</p>
 <p>以运营方和原线路名为一条记录，计 596 条。北陆新干线的两家 JR 分段计数。另有 12 条按乘车习惯重组的运行路径，不重复计数。9,046 个站组按原数据的同名、邻近规则合并。部分换乘需步行，异名站可能不在同组。</p>
 <p>地方按站点所属的都道府县归属，跨区线会在多地出现。三重列入近畿，冲绳列入九州，另有单独入口。线路图按主用途归类，地图配色为本站图例。单线使用部分通用线路色与示意色。标“约”的长度由地图线段测算，含分支，可能与营业里程不同。</p>
 <h3>来源与使用说明</h3>
 <p>本站为个人学习用的非商业图鉴。出典：国土交通省「国土数値情報」。本图鉴进行了投影、简化、重分类、翻译、站点合并与线路排序，独立制作，未获官方背书。</p>
 <div class="referenceLinks">
 ${a(national+'N02-2025.html','国土交通省 · 铁道 N02 2025')+a(national+'N03-2026.html','行政区域 N03 2026')+a('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+a(national+'N05-2025.html','铁道时系列 N05 2025')+a('https://nlftp.mlit.go.jp/ksj/other/agreement_02.html','历史资料使用条款')}</div>
 <p>历史图由「日本铁道图鉴」基于上述时系列资料和现状资料独立进行空间运算后绘制，原典包括 JTB 的日本铁路车站变迁资料。历史资料仅限非商业用途，不提供原数据库。橙色表示当年轨道在当前线路附近未找到匹配，不能直接当作废线清单。上述来源可能存在缺漏、位置和时间误差，不用于导航、测量或运营决策。</p>
 <p>海陆轮廓与水系使用 Natural Earth。地形由 Mapzen Terrain Tiles 高程计算，SRTM 与 GMTED2010 数据来自 USGS，ETOPO1 来自 NOAA。“街道与水系”默认关闭。启用后将向日本国土地理院请求当前区域的矢量图块。本站对道路和水系重新配色，离线时不显示在线细节。</p>
 <div class="referenceLinks">${a('https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth')+a('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','Mapzen / USGS')+a('https://maps.gsi.go.jp/development/ichiran.html','地理院タイル')+a('https://maps.gsi.go.jp/development/vt.html','国土地理院 Vector')}</div>
 <h3>线路与计划核对</h3>
 <div class="referenceLinks">${[[bulletHistory,'全国新干线里程'],[go,'银座线站序'],[km,'东京 Metro 营业里程'],[history,'地铁沿革'],[ginzacar,'车辆图鉴'],[split,'国铁分拆'],[throughDoc,'跨社直通'],[firstStation,'初代新桥站'],[widthDoc,'迷你新干线'],['https://www.jreast.co.jp/map/','JR 东日本路网'],['https://www.jreast.co.jp/press/2016/20160402.pdf','首都圈站号'],['https://www.kotsu.metro.tokyo.jp/subway/oedo/','都营大江户线'],['https://www.kotsu.metro.tokyo.jp/pickup_information/news/pdf/2017/tdn_p_20171116_h_01.pdf','都电站号'],['https://www.mlit.go.jp/statistics/details/content/001884572.pdf','在建铁路项目'],['https://www.jrtt.go.jp/project/hokkaidoprogresslist.html','北海道新干线'],['https://linear-chuo-shinkansen.jr-central.co.jp/plan/','中央新干线'],['https://www.tokyometro.jp/news/images_h/metroNews260428_36.pdf','东京 Metro 延伸'],['https://www.westjr.co.jp/railroad/project/project16/','浪速筋线']].map(x=>a(...x)).join('')}</div>
 <p class="fine">列车风景插画由 AI 生成，供场景示意。车站与路线图基于地理数据独立绘制。字体与图标使用 Inter、Lucide。${a('./assets/licenses.txt','开源许可')}</p>
 </div>`;
}
export {art};


export function early(){
 return `<div class="scroll early learn">${header('1872 年 10 月 14 日 · 新桥至横滨','日本第一条正式开业的客运铁路沿东京湾铺设。约 29 公里的路程，当时的蒸汽列车要走 53 分钟。')}
 ${art(0)}<div class="earlyLabels"><span>新桥<small>今汐留一带</small></span><span>品川</span><span>川崎</span><span>神奈川</span><span>横滨<small>今樱木町</small></span></div>
 <p class="fine">开业初期站序示意，间距未按比例绘制。鹤见站在正式开业后不久加入。</p>
 <p class="desctext">今天沿京滨东北线、根岸线，可以从新桥经品川、川崎、横滨到樱木町。试着在现在的地图上找到两个老站的所在地。</p>
 <div class="deepBtns">${jump(600,'沿今天的铁路走走')+btn('station',3417,'汐留站','neutralBtn')+btn('station',4093,'樱木町站','neutralBtn')}</div>
 <div class="deepBtns">${btn('book',4,icon('chevron-left',14)+' 铁道年表','textLink')}</div>
 ${src([['https://www.city.minato.tokyo.jp/kouhou/kuse/koho/columu/tetsudo/','港区 · 铁道开业 150 年'],[firstStation,'初代新桥站'],[first,'国土交通省 · 铁路起源']])}</div>`
}

