import {english} from './world/language.js'
export const $=selector=>document.querySelector(selector);
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const fmt=n=>n.toLocaleString('en-US');
export const pad=n=>String(n).padStart(2,'0');
export const esc=s=>String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
export const point=(x,y)=>[x,y];
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const fetchData=async path=>{const r=await fetch('./data/'+path+'.json');if(!r.ok)throw new Error('数据未能载入');return r.json()};
export function decode(s){
 let i=0,x=0,y=0,pts=[];
 function get(){let n=0,q=0,c; do{c=s.charCodeAt(i++)-63;n|=(c&31)<<q;q+=5}while(c>=32);return n&1?~(n>>1):n>>1}
 while(i<s.length){x+=get();y+=get();pts.push([x/1e5,y/1e5])}return pts
}
export function bounds(ps){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
 for(let [x,y] of ps){if(x<l)l=x;if(y<t)t=y;if(x>r)r=x;if(y>b)b=y}
 return [l,t,r,b]
}
export const boxPoints=([l,t,r,b])=>[[l,t],[l,b],[r,t],[r,b]];
export const inside=([x,y],[a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d;
export const overlap=([l,t,r,b],[a,e,c,d])=>l<=c&&t<=d&&r>=a&&b>=e;
export const R=[
 ['北海道','HOKKAIDO',[1],[21.51920,6.98921],[0,3,1,403,12,13]],
 ['东北','TOHOKU',[2,3,4,5,6,7],[19.74909,12.31848],[16,598,599,22,257,258]],
 ['关东','KANTO',[13,14,12,11,8,9,10],[19.25242,17.02776],[410,596,83,428,456,199]],
 ['中部','CHUBU',[23,22,20,15,16,17,18,19,21],[16.72305,17.24241],[83,597,303,95,400,341]],
 ['近畿','KANSAI',[27,26,28,29,25,24,30],[13.99892,18.91953],[346,113,97,248,532,349]],
 ['中国地方','CHUGOKU',[34,33,35,31,32],[11.36631,18.41446],[97,121,122,101,107,395]],
 ['四国','SHIKOKU',[37,38,39,36],[11.77218,19.73874],[150,148,154,151,153]],
 ['九州','KYUSHU',[40,43,42,44,41,45,46,47],[8.69904,20.66210],[156,157,489,175,167,457]]
].map(([n,en,p,anchor,list],id)=>({id,n,en,p,pos:point(...anchor),list}));
export const PN='全国 北海道 青森县 岩手县 宫城县 秋田县 山形县 福岛县 茨城县 栃木县 群马县 埼玉县 千叶县 东京都 神奈川县 新潟县 富山县 石川县 福井县 山梨县 长野县 岐阜县 静冈县 爱知县 三重县 滋贺县 京都府 大阪府 兵库县 奈良县 和歌山县 鸟取县 岛根县 冈山县 广岛县 山口县 德岛县 香川县 爱媛县 高知县 福冈县 佐贺县 长崎县 熊本县 大分县 宫崎县 鹿儿岛县 冲绳县'.split(' ');
export const PJ='全国 北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split(' ');
export const regionOf=p=>R.find(g=>g.p.includes(p))?.id??-1;
export const pShort=p=>p===1?PN[p]:PN[p].slice(0,-1);
export const TYPES=['新干线','JR 在来线','私铁与地方铁路','地铁','路面电车','单轨及其他'];
export const TC=['#eb3d3b','#179562','#3375d5','#9252c8','#ec8a1e','#079dae'];
export const OC=['#68a638','#078c49','#ef8018','#126bc3','#02a6c1','#e73840','#8454b3','#267dae','#bc7053'];
export const OT=['JR北海道','JR东日本','JR东海','JR西日本','JR四国','JR九州','私铁 / 民营','公营铁路','第三部门'];
export const GROUPS=['JR 旅客公司','民营铁路','公营铁路','第三部门'];
export const cats=[
 ['高速铁路专线。北陆新干线分属两家 JR。','东京至新大阪',83],
 ['JR 在新干线以外的铁路，既有城市通勤线，也有地方铁路。','环行东京',596],
 ['这里汇集非 JR 的普通铁路，包括私铁、公营和第三部门线路。','东京至横滨',428],
 ['由地铁系统运营，部分区间也会走出隧道。','日本首条地铁',410],
 ['可以和汽车共用道路空间，也可以拥有独立路权。','东京樱花路面电车',422],
 ['包括跨座式与悬挂式单轨、导向交通、磁浮和登山缆车等。','冲绳都市单轨',457]
];
export const YEARS=[1950,1964,1975,1987,1997,2004,2011,2016,2022,2024,2025,2026,3000];
export const stories={
 1950:['新干线诞生之前','先看几条传统干线。1964 年起，红色的新干线网络从东京向外延伸。',0,3],
 1964:['第一条新干线','东京和新大阪之间出现了一条红线。它沿太平洋一侧穿过静冈、名古屋和京都。',-1,83],
 1975:['红线抵达九州','山阳新干线从冈山延至博多，跨过关门海峡，在新大阪与东海道新干线相接。',-1,97],
 1987:['国铁分成六家客运 JR','一条铁道可以跨过公司边界。切到今天的运营公司视图，看看本州上的三种 JR 颜色。',-1,597],
 1997:['向日本海一侧翻山','北陆新干线先从高崎通到长野。再往西的红线，要到 2015 和 2024 年才陆续接上。',3,15],
 2004:['从九州南端出发','九州新干线先开通新八代至鹿儿岛中央段。此时它与北面的博多之间还有缺口。',7,156],
 2011:['九州南北贯通','博多至新八代接通。看山阳新干线和九州新干线怎样在博多接上。',7,156],
 2016:['穿越津轻海峡','北海道新干线借青函隧道连接新青森与新函馆北斗。札幌还在更远的北方。',0,0],
 2022:['西九州的独立一段','武雄温泉到长崎的新干线开始运营。放大九州西部，看它与南北干线之间的空白。',7,157],
 2024:['沿北陆海岸到敦贺','从金泽向西经福井抵达敦贺。沿着同一条海岸线，还能找到几家地方铁路。',3,96]
};
const mlit='https://www.mlit.go.jp/statistics/details/content/001884572.pdf';
export const plans=[
 ['北海道新干线延伸','新函馆北斗','札幌','建设中','JR 北海道','预计 2038 财年末前后，仍有变数','经长万部、俱知安向札幌延伸，未来在新函馆北斗与已开通区间相接。',[[19.34717,8.84319],[19.33622,8.49257],[19.07479,8.08438],[19.64075,7.48156],[20.09550,7.04740],[20.39274,7.12490]],'https://www.jrtt.go.jp/project/hokkaido.html',[1]],
 ['中央新干线','品川','名古屋','建设中','JR 东海','开通时间待定','超导磁浮线路。经桥本附近、甲府盆地、饭田及中津川，穿越南阿尔卑斯山地。',[[19.34017,17.56901],[18.88240,17.69467],[17.95480,17.83937],[17.07627,18.03742],[16.65143,18.05389],[16.14430,18.39624],[15.83177,18.52054]],'https://linear-chuo-shinkansen.jr-central.co.jp/plan/',[13,14,19,22,20,21,23]],
 ['羽田机场联络线','东京货运站','羽田机场新站','建设中','JR 东日本','目标为 2031 财年','新建部分从东京货运站南下至机场。东山手路径将利用既有线连接东京站方向。',[[19.35973,17.61747],[19.36739,17.63781],[19.38067,17.65706],[19.38643,17.65476]],'https://recruit.jreast.co.jp/project/pj_haneda',[13]],
 ['有乐町线延伸','丰洲','住吉','建设中','东京Metro','目标为 2030 年代中期','沿东京东部南北向连接丰洲、东阳町与住吉，串起有乐町线、东西线和半藏门线。',[[19.40792,17.52343],[19.41732,17.51557],[19.43263,17.50172],[19.43677,17.48632],[19.43158,17.47755]],'https://www.tokyometro.jp/news/images_h/metroNews260428_36.pdf',[13]],
 ['南北线延伸','白金高轮','品川','建设中','东京Metro','目标为 2030 年代中期','南北线计划从白金高轮分出支线，向南接入品川铁路枢纽。',[[19.33778,17.55135],[19.33254,17.56436],[19.33682,17.56842],[19.34017,17.56901]],'https://www.tokyometro.jp/news/images_h/metroNews260428_36.pdf',[13]],
 ['浪速筋线','大阪','JR难波、新今宫','建设中','JR 西日本 / 南海电铁','目标为 2031 年春','从大阪站地下站台向南，在难波一带分别接入 JR 和南海电铁。',[[14.05573,19.01850],[14.04911,19.03487],[14.04668,19.04798],[14.04631,19.05644],[14.05133,19.06176],null,[14.04631,19.05644],[14.05377,19.06806],[14.05462,19.08269]],'https://www.westjr.co.jp/railroad/project/project16/',[27]],
 ['大阪单轨延伸','门真市','瓜生堂','建设中','大阪单轨','目标为 2033 财年','向南延伸，串联大阪东部多条由市中心放射出来的铁路。',[[14.17002,18.98632],[14.17458,19.01460],[14.17942,19.03440],[14.18431,19.06026],[14.18312,19.07954]],'https://www.pref.osaka.lg.jp/documents/125662/03_r8shuyouzigyou.pdf#page=7',[27]],
 ['北港科技港线后续区间','梦洲','新樱岛','尚未动工','大阪港交通系统','暂无开通日期','已运营的中央线抵达梦洲。这里展示的是从梦洲向舞洲、樱岛方向延伸的构想。',[[13.92406,19.06759],[13.93610,19.04816],[13.95428,19.05362],[13.97534,19.06299]],mlit,[27]],
 ['中央新干线西段','名古屋','大阪','规划阶段','JR 东海','线位尚未确定','未来目标是把磁浮线路延伸到大阪。图上仅连接两端，不表示选址、车站或实际线位。',[[15.83177,18.52054],[14.06327,19.01677]],'https://linear-chuo-shinkansen.jr-central.co.jp/plan/kaigyoprocess/',[23,27]]
].map(([n,a,b,status,op,date,desc,loc,url,prefs],id)=>({n,a,b,status,op,date,desc,pts:loc.map(z=>z?point(...z):null),url,prefs,id,color:id>=7?'#7850aa':'#e8492e'}));
export const important=[410,596,83,16,346,456,199,597,422,457,113,407,411,409,416,413,415,414,408,419,420,418,421,428,406,598,599,600,601,602,603,604,605,606,607,157,156,0,97,14,15,96,1,248,303,403,257,489,150,33,3,95,349,585,454,239,50,19,49,411,61,39,41];
export const lineMeta={
 0:['','#367fb0','2016'],14:['','#299761','1982'],15:['','#2764ac','1997'],16:['','#008767','1982'],83:['','#1960bf','1964'],96:['','#2268ad','2015'],97:['','#0b6caa','1972'],156:['','#cf3844','2004'],157:['','#d34240','2022'],
 19:['JC','#ed681a'],41:['JY','#7ab328'],113:['O','#dc343a'],199:['U','#0b9eb7'],346:['M','#df2132'],347:['T','#872986'],348:['Y','#1585bd'],349:['C','#119046'],350:['S','#df4a94'],351:['K','#94503c'],352:['N','#83b82e'],353:['I','#f29b16'],
 303:['H','#e8a509'],403:['N','#158465'],404:['T','#dd811e'],405:['H','#008acb'],406:['MO','#1073b6'],
 407:['Z','#865ca9','1978',16.8],408:['F','#ab5a32','2008',11.9],409:['H','#8b969e','1961',20.3],410:['G','#f59305','1927',14.2],411:['M','#e73237','1954',24.2],412:['Mb','#de3237','',3.2],413:['T','#039dbb','1964',30.8],414:['N','#00a999','1991',21.3],415:['Y','#c8a546','1974',28.3],416:['C','#00a477','1969',24],
 418:['S','#87b933'],419:['E','#bd3579'],420:['A','#ec6472'],421:['I','#1578ba'],422:['SA','#3b9a49'],423:['NT','#b764a1'],428:['TY','#dc3154'],430:['DT','#12a66d'],456:['EN','#1c8869'],457:['','#bd254d'],585:['TX','#1d3d80']
};
export const lineNotes={
 1:'2026 年 3 月，仁山站、二股站停用。这里保留 2025 年末的站序。',
 122:'2026 年 3 月 14 日，姬路和英贺保之间增设手柄山平和公园站。这里保留 2025 年末的站序。',
 189:'2026 年 9 月 20 日全线恢复运营，川村、东多良木两站更名。这里保留 2025 年末的站序。',
 203:'2026 年 3 月 14 日，王子保至武生之间增设しきぶ站。这里保留 2025 年末的站序。',
 497:'西黑崎站于 2026 年 7 月末废止。这里保留 2025 年末的站序。',
 10:'这是 2025 年末的记录。留萌线最后的深川至石狩沼田段已于 2026 年 3 月 31 日结束运营。',
 41:'登记区间从品川经新宿至田端。想看东京站和上野站，请切到环行列车。',
 410:'1927 年先通车的是浅草至上野段。1939 年，列车开始直通涩谷。今天的黄色 1000 系电车向初代车辆致意。',
 419:'列车从都厅前出发绕行市中心，经新宿再回到都厅前，之后开往光丘。站表按站名去重。',
 83:'1964 年开通。东京至新大阪的 17 座车站依次排列，不同车次的停靠站不同。',
 408:'登记区间始于小竹向原。开往和光市的列车还会借用有乐町线的轨道。',
 596:'30 个站围成一圈。列车依次借用东北线、山手线、东海道线的轨道，JY01 是东京站。',
 597:'从东京出发，经东北、上越新干线，在高崎进入北陆新干线。上越妙高以西由 JR 西日本运营。',
 598:'“小町”在盛冈离开东北新干线，沿田泽湖线、奥羽线驶向秋田。图中标出主要停靠站。',
 599:'“翼”从福岛转入改造后的奥羽线，沿米泽、山形方向前往新庄。图中标出主要停靠站。',
 600:'跨越东北线、东海道线和根岸线的城市通勤系统。列车停靠模式因时段而异。',
 601:'和光市至小竹向原借用有乐町线轨道，之后进入副都心线，经池袋、新宿三丁目到涩谷。',
 602:'乘车时称蓝线。按登记分为湘南台至关内的 1 号线和关内至蓟野的 3 号线。',
 603:'东京至大宫与东北新干线共线。上越新干线的登记区间始于大宫。',
 604:'名古屋的环行地铁，由 2 号线的一段与 4 号线组合而成。',
 605:'列车在御茶之水衔接中央线与总武线，横穿东京市中心。',
 606:'从森林公园出发，在和光市进入东京 Metro，经涩谷转入东急，再从横滨沿港未来线驶向海边。图中列出沿线车站。',
 607:'从饭能沿西武池袋线南下，经过练马，在小竹向原并入副都心线。经东急东横线与港未来线直达横滨港区。图中列出沿线车站。'
};
export const linkIds={0:[],428:[606,607],451:[606,607],440:[606],514:[607],517:[607],14:[603,597],15:[597,96],16:[598,599,597,603],19:[605],39:[598,599],41:[596],49:[596,600],50:[596,600],52:[600],61:[598],70:[605],96:[597,15],304:[604],307:[604],408:[601,606,607],415:[601],448:[602],449:[602]};
export const related={0:[16],16:[0],83:[97],97:[83,156],156:[97],411:[412],412:[411],410:[411,409,407]};
export const rank=id=>{const i=important.indexOf(id);return i<0?1000+id:i};
export const byRank=(a,b)=>rank(a.id)-rank(b.id);
export const clockFace=t=>t===3000?'规划':t+'';
export const db={};
export async function initDB(){
 const [d,svc]=await Promise.all(['atlas','services'].map(fetchData));
 db.s=d.s.map(([n,ja,x,y,p,city],id)=>({id,n,ja:ja||n,pos:[x/1e5,y/1e5],p,city,ls:[],services:[]}));
 db.o=d.o.map(([n,ja,code],id)=>({id,n,ja,group:id<6?id:code===3?7:code===5?8:6,ls:[]}));
 db.l=d.l.concat(svc).map(([n,ja,op,t,ss,count,km,roads,ps,v,parts,code,color],id)=>{
  const paths=roads.map(decode),st=ss.map(i=>db.s[i]),optr=db.o[op],meta=lineMeta[id]||[];
  const l={id,n,ja,op,t,st,count,km,paths,pts:decode(ps),v,parts,co:optr,open:meta[2],kmOfficial:meta[3],code:code||meta[0]||'',color:color||meta[1]||TC[t],box:bounds(paths.flat()),p:new Set(st.map(i=>i.p))};
  if(!parts)optr.ls.push(l);
  st.forEach(s=>s[parts?'services':'ls'].push(l));
  return l;
 });
 db.lines=db.l.filter(l=>!l.parts);
 db.s.forEach(s=>{s.ls.sort(byRank);s.services.sort(byRank)});
 db.o.forEach(o=>o.ls.sort(byRank));
 for(const s of db.s)s.walk=[];
 for(const [a,b] of [[3345,3340],[3359,3353],[3378,3402],[3369,3354],[3296,3287],[3179,3187],[3179,3177],[3150,3161]]){
  db.s[a].walk.push(db.s[b]);db.s[b].walk.push(db.s[a])
 }
 db.s[3402].n='虎之门之丘';
 db.l[596].open='1925'; db.l[601].kmOfficial=20.2;
 db.l[598].open='1997';db.l[599].open='1992';
}
export const stationCode=(l,i)=>{const x=l.id;
 if(x===600)return 'JK'+pad(47-i);
 if(x===605)return 'JB'+pad(i+1);
 if(x===419)return 'E'+pad(i===0?28:i>=28?i+1:i);
 if(x===410||x===596||x===601||[407,409,411,413,414,415,416,418,419,420,421,428,430,422,423,199,456,585].includes(x))
  return l.code+pad(i+1);
 if(x===408)return l.code+pad(i+6);
 if(x===412)return i===3?'M06':'Mb'+pad(i+3);
 if(x===346)return 'M'+(i+11);
 if(x===602)return 'B'+pad(i+1);
 return '';
};
export const badge=(l,i=0)=>l.code||['新','JR','私','地','电','轨'][l.t];
export const typeDetail=l=>l.parts?'运行路径':l.t===5?({13:'缆索铁路',14:'悬挂式单轨',15:'跨座式单轨',16:'导向轨道',22:'悬挂式单轨',23:'跨座式单轨',24:'导向交通',25:'磁悬浮'})[l.v]||TYPES[l.t]:TYPES[l.t];
export const shortCo=l=>l.id===597?'JR东日本 · JR西日本':l.id===606?'东武等 4 家':l.id===607?'西武等 4 家':l.co.n;
export const displayName=l=>english&&l.id===477?'Yamate Line':l.id===15?l.n+'（东段）':l.id===96?l.n+'（西段）':l.id===41?l.n+'（登记段）':l.n;
export const prefList=st=>st.p?[st.p]:st.r>=0?R[st.r].p:null;
export const areaTitle=st=>st.p?PN[st.p]:st.r>=0?R[st.r].n+(st.r===7?'与冲绳':st.r===2?'地区':''):'日本全境';
export const viewLines=(state,filtered=false)=>{
 const pp=prefList(state);
 return db.lines.filter(l=>(!pp||pp.some(p=>l.p.has(p)))&&(state.op<0||l.op===state.op||l.op===state.vs)&&(!filtered||state.filters.includes(state.mode?l.co.group:l.t)));
}
export const isMetro=s=>s.year===2025&&s.p===13&&s.op<0&&!s.mode&&s.filters.length===1&&s.filters[0]===3;
export const activeYear=st=>st.year===2025;
export const allSel=mode=>Array.from({length:mode?9:6},(_,i)=>i);
export function stats(ls,pp){
 let ss=new Set(),oo=new Set();
 for(const l of ls){oo.add(l.op);for(const s of l.st)if(!pp||pp.includes(s.p))ss.add(s.id)}
 return [ls.length,ss.size,oo.size]
}
export const strank=s=>s.ls.length+(s.ls.some(l=>l.t===0)?5:0)+(s.services.length*.2);
export const noteSources={10:'https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20260209_HP_AS_rumoiline.pdf',410:'https://www.tokyometro.jp/station/line_ginza/index.html',596:'https://media.jreast.co.jp/articles/1214',598:'https://www.jreast.co.jp/train/shinkan/e6.html',599:'https://www.jreast.co.jp/map/pdf/minamitohoku.pdf',606:'https://www.tokyu.co.jp/history/pdf/tokyu100th_data_14_sotyoku.pdf',607:'https://www.tokyu.co.jp/company/news/pdf/130115-1.pdf'};
