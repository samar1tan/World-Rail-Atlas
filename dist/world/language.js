// Keep railway identifiers, URLs and saved views in the source language.
// Localisation is a display layer shared by the two maps, guides and sources.
const browser=typeof document!=='undefined'&&typeof navigator!=='undefined'&&!!globalThis.location
const storeKey='railAtlas.language'
const choice=v=>v==='en'||v==='zh'?v:''
const requested=browser?choice(new URLSearchParams(location.search).get('lang')):''
let selected=requested
if(browser&&!selected)try{selected=choice(localStorage.getItem(storeKey))}catch{}
const system=browser&&!/^zh(?:$|[-_])/i.test(navigator.languages?.[0]||navigator.language||'en')?'en':'zh'
export const english=(selected||system)==='en'
const isJP=browser&&!!document.querySelector('#header')
const isGuide=browser&&!!document.querySelector('header.bar')
const isSource=browser&&!!document.querySelector('main>nav')&&!isJP&&!isGuide
const script=/[\u3040-\u30ff\u3400-\u9fff，。；（）：、！？“”《》]/
let jpStations=[],guideNames=Object.create(null),otherGuides=Object.create(null)
let names=Object.create(null),ui=Object.create(null),credits=Object.create(null),words=new Map()
const memo=new Map()
export const englishName=k=>typeof k==='string'?guideNames[k]||ui[k]||names[k]||'':''
export const stationLabel=(id,fallback)=>english&&jpStations[id]||fallback
export function useGuide(code){
 if(!english||!isGuide)return
 guideNames=Object.assign(Object.create(null),otherGuides[code])
 memo.clear()
}
const exact=k=>isSource&&credits[k]||guideNames[k]||ui[k]||names[k]
function indexStrings(labels,lexicon){
 ui=Object.assign(Object.create(null),labels.ui)
 if(isSource)credits=Object.assign(Object.create(null),labels.credits)
 if(lexicon){
  const {china,japan,common,places}=lexicon
  jpStations=lexicon.jpStations||[]
  otherGuides=lexicon.otherGuides||Object.create(null)
  useGuide(new URLSearchParams(location.hash.slice(1)).get('c')||'CN')
  Object.assign(names,places,common,...(isJP?[china,japan]:[japan,china]))
 }
 if(isGuide)Object.assign(ui,{'全国':'China','全国路网':'China','东北':'Northeast','西北':'Northwest','西南':'Southwest'})
 if(isJP)Object.assign(ui,{'东北':'Tohoku','中部':'Chubu'})
 for(const entries of [ui,credits,names,...Object.values(otherGuides)]){
  for(const key of Object.keys(entries)){
   if(key.length<2||!script.test(key))continue
   const ch=key[0]
   if(!words.has(ch))words.set(ch,new Set())
   words.get(ch).add(key.length)
  }
 }
 for(const [ch,lens] of words)words.set(ch,[...lens].sort((a,b)=>b-a))
}
const units={'站':'stops','列':'trains','条':'lines','个':'','座':'stations','班':'services','小时':'h','分':'min','时':'h','年':'','月':'months','次':'trips','项':'entries','段':'sections','家':'','册':'guides','趟':'trains','组':'sets','座站':'stations','公里':'km','千米':'km','条线路':'lines','座车站':'stations','个车站':'stations','站点':'stops','个站点':'stops','个地区':'regions','条记录':'records','个站':'stops','趟车':'trains','个城市':'cities','个国家和地区':'countries and regions','车次':'trains','个车次':'trains','列车':'trains','个分册':'guides','条线':'lines'}
const singular={stops:'stop',lines:'line',stations:'station',services:'service',months:'month',trains:'train',trips:'trip',guides:'guide',regions:'region',cities:'city',sections:'section',records:'record',sets:'set',entries:'entry'}
const countPattern=new RegExp('([0-9][0-9,.]*)\\s*('+Object.keys(units).sort((a,b)=>b.length-a.length).join('|')+')(?![\\u3400-\\u9fff])','g')
const digits=(whole,n,unit)=>{const u=units[unit];return u?n+' '+(n==='1'&&singular[u]||u):n}
const punctuation={'，':', ','。':'. ','；':'. ','（':' (','）':') ','、':', ','：':': ','！':'! ','？':'? ','“':'“','”':'”','《':'“','》':'”','【':'[','】':']'}
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
function format(s){
 const numbered=s.match(/^([A-Z]?\d+[A-Z]?)号线$/)
 if(numbered)return 'Line '+numbered[1]
 const e=exact(s)
 if(e)return e
 const prefix=s.match(/^(\d{1,4}(?:,\d{3})*)\s*(.+)$/)
 if(prefix&&prefix[2].length>=6&&ui[prefix[2]])return prefix[1]+' '+ui[prefix[2]]
 const faster=s.match(/^([AB]) 比 ([AB]) 少用 (.+)$/)
 if(faster)return faster[1]+' is '+format(faster[3])+' faster than '+faster[2]
 s=s.replace(/^([\d,]+) 线路　([\d,]+) 车站　([\d,]+) 运营方$/,'$1 lines · $2 stops · $3 operators')
  .replace(/(\d{1,2}:\d{2})\s*开/g,'dep. $1').replace(/(\d{1,2}:\d{2})\s*到/g,'arr. $1')
  .replace(/共同中间站\s*(\d+)\s*座/g,(_,n)=>n==='0'?'No intermediate stops in common':n+' shared intermediate '+(n==='1'?'stop':'stops'))
  .replace(/(?:中途|中间列出)\s*(\d+)\s*(?:个站点|站)/g,(_,n)=>n==='0'?'Nonstop':n+' intermediate '+(n==='1'?'stop':'stops'))
  .replace(/再看\s*(\d+)\s*条/g,'Show $1 more')
  .replace(/停\s*(\d+)\s*分/g,'$1 min stop')
  .replace(/([\u3400-\u9fff]+)地区\s*·/g,'$1 region ·')

 s=s.replace(/(\d{4})\s*年\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日)?/g,(_,y,m,d)=>(d?d+' ':'')+(months[+m-1]||m)+' '+y)
  .replace(/(\d+)\s*小时\s*(\d+)\s*分/g,'$1 h $2 min')
  .replace(countPattern,digits)
 if(!script.test(s))return s.trim()
 let out=''
 for(let i=0;i<s.length;){
  const ch=s[i]
  let size=0,val=''
  for(const n of words.get(ch)||[]){
   if(i+n>s.length)continue
   const part=s.slice(i,i+n),match=exact(part)
   if(match){val=match;size=n;break}
  }
  if(size){out+=' '+val+' ';i+=size;continue}
  if(punctuation[ch])out+=punctuation[ch]
  else if(ui[ch]&&script.test(ch))out+=' '+ui[ch]+' '
  else out+=ch
  i++
 }
 return out.trim().replace(/\s+/g,' ').replace(/\s+([,.;:?!%)])/g,'$1').replace(/([(“])\s+/g,'$1').replace(/([A-Z])\s+([0-9]{1,4})(?![0-9])/g,'$1$2')
}
export function translate(raw){
 if(!english||typeof raw!=='string'||!script.test(raw))return raw
 if(memo.has(raw))return memo.get(raw)
 const s=raw.trim(),v=format(s)
 const result=raw.slice(0,raw.indexOf(s))+v+raw.slice(raw.indexOf(s)+s.length)
 if(memo.size>=16000)memo.clear()
 memo.set(raw,result)
 return result
}
const properties=['aria-label','aria-description','label','aria-valuetext','title','placeholder','alt']
const omit='script,style,code,pre,textarea,template,[translate=no]'
const done=new WeakMap(),original=new WeakMap(),originalAttrs=new WeakMap()
function renderText(t){
 if(!t?.parentElement||!script.test(t.data)||done.get(t)===t.data||t.parentElement.closest(omit))return
 original.set(t,t.data)
 const value=translate(t.data)
 done.set(t,value)
 if(t.data!==value)t.data=value
}
function renderAttrs(node,attr){
 for(const key of attr?[attr]:properties){
  const raw=node.getAttribute(key)
  if(!raw||!script.test(raw))continue
  const s=translate(raw)
  if(raw!==s){
   if(!originalAttrs.has(node))originalAttrs.set(node,new Map())
   originalAttrs.get(node).set(key,[raw,s])
   node.setAttribute(key,s)
  }
 }
}
function render(node){
 if(node.nodeType===3)return renderText(node)
 if(node.nodeType!==1||node.matches(omit))return
 const walk=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
  acceptNode:n=>n.nodeType===1&&(n.matches(omit)||n.tagName==='PATH')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT
 })
 let n=node
 do{
  if(n.nodeType===3)renderText(n)
  else if(n.hasAttributes())renderAttrs(n)
 }while((n=walk.nextNode()))
}
function watch(){
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(!r.target.isConnected)continue
   if(r.type==='attributes')renderAttrs(r.target,r.attributeName)
   else if(r.type==='characterData')renderText(r.target)
   else for(const n of r.addedNodes)if(n.isConnected)render(n)
  }
 })
 observer.observe(document.documentElement,{attributeFilter:properties,childList:true,characterData:true,subtree:true})
 render(document.documentElement)
 const desc=document.querySelector('meta[name="description"]')
 if(desc)desc.content=translate(desc.content)
}
function picker(){
 const head=document.querySelector('header.top,header.bar,#header,main>nav')
 if(!head||head.querySelector('.locale-switch'))return
 const box=document.createElement('label')
 box.className='locale-switch'
 box.translate=false
 box.title=english?'Language · 语言':'语言 · Language'
 box.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M2.5 12h19"/></svg><b aria-hidden="true">'+(english?'EN':'中')+'</b>'
 const sel=document.createElement('select')
 sel.id='language'
 sel.setAttribute('aria-label',box.title)
 for(const [value,label] of [['',english?'Browser default':'跟随浏览器'],['en','English'],['zh','简体中文']]){
  sel.add(new Option(label,value,false,selected===value))
 }
 sel.value=selected
 sel.addEventListener('change',()=>{
  const lang=choice(sel.value),url=new URL(location.href)
  url.searchParams.delete('lang')
  try{
   if(lang)localStorage.setItem(storeKey,lang)
   else localStorage.removeItem(storeKey)
  }catch{if(lang)url.searchParams.set('lang',lang)}
  if(url.href===location.href)location.reload()
  else location.replace(url.href)
 })
 box.append(sel);head.append(box)
}
// The map and its controls stay usable if a name table is slow or unavailable.
function within(job,ms){
 let timer
 return Promise.race([job,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),ms)})]).finally(()=>clearTimeout(timer))
}
async function setup(){
 if(!browser)return
 document.documentElement.lang=english?'en':'zh-CN'
 picker()
 if(!english)return
 const boot=document.querySelector('#boot b,#load b')
 if(boot)boot.textContent=isJP?'Opening Japan Rail Atlas…':isGuide?'Connecting stations…':'Opening World Rail Atlas…'
 const labels=import('../world/english.js').catch(()=>null)
 const lexicon=isSource?Promise.resolve(null):import('../world/english-names.js').catch(()=>null)
 const [initial,shortNames]=await Promise.all([within(labels,900),within(lexicon,360)])
 if(initial){indexStrings(initial,shortNames);watch()}
 if(initial&&(shortNames||isSource))return
 Promise.all([labels,lexicon]).then(([text,data])=>{
  if(!text){document.documentElement.lang='zh-CN';return}
  if(initial&&!data)return
  memo.clear();words.clear()
  indexStrings(text,data)
  if(!initial)watch()
  else{
   // Revisit only nodes still showing a previous translation. Never change an input value.
   for(const node of document.querySelectorAll('*')){
    const attrs=originalAttrs.get(node)
    if(attrs)for(const [name,[before,after]] of attrs){
     if(node.getAttribute(name)===after)node.setAttribute(name,translate(before))
    }
    for(const t of node.childNodes)if(t.nodeType===3&&original.has(t)&&done.get(t)===t.data){
     const next=translate(original.get(t))
     done.set(t,next)
     if(next!==t.data)t.data=next
    }
   }
   render(document.documentElement)
  }
  document.dispatchEvent(new Event('atlasnames'))
 })
}
export const ready=setup()
