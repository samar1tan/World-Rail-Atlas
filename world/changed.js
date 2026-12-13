// The dates describe individual openings. The map only shows their present-day counterparts.
const start='https://www.ccdi.gov.cn/toutiao/201912/t20191231_206899.html'
const december='https://www.wuhan.gov.cn/sy/whyw/202412/t20241226_2508322.shtml'
export const cnOpenings=[
 [1952,310,'成渝铁路','从成都到重庆，沿沱江、长江串起川渝两地。','https://wap.sasac.gov.cn/n2588025/n2649281/n10784966/c11587758/content.html'],
 [1996,29,'京九铁路','沿京九线南下，从南昌经赣州到深圳。','https://www.yantian.gov.cn/ytdayszxxw/lsjt/content/post_11735280.html'],
 [2006,718,'青藏铁路','格尔木至拉萨段开通，青藏铁路全线通车。',start],
 [2008,47,'京津城际','从北京南站出发，沿京津城际向东南抵达天津。',start],
 [2011,46,'京沪高铁','从北京南到上海虹桥，经过济南西和南京南。','https://www.gqb.gov.cn/news/2011/0624/23360.shtml'],
 [2012,40,'京广高铁','京广高铁全线贯通，沿线串起郑州、武汉与长沙。',december],
 [2014,76,'兰新高铁','从兰州西出发，越过祁连山，沿河西走廊向西。',december],
 [2015,312,'成渝高铁','再看一次成都与重庆。切回 1952 年，比较两条线路的走向。',december],
 [2019,53,'昌赣高铁','南昌、吉安和赣州接入同一条高速铁路。','https://wap.sasac.gov.cn/n2588025/n2588149/c13286025/content.html'],
 [2021,54,'赣深高铁','从赣州西经河源和惠州继续南下，通往深圳。','https://www.gdfao.gov.cn/cov/content/post_652089.html'],
 [2024,438,'沪苏湖高铁','从上海虹桥出发，经过苏州南，抵达湖州。',december],
 [2025,273,'广湛高铁','从广州通往湛江，沿线串起粤西多个城市。','https://www.nra.gov.cn/xwzx/xwxx/xwlb/202512/t20251222_350281.shtml']
]
// Browsing areas group railway records only. They have no administrative geometry.
export const areas={
 '东北':['黑龙江','吉林','辽宁'],
 '华北':['北京','天津','河北','山西','内蒙古'],
 '华东':['上海','江苏','浙江','安徽','福建','江西','山东'],
 '华中':['河南','湖北','湖南'],
 '华南':['广东','广西','海南','香港'],
 '西南':['重庆','四川','贵州','云南','西藏'],
 '西北':['陕西','甘肃','青海','宁夏','新疆']
}
export const areaForGroup=g=>Object.keys(areas).find(n=>areas[n].includes(g))
export const areaAnchors=['哈尔滨','北京西','上海虹桥','武汉','广州南','成都东','兰州西']
// Label placements relative to each station anchor, in CSS pixels.
export const offsets=[[30,-49],[-75,-45],[61,10],[-71,-27],[50,48],[-82,18],[-60,-47]]
export const countriesScene={CN:1,DE:0,CH:0,AT:0,IT:0,US:3,CA:3,AR:4,BR:4,MX:4,ZA:2,AU:5,NZ:5,GB:6,BE:7,NL:7,KR:8,FR:8,ES:8,ID:8,TW:8,HK:8,IN:1,TH:1,VN:1,MY:1,LA:1}

