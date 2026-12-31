// Only the hosted reader has path-based history. The PWA owns its iframe's history.
function atlasPath(key){
 if(!key||key==='home')return '/'
 if(key.startsWith('search:q='))return '/search?'+key.slice(7)
 return '/'+key.replace(/^(?:alleys|intersections)\//,'streets/').replace(/^alleys$/,'streets').replace(/^(game-map|map)$/,'world-map')
}
function hostedTab(){
 const path=location.pathname.slice(1).replace(/\/$/,'')
 const key=location.hash.slice(1)|| (path==='search'?'search:'+location.search.slice(1):path)
 if(key==='project')location.replace(projectOrigin+'/')
 const route=website.resolve(key)
 const canonical=atlasPath(route)
 if(location.hash||location.pathname+location.search!==canonical)history.replaceState(history.state,'',canonical)
 return route
}
