// Local review only. Observe the same DOM milestones in the old and new builds.
{
 const start=performance.now.bind(performance),seen={},id=k=>document.getElementById(k)
 let requested=0,launch=0
 const mark=(name,value=start())=>{
  if(name in seen)return
  seen[name]=Math.round(value)
  const nav=performance.getEntriesByType('navigation')[0],files=performance.getEntriesByType('resource')
  const entry={name,ms:seen[name],width:innerWidth,
   bytes:(nav?.transferSize||0)+files.reduce((s,f)=>s+f.transferSize,0),
   heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null}
  console.info('LPD '+JSON.stringify(entry))
  if(document.body){
   let panel=id('deliveryResults')
   if(!panel){
    panel=document.createElement('details')
    panel.id='deliveryResults'
    panel.style.cssText='position:fixed;bottom:0;right:0;background:#182926ee;padding:4px;color:white;font:11px monospace;z-index:100000;max-width:90vw'
    panel.innerHTML='<summary>Loading timings</summary><pre></pre>'
    document.body.append(panel)
   }
   const stats=panel.querySelector('pre')
   stats.textContent+=name+' '+entry.ms+' ms '+entry.bytes+' B '+entry.heapMB+' MB\n'
  }
 }
 document.addEventListener('click',()=>{launch=start()},true)
 const watch=new MutationObserver(()=>{
  if(!id('enter'))return
  mark('controls-present')
  if(!id('enter').disabled)mark('engine-ready')
  if(id('titleReel')?.querySelector('img'))mark('first-photo')
  if(id('hud')&&!id('hud').hidden&&id('intro')?.hidden&&!('play-request' in seen)){
   mark('play-request',launch)
   requestAnimationFrame(()=>requestAnimationFrame(()=>mark('play-after-click',start()-seen['play-request'])))
  }
  if(id('atlasDialog')?.getAttribute('aria-busy')==='true'&&!requested)requested=start()
 })
 watch.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','hidden','aria-busy']})
 addEventListener('message',e=>{
  if(e.source!==id('atlasFrame')?.contentWindow||e.data!=='game-map:shown'||!requested)return
  mark('map-after-request',start()-requested);watch.disconnect()
 })
 if(PerformanceObserver.supportedEntryTypes.includes('paint'))
  new PerformanceObserver(l=>l.getEntries().forEach(p=>mark(p.name,p.startTime))).observe({type:'paint',buffered:true})
}
