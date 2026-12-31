// The same title controller runs before and after the engine is ready.
window.dallasReel=(()=>{
 const $=id=>document.getElementById(id)
 /* reel */
 let loading=true,queued,startModules
 // The deadline also allows startup with blocked images or a background tab.
 const painted=new Promise(resolve=>{
  startModules=resolve
  setTimeout(resolve,450)
 })
 const actions=['chooseExperience','atlas','titleSettings','about']
 function wait(e){
  if(!loading||!actions.includes(e.target.closest('button')?.id))return
  e.stopImmediatePropagation()
  if(e.target.closest('button').id==='atlas')return location.assign('atlas/')
  queued=e.target.closest('button')
  $('load').hidden=false
  $('load').textContent='Loading Dallas…'
 }
 document.addEventListener('click',wait,true)
 function tickEarly(now){
  if(!loading)return
  if(!document.hidden&&!$('intro').hidden&&titleFrame(now)&&startModules){
   requestAnimationFrame(startModules)
   startModules=null
  }
  requestAnimationFrame(tickEarly)
 }
 // Give the first image the first connection, ahead of background module requests.
 tickEarly(performance.now())
 function connected(){
  loading=false
  document.removeEventListener('click',wait,true)
  if(queued){
   if($('load').textContent==='Loading Dallas…')$('load').hidden=true
   queued.click()
  }
 }
 function failed(err){
  console.error(err)
  document.removeEventListener('click',wait,true)
  $('load').hidden=false
  $('load').textContent='Dallas could not finish loading. Check your connection and try again.'
  $('enterLabel').textContent='Retry'
  $('enterSpinner').hidden=true
  $('enter').disabled=false
  $('enter').onclick=()=>location.reload()
  for(const id of actions)$(id).disabled=true
 }
 return {painted,titleFrame,restartTitle,connected,failed}
})()
