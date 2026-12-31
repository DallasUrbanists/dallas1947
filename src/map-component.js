function mapWindowControl(available,floating,parentPanel,compact,split){
 const action=$('#playWindow')
 action.textContent=split?'Full':compact?'Split':'Window'
 action.title=split?'Full map':compact?'Split map and game':'Open map in a window'
 shell.classList.toggle('splitGame',!!split)
 shell.classList.toggle('compactGame',!!compact)
 shell.classList.toggle('windowedMap',!!floating)
 if(!floating)shell.classList.toggle('pairedMap',false)
 action.hidden=(!available&&!compact)||floating
 $('#playBack').hidden=!parentPanel||floating||split
}
function setNavigation({playing,parentPanel,travel,canWindow,floating,compact,split}){
 $('#playTitle').hidden=false
 $('#playTime').hidden=$('#playClock').hidden=!playing
 shell.classList.toggle('mapReduced',!!travel?.reduced)
 mapWindowControl(canWindow,floating,parentPanel,compact,split)
 $('#playBack').onclick=leave
 $('#back').lastChild.textContent=playing?'Close':'Title screen'
 for(const b of $$('[data-play]')){
  b.hidden=!playing
  b.onclick=()=>map.guide.openTab(b.dataset.play)
 }
}
 const leave=()=>onGameAction('close-map')
 $('#back').onclick=e=>{e.preventDefault();onGameAction('play:resume')}
 const control=command=>onGameAction({type:'game-time',command})
 // Navigation keys always belong to the map. Walking keys are shared only
 // outside native editors. Release on focus transitions even without keyup.
 const walkingKeys=new Set()
 const sendWalk=(key,down)=>onGameAction({type:'map-walk',key,down})
 const releaseWalk=()=>{
  if(walkingKeys.size)sendWalk('release',false)
  walkingKeys.clear()
 }
 const editing=e=>e.target?.closest?.('input,select,textarea,[contenteditable]')
 scope.addEventListener('keydown',e=>{
  if(!playNavigation||$('#game-map').hidden||$('#playClock').hidden||e.defaultPrevented||
    e.isComposing||e.ctrlKey||e.altKey||e.metaKey||editing(e))return
  const key=e.key.toLowerCase()
  if(!['w','a','s','d','shift'].includes(key))return
  if(key!=='shift')e.preventDefault()
  if(!e.repeat&&!walkingKeys.has(key)){walkingKeys.add(key);sendWalk(key,true)}
 })
 scope.addEventListener('keyup',e=>{
  const key=e.key.toLowerCase()
  if(walkingKeys.delete(key))sendWalk(key,false)
 })
 scope.addEventListener('focusin',e=>{if(editing(e))releaseWalk()})
 document.addEventListener('visibilitychange',releaseWalk)
 window.addEventListener('blur',releaseWalk)
 $('#closePair').onclick=()=>onGameAction('close-map')
 $('#playWindow').onclick=()=>onGameAction('game-map:window')
 $('#playClock').onclick=()=>control('pause')
 $('#mapSlower').onclick=()=>control('slower')
 $('#mapFaster').onclick=()=>control('faster')
 scope.addEventListener('keydown',e=>{
  if(!playNavigation||$('#playClock').hidden||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea,[contenteditable]'))return
  const key=({z:'pause','[':'slower',']':'faster'})[e.key.toLowerCase()]
  if(key){e.preventDefault();if(!e.repeat)control(key)}
 })
 function update(data){
  if(playNavigation&&data?.type==='service-view'){map.guide.companion(data);return}
  if(playNavigation&&data?.type==='map-window'){
   map.guide.allowPair(data.companion)
   mapWindowControl(data.available,data.floating,data.parentPanel,data.compact,data.split);return
  }
  if(data?.type==='game-live'&&playNavigation){map.pulse(data);return}
  if(data?.type==='clock'){
   releaseWalk();setNavigation(data)
   selectedDay=data.day;gameClock=data.seconds
   map.setScene(data.scene,data.day,data.travel)
  }
  if(data==='show'){
   searchMode('Search the map','Street, building, stop or route',mapQuery,map.search,map.submit)
   map.resize()
   map.guide.enter('game-map')
   requestAnimationFrame(()=>onGameAction('game-map:shown'))
  }
 }
 scope.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.key.toLowerCase()==='r'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!editing(e)){
   e.preventDefault();navigateAtlas('');return
  }
 if(playNavigation&&e.key.toLowerCase()==='n'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!$('#playClock').hidden){
  e.preventDefault()
  if(map.onboard)onGameAction('play:journey')
  else map.guide.openTab('nearby')
  return
 }
 if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('#game-map').hidden&&!e.target.closest('input,textarea,select,[contenteditable]')){
  e.preventDefault();leave();return
 }
  if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();leave()}
 })
 scope.addEventListener('keyup',e=>e.stopPropagation())
 scope.addEventListener('focusout',e=>{if(!scope.contains(e.relatedTarget))releaseWalk()})
 return {update,focus:()=>$('#gmCanvas').focus({preventScroll:true})}
