const paperDays=['Friday, February 28','Saturday, March 1','Sunday, March 2']
const pamphletId=r=>r.line?'drt-'+r.line:r.companies[0]+'-'+normalize(r.name).replaceAll(' ','-')
let paper,book=[],selectedDay=2,gameClock=43200
function paperClaim(key,value,kind='Estimated',why='',sources=[],related=[]){
 const id=paper.id+'/'+key
 const record={id,service:paper.id,value,kind,why,sources,related,period:paperDays[paper.day]+', 1947',assessed:'2026-12-29'}
 paper.claims.set(id,record)
 return esc(value)
}
function paperMotion(close){
 const {face,card,dialog}=paper
 if(!card||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const a=card.getBoundingClientRect(),b=face.getBoundingClientRect()
 const from='translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+a.width/b.width+','+a.height/b.height+')'
 const front=card.cloneNode(true)
 front.inert=true
 front.style.cssText='position:fixed;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px;pointer-events:none;transform:none'
 dialog.append(front)
 const opts={duration:560,easing:'cubic-bezier(.27,.65,.32,1)',direction:close?'reverse':'normal',fill:'both'}
 front.animate([{transform:'perspective(1600px) rotateY(0)'},{offset:.35,transform:'perspective(1600px) rotateY(90deg)'},{transform:'rotateY(90deg)'}],opts).finished.then(()=>front.remove())
 return face.animate([{transform:from+' rotateY(-90deg)',opacity:0},{offset:.35,transform:from+' rotateY(-90deg)',opacity:1},{transform:'none'}],opts).finished
}
function dismissPaper(){
 if(!paper||paper.closing)return
 const p=paper;p.closing=true
 const finish=()=>{p.dialog.close();p.dialog.remove();document.documentElement.style.overflow=p.overflow
 if(p.card){p.card.style.visibility='';p.card.querySelector('[data-open]').focus({preventScroll:true})}
 if(paper===p)paper=null}
 const wait=paperMotion(true);if(wait)wait.then(finish);else finish()
}
function openPaper(r,card){
 const dialog=document.createElement('dialog')
 dialog.className='paperDialog';dialog.setAttribute('aria-labelledby','paperTitle')
 dialog.innerHTML='<div class="fold"><main class="leaf"></main></div>'
 document.body.append(dialog)
 paper={id:pamphletId(r),r,card,dialog,face:dialog.firstChild,day:selectedDay,claims:new Map(),overflow:document.documentElement.style.overflow}
 document.documentElement.style.overflow='hidden'
 dialog.oncancel=e=>{e.preventDefault();navigateAtlas('routes')}
 dialog.onclick=e=>{if(e.target===dialog||e.target.closest('[data-close]'))navigateAtlas('routes')}
 paintPaper()
 dialog.showModal()
 paperMotion(false)
 if(card)card.style.visibility='hidden'
}
function paintPaper(){
 const {r,face}=paper
 face.firstChild.innerHTML='<div class="paperTools"><button data-close>Close ×</button></div><section class="print"><header>'+esc(r.companies.map(c=>linesCatalog.carriers[c]).join(' / '))+'</header><h1 id="paperTitle">'+paperClaim('name',(r.line?r.line+' · ':'')+r.name)+'</h1><p>'+r.points.map((s,i)=>paperClaim('point'+i,s)).join(' — ')+'</p>'+passengerGuide(r)+'<footer>Dallas 1947 · Reconstructed passenger guide</footer></section>'
}
function passengerGuide(){return ''}
