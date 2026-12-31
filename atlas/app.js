function page(route,restore=false){
 website.move(route,restore,()=>{
  const target=website.begin(route)
  renderPage(target,route)
  website.finish(route,restore)
 })
}
function renderPage(route,requested){
 atlasAudit.dismiss()
 $('#atProgress').hidden=true
 streetPages.before(route)
 bridgePages.dispose()
 facilityPages.before(route)
 terrainPages.dispose()
 const [tab,key]=route.split('/')
 for(const id of ['buildings','routes','streets','yards','stations','photos','terrain','railroads','bridges']){
  $(id==='buildings'?'#buildingDirectory':'#'+id).hidden=id!==tab
 }
 searchBox.hidden=true
 showBuildings(tab,key)
 photoPages.show(tab,key)
 for(const key of ['stations','yards'])if(key!==tab)$('#'+key).dataset.active='no'
 if(tab==='stations'||tab==='yards'){if(paper)dismissPaper();return facilityPages.show(route)}
 if(tab==='railroads'){if(paper)dismissPaper();return railPages.show(route)}
 if(tab==='terrain'){if(paper)dismissPaper();return terrainPages.show(key)}
 if(tab==='bridges'){if(paper)dismissPaper();return bridgePages.show(key)}
 if(tab==='streets'){
  if(paper)dismissPaper()
  return streetPages.show(route,website&&{intersections:'junctions',streets:'streets'}[requested])
 }
 if(paper&&key===paper.id&&tab==='routes')return paperRoute(route)
 if(paper)dismissPaper()
 if(tab==='coverage'&&atlasAudit.on)showAtlasProgress()
 if(tab==='routes'){
  if(!key||!book.length)showRoutes()
  const record=book.find(r=>pamphletId(r)===key)
  if(record){if(website)searchBox.hidden=true;openPaper(record,$('[data-paper="'+key+'"]'),route);return}
 }
 if(tab==='game-map'){
  searchMode('Search the World Map','Street, building, stop or route',mapQuery,map.search,map.submit)
  map.resize()
  applyMapRequest()
 }
 window.scrollTo(0,0)
}
const validRoute=s=>/^(?:coverage|game-map|routes(?:\/[a-z0-9-]+){0,6}|stations(?:\/ST-\d+(?:\/T\d+)?)?|yards(?:\/YD-\d+(?:\/T\d+)?)?|railroads(?:\/RR-[0-9]+(?:\/[MSPCXYLT][0-9]+)?)?|terrain(?:\/TR-[0-9]+)?|bridges(?:\/BR-[0-9]+)?|streets(?:\/(?:(?:RD|AL|SR)-[0-9]+(?:\/S[0-9]+)?|IN-[0-9]+))?|photos|buildings(?:\/[a-zA-Z0-9-]+)?)$/.test(s)
const readTab=()=>website.resolve(location.hash.slice(1))
window.addEventListener('hashchange',()=>page(readTab(),true))
function applyMapRequest(){
 if(facilityPages.pending){map.showRail(facilityPages.pending);facilityPages.pending=null}
 if(railPages.pending){map.showRail(railPages.pending);railPages.pending=null}
 if(bridgePages.pending){map.showBridge(bridgePages.pending);bridgePages.pending=null}
 if(paperMap){map.journeyView(paperMap);paperMap=null}
 if(pendingLine){map.selectLine(pendingLine);pendingLine=null}
}
function navigateAtlas(tab){
 if(website&&tab==='game-map'&&(facilityPages.pending||railPages.pending||bridgePages.pending||paperMap||pendingLine)){
  website.world.pin()
  return applyMapRequest()
 }
 if(tab==='routes'&&paper&&streetPages.returnLink)tab=streetPages.returnLink
 if(tab===readTab()||website&&website.resolve(tab)===readTab())return
 website.remember()
 history.pushState(null,'','#'+tab)
 page(website.resolve(tab))
}
document.addEventListener('keydown',e=>{
 if(atlasAudit.open)return
 if(e.key!=='Escape'||e.defaultPrevented)return
 if(e.defaultPrevented||e.target.closest('#worldPanel')||paper||$('#photoZoom')?.open||website?.cards.box.open)return
 for(const tab of ['stations','yards'])if(readTab().startsWith(tab+'/')){e.preventDefault();return navigateAtlas(readTab().split('/').slice(0,-1).join('/'))}
 if(!$('#railroads').hidden&&readTab().startsWith('railroads/')){e.preventDefault();return navigateAtlas('railroads')}
 if(!$('#terrain').hidden&&readTab().startsWith('terrain/')){e.preventDefault();return navigateAtlas('terrain')}
 if(!$('#bridges').hidden&&readTab().startsWith('bridges/')){e.preventDefault();return navigateAtlas('bridges')}
 if(!$('#streets').hidden&&streetPages.detail){e.preventDefault();return navigateAtlas('streets')}
})
const atlasAudit=createAtlasAudit()
const photoPages=createPhotoPages(photoData,buildings)
const website=createAtlasWebsite()
if(website)$('#gmLayers').insertAdjacentHTML('beforeend',evidenceLink(mapSources(),'Map sources'))
page(readTab())
