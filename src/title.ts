// Decode one frame ahead. Keep the outgoing image opaque throughout the dissolve.
const titleReel={index:0,due:0,paused:false,frames:[],next:null,ready:false,failed:0,last:null}
function shuffleTitleFrames(){
 const r=titleReel,a=r.frames
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  const tmp=a[i];a[i]=a[j];a[j]=tmp
 }
 // Keep the boundary between two shuffled decks free of back-to-back repeats.
 if(a.length>1&&a[0]===r.last){
  const j=1+Math.floor(Math.random()*(a.length-1))
  a[0]=a[j];a[j]=r.last
 }
 r.index=0
}
function restartTitle(){
 const r=titleReel
 if(!r.next)return
 shuffleTitleFrames()
 r.failed=0
 r.due=0
 r.paused=false
 $('titlePause').setAttribute('data-paused','false')
 $('titlePause').setAttribute('aria-label','Pause slideshow')
 $('titleReel').replaceChildren()
 $('titleCaption').hidden=true
 prepareTitleImage()
}
function prepareTitleImage(){
 const r=titleReel
 const image=new Image()
 r.next=image
 r.ready=false
 image.alt=''
 image.onload=()=>{if(r.next===image)r.ready=true}
 image.onerror=()=>{
  if(r.next!==image)return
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
  shuffleTitleFrames()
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
  r.last=r.frames[r.index]
  if(++r.index===r.frames.length)shuffleTitleFrames()
  r.failed=0
  prepareTitleImage()
 }
 return !!reel.lastElementChild
}
