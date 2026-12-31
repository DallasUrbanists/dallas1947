// Shared by the standalone Atlas and design preview.
function atlasLibrary({preview=false}={}){
const titles={coverage:'Inventory coverage',home:'Atlas', 'world-map':'World Map',physical:'Physical world',systems:'Plans & systems',buildings:'Buildings',stations:'Stations',yards:'Yards',terrain:'Terrain',streets:'Streets',intersections:'Intersections',bridges:'Bridges',railroads:'Railroads',routes:'Routes',sources:'Source library',photos:'Photographs',guide:'Reader’s guide','guide/read':'How to read the Atlas','guide/audit':'Reading the evidence','guide/system':'How Dallas fits together','guide/words':'Glossary',search:'Search',project:'Project website',play:'The game'}
const groups={
 physical:['buildings','streets','intersections','bridges','railroads','stations','yards','terrain'],
 systems:['routes'],
 sources:['photos'],
 guide:['guide/read','guide/audit','guide/system','guide/words']
}
const directory=['physical','systems','sources','guide']
const descriptions={
 physical:'Explore the ground beneath Dallas and the buildings, streets and tracks that stand upon it.',
 systems:'Follow the services that connect Dallas. A route tells you where a train or streetcar runs and which stops it serves.',
 sources:'Explore the historical records behind the reconstruction. Each photograph has its own date, source and connections to the buildings it shows.',
 photos:'See Dallas through the camera.',
 guide:'Learn your way around the Atlas.'
}
const union='stations/ST-001',sun='routes/sp-sunbeam',triple='bridges/BR-001',main='streets/RD-001'
const cats=[...groups.physical,...groups.systems,...groups.sources]
const essays={
 'guide/read':[
 ['Find a place','Search by name at the top of the page or open the index. Look under Physical world for a railroad, a street or a station. Look under Plans & systems for the routes that serve them. The line above a heading traces the way back through the index.'],
 ['Read a card','Small cards lead to entries. In a catalogue, choose a name to open its entry or a picture to see it enlarged. The dots show other views. Use Pictures above the catalogue to choose a view for all entries.',[union]],
 ['Follow the map',preview?'Choose Map here for a look at the neighborhood. Float the World Map to keep it beside you as you turn the pages. Compare 1947 with 2026 by moving the divider.':'Choose World Map in the index to search Dallas. On an entry, choose Map here to see the neighborhood, or Float map to keep it beside you as you read. Drag the title bar to move the map and a corner to resize it. Pop out opens a separate window. Pop in brings it back. Choose Split and move the divider to compare 1947 with '+new Date().getFullYear()+'. Use Layers to show or hide features in both views.'],
 ['A closer look','Switch on Audit mode '+(preview?'above':'at the foot of the index')+' to uncover hidden insights from the future.']
 ],
 'guide/audit':[
 ['Audit mode','Turn on Audit mode '+(preview?'in the masthead':'at the foot of the index')+' to inspect records. Switch it off to close the drawer and return to ordinary reading.'],
 ['Read the marks',preview?'A green link opens the record. Amber marks probable or inferred readings. Red marks an unknown value. The words carry the meaning even without color.':'Choose an underlined value or an evidence badge to open the drawer. Green opens a record or a verified reading. Amber marks probable, inferred or estimated readings, including extrapolations. Red marks unknown, disputed or invented details. Read the status in the drawer for the precise claim. Expand a heading to see its sources or open questions. Close the drawer to return to the entry. For outstanding work, choose Coverage in the index.'],
 ['Compare a block',preview?'Open Houston – Record and choose Evidence. Read Model first, then Historical. The difference in feet is the model length minus the historical reading. Expand Record for the source sheet and confidence.':'Open Houston – Record, expand Alignment and select the length. Read Model first, then Historical. The difference in feet is the model length minus the historical reading. Check the evidence drawer for the basis of the reading.',[main+'/S001']]
 ],
 'guide/system':[
 ['Tracks and services','The railroad belongs to the physical world. The route describes the service along it. A train calls at a station. Passengers use the station building and crews move the cars through the yard. Several services may travel over the same railroad.',[sun,union,'buildings/Union','yards/YD-001']],
 ['Streets and crossings','Intersections bound blocks. At the Triple Underpass three streets pass beneath the railroad. Follow a street to see its blocks.',[triple,main,main+'/S001']]
 ],
 'guide/words':[
 ['Block','The stretch of a street between two successive intersections.'],
 ['Explorable area','The ground open to exploration. City limits mark the municipal boundary.'],
 ['Railroad','A connected line of track. A branch leaves the main line and a spur serves a particular destination. In this guide, railroad is the usual word for a railway.'],
 ['Route','A service that carries passengers between places. Several routes may share one road or railroad.'],
 ['Station','A place where passengers board or leave a train. A terminal is a station where journeys begin or end.'],
 ['World Map','The map of Dallas in 1947. The comparison view bears its own year.'],
 ['Yard','A group of tracks where crews sort, store and prepare cars.']
 ]
}
function essay(k,{name,link,list,audit}){
 const sections=essays[k]
 const diagrams=[
  [[sun,'Train','calls at',union,'Station'],[union,'Station','occupies','buildings/Union','Building'],[sun,'Train','uses','yards/YD-001','Yard']],
  [[triple,'Bridge','crosses',main,'Street'],[main,'Street','contains',main+'/S001','Block']]
 ]
 const diagram=i=>'<figure>'+diagrams[i].map(([a,label,verb,b,name])=>
  `<div>${link(a,label)}<span>${verb}</span>${link(b,name)}</div>`).join('')+'</figure>'
 return `<article class="essay"><h1>${name(k)}</h1><details><summary>On this page</summary>${sections.map(([title],i)=>`<a href="#${k}:${i}">${title}</a>`).join('')}</details>${sections.map(([title,text,ids],i)=>`<h2 id="part${i}">${title}</h2><p>${text}</p>${k==='guide/system'?diagram(i):''}${ids?list(ids):''}`).join('')}${audit&&k!=='guide/audit'?link('guide/audit'):''}</article>`
}
 return {titles,groups,directory,descriptions,union,sun,triple,main,cats,essays,essay}
}
