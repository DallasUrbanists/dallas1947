// Decode one frame ahead. Keep the outgoing image opaque throughout the dissolve.
const titleReel={index:0,due:0,paused:false,frames:[],next:null,ready:false,failed:0}
function prepareTitleImage(){
 const r=titleReel
 const image=new Image()
 r.next=image
 r.ready=false
 image.alt=''
 image.onload=()=>{r.ready=true}
 image.onerror=()=>{
  r.index=(r.index+1)%r.frames.length
  if(++r.failed<r.frames.length)prepareTitleImage()
 }
 image.src='data:image/webp;base64,'+r.frames[r.index].data
}
function titleFrame(now){
 if(typeof Image==='undefined')return false
 const r=titleReel, reel=$('titleReel')
 if(!r.next){
  r.frames=JSON.parse($('titleData').textContent)
  $('titlePause').onclick=()=>{
   r.paused=!r.paused
   r.due=performance.now()+4000
   $('titlePause').setAttribute('data-paused',String(r.paused))
   $('titlePause').setAttribute('aria-label',r.paused?'Play slideshow':'Pause slideshow')
  }
  prepareTitleImage()
 }
 if(!r.paused&&r.ready&&now>=r.due){
  const old=reel.lastElementChild
  if(old)reel.replaceChildren(old)
  const image=r.next
  reel.append(image)
  if(old&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   image.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-in-out'})
  $('titleName').textContent=r.frames[r.index].name
  $('titleCaption').hidden=false
  r.due=now+4000
  r.index=(r.index+1)%r.frames.length
  r.failed=0
  prepareTitleImage()
 }
 return !!reel.lastElementChild
}
