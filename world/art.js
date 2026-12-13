import {C,types,esc,clamp} from './core.js'
const scenes=['阿尔卑斯山谷的红色列车','穿过中国南方田野的动车组','东非草原上的客运列车','穿越美国西部峡谷的列车','安第斯山间的蓝色列车','澳大利亚红土内陆的列车','蒸汽时代的英国列车','穿过伦敦的地铁列车','跨过海湾的高速列车']
export function art(i=0,cl=''){
 let n=Math.floor(i/3)+1
 return `<div class="scene ${cl}" role="img" aria-label="${scenes[i]}" style="--art:url(./trip${n}.webp);--slice:${i%3}"><img alt="" src="./world/trip${n}.webp"></div>`
}
export function railCar(k=0,ink=types[k]?.[1]||'#2379bb',size=56){
 const windows=(a,y,n,w,h,g=2,fill='#253d52')=>Array.from({length:n},(_,i)=>`<rect x="${a+(w+g)*i}" y="${y}" width="${w}" height="${h}" rx="1.1" fill="${fill}"/>`).join('')
 const wheels=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#263e54"/><circle cx="${x}" cy="${y}" r="${r*.41}" fill="#b6c8d2"/>`
 let body=''
 if(k===0)body=`<path d="M0 9h44Q53 9 62 14L76 21Q81 24 74 26H0" fill="#f8fafc" stroke="#a6b7c1" stroke-width="1.3"/><path d="M0 22.8h63l14-.9-1.9 3.2H0zM0 10h39l-10 2H0" fill="${ink}"/><path fill="#263e54" d="M48 11Q57 12 66 17.6l-12-.2q-3-.2-6-6.4Z"/>${windows(2,14,5,6.5,4.7,2)}<path d="M4 20h38" stroke="${ink}" stroke-width="1.6"/>`
 if(k===1||k===3)body=`<path d="M0 10h49l6-2h10l5 2 6 11v6H0" fill="#e4edf2" stroke="#a4b7c3"/><path d="M0 11h48v10H0zM47 10l8-2h10l5 2 6 11v6H47Z" fill="${ink}"/>${windows(2,13,5,6.7,5.3,2,'#e6f2f8')}<path fill="#233a4e" d="M54 11h14l3.9 7H54Z"/><path stroke="${ink}" stroke-width="2.3" d="M0 24h49"/><path stroke="#fff" stroke-width="1.6" d="M49 22h25"/><path fill="#fff0a4" d="M70 20h4v2h-4z"/><path d="M23 8l9-5h6l-5 5M26 3h14" stroke="#647987" stroke-width="1.3" fill="none"/>`
 if(k===2)body=`<path d="M0 9h65q7 0 8 7v10H0" fill="${ink}"/><path d="M0 21h73" stroke="#f7d793" stroke-width="1.75"/>${windows(3,13,5,7,5,3,'#ffe8ae')}<rect x="59" y="12" width="9" height="7" rx="1" fill="#303a56"/><path d="M50 9v17" stroke="#fff8"/><path fill="#eaba57" d="M60 .8a5 5 0 1 0 8 5 6 6 0 0 1-8-5"/>`
 if(k===4)body=`<path d="M1 10h61l11 9v7H1Z" fill="${ink}"/><path fill="#fff3d7" d="M0 11h62l8 8H0Z"/>${windows(4,12,6,6,5.8,3)}<path fill="#20384d" d="M58 12h4l5 5H58Z"/><path d="M0 23h73" stroke="#fff" stroke-width="1.5"/><path d="M0 9h64l-3-2H0z" fill="#465869"/><path d="M11 7l6-4 7 4M13 3h10" stroke="#47576a" fill="none" stroke-width="1.35"/>`
 if(k===5)body=`<path fill="${ink}" d="M0 10h18v16H0zM23 7h19v19H23z"/><path fill="#273c4a" d="M20 6h23v3H20zM41 15h26q4 1 4 6v4H41zM61 8h7l-1 8h-5zM59 6h11v3H59zM48 11h7v5h-7z"/><path fill="${ink}" d="M18 23h55l3 4H18z"/><circle cx="69" cy="18" r="2.2" fill="#ffe296"/>${windows(26,11,2,5,6,2,'#f7ecd1')}${wheels(36,24,5.6)}${wheels(49,24,5.6)}${wheels(61,25,4.5)}<path stroke="#e9c164" stroke-width="1.9" d="M35 25h26"/><path d="M58 5q-12 2-15-2L38 1q15-2 20 4Z" fill="#9aafba"/>`
 if(k===6)body=`<path d="M0 9h66q7 0 7 7v10H0" fill="${ink}"/><path fill="#42526a" d="M0 9h70l-5-3H0z"/><path d="M0 11h68M0 21.5h73M0 24.5h72" stroke="#ffda81" stroke-width="1.35"/>${windows(2,13,7,6.7,6.5,3,'#f7ebc9')}`
 return `<svg class="railcar" width="${size}" height="${Math.round(size*.42)}" viewBox="0 0 80 32" aria-hidden="true"><path stroke="#8a9eaa" d="M0 30h80"/><path fill="#324b5f" d="M0 24h61v3H0z"/>${wheels(9,27,3)}${wheels(16,27,3)}${wheels(46,27,3)}${wheels(53,27,3)}${body}</svg>`
}
export function gaugeFigure(mm,ink='#236abc',width=280){
 const half=mm*.055
 const rails=[143-half,143+half]
 const how=rails.map((x,i)=>`<g transform="translate(${x},0)"><path d="M-7 51h14v5h-4v9h6v4H-9v-4h6v-9h-4z" fill="#324e65"/><rect x="-7" y="24" width="14" height="26" rx="3" fill="${ink}"/><rect x="${i?-10:6}" y="34" width="4" height="20" rx="1" fill="${ink}"/><path d="M0 72v18" stroke="#8697a8" stroke-dasharray="2 2"/></g>`).join('')
 return `<svg viewBox="0 0 286 104" style="width:100%;max-width:${width}px" role="img" aria-label="轨距 ${mm} 毫米"><rect x="18" y="68" width="250" height="8" rx="2" fill="#c2ad8f"/><rect x="${123-half}" y="32" width="${2*half+40}" height="6" rx="2" fill="#697f94"/><path d="M30 9h226l-11 12H41Z" fill="${ink}"/><path d="M36 23h214" stroke="#577182" stroke-width="2"/>${how}<path d="M${143-half} 91h${half*2}M${143-half} 87v8M${143+half} 87v8" stroke="${ink}" stroke-width="1.75"/><rect x="98" y="82" width="90" height="20" fill="#fff" rx="6"/><text x="143" y="97" fill="${ink}" text-anchor="middle" font-size="15" font-weight="730">${mm.toLocaleString('en-US')} mm</text></svg>`
}
