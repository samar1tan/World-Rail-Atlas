import {decodeTile} from './tiles.js';
const cache=new Map();
let scheduled=0,pending=0;
function renderTile(buf){
 const layers=decodeTile(buf),canvas=document.createElement('canvas');
 canvas.width=canvas.height=640;const ctx=canvas.getContext('2d');
 ctx.lineCap='round';ctx.lineJoin='round';
 for (const name of ['road','boundary','waterarea','river','waterline']) {
  const l=layers[name];if(!l)continue;
  for(let i=0;i<l.length;i++){
   const f=l.feature(i),p=f.properties,sz=640/f.extent;
   ctx.beginPath();
   for(const ring of f.loadGeometry()){
    for(let j=0;j<ring.length;j++)ctx[j===0?'moveTo':'lineTo'](ring[j].x*sz,ring[j].y*sz);
    if(f.type===3)ctx.closePath();
   }
   if(f.type===3){ctx.fillStyle='#c3dfed';ctx.fill('evenodd');continue}
   const road=name==='road',limit=name==='boundary';
   ctx.lineWidth=road?(p.roadWidth>14||p.rnkWidth===1?3:p.rdCtg===1?2.4:1.5):limit?1.35:1.55;
   ctx.strokeStyle=road?(p.rdCtg===1?'#dcd8c8':'#dce0db'):limit?'#c8ccbe':'#b8d9e8';
   if(limit)ctx.setLineDash([5,5]);ctx.stroke();if(limit)ctx.setLineDash([]);
  }
 }
 return canvas
}
async function get(k,redraw){
 pending++;
 const entry={img:null};cache.set(k,entry);
 try{
  const r=await fetch('https://cyberjapandata.gsi.go.jp/xyz/experimental_bvmap/'+k+'.pbf',{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
  if(!r.ok)return;
  entry.img=renderTile(await r.arrayBuffer())
 }catch{}finally{
  pending--;if(cache.size>80)cache.delete(cache.keys().next().value);
  clearTimeout(scheduled);scheduled=setTimeout(redraw,80)
 }
}
export function drawCity(ctx,q,box,redraw,busy){
 if(q<580)return;
 const zoom=Math.max(9,Math.min(14,Math.round(Math.log2(q*360/398))));
 const w=360/2**zoom;
 const l=Math.floor((box[0]+180)/w),u=Math.floor((box[1]+180)/w),r=Math.floor((box[2]+180)/w),d=Math.floor((box[3]+180)/w);
 ctx.save();ctx.globalAlpha=Math.max(.15,Math.min(.95,(q-500)/950));
 for(let y=u;y<=d;y++)for(let x=l;x<=r;x++){
  const k=zoom+'/'+x+'/'+y;
  const v=cache.get(k);
  if(v?.img)ctx.drawImage(v.img,x*w-180,y*w-180,w+.22/q,w+.22/q);
  else if(!v&&!busy&&pending<5)get(k,redraw);
 }
 ctx.restore()
}
