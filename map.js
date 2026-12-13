import {translate,english} from './world/language.js'
import {$,db,PN,R,TC,OC,point,clamp,boxPoints,decode,inside,overlap,regionOf,latitude,bounds,dist,fetchData,viewLines,prefList,strank,stationCode,plans,displayName,esc,activeYear,shortCo,isMetro} from './data.js';
import {icon} from './icons.js';
import {changes,updateGeometry} from './years.js';
import {paired,pairColor} from './operators.js';
import {initJourneys,routeColor} from './journey.js';
import {drawCity} from './city.js';
const rad=Math.PI/180;
const font='Inter, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const cities=[
 ['东京',139.767,35.681,13,1],['大阪',135.497,34.702,27,1],['札幌',141.351,43.068,1,1],
 ['福冈',130.42,33.59,40,1],['仙台',140.882,38.26,4,1],['名古屋',136.881,35.171,23,1],
 ['广岛',132.476,34.398,34,1],['新潟',139.06,37.91,15,2],['青森',140.734,40.829,2,2],
 ['鹿儿岛',130.54,31.583,46,2],['金泽',136.65,36.578,17,2],['京都',135.758,34.986,26,2],
 ['函馆',140.726,41.774,1,2],['长崎',129.87,32.754,42,3],['长野',138.188,36.644,20,3],['松山',132.752,33.841,38,3],
 ['横滨',139.623,35.465,14,3],['高松',134.046,34.351,37,3],['旭川',142.358,43.763,1,2],
 ['熊本',130.688,32.79,43,3],['冈山',133.92,34.666,33,3],['神户',135.178,34.68,28,3],
 ['静冈',138.389,34.972,22,3],['那霸',127.68,26.216,47,2],['盛冈',141.137,39.7,3,3],['秋田',140.128,39.717,5,3],
 ['带广',143.203,42.917,1,3],['钏路',144.382,42.99,1,3],['稚内',141.675,45.416,1,3],
 ['水户',140.477,36.371,8,3],['宇都宫',139.899,36.559,9,3],['高崎',139.012,36.322,10,3],
 ['埼玉',139.63,35.907,11,3],['千叶',140.108,35.613,12,3],['富山',137.21,36.7,16,3],
 ['甲府',138.569,35.667,19,3],['福井',136.223,36.061,18,3],['大分',131.607,33.23,44,3],
 ['宫崎',131.431,31.915,45,3],['姬路',134.69,34.827,28,3],['下关',130.924,33.95,35,3],
 ['松本',137.965,36.23,20,3],['松江',133.064,35.465,32,3],['鸟取',134.226,35.493,31,3],
 ['山形',140.327,38.248,6,3],['福岛',140.46,37.755,7,3],['佐贺',130.298,33.265,41,3],
 ['奈良',135.818,34.681,29,3],['岐阜',136.757,35.409,21,3],['德岛',134.551,34.074,36,3],
 ['高知',133.544,33.567,39,3],['和歌山',135.191,34.232,30,3],['津',136.511,34.733,24,3],['大津',135.864,35.003,25,3]
].map(([name,lon,lat,p,tier])=>({name,pt:point(lon,lat),p,tier}));
const prefPins=[[0,0],[142.55,43.5],[140.7,40.78],[141.26,39.82],[140.95,38.44],[140.38,39.83],[140.25,38.51],[140.25,37.45],[140.33,36.28],[139.83,36.71],[138.99,36.58],[139.34,36.03],[140.22,35.50],[139.51,35.68],[139.32,35.38],[138.97,37.55],[137.19,36.59],[136.8,36.74],[136.24,35.91],[138.62,35.56],[138.11,36.26],[137.02,35.9],[138.3,35.03],[137.07,35.06],[136.46,34.58],[136.14,35.21],[135.48,35.22],[135.47,34.64],[134.82,35.04],[135.9,34.32],[135.39,33.92],[133.96,35.42],[132.61,35.05],[133.82,34.95],[132.63,34.56],[131.58,34.17],[134.27,33.97],[134,34.25],[132.82,33.81],[133.55,33.49],[130.72,33.56],[130.119,33.34],[129.85,32.94],[130.793,32.66],[131.45,33.25],[131.32,32.10],[130.55,31.61],[127.75,26.25]].map(z=>point(...z));
const imgFrom=(src,fn)=>{const img=new Image();img.onload=fn;img.src=src;return img};
function pathOf(parts,close=false){
 const p=new Path2D();
 for(let pts of parts){
  if(!pts?.length)continue;
  let next=true;
  for(const z of pts){if(!z){next=true;continue}p[next?'moveTo':'lineTo'](...z);next=false}
  if(close)p.closePath();
 }
 return p
}
function landPaths([pref,world,lakes,rivers]){
 let jp=new Path2D();
 const groups=pref.map(ps=>{const path=pathOf(ps.map(decode),true);jp.addPath(path);return path});
 return {jp,groups,world:pathOf(world.map(decode),true),lakes:pathOf(lakes.map(decode),true),rivers:pathOf(rivers.map(decode))}
}
function nearest(p,paths,tol){
 let best=tol;
 for(let a of paths){
  for(let k=1;k<a.length;k++){
   const s=a[k-1],e=a[k];if(!s||!e)continue;
   const u=p[0],v=p[1];if(u<Math.min(s[0],e[0])-best||u>Math.max(s[0],e[0])+best||v<Math.min(s[1],e[1])-best||v>Math.max(s[1],e[1])+best)continue;
   let dx=e[0]-s[0],dy=e[1]-s[1],t=clamp(((u-s[0])*dx+(v-s[1])*dy)/(dx*dx+dy*dy||1),0,1);
   let d=Math.hypot(u-s[0]-t*dx,v-s[1]-t*dy);if(d<best)best=d
  }
 }
 return best
}
const onimg=i=>i?.complete&&i?.naturalWidth>0;
const rotate=([x,y],r)=>[x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)];
function stroke(ctx,p,c,w,d=[]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(d);ctx.stroke(p)}
function fill(ctx,p,c){ctx.fillStyle=c;ctx.fill(p)}
function disk(ctx,x,y,r,c,edge,width=1.5){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill();if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}}
export class RailMap{
 constructor(state,action){
  this.s=state;this.act=action;this.el=$('#canvas');this.g=this.el.getContext('2d',{alpha:false});
  this.markers=$('#pins');this.hint=$('#hint');this.raf=0;this.terrainOn=true;this.labelsOn=true;this.streetsOn=false;this.forceNorth=false;this.fx=-1;this.hLine=-1;this.hRegion=-1;this.hPref=0;this.hStation=-1;this.showRegions=true;
  this.eraMaps={};this.land=landPaths(db.land);
  this.render=()=>{if(this.raf)return;this.raf=requestAnimationFrame(()=>{this.raf=0;this.draw()})};
  this.relief=imgFrom('./assets/relief.webp',this.render);this.detail=null;
  db.l.forEach(l=>{l.path=pathOf(l.paths)});
  plans.forEach(p=>{p.path=pathOf([p.pts])});
  this.cityStations=db.s.slice().sort((a,b)=>strank(b)-strank(a));
  this.national=db.s.filter(s=>s.p!==47).map(s=>s.pos);
  this.scale=30;this.center=point(137,37);this.angle=0;
  this.bind();this.resize(true);
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe($('#geo'));
  this.fineInit=()=>{if(this.fineStarted)return;this.fineStarted=true;
   this.detail=imgFrom('./assets/terrain.webp',this.render);
   fetchData('tracks').then(tr=>{tr.forEach((p,i)=>{db.l[i].fine=p.map(decode);db.l[i].dpath=pathOf(db.l[i].fine)});this.render()}).catch(()=>{});
   fetchData('islands').then(d=>{this.landHi=landPaths(d);this.render()}).catch(()=>{});
  };
  if(this.scale>220)this.fineInit()
 }
 resize(force){
  const w=this.el.clientWidth,h=this.el.clientHeight,d=Math.min(window.devicePixelRatio||1,2.5);
  if(!force&&w===this.w&&h===this.h&&d===this.dpr)return;
  this.w=w;this.h=h;this.dpr=d;this.el.width=Math.round(w*d);this.el.height=Math.round(h*d);
  if(w&&h)this.fit(true);
 }
 get mobile(){return this.w<=760}
 space(){
  const side=$('#side'),hh=this.h,s=this.s,small=this.mobile;
  let left=small||s.collapsed?0:side.offsetWidth+parseFloat(getComputedStyle(side).left||'0')+10;
  let top=small?(s.r>=0||s.op>=0||s.line>=0?54:8):s.r>=0||s.line>=0?54:8;
  let right=small?12:48,bottom=small?(s.collapsed?112:Math.min(207,hh*.34)):110;
  if(s.focus){left=0;top=0;bottom=30;right=30}
  const w=this.w-left-right,h=Math.max(118,hh-top-bottom);
  this.spaceBox={x:left,y:top,w,h};this.origin=[left+w/2,top+h/2];
  return this.spaceBox
 }
 pix([x,y]){
  x=(x-this.center[0])*this.scale;y=(y-this.center[1])*this.scale;
  return [this.origin[0]+x*this.cs-y*this.sn,this.origin[1]+y*this.cs+x*this.sn]
 }
 unpix([x,y]){
  x=(x-this.origin[0])/this.scale;y=(y-this.origin[1])/this.scale;
  return [this.center[0]+x*this.cs+y*this.sn,this.center[1]+y*this.cs-x*this.sn]
 }
 updateCamera(){this.cs=Math.cos(this.angle);this.sn=Math.sin(this.angle)}
 calcFit(){
  const s=this.s,f=this.space(),pp=prefList(s),small=this.mobile;
  const angle=this.forceNorth?0:clamp((f.w/f.h-.88)*29,0,23)*rad;
  let ps=this.national,r=angle,xPad=small?30:49,yPad=small?30:37,limit=5900,shiftY=0;
  if(s.year===2026&&s.event>=0){
   initJourneys(this);
   ps=updateGeometry(changes[s.event]).pts;r=0;limit=small?12100:18400;xPad=small?62:115;yPad=small?86:97;
  }else if(s.year===3000&&s.project>=0){
   ps=plans[s.project].pts.filter(Boolean);r=0;limit=9200;xPad=small?48:90;yPad=small?52:78;
  }else if(s.line>=0&&activeYear(s)){
   const line=db.l[s.line];initJourneys(this);ps=s.pastGinza?line.pts.slice(15):line.paths.flat();r=0;xPad=small?46:84;yPad=small?54:76;limit=13800;
  }else if(s.station>=0&&activeYear(s)){
   ps=[db.s[s.station].pos];r=0;limit=small?5100:8700;shiftY=small?58:60;
  }else if(s.op>=0&&activeYear(s)){
   ps=viewLines(s).flatMap(l=>l.pts);r=0;xPad=small?32:65;yPad=small?44:65;
  }else if(pp){
   ps=db.s.filter(t=>pp.includes(t.p)&&(s.p||t.p!==47)).map(t=>t.pos);r=0;xPad=small?26:60;yPad=small?40:54;
   if(s.p===13)ps=ps.filter(([x])=>x>(small?139.49:139.22));
   if(isMetro(s))ps=viewLines(s,true).flatMap(l=>l.pts);
   if(s.p===47)ps.push(point(127.774,26.295));
  }else if(s.year===3000){r=angle}
  if(s.year<2025)limit=small?145:225;
  if(!ps.length)ps=this.national;
  let [l,t,u,b]=bounds(ps.map(p=>rotate(p,r)));
  const sc=clamp(Math.min(Math.max(100,f.w-2*xPad)/(u-l||.002),Math.max(115,f.h-2*yPad)/(b-t||.002)),5,limit);
  const c=rotate([(l+u)/2,(t+b)/2+shiftY/sc],-r);
  return {sc,c,r}
 }
 fit(instant=false){
  const t=this.calcFit();this.atFit=true;
  if(this.s.line<0&&this.s.op<0&&this.s.r<0&&this.s.p===0&&this.s.station<0&&this.s.project<0&&this.s.event<0)this.natScale=t.sc;
  this.move(t,instant);
 }
 move({c,sc,r=0},instant=false){
  this.stop();const t=performance.now(),a=this.center.slice(),k=this.scale,b=this.angle;
  const len=Math.abs(Math.log(sc/k));
  const dur=instant||matchMedia('(prefers-reduced-motion: reduce)').matches?0:clamp(340+len*70,350,820);
  const step=now=>{
   const p=dur?clamp((now-t)/dur,0,1):1,v=p<.5?4*p**3:1-(-2*p+2)**3/2;
   let w=sc/k>1?1-(1-v)**Math.min(4,1+len*.75):v**Math.min(4,1+len*.7);
   this.center=[a[0]+(c[0]-a[0])*w,a[1]+(c[1]-a[1])*w];
   this.scale=k*(sc/k)**v;this.angle=b+(r-b)*v;this.updateCamera();
   this.moving=p<1;
   if(p<1)this.motion=requestAnimationFrame(step);else this.motion=0;
   this.render()
  };
  this.hideHint();step(t)
 }
 stop(){if(this.motion)cancelAnimationFrame(this.motion);this.motion=0;this.moving=false}
 centerAt(pt,k=this.scale,dy=0){
  this.atFit=false;this.move({c:[pt[0],pt[1]+dy/k],sc:k,r:0})
 }
 zoomAt(k,p){
  this.stop();this.atFit=false;this.hideHint();
  let base=this.unpix(p);
  const max=this.s.year<2025?Math.max(190,this.w/6):66000;
  this.scale=clamp(k,Math.max(7,Math.min(this.w/42,this.h/30)),max);
  if(this.angle){this.angle*=clamp((155-this.scale)/100,0,1);this.updateCamera()}
  let end=this.unpix(p);
  this.center=[this.center[0]+base[0]-end[0],this.center[1]+base[1]-end[1]];
  this.busy();this.render()
 }
 busy(){
  this.userBusy=true;clearTimeout(this.endBusy);
  this.endBusy=setTimeout(()=>{this.userBusy=false;this.render()},140)
 }
 bind(){
  const c=this.el,xy=e=>{const b=c.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  const touches=new Map();
  let anchor,initial,pinch,dragged,startedAt;
  const mid=()=>{const [a,b]=Array.from(touches.values());return [(a[0]+b[0])/2,(a[1]+b[1])/2]};
  c.addEventListener('wheel',e=>{
   e.preventDefault();let dy=e.deltaY*(e.deltaMode?20:1);
   this.zoomAt(this.scale*Math.exp(-clamp(dy*(e.ctrlKey?.012:.0026),-.55,.55)),xy(e));
  },{passive:false});
  c.addEventListener('dblclick',e=>{e.preventDefault();this.zoomAt(this.scale*1.85,xy(e))});
  c.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   this.stop();this.hideHint();c.setPointerCapture(e.pointerId);
   touches.set(e.pointerId,xy(e));
   if(touches.size===1){initial=xy(e);anchor=this.unpix(initial);dragged=false;startedAt=performance.now()}
   else if(touches.size===2){pinch=dist(...touches.values());anchor=this.unpix(mid());dragged=true}
   c.classList.add('grabbing')
  });
  c.addEventListener('pointermove',e=>{
   const p=xy(e);
   if(!touches.has(e.pointerId)){if(e.pointerType!=='touch'&&!this.moving)this.hover(p);return}
   touches.set(e.pointerId,p);
   if(!dragged&&dist(initial,p)<4)return;
   this.atFit=false;dragged=true;this.busy();
   if(touches.size===2){let d=dist(...touches.values());this.zoomAt(this.scale*d/Math.max(1,pinch),mid());pinch=d}
   const z=this.unpix(touches.size===2?mid():p);
   this.center=[clamp(this.center[0]+anchor[0]-z[0],120,153),clamp(this.center[1]+anchor[1]-z[1],-54,-23)];
   this.render()
  });
  const up=e=>{
   if(!touches.has(e.pointerId))return;
   touches.delete(e.pointerId);
   if(!touches.size){
    c.classList.remove('grabbing');
    if(e.type==='pointerup'&&!dragged&&performance.now()-startedAt<800)this.clickAt(xy(e),e.pointerType==='touch');
    this.render();
   }else{anchor=this.unpix(touches.values().next().value)}
  };
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('pointerleave',()=>this.hideHint());
  c.addEventListener('keydown',e=>{
   const dirs={ArrowLeft:[-86,0],ArrowRight:[86,0],ArrowDown:[0,86],ArrowUp:[0,-86]};
   if(dirs[e.key]){
    e.preventDefault();this.center=this.unpix(this.origin.map((v,i)=>v+dirs[e.key][i]));this.render();
   }else if(['+','=','-','_'].includes(e.key)){e.preventDefault();this.zoomAt(this.scale*(e.key==='-'||e.key==='_'?.65:1.55),this.origin)}
  });
 }
 geoTransform(){
  let g=this.g,k=this.scale;
  g.translate(...this.origin);g.rotate(this.angle);g.scale(k,k);g.translate(-this.center[0],-this.center[1]);g.lineJoin='round';g.lineCap='round'
 }
 draw(){
  if(!this.w||!this.h)return;
  const g=this.g,s=this.s,k=this.scale,w=this.w,h=this.h;
  this.updateCamera();
  this.viewport=bounds([[0,0],[w,0],[w,h],[0,h]].map(x=>this.unpix(x)));
  this.interacting=this.moving||this.userBusy;
  if(k>200&&!this.interacting&&!this.fineStarted)this.fineInit?.();
  this.visible=[];this.hitPoints=[];this.boxes=[];
  g.setTransform(this.dpr,0,0,this.dpr,0,0);
  const ocean=g.createLinearGradient(0,0,w*.7,h);
  ocean.addColorStop(0,'#d5eaf4');ocean.addColorStop(.6,'#cce5f2');ocean.addColorStop(1,'#c3e0ef');g.fillStyle=ocean;g.fillRect(0,0,w,h);
  this.drawLand();
  this.drawPins();
  this.waterWords();
  if(s.year<2025)this.drawEra();
  else if(s.year===3000){this.tracks(true);this.projects()}
  else if(s.year===2026){this.tracks(true);this.updates()}
  else this.tracks(false);
  if(k<425&&this.labelsOn)this.drawCities();
  if(s.year===2025)this.stations();
  this.renderScale();
  const compass=$('#needle');if(compass)compass.style.transform=`rotate(${this.angle/rad}deg)`;
  $('#gsi').hidden=!(k>=580&&this.streetsOn);
  $('#mini').hidden=!(s.r===-1&&s.p===0&&k<(this.natScale||52)*1.32&&s.line<0&&s.op<0&&s.project<0&&!s.focus&&s.year===2025&&this.showRegions);
  if(typeof this.post==='function')this.post();
 }
 drawLand(){
  const g=this.g,k=this.scale,s=this.s,{world,jp,groups,lakes,rivers}=k>220&&this.landHi&&(!this.interacting||k>1400)?this.landHi:this.land;
  g.save();this.geoTransform();
  let [a,b,c,d]=this.viewport;
  if(k<400){
   const grid=new Path2D(),step=k<68?5:k<155?2:1;
   for(let i=Math.floor(a/step)*step;i<=c;i+=step){grid.moveTo(i,b);grid.lineTo(i,d)}
   for(let j=Math.floor(latitude(d)/step)*step;j<=latitude(b);j+=step){let y=point(130,j)[1];grid.moveTo(a,y);grid.lineTo(c,y)}
   stroke(g,grid,'rgba(76,128,162,.11)',.85/k);
   fill(g,world,'#e5ece9');stroke(g,world,'#b8d4d8',.85/k);
  }
  if(k<350&&!this.interacting){
   stroke(g,jp,'rgba(238,251,255,.24)',18/k);
   stroke(g,jp,'rgba(242,252,255,.4)',9/k);
  }
  fill(g,jp,'#f8f9ed');
  if(this.terrainOn){
   g.save();g.clip(jp);
   let im=onimg(this.detail)?this.detail:this.relief;
   g.globalAlpha=clamp(1.2-k/2800,.23,1);
   if(onimg(im))g.drawImage(im,125.15625,-53.4375,25.3125,28.125);
   g.restore();
  }
  if(k>110)stroke(g,rivers,'#aed7e7',clamp(k*.001,1,3)/k);
  fill(g,lakes,'#c0dfef');
  stroke(g,jp,'#a0b9b7',.76/k);
  if(k>=580&&this.streetsOn)drawCity(g,k,this.viewport,this.render,this.interacting);
  if(s.r>=0&&s.line<0&&s.station<0&&s.op<0&&s.year===2025){
   const group=prefList(s);
   groups.forEach((p,i)=>{if(!group.includes(i+1))fill(g,p,'rgba(239,244,244,.55)')});
   if(!s.p||k<900)for(let p of group)stroke(g,groups[p-1],s.p?'rgba(82,114,141,.72)':'rgba(90,133,140,.58)',1.4/k,[4/k,3/k])
  }
  let over=this.hPref?[this.hPref]:R[this.hRegion]?.p||[];
  for(let j of over){
   fill(g,groups[j-1],'rgba(250,100,70,.122)');stroke(g,groups[j-1],'#dc6751',1.5/k)
  }
  g.restore()
 }
 waterWords(){
  const g=this.g,k=this.scale;if(!this.labelsOn||k>150)return;
  const list=[['日  本  海',134.1,39.58],['太  平  洋',144.98,37.25],['鄂 霍 次 克 海',146.5,46.1],['东  海',126.05,31.48]];
  for(let [n,x,y] of list){
   const [u,v]=this.pix(point(x,y));if(!this.inFrame(u,v,53)||u>this.w-124||v>this.h-130||u<this.spaceBox.x+52||this.boxes.some(b=>overlap(b,[u-48,v-12,u+48,v+12])))continue;
   g.save();g.font=`500 ${this.mobile?12:15}px ${font}`;g.fillStyle='rgba(48,108,142,.53)';g.textAlign='center';g.textBaseline='middle';g.letterSpacing=this.mobile?'2px':'5px';
   g.fillText(translate(n),u,v);g.restore()
  }
 }
 inFrame(x,y,pad=0){return x>=pad&&x<=this.w-pad&&y>=pad&&y<=this.h-pad}
 tracks(muted,asEra=false){
  const g=this.g,s=this.s,k=this.scale,line=db.l[s.line];
  let all=db.lines.filter(l=>overlap(l.box,this.viewport));
  const eligible=asEra||muted?null:new Set(viewLines(s,true).map(l=>l.id));
  const visible=eligible?all.filter(l=>eligible.has(l.id)):all;
  let halo=line||s.station>=0||s.op>=0||muted;
  const gray=muted||line?all:all.filter(l=>!eligible?.has(l.id));
  const detail=l=>k>430&&l.dpath?l.dpath:l.path;
  const col=l=>paired(s)&&!asEra?pairColor(s,l.op):s.mode&&!asEra?OC[l.co.group]:isMetro(s)&&!asEra?l.color:TC[l.t];
  const size=l=>{
   if(k<85)return l.t===0?(this.mobile?2.95:3.85):l.t===1?1.65:l.t===2?1.4:1.5;
   let z=clamp(Math.log2(k/65)*.5,0,3);
   return l.t===0?3.5+z:l.t===1?1.65+z*.78:1.5+z*.82;
  };
  g.save();this.geoTransform();
  if(muted||line||s.op>=0||s.r>=0||s.station>=0){
   for(let l of gray)stroke(g,detail(l),muted?'rgba(109,141,152,.45)':line?'rgba(93,117,137,.27)':'rgba(125,149,159,.34)',(k>500?1.6:1.05)/k);
  }
  if(muted){g.restore();return}
  const stm=db.s[s.station];
  let byStation=(l)=>!stm||stm.ls.includes(l);
  if(!line){
   visible.sort((a,b)=>Number(byStation(a))-Number(byStation(b))||((a.t===0)-(b.t===0))||(a.t-b.t));
   for(const l of visible){
    if(!byStation(l))stroke(g,detail(l),'rgba(105,130,145,.25)',1.5/k);
    else if(k>70||s.op>=0)stroke(g,detail(l),'rgba(255,255,255,.86)',(size(l)+1.55)/k);
   }
   for(const l of visible){
    if(!byStation(l))continue;
    const shink=l.t===0,op=!!(s.mode&&!asEra);
    const t=col(l),ww=size(l)+(s.filters.length===1&&!shink?.8:0);
    if(shink)stroke(g,detail(l),'#fffdf9',(ww+1.55)/k);
    g.globalAlpha=k<70&&!shink?(l.t===1?.94:.84):.98;
    stroke(g,detail(l),t,(ww+(s.op>=0?.8:0))/k);g.globalAlpha=1;
    if(shink&&op)stroke(g,detail(l),'#ffffff',1.05/k,[2.4/k,5.5/k]);
   }
   this.visible=visible.filter(byStation)
  }
  let hover=db.l[this.hLine];
  if(hover&&!line&&!asEra&&s.year===2025){
   stroke(g,detail(hover),'white',8/k);stroke(g,detail(hover),col(hover),5/k)
  }
  if(line){
   stroke(g,detail(line),'rgba(255,255,255,.92)',10/k);
   stroke(g,detail(line),line.color,6.3/k);
   if(line.sections)for(const {path,c} of line.sections)stroke(g,path,c,6.5/k);
   if(line.id===410&&s.pastGinza){
    stroke(g,detail(line),'rgba(255,255,255,.8)',7/k);
    let pts=(line.fine||line.paths)[0];
    let start=0,dx=1e6;pts.forEach((p,i)=>{const d=dist(p,line.pts[15]);if(d<dx){dx=d;start=i}});
    stroke(g,pathOf([dist(pts[0],line.pts[18])<dist(pts.at(-1),line.pts[18])?pts.slice(0,start+1):pts.slice(start)]),line.color,6.5/k)
   }
   this.visible=[line];
  }
  g.restore()
 }
 drawEra(){
  const {year:y,compare}=this.s,g=this.g,k=this.scale;
  const f=this.spaceBox;let split=f.x+this.s.split*f.w;
  const bar=$('#splitter');bar.style.left=split+'px';
  if(compare){bar.setAttribute('aria-valuenow',Math.round(this.s.split*100));bar.classList.toggle('leftmost',split<f.x+61);bar.classList.toggle('rightmost',split>this.w-64)}
  if(compare){
   g.save();g.beginPath();g.rect(split,0,this.w,this.h);g.clip();
   this.tracks(false,true);g.restore();
  }
  g.save();
  if(compare){g.beginPath();g.rect(0,0,split,this.h);g.clip()}
  const key=y+'b';
  if(!this.eraMaps[key])this.eraMaps[key]=imgFrom('./history/'+key+'.webp',this.render);
  if(!this.eraMaps[y])this.eraMaps[y]=imgFrom('./history/'+y+'.webp',this.render);
  let im=k<68&&onimg(this.eraMaps[y])?this.eraMaps[y]:onimg(this.eraMaps[key])?this.eraMaps[key]:this.eraMaps[y];
  this.geoTransform();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  if(onimg(im))g.drawImage(im,126.5,-52,21,25);g.restore();
  this.visible=[]
 }
 updates(){
  const s=this.s,g=this.g,k=this.scale;
  g.save();g.textAlign='center';g.textBaseline='middle';g.lineCap='round';g.lineJoin='round';
  if(s.event<0){
   const taken=[];
   for(const p of changes){
    const [x,y]=this.pix(db.s[p.stations[0]].pos);
    if(!this.inFrame(x,y,-12))continue;
    let u=x,v=y;
    for(let z=0;z<12&&taken.some(q=>dist([u,v],q)<32);z++){
     const rad=z*Math.PI/3;u=x+Math.cos(rad)*(34+Math.floor(z/6)*25);v=y+Math.sin(rad)*(34+Math.floor(z/6)*25)
    }
    if(u!==x||v!==y){
     g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=1.6;g.strokeStyle=p.color;g.stroke();disk(g,x,y,3,p.color)
    }
    taken.push([u,v]);this.boxes.push([u-15,v-15,u+15,v+15]);disk(g,u,v,13,p.color,'white',2.5);
    g.font='710 13px Inter,sans-serif';g.fillStyle='#fff';g.fillText(String(p.id+1),u,v+.45);
    this.hitPoints.push({x:u,y:v,r:18,act:'change',id:p.id,label:p.n,sub:'2026.'+p.date,color:p.color})
   }
  }else{
   const p=changes[s.event],{path}=updateGeometry(p);
   g.save();this.geoTransform();
   if(![3,4,6].includes(p.id))stroke(g,db.l[p.lid].dpath||db.l[p.lid].path,'#7590a1',3.8/k);
   stroke(g,path,'white',9/k);stroke(g,path,p.color,5.7/k,p.id===4?[7/k,5/k]:[]);g.restore();
   p.stations.forEach((id,i)=>{
    const z=db.s[id],[x,y]=this.pix(z.pos);
    const still=(p.id===4&&i===0)||(p.id===5&&i===1);
    const c=still?'#557287':p.color;
    disk(g,x,y,6.5,'white',c,3);
    const rect=this.place(z.n,x,y,14,'#1d344b',p.id===4?i%2:i%2+2,true,12);
    this.hitPoints.push({x,y,r:12,act:'station',id,box:rect,label:z.n,sub:'2025 年末的车站',color:c})
   })
  }
  g.restore()
 }
 projects(){
  const g=this.g,k=this.scale,s=this.s;g.save();this.geoTransform();
  for(const p of plans){
   if(s.project>=0&&s.project!==p.id)continue;
   stroke(g,p.path,'#ffffff',7/k);stroke(g,p.path,p.color,4.3/k,[8/k,6/k]);
  }
  g.restore();
  let groups={};
  for(let p of plans){
   if(s.project>=0&&s.project!==p.id)continue;
   const x=p.pts[0],a=this.pix(x);
   let bucket=Object.values(groups).find(t=>dist(t.xy,a)<44);
   if(!bucket)bucket=groups[p.id]={xy:a,ps:[]};
   bucket.ps.push(p);
  }
  g.save();g.textAlign='center';g.textBaseline='middle';
  if(s.project<0){
   for(let {xy:[x,y],ps} of Object.values(groups)){
    const color=ps[0].color;
    this.boxes.push([x-14,y-14,x+14,y+14]);disk(g,x,y,12,color,'white',2.5);
    g.fillStyle='white';g.font='700 13px Inter,sans-serif';g.fillText(ps.length>1?ps.length:'+',x,y);
    this.hitPoints.push({x,y,r:19,act:ps.length>1?'groupPlan':'plan',id:ps[0].id,label:ps.length>1?ps.length+' 项工程':ps[0].n,color})
   }
  }else{
   const p=plans[s.project],ends=p.pts.includes(null)?[0,4,8]:[0,p.pts.length-1];
   [p.a,...p.b.split('、')].forEach((n,j)=>{
    const [x,y]=this.pix(p.pts[ends[j]]);disk(g,x,y,6,'#fff',p.color,3);
    this.place(n,x,y,15,'#24384a',j===0?2:3,true);
   });
  }
  g.restore()
 }
 stations(){
  const g=this.g,k=this.scale,s=this.s,selected=db.l[s.line];
  const stop=s.station;let pinned=db.s[stop];const compareOps=paired(s),both=z=>compareOps&&z.ls.some(l=>l.op===s.op)&&z.ls.some(l=>l.op===s.vs);
  if(!selected&&k<305&&!pinned&&!compareOps)return;
  const entries=[];
  if(selected){
   const ids=selected.st.map((z,i)=>i).filter(i=>!s.pastGinza||i>=15);
   ids.sort((i,j)=>((j===0||j===selected.st.length-1)?300:strank(selected.st[j]))-((i===0||i===selected.st.length-1)?300:strank(selected.st[i])));
   for(const i of ids)entries.push([selected.st[i],selected.pts[i],i]);
  }else{
   const allow=new Set(this.visible.flatMap(l=>l.st.map(z=>z.id)));
   const visible=this.cityStations.filter(z=>inside(z.pos,this.viewport)&&allow.has(z.id));
   if(compareOps)visible.sort((a,b)=>Number(both(b))-Number(both(a)));
   for(const z of visible){
    if(compareOps&&!both(z)&&k<850)continue;
    if(!both(z)&&z.id!==stop&&strank(z)<(k<650?3:k<1250?2:k<2100?1.52:0))continue;
    entries.push([z,z.pos,-1])
   }
  }
  g.save();g.setLineDash([]);g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
  const occupied=[],labels=[],ct=entries.length,ww=selected?clamp(300/ct,2.7,5.25):clamp(k/1500,2.1,4.5);
  for(const [z,pt,i] of entries){
   const [x,y]=this.pix(pt);if(!this.inFrame(x,y,-10))continue;
   const interchange=z.ls.length>1,chosen=z.id===stop||this.hStation===z.id;
   let color=selected?routeColor(selected,i):'#304962';
   const r=chosen?7:ww+(interchange?.85:0);
   
   if(chosen)disk(g,x,y,r+7,color+'32');
   if(both(z)&&!chosen){
    disk(g,x,y,4.7,'white',pairColor(s,s.op),2);
    disk(g,x,y,2.35,pairColor(s,s.vs))
   }else if(!selected&&k<1000&&!chosen)disk(g,x,y,r,'#fff','#476573',1.3);
   else disk(g,x,y,r,chosen?color:'#fff',chosen?'#fff':color,chosen?3:selected?2.7:1.55);
   const hit={x,y,r:selected?Math.min(14,ww+7):8,act:'station',id:z.id,label:z.n,color,sub:selected?stationCode(selected,i):z.ls.slice(0,3).map(x=>x.n).join(' · ')};
   this.hitPoints.push(hit);if(chosen)labels.unshift([z,x,y,i,chosen]);else labels.push([z,x,y,i,chosen]);
  }
  for(const [z,x,y,i,chosen] of labels){
   if(!this.labelsOn&&!chosen)continue;
   if(!selected&&!chosen){
    if(!both(z)&&k<2100&&strank(z)<(k<630?4:k<1100?3:1.75))continue;
    const sx=clamp(123000/k,51,132),sy=clamp(68000/k,27,64);
    if(occupied.some(([a,b])=>Math.abs(x-a)<sx&&Math.abs(y-b)<sy))continue;
    occupied.push([x,y]);
   }
   const size=chosen?15:selected?(this.mobile?12:ct>60?13:14):k>3000?14:13;
   const fav=selected?.id===410?[1,3,3,3,2,0,2,3,0,0,0,0,0,0,1,2,2,3,0][i]:selected?.id===596?(i<9||i>25?0:1):Math.abs(i)%2;
   const rectangle=this.place(z.n,x,y,size,chosen?'#101f30':selected?'#182f43':'#455b6c',fav,chosen,selected?11:7);if(rectangle){const target=this.hitPoints.find(h=>h.act==='station'&&h.id===z.id);if(target)target.box=rectangle}
  }
  g.restore()
 }
 place(text,x,y,sz,clr,primary=0,must=false,gap=9){
  text=translate(text);
  const g=this.g;g.font=`${must?750:630} ${sz}px ${font}`;
  const w=g.measureText(text).width,h=sz+4;
  const coords=[[x+gap+w/2,y],[x-gap-w/2,y],[x,y-gap-h/2],[x,y+gap+h/2],[x+w/2+5,y-gap-h*.43],[x-w/2-5,y+gap+h*.43],[x+w/2+5,y+gap+h*.43],[x-w/2-5,y-gap-h*.43]];
  for(const i of [primary,...(primary<2?[1-primary,2,3]:[0,1,primary===2?3:2]),4,5,6,7]){
   const [u,v]=coords[i],box=[u-w/2-3,v-h/2-1,u+w/2+3,v+h/2+1];
   if(!(must&&i===primary)&&(this.boxes.some(b=>overlap(b,box))||box[0]<1||box[2]>this.w-2||v<2||v>this.h))continue;
   g.lineWidth=3.65;g.strokeStyle='rgba(255,255,255,.98)';g.strokeText(text,u,v);g.fillStyle=clr;g.fillText(text,u,v);
   this.boxes.push(box);
   return box;
  }
 }
 drawCities(){
  const k=this.scale,g=this.g,s=this.s;
  if(s.line>=0||s.station>=0||s.project>=0||s.event>=0)return;
  g.save();g.setLineDash([]);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(let {name,pt,p,tier} of cities){
   if((tier===3&&k<76)||(tier===2&&k<32))continue;
   const [x,y]=this.pix(pt);if(!this.inFrame(x,y,10))continue;
   if(s.r>=0&&!s.p&&s.year===2025&&R[s.r].p.includes(p)&&k<380)continue;
   if(this.boxes.some(b=>inside([x,y],b)))continue;
   const size=(tier===1?14:12)+(k>70?1:0)-(this.mobile?1:0);
   const side=({'东京':0,'札幌':1,'福冈':1,'大阪':3,'广岛':1,'名古屋':3,'新潟':1,'金泽':1,'鹿儿岛':0,'青森':1,'仙台':0,'函馆':1,'京都':2})[name]??0;
   const b=this.place(name,x,y,size,'#20394c',side,false,7);
   if(!b)continue;
   disk(g,x,y,tier===1?3.6:2.65,'#243d54','#fff',1.5);
   if(s.year<2025)this.hitPoints.push({x,y,box:b,r:7,act:'historicArea',id:regionOf(p),label:R[regionOf(p)].n,sub:s.year+' 年区域路网'});
   if(s.year===2025)this.hitPoints.push({x,y,box:b,r:6,act:'pref',id:p,label:PN[p],sub:'查看地区路网'})
  }
  g.restore()
 }
 renderScale(){
  const xKm=111.32*Math.cos(latitude(this.center[1])*rad)/this.scale;
  let km=[.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000].filter(q=>q/xKm<100).at(-1)||.05;
  const el=$('#scale');
  el.style.width=km/xKm+'px';el.textContent=km>=1?km+' km':Math.round(km*1000)+' m'
 }

 drawPins(){
  const s=this.s,k=this.scale,reg=s.r,sm=this.mobile,{x:lx,y:ty,w,h}=this.spaceBox;
  const all=reg===-1&&!s.p&&k<Math.max(this.natScale||0,33)*2.65;
  const local=reg>=0&&!s.p&&k<520;
  let html='',links='';
  const obstacles=this.boxes;
  if(sm){
   obstacles.push([this.w-126,54,this.w-3,100],[this.w-55,4,this.w,53]);
   if(all&&s.year===2025&&this.showRegions&&s.line<0&&s.op<0&&!s.focus){
    const short=this.h<=620;
    obstacles.push([this.w-91,this.h-(short?260:300),this.w,this.h-(short?200:235)])
   }
  }
  if((all||local)&&s.year===2025&&s.line<0&&s.station<0&&s.op<0&&this.showRegions&&!s.focus){
   let data=all?R.map(r=>[r.pos,r.n,r.id,r.en]):R[reg].p.map(j=>[prefPins[j],PN[j],j,'']);
   const off=sm?[[-47,-48],[43,-15],[53,19],[-42,-68],[52,47],[-39,-55],[12,78],[-12,49]]:[[-82,-66],[97,3],[90,32],[-38,-96],[26,75],[-26,-80],[14,72],[-78,12]];
   for(const [pos,name,id,en] of data){
    let [x,y]=this.pix(pos);
    let [dx,dy]=all?off[id]:[0,0];
    if(!all&&reg===7&&id===47){x=lx+w*.23;y=ty+h*.88}
    if(!all&&reg===2){
     let adjust={13:[-12,6],11:[-15,-10],14:[-27,18],12:[18,16],8:[16,0],9:[0,-12],10:[-18,-10]};
     [dx,dy]=adjust[id]||[0,0]
    }
    if(!all&&reg===4){[dx,dy]=({27:[-10,2],28:[-14,-10],29:[23,14],24:[24,0],25:[22,-8],26:[-6,-3],30:[-4,13]})[id]||[0,0]}
    if(x<lx-25||y<ty-14||x>lx+w+28||y>ty+h+30)continue;
    let bw=sm?Math.ceil(name.length*13.8+32):Math.ceil(name.length*16.5+46),bh=sm?32:39;
    if(english){
     const ctx=this.g;
     ctx.save();ctx.font='700 '+(sm?'13':'16')+'px Inter,sans-serif';
     bw=Math.ceil(ctx.measureText(translate(name)).width)+(sm?39:54);
     ctx.restore();
    }
    if(sm&&all&&id===0&&this.h<740)dx=-76;
    if(sm&&all&&id===5)dx=-12;
    if(!all&&reg===1){[dx,dy]=({3:[21,0],4:[21,3],5:[-16,-3],6:[-22,4],7:[6,10]})[id]||[0,0]}
    if(this.w<1050&&!sm&&all){dx*=.81;dy*=.85;if(id===4)dx+=31;if(id===6)dx-=9}
    const left=lx+4+bw/2,right=lx+w-bw/2+5,top=ty+bh/2+6,bot=ty+h-bh/2-(sm?13:3);
    let u=clamp(x+dx,left,right),v=clamp(y+dy,top,bot);
    const rect=(a,b)=>[a-bw/2-2,b-bh/2-1.5,a+bw/2+2,b+bh/2+1.5];
    let box=rect(u,v);
    if(obstacles.some(t=>overlap(t,box))){
     let best=1e9,place;
     const xs=[u,left,right],ys=[v,top,bot];
     for(const [a,b,c,d] of obstacles){
      for(const x1 of [a-bw/2-4,c+bw/2+4])if(x1>=left&&x1<=right)xs.push(x1);
      for(const y1 of [b-bh/2-4,d+bh/2+4])if(y1>=top&&y1<=bot)ys.push(y1)
     }
     for(const x1 of xs)for(const y1 of ys){
      const score=(x1-u)**2+1.05*(y1-v)**2;
      if(score>=best)continue;
      const r=rect(x1,y1);
      if(obstacles.some(b=>overlap(b,r)))continue;
      best=score;place=[x1,y1,r]
     }
     if(place)[u,v,box]=place
    }
    this.boxes.push(box);
    const focused=all?this.hRegion===id:this.hPref===id;
    if(Math.hypot(u-x,v-y)>31&&(all||id!==47)){
     links+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${u.toFixed(1)} ${v.toFixed(1)}" stroke="${focused?'#e03a35':'#576c7b'}" stroke-width="1.15"/><circle cx="${x}" cy="${y}" r="3" stroke="white" stroke-width="1.5" fill="${focused?'#e03a35':'#334960'}"/>`
    }
    const act=all?'region':'pref';
    html+=`<button class="pin" data-act="${act}" data-id="${id}" title="${all?name+' · '+en:PN[id]}" style="left:${u.toFixed(2)}px;top:${v.toFixed(2)}px;${this.interacting?'pointer-events:none':''}">${name}${icon('chevron-right',15)}</button>`;
   }
  }
  if(this.lastHTML!==html){this.markers.innerHTML=html;this.lastHTML=html}
  if(this.lastLink!==links){$('#leads').innerHTML=links;this.lastLink=links}
 }
 lookup(p,touch){
  const s=this.s,k=this.scale,world=this.unpix(p);
  let pt,md=Infinity;
  for(let z of this.hitPoints){
   const d=dist(p,[z.x,z.y]);
   if((d<z.r+(touch?7:1)||(z.box&&inside(p,z.box)))&&d<md){md=d;pt=z}
  }
  if(pt)return pt;
  if(s.year===3000){
   for(let plan of plans){
    if(s.project>=0&&s.project!==plan.id)continue;
    const th=(touch?15:7)/k;if(nearest(world,[plan.pts],th)<th)return {act:'plan',id:plan.id,label:plan.n,sub:plan.status,color:plan.color}
   }
  }
  if(s.year!==2025||s.line>=0)return null;
  let hits=[];
  const th=(touch?12:6)/k;
  if(k>48||s.op>=0||s.filters.length===1){
   for(const l of this.visible){
    const [x,y,r,b]=l.box;if(!inside(world,[x-th,y-th,r+th,b+th]))continue;
    const d=nearest(world,k>430&&l.fine?l.fine:l.paths,th);
    if(d<th)hits.push({d,l})
   }
  }
  hits.sort((a,b)=>a.d-b.d);
  if(hits.length){
   const l=hits[0].l;
   return {act:'line',id:l.id,label:displayName(l),sub:shortCo(l)+(hits.length>1?' · 附近 '+hits.length+' 条':''),
    color:paired(s)?pairColor(s,l.op):s.mode?OC[l.co.group]:isMetro(s)?l.color:TC[l.t],hits:hits.map(i=>i.l)}
  }
  if(s.op>=0||s.station>=0)return null;
  const groups=(k>220&&this.landHi||this.land).groups;
  for(let i=0;i<groups.length;i++)if(this.g.isPointInPath(groups[i],world[0]*this.dpr,world[1]*this.dpr)){
   let j=i+1,r=regionOf(j);
   if(s.r===-1&&k<95)return {act:'region',id:r,label:R[r].n,sub:'查看区域路网'};
   if(s.p!==j)return {act:'pref',id:j,label:PN[j],sub:'查看铁路与车站'}
  }
  return null
 }
 clickAt(p,touch){
  const hit=this.lookup(p,touch);
  this.hideHint();
  if(hit){
   if(hit.act==='line'&&hit.hits?.length>1)return this.act('cross',hit.hits.map(l=>l.id),p);
   this.act(hit.act,hit.id,p)
  }else if(this.s.station>=0)this.act('closeStop');
  else this.act('blank')
 }
 hover(p){
  let hit=this.lookup(p,false);
  if(!hit){this.hideHint();return}
  this.el.style.cursor='pointer';
  let key=hit.act+hit.id;
  if(this.hoverKey!==key){
   this.hoverKey=key;
   this.hLine=hit.act==='line'?hit.id:-1;this.hRegion=hit.act==='region'?hit.id:-1;
   this.hStation=hit.act==='station'?hit.id:-1;this.hPref=hit.act==='pref'?hit.id:0;
   this.hint.innerHTML=`<strong>${hit.color?`<i style="background:${hit.color}"></i>`:''}${esc(hit.label)}</strong>${hit.sub?`<small>${esc(hit.sub)}</small>`:''}`;
   this.hint.hidden=false;this.render()
  }
  const z=this.hint;
  z.style.left=Math.min(p[0]+14,this.w-z.offsetWidth-6)+'px';
  z.style.top=Math.max(6,p[1]-z.offsetHeight-12)+'px';
 }
 hideHint(){
  if(!this.hoverKey)return;
  this.hoverKey='';this.el.style.cursor='';this.hint.hidden=true;
  this.hLine=this.hStation=this.hRegion=-1;this.hPref=0;this.render()
 }
}

