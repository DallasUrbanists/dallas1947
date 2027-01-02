// Two visitor names can describe the same historic right of way.
export const draftReference=slug=>slug==='bryanparkway'?'bryan':slug==='abramsparkway'?'abrams':slug

import fs from 'node:fs'

// [a,b,c,d,e,f] maps Atlas feet to source pixels, with y positive south.
// The viewer inverts each transform to keep all the previews north up.
export function streetMaps(read){
 const loc='https://www.loc.gov/item/sanborn08492_0'
 const ut='https://maps.lib.utexas.edu/maps/texas/1940_ed_maps/dallas-texas-census-enumeration_districts-1940-'
 const nara='https://catalog.archives.gov/id/'
 const sources=[]
 function add(file,title,url,matrix,box,credit){
  const type=file.endsWith('jpg')?'jpeg':'webp'
  const bytes=fs.readFileSync(new URL(file,import.meta.url))
  sources.push({id:file.split('/').at(-1).split('.')[0]+(file.startsWith('../')?'-inset':''),title,url,matrix,box,credit,src:'data:image/'+type+';base64,'+bytes.toString('base64')})
 }
 const census='US Census Bureau · National Archives'
 for(const [name,scale,title,id] of [['city',.14,'1950 · City sheets',44271246],['vicinity',.09,'1950 · Dallas vicinity',44271263]]){
  add('map-sources/'+name+'.webp',title,nara+id,[scale,0,0,scale,29000*scale,23000*scale],[0,0,50000*scale,46000*scale],census)
 }
 // Original, higher resolution downtown inset. Source origin is (3490,3850).
 const [a,b,c,d,e,f]=[2.2065958800071,-.127588234936,.170740805503,2.273832493941,-11969.51716352,-10527.75464233]
 const det=a*d-b*c
 add('../roadmap/tiles/city.webp','1950 · Downtown inset',nara+44271246,
  [d/det,-b/det,-c/det,a/det,(c*f-d*e)/det-3490,(b*e-a*f)/det-3850],[310,480,2510,1030],census+' · Sheet 8, September 1949')
 const sanborn='Library of Congress, Geography and Map Division, Sanborn Maps Collection'
 add('map-sources/sanborn1950.jpg','Sanborn · Revised to 1950',loc+'13/?sp=5',[.2694,-.27542,.27542,.2597,963.47,1249.2],[50,45,1610,1890],sanborn)
 add('map-sources/sanborn1921.jpg','Sanborn · 1921',loc+'07/?sp=4',[.266,-.273,.273,.257,962,1224],[45,40,1570,1850],sanborn)
 // Key map extends east of the district plan. Stay inside the central strip
 // with controls on Main from Houston through Hawkins, Good and Walton.
 add('map-sources/key1950.jpg','Sanborn · Volume 1 key',loc+'13/?sp=6',[.09124,.000888,.003797,.07709,419.6,713.36],[194,500,976,747],sanborn)
 add('map-sources/parry.jpg','Sanborn · Sheet 335',loc+'15/?sp=39',[.24,.73,-.73,.24,-4085,-7149],[170,20,711,309],sanborn+' · Volume 3, Haskell to Peak')
 const credit='Dallas Public Works · 1934 base · UT Austin, Perry-Castañeda Library'
 add('map-sources/ed14.webp','1940 · Census sheet 14',ut+'14.jpg',[.16117,-.00246,-.00342,.15242,543.22,423.64],[24,22,2770,1340],credit)
 add('map-sources/ed8.webp','1940 · Census sheet 8',ut+'8.jpg',[.164,.005,-.005,.164,522,1358],[24,20,2780,1350],credit)
 const roads=[]
 for(const [,,name,type,,,paths] of JSON.parse(read('../roadmap/phase0.json')).roads){
  if(/PAPER|CAD ONLY/.test(type))continue
  for(const path of paths){
   if(path.some((x,i)=>!(i%2)&&x>=-30000&&x<=22000&&path[i+1]>=-24000&&path[i+1]<=24000))roads.push(path)
  }
 }
 // Layer 2 omits major streets such as Elm. Include both layers from the
 // same named extracts used by the Atlas, including mapped progress pages.
 const names=['main','commerce','elm','jackson','wood','young','pacific']
 for(const row of JSON.parse(read('street-priorities.json')).streets){
  if(row.draft)names.push('drafts/'+draftReference(row.draft))
 }
 for(const name of new Set(names)){
  for(const row of JSON.parse(read(name+'-dallas.json')).city){
   roads.push(row.geometry.flatMap(([lon,lat])=>[Math.round((lon+96.7998)*93684/.3048),Math.round((32.7776-lat)*110906/.3048)]))
  }
 }
 return {sources,roads}
}
