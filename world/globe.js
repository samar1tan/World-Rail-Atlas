import {A,S,DB,clamp,D} from './core.js'
const pi=Math.PI,deg=180/pi
export class Globe{
 constructor(){
  this.lon=52;this.lat=25;this.zoom=1
  this.c=document.createElement('canvas');this.ctx=this.c.getContext('2d')
 }
 viewport(frame){
  this.cx=frame.mx;this.cy=frame.my
  const r=Math.min(frame.w*.49,frame.h*.5)
  this.r=r*this.zoom
  this.sn=Math.sin(this.lat*D);this.cs=Math.cos(this.lat*D)
 }
 spin(lon,lat){
  this.lon=((lon+540)%360)-180
  this.lat=clamp(lat,-86,86)
 }
 coordinate=(x,y)=>{
  let dx=(x-this.lon)*D,b=y*D,cosB=Math.cos(b),sinB=Math.sin(b),z=cosB*Math.cos(dx)
  if(z*this.cs+sinB*this.sn<0)return null
  return [this.cx+this.r*cosB*Math.sin(dx),this.cy+this.r*(this.sn*z-this.cs*sinB)]
 }
 reverse(x,y){
  let a=(x-this.cx)/this.r,b=(this.cy-y)/this.r
  if(a*a+b*b>1)return null
  const z=Math.sqrt(1-a*a-b*b)
  return [(this.lon+Math.atan2(a,z*this.cs-b*this.sn)*deg+540)%360-180,Math.asin(z*this.sn+b*this.cs)*deg]
 }
 texture(map){
  const b=document.createElement('canvas'),w=2400,h=1200;b.width=w;b.height=h
  const c=b.getContext('2d')
  c.fillStyle='#98cfdc';c.fillRect(0,0,w,h)
  c.fillStyle='#c8e6ee';c.fillRect(0,0,w,h)
  const proj=([x,y])=>[(x+180)*w/360,(90-y)*h/180]
  const add=(p,ctx=c)=>{p.forEach((v,i)=>{const [x,y]=proj(v);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath()}
  const land=new Path2D()
  for(const co of DB.land.countries)for(const ob of co.parts)add(ob.p,land)
  c.strokeStyle='#a6d5e2';c.lineWidth=10;c.stroke(land);c.strokeStyle='#b3dce7';c.lineWidth=4;c.stroke(land)
  c.fillStyle='#f1f1dd';c.fill(land,'evenodd')
  const image=img=>{if(img?.naturalWidth)c.drawImage(img,0,h/36,w,h*17/18)}
  c.save();c.clip(land,'evenodd')
  if(A.settings.relief)image(map.images.vista)
  c.restore()
  c.lineWidth=1;c.strokeStyle='#aabeb5';c.stroke(land)
  c.beginPath()
  for(const o of DB.land.lakes)add(o.p)
  c.fillStyle='#c2e0e8';c.fill()
  if(S.year===2026&&A.settings.mesh){c.globalAlpha=.54;image(map.images.mesh0);c.globalAlpha=1}
  if(A.settings.ng)image(map.images.mesh1)
  if(A.settings.du)image(map.images.mesh2)
  c.beginPath()
  for(let i=0;i<w;i+=w/24){c.moveTo(i,0);c.lineTo(i,h)}
  for(let i=0;i<h;i+=h/12){c.moveTo(0,i);c.lineTo(w,i)}
  c.strokeStyle='#39768d29';c.stroke()
  this.src=new Uint32Array(c.getImageData(0,0,w,h).data.buffer);this.invalid=false;this.w=w;this.h=h
 }
 draw(ctx,map,moving){
  if(this.invalid||!this.src)this.texture(map)
  const {r,cx,cy,w,h,sn,cs,src}=this
  const dim=Math.max(245,Math.min(moving?580:1480,Math.round(2*r*(moving?.84:map.dpr))))
  if(this.c.width!==dim){this.c.width=dim;this.c.height=dim}
  const buf=this.ctx.createImageData(dim,dim),px=new Uint32Array(buf.data.buffer),d=2/dim,m=this.lon/360+.5
  let i=0
  for(let j=0;j<dim;j++){
   const b=1-(j+.5)*d,b2=1-b*b
   for(let k=0;k<dim;k++,i++){
    let a=(k+.5)*d-1,z2=b2-a*a
    if(z2<=0)continue
    const z=Math.sqrt(z2),lon=(1+m+Math.atan2(a,z*cs-b*sn)/(2*pi))%1,lat=.5-Math.asin(z*sn+b*cs)/pi
    px[i]=src[Math.min(h-1,(lat*h)|0)*w+((lon*w)|0)]
   }
  }
  this.ctx.putImageData(buf,0,0)
  ctx.save()
  const base=ctx.createRadialGradient(cx-r*.35,cy-r*.55,0,cx,cy,Math.max(map.width,map.height))
  base.addColorStop(0,'#ecf7fb');base.addColorStop(.7,'#aacfdc');base.addColorStop(1,'#8dbdce')
  ctx.fillStyle=base;ctx.fillRect(0,0,map.width,map.height)
  ctx.beginPath();ctx.arc(cx,cy,r+1.5,0,pi*2);ctx.fillStyle='#fff'
  ctx.shadowColor='#30566964';ctx.shadowOffsetY=17;ctx.shadowBlur=34;ctx.fill();ctx.restore()
  ctx.drawImage(this.c,cx-r,cy-r,r*2,r*2)
  const shade=ctx.createRadialGradient(cx-r*.2,cy-r*.36,r*.45,cx,cy,r*1.02)
  shade.addColorStop(0,'#f5fdff04');shade.addColorStop(.65,'#17466707');shade.addColorStop(.93,'#0b355733');shade.addColorStop(1,'#16476666')
  ctx.beginPath();ctx.arc(cx,cy,r,0,pi*2);ctx.fillStyle=shade;ctx.fill();ctx.strokeStyle='#ffffffaa';ctx.lineWidth=1.2;ctx.stroke()
 }
}
