// Keep map content pinned to this build even if the site updates mid-ride.
const mapDocument=/* map URL */
let mapFetch=null,mapOpening=false,mapAttached=false
function mapHTML(){
 if(!mapFetch){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),45000)
  mapFetch=fetch(mapDocument,{signal:abort.signal}).then(async response=>{
   if(!response.ok||response.redirected)throw Error('Map unavailable')
   const html=await response.text()
   if(!html.includes('atlas:ready')||!html.trimEnd().endsWith('</html>'))throw Error('Incomplete map')
   return html
  }).catch(err=>{mapFetch=null;throw err}).finally(()=>clearTimeout(timer))
 }
 return mapFetch
}
function warmMap(){
 if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return
 setTimeout(()=>{
  if(!mapFetch&&!mapAttached&&!document.hidden&&mode!=='intro')mapHTML().catch(()=>{})
 },2400)
}
async function attachMap(){
 if(mapOpening||mapAttached)return
 mapOpening=true
 const tray=document.createElement('div')
 tray.style.cssText='position:absolute;inset:0;z-index:25;display:grid;place-content:center;gap:12px;text-align:center;background:#103f36;color:#fff1d3'
 tray.innerHTML='<span role="status">Opening map…</span><button class="outline">Cancel</button>'
 const cancel=tray.querySelector('button')
 cancel.onclick=()=>closeAtlas()
 atlasDialog.append(tray)
 queueMicrotask(()=>{if(atlasDialog.open&&!mapAttached)cancel.focus()})
 try{
  const html=await mapHTML()
  if(atlasDialog.open){
   atlasDialog.setAttribute('aria-busy',String(!!gamePage))
   atlasFrame.srcdoc=html
   mapAttached=true
   mapFetch=null
  }
  tray.remove()
 }catch{
  if(!atlasDialog.open){tray.remove();return}
  tray.firstElementChild.textContent='Map unavailable. Check your connection.'
  const retry=document.createElement('button')
  retry.className='primary';retry.textContent='Retry'
  retry.onclick=()=>{tray.remove();attachMap()}
  tray.append(retry)
  cancel.onclick=()=>{tray.remove();closeAtlas()}
  atlasDialog.addEventListener('close',()=>tray.remove(),{once:true})
  retry.focus()
 }finally{mapOpening=false}
}
