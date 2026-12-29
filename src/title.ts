// Decode one frame ahead. Keep the outgoing image opaque throughout the dissolve.
const titleReel={index:0,history:[],cursor:-1,manual:false,due:0,paused:false,frames:[],next:null,ready:false,failed:0,last:null}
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
 r.history=[];r.cursor=-1;r.manual=false
 r.failed=0
 r.due=0
 r.paused=false
 $('titlePause').setAttribute('data-paused','false')
 $('titlePause').setAttribute('aria-label','Pause slideshow')
 $('titleReel').replaceChildren()
 $('titleCaption').hidden=true
 prepareTitleImage()
}
// Keep the previous deck so stepping back also works across reshuffles.
function stepTitle(direction){
 const r=titleReel
 if(!r.history.length)return
 if(direction<0&&r.cursor===0){
  // Before the first advance, the last card is the wraparound predecessor.
  r.history.unshift(r.frames.at(-1))
  r.cursor++
 }
 r.cursor=Math.min(r.history.length,r.cursor+direction)
 r.manual=true
 r.due=0
 prepareTitleImage()
}
function prepareTitleImage(){
 const r=titleReel
 const pending=r.cursor+(r.manual?0:1)
 const frame=r.history[pending]||r.frames[r.index]
 const image=new Image()
 r.next=image
 r.ready=false
 image.alt=''
 image.onload=()=>{if(r.next===image)r.ready=true}
 image.onerror=()=>{
  if(r.next!==image)return
  if(r.history[pending])r.history.splice(pending,1)
  else r.index=(r.index+1)%r.frames.length
  if(++r.failed<r.frames.length)prepareTitleImage()
 }
 image.src='data:image/webp;base64,'+frame.data
}
function titleFrame(now){
 if(typeof Image==='undefined')return false
 const r=titleReel, reel=$('titleReel')
 if(!r.next){
  r.frames=JSON.parse($('titleData').textContent)
  shuffleTitleFrames()
  $('titlePrev').onclick=()=>stepTitle(-1)
  $('titleNext').onclick=()=>stepTitle(1)
  $('titlePause').onclick=()=>{
   r.paused=!r.paused
   r.due=performance.now()+4000
   $('titlePause').setAttribute('data-paused',String(r.paused))
   $('titlePause').setAttribute('aria-label',r.paused?'Play slideshow':'Pause slideshow')
  }
  prepareTitleImage()
 }
 if(r.ready&&(r.manual||(!r.paused&&now>=r.due))){
  const old=reel.lastElementChild
  if(old)reel.replaceChildren(old)
  const image=r.next
  reel.append(image)
  if(old&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   image.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-in-out'})
  if(!r.manual)r.cursor++
  r.manual=false
  if(r.cursor>=r.history.length){
   r.history.push(r.frames[r.index++])
   if(r.history.length>2*r.frames.length){r.history.shift();r.cursor--}
  }
  r.last=r.history[r.cursor]
  $('titleName').textContent=r.last.name
  $('titleCaption').hidden=false
  r.due=now+4000
  if(r.index===r.frames.length)shuffleTitleFrames()
  r.failed=0
  prepareTitleImage()
 }
 return !!reel.lastElementChild
}
