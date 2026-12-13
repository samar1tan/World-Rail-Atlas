import {TC} from './data.js';
const body='#f4f7f9',ink='#223850';
export function train(type=0,col=TC[type],cls=''){
 const t=type,c=col;
 const tire=(x,y=30)=>`<g fill="${ink}"><circle cx="${x}" cy="${y}" r="3.5"/><circle cx="${x+11}" cy="${y}" r="3.5"/><rect x="${x}" y="${y-2}" width="11" height="3"/></g>`;
 const w=(x,y,a,h,co=ink,rx=1.1)=>`<rect x="${x}" y="${y}" width="${a}" height="${h}" fill="${co}" rx="${rx}"/>`;
 const win=(x,y,width,h)=>w(x,y,width,h)+`<path fill="#62768a" d="M${x+.7} ${y+.35}h${width-1.3}l-${width-1.3} ${h-.85}Z"/>`;
 const pant=(x=28)=>`<path d="M${x} 8l7-4-5-2m-5 0h12" stroke="${ink}" stroke-width="1.55" stroke-linejoin="round" fill="none"/>`;
 const shell=(d,cl=body)=>`<path d="${d}" stroke="#233950" stroke-linejoin="round" stroke-width="1.4" fill="${cl}"/>`;
 let inner;
 if(t===0)inner=`${tire(45)}${shell('M5 29Q2 29 3 26Q5 22 19 18L33 11Q37 9 42 9H71Q73 9 73 11V29Z')}<path d="M9 28h64v-4H28Z" fill="${c}"/><path fill="${ink}" d="M20 18q8-4 14-6h7l-6 6z"/><path fill="#657e91" d="M27 17l8-4h2l-5 4Z"/>${w(13,22,7,1.8,'#f3ac1e')}${w(44,11,7,16,'#b9cad2',1.4)}${w(45,12,5,15,body,1)}${win(46,14,3,5)}${[53,58,63,68].map(x=>win(x,14,3,5)).join('')}${w(28,22,45,1.2,c)}`;
 else if(t===4)inner=`${tire(19)}${tire(46)}${pant(32)}${shell('M11 12Q11 8 17 8H61Q67 8 67 13L66 28Q66 30 64 30H14Q11 30 11 26Z','#fff6dc')}${w(11,20,55.5,8.5,c,1)}${w(12,9,54,2,c)}${win(13,12,9,8)}${[26,32,39,46,53,60].map(x=>win(x,12,5,7.5)).join('')}${w(25,11,7,18,'#fff5cf',0)}${win(26,12,5,8)}${w(52,11,7,18,'#fff5cf',0)}${win(53,12,5,8)}<circle cx="16" cy="25" r="2" fill="#fffbdf"/>${w(12,29,13,2,ink)}`;
 else if(t===5)inner=`${w(5,29,66,4,'#70869a')}${w(13,26,12,4,ink)}${w(51,26,12,4,ink)}${shell('M6 22L10 12Q12 7 18 7H67Q71 7 71 12V25H9Q5 25 6 22Z')}<path fill="${ink}" d="M8 19l4-8q1-2 5-2h4l-3 10z"/>${w(7,20.5,64,3,c)}${w(22,10,47,8,c)}${[23,31,39,47,55,63].map(x=>win(x,11,6,6)).join('')}`;
 else {
  const rounded=t===3;
  const d=rounded?'M7 17Q7 7 16 7H65Q71 7 71 13V29H10Q7 29 7 25Z':t===2?'M5 24L9 12Q10 8 16 8H68Q71 8 71 11V29H9Q4 29 5 24Z':'M7 14Q7 8 12 8H67Q71 8 71 12V29H10Q7 29 7 25Z';
  inner=`${tire(16)}${tire(48)}${t===1?pant(41):w(29,5,18,3,'#657689')}${shell(d,t===2?'#f8fafe':'#dee6ec')}
  ${w(8,20,63,4.5,c,0)}${w(9,9,61,2,c,0)}
  ${rounded?`<path fill="${c}" d="M7.5 17Q7.5 7.5 16 7.5H23V28.4H10Q7.5 28.4 7.5 24Z"/>`:''}
  ${t===2?`<path fill="${ink}" d="M7 20l3-8h10l-2 8z"/>`:win(9.2,11.5,11,8)}${[26,34,43,51,61].map(x=>win(x,12,7,7)).join('')}
  ${w(26,24.5,7,3.8,'#f7fbfc',0)}${w(51,24.5,7,3.8,'#f7fbfc',0)}
  <path d="M25 11v18m8-18v18m17-18v18m8-18v18" fill="none" stroke="#6a7e90" stroke-width=".85"/>
  ${w(9,22,3,1.7,'#fffcd4')+w(17,22,3,1.7,'#fffcd4')+w(10,27,12,2.2,ink)}`;
 }
 return `<svg aria-hidden="true" class="train ${cls}" viewBox="0 0 76 36" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
export function cover(id=-1){
 return id<0?'<div class="cover"><img src="./assets/fuji.webp" alt="富士山下的新干线插画"></div>':`<div class="cover regionart" aria-hidden="true"><img src="./assets/regions.webp" alt="" style="left:${id%2?-101:-1}%;top:${-1-Math.floor(id/2)*101}%"></div>`
}
export function vignette(i){return `<div class="vignette">${cover(i)}</div>`}
export function metroRound(code='G',color='#f59305',compact=''){
 return `<span class="roundel ${compact}" style="--lc:${color}">${code}</span>`
}
export function sample(c){return `<span class="sample" style="--lc:${c}"></span>`}

