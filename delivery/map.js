// Import only the game's map module. A failed load is retryable.
const mapURL=/* map URL */
let mapFetch=null,mapOpening=false,mapAttempt=0
function loadMap(){
 if(!mapFetch)mapFetch=import(mapAttempt?mapURL+'?retry='+mapAttempt:mapURL).then(module=>{
  if(typeof module.createGameMap!=='function')throw Error('Incomplete map')
  return module.createGameMap
 }).catch(err=>{mapAttempt++;mapFetch=null;throw err})
 return mapFetch
}
function warmMap(){
 if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return
 setTimeout(()=>{
  if(!mapFetch&&!gameMap&&!document.hidden&&mode!=='intro')loadMap().catch(()=>{})
 },2400)
}
async function attachMap(){
 if(mapOpening||gameMap)return
 mapOpening=true
 const tray=document.createElement('div')
 tray.style.cssText='position:absolute;inset:0;z-index:25;display:grid;place-content:center;gap:12px;text-align:center;background:#103f36;color:#fff1d3'
 tray.innerHTML='<span role="status">Opening map…</span><button class="outline">Cancel</button>'
 const cancel=tray.querySelector('button')
 cancel.onclick=()=>closeGameMap()
 mapDialog.append(tray)
 queueMicrotask(()=>{if(mapDialog.open&&!gameMap)cancel.focus()})
 try{
  const createGameMap=await loadMap()
  if(mapDialog.open){
   gameMap=createGameMap(mapHost,onGameAction)
   mountGameMap()
  }
  tray.remove()
 }catch(err){
  console.warn('Map unavailable',err)
  if(!mapDialog.open){tray.remove();return}
  tray.firstElementChild.textContent='Map unavailable. Check your connection.'
  const retry=document.createElement('button')
  retry.className='primary';retry.textContent='Retry'
  retry.onclick=()=>{tray.remove();attachMap()}
  tray.append(retry)
  cancel.onclick=()=>{tray.remove();closeGameMap()}
  mapDialog.addEventListener('close',()=>tray.remove(),{once:true})
  retry.focus()
 }finally{mapOpening=false}
}
