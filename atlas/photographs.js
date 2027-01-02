// One appearance list drives the photo, the building page and search.
function createPhotoPages({views,sites},buildings){
 const byKey=new Map(buildings.map(b=>[b.key,b]))
 const path=k=>k.startsWith('@')?'photos/site-'+k.slice(1):'buildings/'+k
 const subject=k=>k.startsWith('@')?sites['site-'+k.slice(1)]:byKey.get(k)
 const name=k=>subject(k).name
 const entries=[...views]
 // Reuse credited photographs already embedded in the Atlas.
 for(const [source,caption,src] of byKey.get('Kirby').photos){
  if(!src||!src.startsWith('data:')&&!src.startsWith('/assets/image-'))continue
  const detail=source.includes('detail_01')
  entries.push({id:detail?'kirby-entrance':'kirby-crown',source,original:src,
   title:detail?'The Kirby entrance':'The Kirby crown',date:detail?'May 9, 2011':'October 2009',
   place:'Main Street',credit:caption,light:'Day',seen:[['Kirby',50,48,detail?'Carved entrance surround':'Upper masonry']],
   look:detail?'Look for the carved stone around the entrance.':'Compare the ribs and roofline with the architectural illustration.',
   caveat:'This later photograph documents surviving detail. There is no aligned street view yet.'})
 }
 const index=new Map(), reverse=new Map()
 for(const v of entries){
  v.route='photos/'+v.id
  v.terms=[v.title,v.place,v.date,v.credit,v.id,v.ref,v.kind,v.look,v.caveat,...v.seen.flatMap(([key])=>[name(key),subject(key).address,subject(key).alias])]
  index.set(v.id,v)
  for(const [key] of v.seen){
   if(!reverse.has(key))reverse.set(key,[])
   reverse.get(key).push(v)
  }
 }

 let observer
 function footprint(site){
  const points=site.rings.flat(),x=points.map(p=>p[0]),y=points.map(p=>p[1])
  const left=Math.min(...x),top=Math.max(...y)
  const w=(Math.max(...x)-left)*93684,h=(top-Math.min(...y))*110906
  const scale=70/Math.max(w,h)
  const d=site.rings.map(r=>'M'+r.map(([a,b])=>[50+((a-left)*93684-w/2)*scale,50+((top-b)*110906-h/2)*scale].join(',')).join('L')+'Z').join('')
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#407463" stroke="#133f36" stroke-width="2" d="'+d+'"/></svg>'
 }
 function register(add,img){
  for(const v of entries)add(v.route,v.title,'photos',v.date+' · '+v.place,v.terms,art(v)?img(art(v)):()=>slip(v))
  for(const [id,s] of Object.entries(sites)){
   const preview=id==='site-mirror'&&index.get('elm-f033')?.thumb
   add('photos/'+id,s.name,'photos',s.address,[s.key,s.note||''],preview?img(preview):()=>footprint(s))
  }
 }

 const label=v=>v.original?v.model?'Compare':v.kind||'Photograph':v.model?'Model preview':v.id==='elm-f005'?'Stair diagram':v.id==='elm-f036'?'Balcony diagram':v.id==='elm-f046'?'Marquee diagram':['elm-f057','elm-f070'].includes(v.id)?'Shared exposure diagram':v.id==='elm-f071'?'Projected edge diagnostic':v.id==='elm-f069'?'Theatre Row context diagram':v.id==='elm-f068'?'Campaign chronology diagram':v.id==='elm-f067'?'Window projection diagram':v.id==='elm-f066'?'Blade chronology diagram':v.id==='elm-f065'?'Street direction diagram':v.id==='elm-f064'?'Crown opening diagram':v.id==='elm-f063'?'Lamp spacing diagram':v.id==='elm-f062'?'Wall field diagram':v.id==='elm-f061'?'Lobby corner diagram':v.id==='elm-f059'?'Lettering proportion diagram':v.id==='elm-f058'?'Composite chronology diagram':v.id==='elm-f056'?'Campaign chronology':v.id==='elm-f055'?'Auditorium diagram':v.id==='elm-f054'?'Inner entrance diagram':v.id==='elm-f053'?'Box-office diagram':v.id==='elm-f052'?'Rear wall diagram':v.id==='elm-f051'?'Arch diagram':v.id==='elm-f049'?'Banner diagram':v.id==='elm-f048'?'Aisle diagram':v.id==='elm-f045'?'Lounge diagram':v.id==='elm-f044'?'Lobby diagram':v.id==='elm-f043'?'Seating diagram':v.id==='elm-f042'?'Counter diagram':'Source record'
 const art=v=>v.preview||v.original||v.thumb
 // F005. A schematic of visible relationships only. No survey or model coordinates.
 function lobbyStair(small=false){
  const steps=Array.from({length:5},(_,i)=>{
   const x=62+53*i,y=147+28*i
   return `<g transform="translate(${x} ${y})">
    <path fill="#d4c1a1" d="M0 0 Q96 11 144 -39 v20 Q96 31 0 20Z"/>
    <path fill="#fff8e6" d="M0 0 Q96 11 144 -39 l-53 -8 Q43 3 -53 -8Z"/>
   </g>`
  }).join('')
  const arches=Array.from({length:8},(_,i)=>`<path transform="translate(${20+29*i} ${116+15*i})" d="M0 0v-52 q0 -24 12 -18 t12 22 v60"/>`).join('')
  return `<svg class="phStair" viewBox="0 0 480 310" ${small?'aria-hidden="true"':'role="img" aria-label="Stair diagram. The wall rail runs behind the open arches of the near railing. A scroll ends the near rail above the broad bottom step."'}>
   <path fill="#f3eddf" d="M0 0H480V310H0Z"/>
   <g stroke="#976338" fill="none" stroke-width="6" stroke-linecap="round"><path d="M158 19L418 153"/>
    <path stroke-width="3" d="M215 50v11m78 29v11m78 29v11"/></g>
   <g stroke="#927957" stroke-width="1.6" stroke-linejoin="round">${steps}</g>
   <g stroke="#154a42" fill="none" stroke-width="4" stroke-linejoin="round">
    ${arches}
    <path stroke-width="10" d="M14 118L221 225Q248 241 271 255M14 30L235 144Q253 155 260 177"/>
    <path fill="#fcf6e7" d="M248 157Q254 208 277 216Q305 222 302 254Q288 265 264 257L257 236Q226 193 230 150Z"/>
    <path d="M242 167Q253 215 278 225C301 236 278 253 273 238Q271 230 282 234"/>
   </g>
   ${small?'':`<g font-family="system-ui,sans-serif" font-size="18" font-weight="600" fill="#154a42">
    <text x="308" y="35">Wall rail</text><text x="24" y="236">Open arches</text><text x="331" y="292">Stair post</text>
    <path fill="none" stroke="#154a42" stroke-width="1.6" d="M302 30H270L248 65M84 214V111M323 286L287 243"/>
   </g>`}
  </svg>`
 }
 // F036. Show relationships in the room without assigning a date or physical scale.
 function auditorium(small=false){
  const boxes=[0,1,2].map(i=>`<g transform="translate(${16+47*i} ${164-20*i})">
   <path d="M0 0h42v47H0Z" fill="#965330"/>
   <path d="M5 6h32v35H5Zm6 17L21 12 31 23 21 34Z" stroke="#f3d9a2" stroke-width="2" fill="none"/>
  </g>`).join('')
  const row=(n,x,y,step)=>Array.from({length:n},(_,i)=>`<circle cx="${x+i*step}" cy="${y}" r="5"/>`).join('')
  return `<svg class="phStair" viewBox="0 0 480 310" ${small?'aria-hidden="true"':'role="img" aria-label="Balcony diagram. Three stepped box fronts at left lead toward the rear balcony. Four dark openings sit above the audience on the lower floor."'}>
   <path fill="#f3eddf" d="M0 0H480V310H0Z"/>
   <g fill="#769289">${row(14,200,68,16)}${row(16,184,85,16)}${row(17,168,102,16)}</g>
   <path fill="#154a42" d="M144 111H454V160H144Z"/>
   <path fill="#d6ad65" d="M144 150H454V155H144Z"/>
   <path fill="#f9efd8" d="M247 108h104v39H247Z"/>
   <path fill="#173d37" d="M258 118h13v11h-13zM280 130h13v11h-13zM304 118h13v11h-13zM326 130h13v11h-13z"/>
   <path fill="#dbcfb6" d="M144 160H454L420 200H174Z"/>
   <g stroke="#92532b" stroke-width="2" fill="#fef9de">
    <path d="M204 160v18m95-18v18m95-18v18"/>
    <circle cx="204" cy="183" r="6"/><circle cx="299" cy="183" r="6"/><circle cx="394" cy="183" r="6"/>
   </g>
   ${boxes}
   <g fill="#154a42">${row(15,179,209,17)}${row(17,162,226,17)}${row(19,145,243,17)}</g>
   ${small?'':`<g fill="#154a42" font-family="system-ui,sans-serif" font-size="19" font-weight="600">
    <text x="18" y="75">Side boxes</text><text x="226" y="35">Rear balcony</text><text x="232" y="287">Main floor</text>
    <path stroke="#154a42" stroke-width="2" fill="none" d="M69 84v44l15 12M299 42v14M280 266v-12"/>
   </g>`}
  </svg>`
 }
 // F042. The tray, bin and drawer belong to the machine. They do not locate a room.
 function popcorn(small=false){
  const kernels=Array.from({length:6},(_,row)=>Array.from({length:11},(_,i)=>{
   const x=110+18*i+row*4,y=149+row*8+Math.round(5*Math.sin(i+row)-18*Math.sin(i*.32))
   return `<circle cx="${x}" cy="${y}" r="10" fill="${(row+i)%3?'#ffe5a2':'#f1c270'}"/>`
  }).join('')).join('')
  return `<svg class="phStair" viewBox="0 0 480 310" ${small?'aria-hidden="true"':'role="img" aria-label="Counter diagram. A raised tray stands behind a bin of popcorn. A drawer opens below the striped edge on the right."'}>
   <rect width="480" height="310" fill="#f3eddf"/>
   <g stroke="#173e37" stroke-width="3" stroke-linejoin="round">
    <path fill="#91b1a2" d="M84 128L157 88H382V199L309 246H84Z"/>
    <path fill="#34695d" d="M309 184L382 128V199L309 246Z"/>
    <path fill="#d2ded2" d="M84 128L157 88H382L309 184H84Z"/>
    <path fill="#173e37" d="M103 135L167 101H344L292 171H103Z"/>
    <path fill="#d2ded2" d="M129 90L161 62H290V80L258 108H129Z"/>
    <path fill="#548779" d="M129 90L161 62H290L258 90Z"/>
    <path fill="#fff0ce" d="M331 181L367 155L429 168V194L391 221L331 209Z"/>
    <path fill="#bf733e" d="M331 181L367 155L429 168L391 195Z"/>
    <path fill="none" d="M331 181L391 195V221"/>
   </g>
   ${kernels}
   <path fill="#22584f" stroke="#173e37" stroke-width="3" d="M84 180H309L382 88V130L309 199H84Z"/>
   <path stroke="#ffefca" stroke-width="3" d="M316 177L375 105M316 185L375 114M316 193L375 123"/>
   ${small?'':`<g fill="#173e37" font-family="system-ui,sans-serif" font-size="18" font-weight="600">
    <text x="126" y="34">Raised tray</text><text x="22" y="284">Popcorn bin</text><text x="320" y="284">Open drawer</text>
    <path stroke="#173e37" stroke-width="2" fill="none" d="M186 40V69M93 263L167 215V161M380 263V231L369 208"/>
    <circle cx="186" cy="69" r="4"/><circle cx="167" cy="161" r="4"/><circle cx="369" cy="208" r="4"/>
   </g>`}
  </svg>`
 }
 // F043. Show the sweep of the seats without assigning a seat count or bay number.
 function palaceHall(small=false){
  const rows=Array.from({length:6},(_,i)=>{
   const x=47+58*i,y=270-3*i
   const arc='M'+x+' '+y+' Q'+(x+8)+' 199 '+(176+43*i)+' 171'
   return '<path d="'+arc+'" stroke="#102e33" stroke-width="19"/><path d="'+arc+'" stroke="#c19758" stroke-width="15" stroke-dasharray="3 12"/><path d="'+arc+'" stroke="#f4deb2" stroke-width="12" stroke-dasharray="2 13"/>'
  }).join('')
  return `<svg class="phStair" viewBox="0 0 480 310" ${small?'aria-hidden="true"':'role="img" aria-label="Seating diagram. Curving rows sweep from beneath the balcony toward paired columns and an arched bay under the dome."'}>
   <rect width="480" height="310" fill="#173d40"/>
   <path fill="#35605c" d="M0 90H480V158L0 129Z"/>
   <g stroke="#c39f63" fill="none">
    <path d="M121 0Q163 38 171 87M235 0Q259 33 263 87M343 0L355 87M463 0Q449 45 448 87" stroke-width="8"/>
    <path d="M120 86H480M120 93H480" stroke-width="3"/>
    <path d="M371 83a30 30 0 0 1 60 0ZM378 83a23 23 0 0 1 46 0ZM401 83l-16-16m16 16V60m0 23 16-16" stroke-width="2"/>
   </g>
   <path d="M0 42L183 85V95L0 115" fill="#102e33" stroke="#dab976" stroke-width="4"/>
   <path d="M0 123L480 154V310H0" fill="#62817a"/>
   <path d="M295 145V110H324V147M385 149V107H417V152" fill="#102e33" stroke="#f1d7a7" stroke-width="3"/>
   ${[171,263,355,448].map((x,i)=>`<path d="M${x-6} 94v${42+i*6}m12 0V94" stroke="#ecd5a8" stroke-width="6"/>`).join('')}
   <path d="M0 119L480 151" stroke="#173d40" stroke-width="12" stroke-dasharray="3 4"/>
   <path d="M0 112L480 144" stroke="#edcc8d" stroke-width="3"/>
   <g fill="none">${rows}</g>
   ${small?'':`<g fill="#fff2cf" font-family="Georgia,serif" font-size="18">
    <text x="18" y="31">Balcony</text><path d="M58 39v13" stroke="#fff2cf" stroke-width="2"/>
    <rect x="179" y="14" width="161" height="32" fill="#102e33"/><text x="191" y="36">Paired columns</text>
    <path d="M263 46V81" stroke="#fff2cf" stroke-width="2"/>
    <path d="M0 275H480V310H0" fill="#102e33"/><text x="240" y="298" text-anchor="middle">Main floor · curved rows</text>
   </g>`}
  </svg>`
 }
 // F044. Illustrate the early lobby independently of the street entrance.
 function palaceLobby(small=false){
  return `<svg class="phStair" viewBox="0 0 480 310" ${small?'aria-hidden="true"':'role="img" aria-label="Lobby diagram. Floor bands and queue posts lead toward three transoms. A chandelier hangs beside the arched bays."'}>
   <rect width="480" height="310" fill="#183b40"/>
   <path fill="#326361" d="M0 0H480L285 92H87Z"/>
   <path fill="#527e76" d="M0 0L87 92V183L0 282ZM480 0L285 92V183L480 273Z"/>
   <path d="M0 0L87 92H285L480 0M0 10L87 100H285L480 12" fill="none" stroke="#d6b371" stroke-width="3"/>
   <g stroke="#e2bd79" stroke-width="3">
    ${[99,158,217].map(x=>`<path d="M${x} 183V111h54v72" fill="#112d34"/><path d="M${x} 111h54v18h-54Z" fill="#4a7674"/>`).join('')}
    <path fill="#14373b" d="M26 222V96Q44 62 63 117V192ZM321 188V118Q339 79 357 111V199ZM395 211V103Q431 27 467 70V233Z"/>
    <circle cx="375" cy="91" r="8" fill="#e7cc8d"/>
   </g>
   <path fill="#eddab1" d="M0 274L87 183H285L480 266V310H0Z"/>
   <path fill="#836045" d="M12 310L93 183H98L28 310ZM198 310L151 183H156L212 310ZM262 310L170 183H175L278 310ZM449 310L223 183H229L468 310Z"/>
   <g stroke="#183b40" stroke-linecap="round">
    ${[[195,159,190,2],[218,165,201,3],[257,176,229,4],[333,196,283,6]].map(([x,y,z,w])=>`<path d="M${x} ${y}V${z}m${-w*1.6} 0h${w*3.2}" stroke-width="${w}"/><circle cx="${x}" cy="${y}" r="${w}" fill="#d9a54f"/>`).join('')}
   </g>
   <g stroke="#e6bc6d" stroke-width="3" fill="#fff3c7">
    <path fill="none" d="M283 0V70M252 51Q283 92 314 51M267 42Q283 99 299 42"/>
    ${[[252,49],[267,41],[283,34],[299,41],[314,49]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}
    <path d="M278 73l5 10 5-10Z"/>
   </g>
   ${small?'':`<g font-family="Georgia,serif" font-size="17" fill="#fff3d6">
    <rect x="65" y="38" width="154" height="32" rx="3" fill="#183b40"/>
    <text x="142" y="60" text-anchor="middle">Three transoms</text>
    <path d="M144 70V116" stroke="#fff3d6" stroke-width="2"/>
    <rect x="76" y="247" width="141" height="32" rx="3" fill="#183b40"/>
    <text x="146" y="269" text-anchor="middle">Queue posts</text>
    <path d="M217 255L253 224" stroke="#183b40" stroke-width="2"/>
   </g>`}
  </svg>`
 }
 // F045. A room study, with no assumed connection through the right door.
 function palaceLounge(small=false){
  const leaf=angle=>`<path d="M0 0Q-15 -21 0 -33Q14 -19 0 0" transform="rotate(${angle})"/>`
  return `<svg class="phStair" viewBox="0 0 480 310" ${small?'aria-hidden="true"':'role="img" aria-label="Lounge diagram. A wall fan hangs over an oval mirror. A mantel stands between the seating areas, with a paneled door on the right."'}>
   <rect width="480" height="310" fill="#ebdab3"/>
   <path d="M0 0L120 70V231L0 310M480 0L300 70V231L480 310" fill="#b9986b"/>
   <path d="M0 310L120 231H300L480 310" fill="#73503b"/>
   <path d="M0 1L120 71H300L480 1M0 13L120 80H300L480 13M0 219L120 182H300L480 226" fill="none" stroke="#82592e" stroke-width="4"/>
   <g stroke="#193939" stroke-width="5">
    <ellipse cx="48" cy="151" rx="30" ry="47" fill="#90b7ab"/>
    <path d="M375 261V98L454 78V297Z" fill="#35605c"/>
    <path d="M388 249V110L441 97V266Z" stroke-width="2" fill="none" stroke="#c6b27b"/>
    <circle cx="439" cy="193" r="5" stroke="none" fill="#f3d68a"/>
    <path d="M155 112H265V141H155Z" fill="#90b7ab"/>
    <path d="M160 231V163H260V231Z" fill="#f5e6bf"/>
    <path d="M179 231V184H241V231Z" fill="#193939"/>
    <path d="M146 162H274" stroke-width="8"/>
   </g>
   <g transform="translate(76 68)" fill="#234847">
    <circle r="28" fill="#f2dfb0" stroke="#193939" stroke-width="4"/>
    ${[0,90,180,270].map(a=>`<path transform="rotate(${a})" d="M0 -2C-20 -18 2 -31 8 -18Q12 -10 0 -2"/>`).join('')}
    <circle r="5" fill="#c38a48"/>
   </g>
   <path d="M204 139H216Q214 145 218 150T214 158H206Q198 155 202 150T204 139" fill="#96502e"/>
   <g transform="translate(210 231)" fill="#50846b">${[-68,-30,6,42,77].map(leaf).join('')}</g>
   <g fill="#173d40">
    <path d="M12 245L118 213V247L12 286Z"/>
    <path d="M103 224V167H110V224Z"/>
    <path d="M84 177L93 150H120L129 177Z" fill="#ffedbb" stroke="#986533" stroke-width="2"/>
    <path d="M281 230V191Q292 168 315 193Q346 183 354 211V263Z"/>
    <path d="M267 226L281 210L351 236L337 253Z" fill="#f4daa1" stroke="#173d40" stroke-width="4"/>
    <path d="M267 226V251H272V230L333 253V276H339V249Z"/>
   </g>
   ${small?'':`<g font-family="Georgia,serif" font-size="17" fill="#193939">
    <text x="135" y="35">Wall fan</text><path d="M130 32L98 51" stroke="#193939" stroke-width="2"/>
    <rect x="124" y="254" width="154" height="36" rx="3" fill="#173d40"/>
    <text x="201" y="278" text-anchor="middle" fill="#fff1c6">Mantel and vase</text>
    <path d="M147 254L155 169" stroke="#173d40" stroke-width="2"/>
    <text x="289" y="33">Door</text><path d="M331 28L399 84" stroke="#193939" stroke-width="2"/>
   </g>`}
  </svg>`
 }
 // F046. Simplified campaign display, independent of the 1947 model.
 function palaceCampaign(small=false){
  return `<svg class="phStair" viewBox="0 0 480 300" ${small?'aria-hidden="true"':'role="img" aria-label="Marquee diagram. A seated figure above the right side advertises the film listed below the Palace Theatre nameplate."'}>
   <rect width="480" height="300" fill="#eddfbe"/>
   <g fill="#214347" stroke="#bd9857" stroke-width="5">
    ${[34,118,202,286,370].map(x=>`<path d="M${x} 12h65v164h-65zM${x} 77h65M${x} 131h65"/>`).join('')}
   </g>
   <path d="M0 169H480M0 142H480M18 169V142L84 169V142L150 169V142L216 169V142L282 169V142" fill="none" stroke="#442e25" stroke-width="5"/>
   <g fill="#aa472c" stroke="#432823" stroke-width="4">
    <path d="M342 11Q325 13 326 37Q325 48 334 56L309 65Q294 74 293 109Q264 109 274 141H411Q421 109 391 109Q390 74 375 65L351 56Q361 46 358 29Q356 14 342 11Z"/>
    <path d="M315 65Q342 125 371 65M293 109L354 134M391 109L332 134" fill="none" stroke="#ffce7b"/>
    <path d="M273 140H411V170H273Z"/>
   </g>
   <path d="M10 176H470V215H10Z" fill="#d6ab62" stroke="#512e2a" stroke-width="5"/>
   <path d="M4 215H476V290H4Z" fill="#172e32" stroke="#aa472c" stroke-width="7"/>
   <path d="M13 226H467M13 279H467" stroke="#ffdf98" stroke-dasharray="2 10" stroke-linecap="round" stroke-width="4"/>
   <g text-anchor="middle" font-family="Georgia,serif" font-weight="bold">
    <text x="240" y="204" font-size="24" letter-spacing="3" fill="#352322">PALACE THEATRE</text>
    ${small?'':`<text x="342" y="159" font-size="12" fill="#fff3d0">The Road to Mandalay</text><text x="240" y="261" font-size="23" fill="#ffedcb">THE ROAD TO MANDALAY</text>`}
   </g>
  </svg>`
 }
 // F048. Illustrate the aisle without assigning a bay in the model.
 function palaceAisle(small=false){
  const column=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
   <path fill="#d9ccb3" d="M-19 19H19L23 210H-23Z"/>
   <path fill="#ae9e8a" d="M-19 21H-10L-13 210H-23Z"/>
   <path fill="#f4ead2" d="M-27 0H27V8H22L18 21H-18L-22 8H-27ZM-23 205H23V212H28V250H-28V212H-23Z"/>
   <path stroke="#736853" stroke-width="3" d="M-23 10H23M-24 212H24"/>
  </g>`
  const light=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -54V-13" stroke="#8e9b94" stroke-width="2"/><circle r="24" fill="#f6d891" opacity=".09"/><path d="M-12 -9Q0 -19 12 -9Q11 9 0 15Q-10 9 -12 -9" fill="#fff3c9"/></g>`
  return `<svg class="phStair" viewBox="0 0 420 320" ${small?'aria-hidden="true"':'role="img" aria-label="Aisle diagram. Three hanging lights recede between pale columns beside the seats and the paneled wall on the right."'}>
   <rect width="420" height="320" fill="#162c34"/>
   <path d="M0 0H146L242 218H0" fill="#25424a"/>
   <path d="M76 320L251 209H293L420 320Z" fill="#875041"/>
   <path d="M271 213L333 0H420V320L271 229Z" fill="#ae9e8a"/>
   <path d="M285 222L303 133V232ZM318 239L329 75L351 38V253ZM372 265V37L420 0V296Z" fill="#6e6353" stroke="#eddfc5" stroke-width="4"/>
   <path d="M75 0H142L233 199L217 196Z" fill="#7c8d89"/>
   ${small?'':Array.from({length:4},(_,i)=>`<path fill="#934e39" stroke="#142f36" stroke-width="3" d="M${i*35-12} 305v-43q17-16 34-5v48Z"/>`).join('')}
   ${column(219,170,.24)}${column(194,126,.46)}${column(151,85,.72)}${column(103,36,1.18)}
   ${light(258,190,.34)}${light(252,168,.61)}${light(242,116,1.25)}
  </svg>`
 }
 const palaceBanner=(small=false)=>`<svg class="phStair" ${small?'aria-hidden="true"':'role="img" aria-label="Banner diagram. A contest banner rises toward the right above two rows of poles. A rooftop sign below slopes the other way."'} viewBox="0 0 420 320">
<rect width="420" height="320" fill="#e6e2cb"/>
<circle cx="287" cy="140" r="52" fill="#f6f0d9"/>
<path fill="#b6b7a5" d="M0 180H188V209H222V189H285V223H310V266H340V214H398V165H420V320H0Z"/>
<path fill="#827263" d="M0 165L53 180V320H0M84 249L117 229H188L229 247V320H84M350 255L420 221V320H350"/>
<path fill="#455659" d="M117 229H188V320H117M0 175L43 187V204L0 193M361 266L420 238V320H361"/>
<path stroke="#e3c39a" stroke-width="7" d="M130 244V260M153 244V260M176 244V260M127 280V314M178 280V314M92 270L116 261M188 261L229 275"/>
<path fill="#a25c43" d="M116 182L207 194V216L116 204Z"/>
<path stroke="#394844" stroke-width="3" d="M134 206V228M184 213V228M49 107L61 320M31 126L69 123M38 153L66 150M381 146L374 320M352 157H412M356 169H404M359 181H396M339 205L335 303M324 217H355M322 226H353"/>
<path fill="#b84b31" d="M19 46Q232 40 353 10L364 67Q202 94 25 99Z"/>
<g fill="#fff6dc" font-family="Georgia,serif" font-weight="bold" text-anchor="middle" transform="rotate(-5 188 60)">
<text x="190" y="65" font-size="22" letter-spacing="1">PALACE BABY CONTEST</text>
<text x="190" y="81" font-size="11" letter-spacing="1.3">THE CHILD THOU GAVEST ME</text></g>
<path d="M0 310L420 297V320H0Z" fill="#304643"/>
</svg>`
 const palaceArch=(small=false)=>`<svg class="phStair" viewBox="0 0 420 320" ${small?'aria-hidden="true"':'role="img" aria-label="Arch diagram. A decorated half-round field, circular roundel and doorway form three levels above a low rail."'} >
  <rect width="420" height="320" fill="#b4a48f"/>
  <path d="M0 0H420V148H0Z" fill="#31494c"/>
  <path d="M103 149V125A107 107 0 0 1 317 125V149" fill="none" stroke="#e4d4b1" stroke-width="16"/>
  <path d="M133 149a77 83 0 0 1 154 0Z" fill="#76634d" stroke="#e3d2ab" stroke-width="5"/>
  <g stroke="#d8c795" stroke-width="2" fill="none">
   ${Array.from({length:9},(_,i)=>`<path d="M210 145Q${143+i*15} 112 ${151+i*15} 99"/>`).join('')}
   <path d="M132 149H288"/>
  </g>
  <path d="M0 152H420V167H0" fill="#e8d7ae"/>
  <circle cx="210" cy="191" r="17" fill="#bda47a" stroke="#e9d9b4" stroke-width="4"/>
  <path fill="#71675a" d="M62 171H81V282H62ZM339 171H358V282H339Z"/>
  <path fill="#d8c9a8" d="M54 167H89V177H54ZM331 167H366V177H331ZM58 177H72V282H58ZM334 177H348V282H334Z"/>
  <path fill="#e0caa0" d="M145 223H275V231H260V283H160V231H145Z"/>
  <path fill="#293d40" d="M178 238H242V284H178Z"/>
  <g stroke="#eee3c9" stroke-width="5"><path d="M0 284H420M0 316H420"/>
  ${Array.from({length:21},(_,i)=>`<path d="M${10+i*20} 286V314"/>`).join('')}</g>
 </svg>`
 const towerRear=(small=false)=>`<svg class="phStair" viewBox="0 0 420 250" ${small?'aria-hidden="true"':'role="img" aria-label="Rear wall diagram. Two louver fields flank a projecting reader board above a large display. The dark wall base has an unconfirmed opening."'} >
  <rect width="420" height="250" fill="#d3d9d3"/>
  <path d="M10 36H108V24H252V12H410V212H10Z" fill="#d9cdb5" stroke="#796e5d" stroke-width="2"/>
  <path d="M10 158H410V212H10Z" fill="#555d59"/>
  <g fill="#2c413f" stroke="#a59b86" stroke-width="3"><rect x="39" y="63" width="43" height="55"/><rect x="331" y="49" width="52" height="60"/></g>
  <g stroke="#c5c6b6" stroke-width="2">${[0,1,2,3,4,5,6].map(i=>`<path d="M41 ${70+i*7}H80M333 ${57+i*7}H381"/>`).join('')}</g>
  <path d="M128 94L150 80H279V113H150L128 122Z" fill="#38544f" stroke="#213c39" stroke-width="2"/>
  <rect x="150" y="89" width="129" height="22" fill="#ece5d2"/><path d="M157 96H272M157 104H272" stroke="#8f8170" stroke-width="2"/>
  <path d="M126 118H284V186H126Z" fill="#334b48" stroke="#a28b68" stroke-width="4"/>
  <rect x="137" y="130" width="136" height="42" rx="1" fill="#c1a87c"/><path d="M147 151H263" stroke="#eee1c1" stroke-width="3"/>
  <rect x="364" y="177" width="29" height="35" fill="#2d3a3a"/>
  <path d="M0 212H420V250H0" fill="#9ca39b"/><path d="M0 218H420" stroke="#e7dfca" stroke-width="3"/>
 </svg>`
 const towerKiosk=(small=false)=>`<svg class="phStair" viewBox="0 0 420 300" ${small?'aria-hidden="true"':'role="img" aria-label="Box-office diagram. A segmented light strip separates rows of lamps; a faceted kiosk stands beside two visible dark floor inlays."'} >
  <rect width="420" height="300" fill="#d6cbb5"/>
  <path d="M0 0H420V132L85 137 0 100Z" fill="#344849"/>
  <g fill="#f2d9a0">${Array.from({length:8},(_,row)=>Array.from({length:9},(_,col)=>`<circle cx="${11+col*47}" cy="${7+row*14}" r="3"/>`).join('')).join('')}</g>
  <g stroke="#c5b58b" fill="#fff1c6" stroke-width="1.5"><path d="M26 120L293 0H360L58 127Z"/>
  ${Array.from({length:8},(_,i)=>`<path d="M${26+i*33.4} ${120-i*15}L${58+i*37.75} ${127-i*15.875}" fill="none"/>`).join('')}</g>
  <path d="M0 139H230V219H0Z" fill="#5b6760"/><g fill="#384d4d" stroke="#ae9c78" stroke-width="5"><rect x="12" y="146" width="64" height="67"/><rect x="81" y="146" width="64" height="67"/><rect x="150" y="146" width="61" height="67"/></g>
  <path d="M0 219H230L420 245V300H0Z" fill="#bdb5a1"/><path d="M0 280L343 225M5 239L420 285" stroke="#8c8d7d" stroke-width="9"/>
  <g fill="#445757"><ellipse cx="130" cy="252" rx="36" ry="12"/><ellipse cx="245" cy="245" rx="34" ry="11"/></g>
  <path d="M298 112L346 99L402 115V249L354 261L298 240Z" fill="#566764" stroke="#b0a185" stroke-width="4"/>
  <path d="M298 116L346 107L402 118V142L345 130L298 143Z" fill="#e4d4b2"/>
  <path d="M304 149L344 142L396 151V198L344 191L304 198Z" fill="#233a3b" stroke="#c8b89a" stroke-width="3"/>
  <path d="M345 143V193M304 215L344 209L396 217" stroke="#d6c6a6" stroke-width="4"/>
  <path d="M302 136L313 128 325 132 337 123 350 133 365 129 380 138 394 132" stroke="#657471" fill="none" stroke-width="2"/>
 </svg>`
 const towerPassage=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Inner entrance diagram. One angled door leaf reveals a stair; the closed right-hand pair has a circular light."'} >
  <rect width="420" height="270" fill="#e7ded0"/>
  <path d="M30 36H390V211H30Z" fill="#637476"/>
  <path d="M30 36H390V91H30Z" fill="#91a4a3" stroke="#e1d5bb" stroke-width="2"/>
  <path d="M70 36V91M142 36V91M216 36V91M288 36V91M354 36V91" stroke="#c7b79d" stroke-width="5"/>
  <path d="M20 211H400L420 270H0Z" fill="#a49584"/>
  <path d="M160 206L197 101H228L255 206Z" fill="#34484d"/>
  <g stroke="#d9c9a4" stroke-width="2">${Array.from({length:8},(_,i)=>`<path d="M${166+i*4} ${200-i*12}H${248-i*3}"/>`).join('')}</g>
  <path d="M160 202L195 98M246 201L227 98" stroke="#ad9b79" stroke-width="4" fill="none"/>
  <g fill="#ad9e87" stroke="#e0d4b9" stroke-width="3"><path d="M69 97H120V214H69Z"/><path d="M120 97L148 115V230L120 214Z"/><rect x="260" y="92" width="58" height="132"/><rect x="318" y="92" width="58" height="132"/></g>
  <g fill="#374c4c" stroke="#dfcb9f" stroke-width="2"><path d="M120 120A18 18 0 0 0 120 156Z"/><ellipse cx="136" cy="143" rx="6" ry="17"/><circle cx="318" cy="137" r="15"/></g>
  <path d="M318 122V152" stroke="#b0a18a" stroke-width="3"/>
  <path d="M69 200H120M121 200L148 217M261 211H375" stroke="#d5ccbb" stroke-width="9"/>
  <path d="M38 88H60V208H38Z" fill="#43585a" stroke="#b7aa8e" stroke-width="3"/>
  <path d="M40 105H57M40 118H57M40 131H57M40 144H57" stroke="#d6caac" stroke-width="3"/>
  <path d="M30 245H390" stroke="#857665" stroke-width="2" stroke-dasharray="7 7"/>
 </svg>`
 const towerHall=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Auditorium diagram. A central seat bank between two aisles faces the viewer, beneath a probable rear balcony."'} >
  <rect width="420" height="270" fill="#d9d3c4"/>
  <path d="M15 13Q210 -12 405 13V167H15Z" fill="#606765"/>
  <path d="M15 30Q210 -12 405 30M38 48Q210 13 382 48M65 71Q210 35 355 71" fill="none" stroke="#c0b7a3" stroke-width="7"/>
  <path d="M15 35V175M41 50V167M72 70V158M405 35V175M379 50V167M348 70V158" fill="none" stroke="#afa393" stroke-width="9"/>
  <path d="M72 86H348V154H72Z" fill="#303e41"/>
  <path d="M65 103Q210 116 355 103V121Q210 139 65 121Z" fill="#e0d9bc"/>
  <path d="M84 132H336" stroke="#c7b997" stroke-width="5"/>
  <path d="M15 155H405L420 270H0Z" fill="#4e5653"/>
  <path d="M163 155L86 270H113L179 155ZM257 155L334 270H307L241 155Z" fill="#b69f80"/>
  <g fill="#c7b9a1" stroke="#5b5f59" stroke-width="1.4">${Array.from({length:6},(_,i)=>{const y=155+i*17,w=70+i*20,h=6+i*1.3;return Array.from({length:7},(_,j)=>`<rect x="${210-w/2+j*w/7}" y="${y}" width="${w/7-1}" height="${h}" rx="2"/>`).join('')+Array.from({length:4},(_,j)=>`<rect x="${9+j*(130-i*13)/4}" y="${y}" width="${(130-i*13)/4-2}" height="${h}" rx="2"/><rect x="${411-(j+1)*(130-i*13)/4}" y="${y}" width="${(130-i*13)/4-2}" height="${h}" rx="2"/>`).join('')}).join('')}</g>
 </svg>`
 const towerPromotion=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Campaign chronology diagram. The 1963 temporary display is later than the March 1947 reconstruction."'} >
  <rect width="420" height="270" fill="#e0d8c7"/>
  <rect x="26" y="22" width="368" height="144" rx="6" fill="#565e5e"/>
  <rect x="46" y="42" width="328" height="22" fill="#b99b72"/>
  <g fill="#c8c4b7"><rect x="46" y="78" width="88" height="62"/><rect x="166" y="78" width="88" height="62"/><rect x="286" y="78" width="88" height="62"/></g>
  <text x="210" y="57" font-size="15" text-anchor="middle" fill="#252e30">TEMPORARY DISPLAY</text>
  <path d="M42 214H378" stroke="#6c736b" stroke-width="4"/><circle cx="68" cy="214" r="7" fill="#3b6557"/><circle cx="352" cy="214" r="7" fill="#995d42"/>
  <text x="68" y="203" font-size="18" font-weight="bold" text-anchor="middle" fill="#30473d">1947</text><text x="352" y="203" font-size="18" font-weight="bold" text-anchor="middle" fill="#7e4631">1963</text>
  <text x="68" y="244" font-size="12" text-anchor="middle" fill="#30473d">Model date</text><text x="352" y="244" font-size="12" text-anchor="middle" fill="#7e4631">Campaign</text>
 </svg>`
 const duplicateNight=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Shared exposure diagram. Two differently bordered reproductions share the same street scene and traffic."'} >
  <rect width="420" height="270" fill="#e0d8c7"/>
  <rect x="12" y="22" width="190" height="128" fill="#fffdf5"/><g transform="translate(18 30)"><rect width="178" height="112" fill="#29373a"/><path d="M0 22L83 78L83 112H0ZM178 9L96 78L96 112H178Z" fill="#5c6868"/><path d="M0 112L85 78H94L178 112" fill="#8a8981"/><rect x="130" y="12" width="14" height="56" fill="#d5c89a"/><rect x="96" y="42" width="9" height="35" fill="#d5c89a"/><path d="M17 98h31l2 9H12Z M133 93h23l5 8h-31Z" fill="#a5b2ad"/><g stroke="#d6b58a" stroke-width="2"><circle cx="34" cy="98" r="6" fill="none"/><circle cx="145" cy="93" r="6" fill="none"/></g></g>
  <g transform="translate(224 30)"><rect width="178" height="112" fill="#29373a"/><path d="M0 22L83 78L83 112H0ZM178 9L96 78L96 112H178Z" fill="#5c6868"/><path d="M0 112L85 78H94L178 112" fill="#8a8981"/><rect x="130" y="12" width="14" height="56" fill="#d5c89a"/><rect x="96" y="42" width="9" height="35" fill="#d5c89a"/><path d="M17 98h31l2 9H12Z M133 93h23l5 8h-31Z" fill="#a5b2ad"/><g stroke="#d6b58a" stroke-width="2"><circle cx="34" cy="98" r="6" fill="none"/><circle cx="145" cy="93" r="6" fill="none"/></g></g>
  <path d="M52 128L258 128M163 123L369 123" stroke="#b88248" stroke-width="1.5" stroke-dasharray="4 4"/>
  <text x="107" y="176" font-size="15" text-anchor="middle" fill="#303e41">F057 · bordered</text><text x="313" y="176" font-size="15" text-anchor="middle" fill="#303e41">F070 · brighter</text>
  <rect x="30" y="195" width="360" height="46" rx="5" fill="#3f6055"/><text x="210" y="214" font-size="15" text-anchor="middle" fill="#fffdf5">ONE EXPOSURE</text><text x="210" y="232" font-size="12" text-anchor="middle" fill="#fffdf5">1957 attributed · not March 1947</text>
 </svg>`
 const towerComposite=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Composite chronology diagram. Two stacked campaign photographs, a hard join and the later roadshow date."'} >
  <rect width="420" height="270" fill="#e0d8c7"/>
  <rect x="29" y="22" width="140" height="94" rx="4" fill="#535d60"/><rect x="29" y="120" width="140" height="94" rx="4" fill="#7c8783"/>
  <path d="M48 70h102" stroke="#d5c6a5" stroke-width="9"/><path d="M49 151h100M49 164h70" stroke="#e0d8c7" stroke-width="5" stroke-dasharray="3 6"/>
  <path d="M16 118H183" stroke="#a45c41" stroke-width="3" stroke-dasharray="5 3"/>
  <text x="198" y="58" font-size="15" font-weight="bold" fill="#303e41">Upper view</text><text x="198" y="79" font-size="12" fill="#303e41">Film-title panel</text>
  <text x="198" y="122" font-size="13" fill="#90472f">Hard join · 49.7%</text>
  <text x="198" y="155" font-size="15" font-weight="bold" fill="#303e41">Lower view</text><text x="198" y="176" font-size="12" fill="#303e41">Lighted approach</text>
  <rect x="22" y="231" width="376" height="26" rx="4" fill="#3f6055"/><text x="210" y="249" font-size="13" text-anchor="middle" fill="#fffdf5">1959 campaign · not March 1947</text>
 </svg>`
 const melbaProportion=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Lettering proportion diagram. Align the two outer name positions and check the three middle positions independently."'}>
  <rect width="420" height="270" fill="#e0d8c7"/>
  <text x="24" y="38" font-size="14" font-weight="bold" fill="#304345">Earlier display · F059</text>
  <text x="24" y="141" font-size="14" font-weight="bold" fill="#304345">Later display · F030</text>
  <path d="M62 82H358 M62 185H358" stroke="#697a79" stroke-width="2"/>
  ${[62,358].map(x=>`<path d="M${x} 82V185" stroke="#a45c41" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${x}" cy="82" r="6" fill="#a45c41"/><circle cx="${x}" cy="185" r="6" fill="#a45c41"/>`).join('')}
  ${[143,220,285].map((x,i)=>`<path d="M${x} 82L${[142,217,285][i]} 185" stroke="#478073" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${x}" cy="82" r="5" fill="#478073"/><circle cx="${[142,217,285][i]}" cy="185" r="5" fill="#478073"/>`).join('')}
  <text x="210" y="224" font-size="13" text-anchor="middle" fill="#304345">Outer anchors · three held-out centers</text>
  <text x="210" y="247" font-size="13" text-anchor="middle" fill="#304345">Maximum residual 2.8 px at comparison scale</text>
 </svg>`
 const hopeCorner=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Lobby corner diagram. Stair to a turning upper rail, with separate railing and fascia corner picks."'}>
  <rect width="420" height="270" fill="#e0d8c7"/>
  <path d="M40 190L185 112L247 116L382 78 M185 112V137L247 143L382 109" fill="none" stroke="#536b68" stroke-width="7" stroke-linejoin="round"/>
  <path d="M40 210L185 137 M247 143V216" fill="none" stroke="#536b68" stroke-width="5"/>
  ${Array.from({length:8},(_,i)=>`<path d="M${45+i*18} ${188-i*9.7}v20" stroke="#536b68" stroke-width="2"/>`).join('')}
  <path d="M247 54V178" stroke="#ad6348" stroke-width="2" stroke-dasharray="5 5"/>
  <circle cx="247" cy="116" r="6" fill="#ad6348"/><circle cx="247" cy="143" r="6" fill="#ad6348"/>
  <text x="24" y="33" font-size="15" font-weight="bold" fill="#304345">Probable lobby · upper return</text>
  <text x="256" y="54" font-size="12" fill="#304345">Projected corner</text>
  <text x="210" y="244" font-size="13" text-anchor="middle" fill="#304345">Rail and fascia agree in x to about 1.8 px</text>
  <text x="210" y="261" font-size="11" text-anchor="middle" fill="#304345">Schematic only · no measured 1947 room</text>
 </svg>`
 const towerWall=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Wall field diagram. Three schematic decorative fields above a projected wall band; an intermediate point is withheld from the line fit."'} >
  <rect width="420" height="270" fill="#e0d8c7"/>
  <path d="M25 47H395V198L25 141Z" fill="#ede7d8"/>
  <path d="M25 141L395 198V220L25 163Z" fill="#718681"/>
  <path d="M118 47L114 155 M230 47L225 172 M360 47L356 192" stroke="#b0a99b" stroke-width="5"/>
  <g fill="none" stroke="#a49b89" stroke-width="2" stroke-dasharray="5 4"><rect x="36" y="73" width="65" height="50" rx="4"/><rect x="136" y="81" width="73" height="59" rx="4"/><rect x="248" y="92" width="90" height="65" rx="4"/></g>
  <path d="M114 155L356 192" stroke="#ad6348" stroke-width="2"/>
  <g fill="#ad6348"><circle cx="114" cy="155" r="5"/><circle cx="356" cy="192" r="5"/></g>
  <circle cx="225" cy="172" r="6" fill="#ede7d8" stroke="#ad6348" stroke-width="2"/>
  <text x="24" y="28" font-size="15" font-weight="bold" fill="#304345">Repeated wall fields · date unresolved</text>
  <text x="210" y="243" text-anchor="middle" font-size="13" fill="#304345">Outer picks and withheld middle point</text>
  <text x="210" y="260" text-anchor="middle" font-size="11" fill="#304345">Diagram only · ornament and 1947 fit unverified</text>
 </svg>`
 const lampSpacing=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Lamp spacing diagram. Adjacent apparent gaps widen toward the nearer end of the projecting fascia; the canopy underside is separate."'} >
  <rect width="420" height="270" fill="#e0d8c7"/>
  <path d="M38 167L365 56V96L38 190Z" fill="#43585a"/>
  <path d="M38 198L365 112L383 139L38 218Z" fill="#89978d"/>
  <path d="M46 205L372 127" fill="none" stroke="#536760" stroke-width="2"/>
  <g fill="#f4e4af"><circle cx="98" cy="161" r="4"/><circle cx="120" cy="154" r="4"/><circle cx="145" cy="145" r="5"/><circle cx="176" cy="135" r="5"/><circle cx="213" cy="122" r="6"/><circle cx="257" cy="108" r="7"/><circle cx="304" cy="92" r="8"/><circle cx="355" cy="75" r="9"/></g>
  <g stroke="#ad6348" stroke-width="2" fill="none"><path d="M98 147L120 140M98 143V151M120 136V144"/><path d="M304 72L355 55M304 68V76M355 51V59"/></g>
  <g fill="#304345" font-size="13"><text x="60" y="123">Farther</text><text x="300" y="36">Nearer</text><text x="210" y="241" text-anchor="middle">Apparent gap increases with perspective</text><text x="210" y="258" text-anchor="middle" font-size="11">Diagram only · not a metric lamp count or 1947 render</text></g>
 </svg>`
 const crownOpenings=(small=false)=>`<svg class="phStair" viewBox="0 0 420 270" ${small?'aria-hidden="true"':'role="img" aria-label="Crown opening diagram. Five observed openings, with outer endpoints and three withheld centers; one opening below and close paired stacks."'} >
  <rect width="420" height="270" fill="#e0d8c7"/>
  <g stroke="#536b68" fill="none" stroke-width="2"><path d="M42 78H378M42 65V91M378 65V91"/><path stroke-dasharray="4 4" d="M42 112H378"/></g>
  ${Array.from({length:5},(_,i)=>`<rect x="${34+i*84}" y="68" width="16" height="19" rx="1" fill="${i===0||i===4?'#ad6348':'#536b68'}"/>`).join('')}
  <g fill="#536b68"><rect x="34" y="119" width="14" height="21"/><rect x="18" y="152" width="14" height="22"/><rect x="39" y="152" width="14" height="22"/><rect x="18" y="182" width="14" height="22"/><rect x="39" y="182" width="14" height="22"/></g>
  <g fill="#304345" font-size="13"><text x="20" y="25" font-weight="bold">Crown opening sequence</text><text x="210" y="54" text-anchor="middle">Outer centers define the interval</text><text x="210" y="136" text-anchor="middle">Three inner centers agree within 0.5 px</text><text x="78" y="180">Single and paired openings below</text><text x="210" y="239" text-anchor="middle">Pattern only · setback depths unresolved</text><text x="210" y="257" text-anchor="middle" font-size="11">Not a photograph, elevation drawing or measured camera</text></g>
 </svg>`
 const streetDirection=(small=false)=>`<svg class="phStair" viewBox="0 0 440 280" ${small?'aria-hidden="true"':'role="img" aria-label="Street direction diagram. The fascia and curb meet near a common eastward direction; the withheld ceiling seam differs by about seven projected pixels."'} >
  <rect width="440" height="280" fill="#e0d8c7"/>
  <g fill="none" stroke-linecap="round" stroke-width="3"><path stroke="#ad6348" d="M32 57L370 170"/><path stroke="#536b68" d="M45 242L370 170"/><path stroke="#506c90" stroke-dasharray="7 5" d="M38 103L370 159"/></g>
  <circle cx="370" cy="170" r="5" fill="#304345"/><path d="M383 159V170M379 159H387M379 170H387" stroke="#304345" fill="none"/>
  <g fill="#304345" font-size="14"><text x="22" y="26" font-weight="bold">Eastward street direction</text><text x="25" y="49">Fascia edge</text><text x="28" y="100">Ceiling seam (check)</text><text x="28" y="260">Curb lip</text><text x="383" y="187" text-anchor="end">Convergence</text></g>
  ${small?'':`<text x="215" y="208" fill="#304345" font-size="12" text-anchor="middle">Held-out difference about 7 px in the print</text><text x="215" y="225" fill="#304345" font-size="12" text-anchor="middle">1955 view · direction only, not a 1947 camera</text>`}
 </svg>`
 const palaceBladeChronology=(small=false)=>`<svg class="phStair" viewBox="0 0 440 295" ${small?'aria-hidden="true"':'role="img" aria-label="Blade chronology diagram. Pointed ornamental cabinet in 1946 and rounded banded cabinet in 1969. Near matching normalized letter centers are not proof of a shared cabinet."'} >
  <rect width="440" height="295" fill="#e0d8c7"/>
  <g fill="none" stroke-width="3" stroke-linejoin="round">
   <path d="M103 241V82Q103 70 123 53L135 40L147 53Q167 70 167 82V241Z" stroke="#536b68"/>
   <path d="M273 241V74Q273 52 297 51L337 44V241Z" stroke="#ad6348"/>
   <path d="M277 69Q282 55 299 55L337 47M277 77Q282 63 300 63L337 55" stroke="#ad6348" stroke-width="2"/>
  </g>
  <g fill="#304345" font-size="14" text-anchor="middle"><text x="220" y="22" font-weight="bold">Similar spacing, different blade cabinets</text><text x="135" y="261">1946 · pointed</text><text x="305" y="261">1969 · rounded</text><text x="220" y="283" font-size="11">Schematic comparison · not an elevation or a measured model</text></g>
  <g font-size="18" text-anchor="middle" font-weight="bold">${Array.from('PALACE', (letter,i)=>`<text x="135" y="${88+i*28}" fill="#536b68">${letter}</text><text x="305" y="${88+i*28}" fill="#ad6348">${letter}</text>`).join('')}</g>
 </svg>`
 const majesticWindowProjection=(small=false)=>`<svg class="phStair" viewBox="0 0 440 295" ${small?'aria-hidden="true"':'role="img" aria-label="Window projection diagram. Earlier nearly frontal window row and later compressed oblique row. Three anchors, two held-out checks, two hidden or uncertain. Not a calibrated model."'}>
 <rect width="440" height="295" fill="#e0d8c7"/>
 <g fill="#304345" font-size="14" text-anchor="middle"><text x="220" y="25" font-weight="bold">Same window order, different projection</text><text x="220" y="51">Earlier frontal view</text><text x="220" y="134">1967 oblique view</text><text x="220" y="259" font-size="12">Three anchors · two held-out checks</text><text x="220" y="279" font-size="11">Schematic only · no absolute dimensions or camera</text></g>
 <g stroke="#899395" stroke-width="2"><path d="M40 91H400M40 176H400"/></g>
 <g fill="#536b68">${[40,166,400].map(x=>`<rect x="${x-6}" y="80" width="12" height="22" rx="2"/>`).join('')}${[40,218,400].map(x=>`<rect x="${x-6}" y="165" width="12" height="22" rx="2"/>`).join('')}</g>
 <g fill="#ad6348">${[113,326].map(x=>`<circle cx="${x}" cy="91" r="6"/>`).join('')}${[149,359].map(x=>`<circle cx="${x}" cy="176" r="6"/>`).join('')}</g>
 <g fill="none" stroke="#7a7770" stroke-dasharray="4 3" stroke-width="2">${[219,272].map(x=>`<rect x="${x-8}" y="81" width="16" height="20"/>`).join('')}${[275,316].map(x=>`<rect x="${x-8}" y="166" width="16" height="20"/>`).join('')}</g>
 <g font-size="12" fill="#304345" text-anchor="middle"><text x="220" y="215">Green: fit · orange: withheld · outline: uncertain</text><text x="220" y="234">Later blade and depth limit the comparison</text></g>
 </svg>`
 const melbaCampaignChronology=(small=false)=>`<svg class="phStair" viewBox="0 0 440 295" ${small?'aria-hidden="true"':'role="img" aria-label="Chronology diagram: 1941 and 1948 photographs support earlier theater signage; December 1952–January 1953 Bwana Devil promotion excluded; later Cinerama campaign excluded. No new geometry."'}>
 <rect width="440" height="295" fill="#e0d8c7"/>
 <g font-size="14" fill="#304345" text-anchor="middle"><text x="220" y="26" font-weight="bold">Melba: frontage versus publicity</text><text x="220" y="49" font-size="11">Chronology · schematic, not an elevation</text></g>
 <path d="M34 90H406" stroke="#899395" stroke-width="2"/>
 <g fill="#536b68"><circle cx="48" cy="90" r="6"/><circle cx="180" cy="90" r="6"/></g><circle cx="117" cy="90" r="7" fill="#304345"/>
 <g fill="#ad6348"><circle cx="287" cy="90" r="7"/><circle cx="392" cy="90" r="6"/></g>
 <g fill="#304345" font-size="12" text-anchor="middle"><text x="48" y="77">1941</text><text x="117" y="112">1947</text><text x="180" y="77">1948</text><text x="287" y="77">1952–53</text><text x="392" y="77">1954</text></g>
 <g font-size="12" text-anchor="middle"><rect x="21" y="137" width="198" height="90" rx="4" fill="#c7d3c9"/><rect x="230" y="137" width="189" height="90" rx="4" fill="#dfc3b1"/>
 <g fill="#304345"><text x="120" y="157" font-weight="bold">Retain existing earlier sign</text><text x="120" y="179">Blade · M crest · name crown</text><text x="120" y="200">Earlier views support form</text>
 <text x="324" y="157" font-weight="bold">Exclude later campaigns</text><text x="324" y="179">Raised frame · portable panels</text><text x="324" y="200">Film bills and later hardware</text></g></g>
 <g font-size="11" fill="#304345" text-anchor="middle"><text x="220" y="253">Bwana Devil opened in Dallas December 25, 1952</text><text x="220" y="271">Exact exposure unknown · no new model dimensions</text></g>
 </svg>`
 const picketContext=(small=false)=>`<svg class="phStair" viewBox="0 0 440 295" ${small?'aria-hidden="true"':'role="img" aria-label="Schematic west to east theater order: Palace, probable Tower, Melba Elm entrance. The 1955 protest is later history, not a March 1947 scene."'}>
 <rect width="440" height="295" fill="#e0d8c7"/>
 <g font-size="14" fill="#304345" text-anchor="middle"><text x="220" y="27" font-weight="bold">Elm Street · 1955 picket context</text><text x="220" y="49" font-size="11">North sidewalk · schematic, not to scale</text></g>
 <g stroke="#536b68" stroke-width="1.5"><rect x="22" y="75" width="116" height="65" rx="4" fill="#c7d3c9"/><rect x="162" y="75" width="116" height="65" rx="4" fill="#dfc3b1" stroke-dasharray="4 3"/><rect x="302" y="75" width="116" height="65" rx="4" fill="#c7d3c9"/></g>
 <g fill="#304345" font-size="12" text-anchor="middle"><text x="80" y="96" font-weight="bold">Palace</text><text x="80" y="119">Distant blade</text><text x="220" y="96" font-weight="bold">Tower?</text><text x="220" y="119">Probable marquee</text><text x="360" y="96" font-weight="bold">Melba</text><text x="360" y="119">Elm entrance</text></g>
 <path d="M408 162H32l10 -6m-10 6 10 6" stroke="#304345" stroke-width="2" fill="none"/>
 <g fill="#304345" font-size="11"><text x="33" y="185">West</text><text x="408" y="185" text-anchor="end">East</text><text x="220" y="185" text-anchor="middle">View along Elm</text></g>
 <rect x="22" y="207" width="396" height="63" rx="4" fill="#dfc3b1"/>
 <g fill="#304345" text-anchor="middle" font-size="12"><text x="220" y="228" font-weight="bold">1955 · protest against segregation</text><text x="220" y="247">Exact exposure day unknown</text><text x="220" y="263" font-size="11">Later event and signage excluded from the 1947 model</text></g>
 </svg>`
 const majesticBillProjection=(small=false)=>`<svg class="phStair" viewBox="0 0 440 295" ${small?'aria-hidden="true"':'role="img" aria-label="Abstract chart of vertical residuals in the 1969 image: held-out top edge minus 0.4 pixels, bottom edge plus 1.1 pixels, later curved top return plus 6.1 pixels. No measured depth."'}>
 <rect width="440" height="295" fill="#e0d8c7"/>
 <g font-family="sans-serif" fill="#304345"><text x="220" y="27" text-anchor="middle" font-size="15" font-weight="bold">Projected bill-edge residuals</text><text x="220" y="47" text-anchor="middle" font-size="11">1969 image · approximate pixels, not depth</text></g>
 <g stroke="#8b9186" stroke-width="1"><path d="M133 70V210M166 70V210M232 70V210M298 70V210M364 70V210"/><path d="M166 68V213" stroke="#304345" stroke-width="2"/></g>
 <g fill="#304345" font-size="11" text-anchor="middle"><text x="133" y="225">−1</text><text x="166" y="225">0</text><text x="232" y="225">+2</text><text x="298" y="225">+4</text><text x="364" y="225">+6</text></g>
 <g fill="#304345" font-size="11"><text x="18" y="95">Top held out</text><text x="18" y="147">Bottom held out</text><text x="18" y="199">Top return</text></g>
 <g fill="#627e73"><rect x="152.8" y="81" width="13.2" height="18" rx="2"/><rect x="166" y="133" width="36.3" height="18" rx="2"/></g><rect x="166" y="185" width="201.3" height="18" rx="2" fill="#a96a50"/>
 <g fill="#304345" font-size="12" font-weight="bold"><text x="147" y="95" text-anchor="end">−0.4</text><text x="208" y="147">+1.1</text><text x="374" y="199">+6.1</text></g>
 <g fill="#304345" font-size="11" text-anchor="middle"><text x="220" y="250">Straight-edge fit: x = 170 and 440; held out x = 300</text><text x="220" y="269">Curved return at x = 491 · approximate picks ±2 px</text><text x="220" y="285">No metric depth or March 1947 geometry inferred</text></g>
 </svg>`
 const slip=v=>v.id==='elm-f071'?majesticBillProjection(true):v.id==='elm-f069'?picketContext(true):v.id==='elm-f068'?melbaCampaignChronology(true):v.id==='elm-f067'?majesticWindowProjection(true):v.id==='elm-f066'?palaceBladeChronology(true):v.id==='elm-f065'?streetDirection(true):v.id==='elm-f064'?crownOpenings(true):v.id==='elm-f063'?lampSpacing(true):v.id==='elm-f062'?towerWall(true):v.id==='elm-f061'?hopeCorner(true):v.id==='elm-f059'?melbaProportion(true):v.id==='elm-f058'?towerComposite(true):['elm-f057','elm-f070'].includes(v.id)?duplicateNight(true):v.id==='elm-f056'?towerPromotion(true):v.id==='elm-f055'?towerHall(true):v.id==='elm-f054'?towerPassage(true):v.id==='elm-f053'?towerKiosk(true):v.id==='elm-f052'?towerRear(true):v.id==='elm-f051'?palaceArch(true):v.id==='elm-f049'?palaceBanner(true):v.id==='elm-f048'?palaceAisle(true):v.id==='elm-f046'?palaceCampaign(true):v.id==='elm-f045'?palaceLounge(true):v.id==='elm-f044'?palaceLobby(true):v.id==='elm-f043'?palaceHall(true):v.id==='elm-f042'?popcorn(true):v.id==='elm-f036'?auditorium(true):v.id==='elm-f005'?lobbyStair(true):`<span class="phSlip">${esc(v.id.slice(4).toUpperCase())}<small>${esc(v.kind)}</small></span>`
 const card=(v,origin='')=>`<a class="phCard" href="#${v.route}" data-entity="${v.route}" data-ph-from="${origin}">
  <span class="phPrint">${art(v)?`<img loading="lazy" alt="" src="${art(v)}">`:slip(v)}<b>${label(v)}</b></span>
  <span class="phMeta">${esc(v.date)} · ${v.advertised?'Advertised venue':v.seen.length?v.seen.length+(v.seen.length===1?' building':' buildings'):'No building links'}</span>
  <strong>${esc(v.title)}</strong><span>${esc(v.place)}</span></a>`
 const grid=(list,key)=>`<div class="phGrid">${list.map(v=>card(v,key)).join('')}</div>`
 function attach(b,gallery){
  const list=reverse.get(b.key)
  if(!list)return
  gallery.previousElementSibling.insertAdjacentHTML('beforebegin',`<section class="phRelated" aria-label="Photographs of ${esc(b.name)}">
   <div class="phLine"><h2>Photographs (${list.length})</h2><a href="#photos" data-ph-filter="${b.key}">See all in Photographs →</a></div>${grid(list,b.key)}</section>`)
  // Do not display the same picture twice in the reference section.
  const refs=[...gallery.children]
  refs.forEach((node,i)=>{if(list.some(v=>v.source===b.photos[i][0]))node.hidden=true})
  if(refs.every(node=>node.hidden))gallery.previousElementSibling.hidden=gallery.hidden=true
 }
 const el=()=>$('#photos')
 let current='',state={},filters={},comingFrom='',filterBy=''
 const capture=()=>({current,filters:{...filters},state:{...state}})
 document.addEventListener('click',e=>{
  const a=e.target.closest('.phCard,.phRelated a,#photos a[href^="#"]')
  if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  comingFrom=a.dataset.phFrom||''
  filterBy=a.dataset.phFilter||''
  navigateAtlas(a.hash.slice(1))
 })
 function listPage(root){
  const select=(id,label,choices)=>`<label>${label}<select data-choice="${id}"><option value="">All</option>${choices.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select></label>`
  const decade=v=>{
   const year=v.date.match(/\d{4}/)?.[0]
   return year?Math.floor(Number(year)/10)*10+'s':'Uncertain'
  }
  const decades=[...new Set(entries.map(decade))].sort()
  const options=[...reverse.keys()].map(k=>[k,name(k)]).sort((a,b)=>a[1].localeCompare(b[1]))
  root.innerHTML=`<div class="phLine"><h1>Photographs</h1><small class="phMeta">${views[0].original?'Private review · Dallas':'Dallas · Picture collection'}</small></div>
   <p>Explore Dallas across the years. ${entries.filter(v=>v.model).length} views include a reconstruction of March 2, 1947. Building links can identify an earlier or later use of the same site.</p>
   <div class="phTools"><label>Search<input type="search" data-choice="q" placeholder="Street, photographer or year"></label>
   ${select('building','Building',options)}${select('decade','Decade',decades.map(d=>[d,d]))}
   ${select('light','Light',[['Day','Day'],['Night','Night'],['Other','Indoor or unknown']])}${select('type','View',[['pair','Reconstruction'],['single','Without reconstruction'],['better','Larger copy'],['unplaced','No building links']])}
   <button data-clear>Reset</button></div>
   <p class="phMeta" role="status" id="phCount"></p><div id="phList"></div>`
  const fields=root.querySelectorAll('[data-choice]')
  function update(){
   const words=normalize(filters.q||'').split(' ').filter(Boolean)
   const filtered=entries.filter(v=>(!filters.building||v.seen.some(a=>a[0]===filters.building))&&
    (!filters.decade||filters.decade===decade(v))&&(!filters.light||filters.light===v.light)&&
    (!filters.type||({pair:!!v.model,single:!v.model,better:v.upgrade,unplaced:!v.seen.length})[filters.type])&&words.every(w=>normalize(v.terms.join(' ')).includes(w)))
   $('#phCount').textContent=filtered.length+' of '+entries.length+' records'
   $('#phList').innerHTML=filtered.length?grid(filtered,filters.building):'<p>No views match these filters. Try another decade or reset the search.</p>'
  }
  for(const f of fields){
   const key=f.dataset.choice
   f.value=filters[key]||''
   f.oninput=()=>{filters[key]=f.value;update()}
  }
  $('[data-clear]').onclick=()=>{filters={};for(const f of fields)f.value='';update()}
  update()
 }
 function site(root,id){
  const b=sites[id],key='@'+id.slice(5)
  root.innerHTML=`<a href="#photos">← Photographs</a><h1>${esc(b.name)}</h1><p>${esc(b.address)} · Survey ${b.key}</p>${b.note?`<p>${esc(b.note)}</p>`:''}<p>This location has a surveyed footprint. Its full architectural entry is still in development.</p>
    <button data-locate>Show on World Map</button><h2>Photographs</h2>${grid(reverse.get(key),key)}`
  $('[data-locate]').onclick=e=>website.world.showSubject(path(key),e.currentTarget)
 }
 function view(root,v){
  const sourceOnly=!v.original&&!v.model
  const paired=!!(v.original&&v.model)
  const modes=paired?[['pair','Side by side'],['wipe','Slider'],['photo','Photo'],['model','Model']]:[]
  state.mode??=paired?(matchMedia('(max-width:650px)').matches?'photo':'pair'):v.original?'photo':sourceOnly?'source':'model'
  state.zoom??=1;state.dx??=0;state.dy??=0;state.cut??=50;state.pins??=false
  const pin=(row,i)=>`<button class="phPin" data-point="${i}" aria-label="${i+1}. ${esc(name(row[0]))}" style="left:${row[1]}%;top:${row[2]}%">${i+1}</button>`
const tip=([key,x,y,hint],i)=>`<aside hidden class="phTip" aria-label="${esc(name(key))}">
    <span>${i+1}</span>${website.card(path(key))}
    <button data-close-tip="${i}" aria-label="Close ${esc(name(key))}">×</button>
    </aside>`

  function pane(kind,src,title){
   return !src?'':`<figure class="phPane ph-${kind}">
     <figcaption>${title}</figcaption><div class="phFrame"><div class="phMove">
      <img alt="${esc(title+' · '+v.title+' · '+v.place)}" draggable="false" src="${src}">
      ${kind==='photo'?v.seen.map(pin).join(''):''}</div></div></figure>`
  }
  const position=entries.indexOf(v)
  const next=entries[(position+1)%entries.length],prev=entries[(position+entries.length-1)%entries.length]
  root.innerHTML=`<article class="phView mainCard" data-entity="${v.route}">
    <div class="phLine"><a href="#photos">← Photographs</a><nav><a href="#${prev.route}" aria-label="Previous photograph">← Prev</a> &nbsp; ${position+1} / ${entries.length} &nbsp; <a href="#${next.route}" aria-label="Next photograph">Next →</a></nav></div>
    <h1>${esc(v.title)}</h1><p class="phMeta">${esc(v.place)} · ${esc(v.date)}${v.model?' · Approximate view':''}</p>
    <div class="phBar" ${sourceOnly?'hidden':''}><div>${modes.map(([id,text])=>`<button data-ph-mode="${id}">${text}</button>`).join('')}</div>
    <div>${v.original&&v.seen.length?'<button data-pins>Markers</button>':''}<button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="0" aria-label="Reset view">100%</button><button data-zoom="1" aria-label="Zoom in">+</button></div></div>
    <div class="phStage" ${sourceOnly?'hidden':''} tabindex="0" aria-label="Image viewer. Use plus or minus to zoom and arrow keys to pan.">
     ${pane('photo',v.original,'Photograph · '+esc(v.date))}${pane('model',v.model,'Model · March 2, 1947')}
     <div class="phPopups">${v.original?v.seen.map(tip).join(''):''}</div>
    </div>
    <label class="phCut" hidden>Photo<input type="range" min="0" max="100" aria-label="Percentage of photograph visible">Model</label>
    <p class="phHint" role="status"></p>
    ${v.id==='elm-f005'?`<figure class="phStairStudy">${lobbyStair()}<figcaption>Reading the 1920s stair · Diagram only. The step count and dimensions are illustrative.</figcaption></figure>`:''}
    ${v.id==='elm-f036'?`<figure class="phStairStudy">${auditorium()}<figcaption>Facing the audience · The dots show where people sit. The spacing, colors and number of seats are illustrative.</figcaption></figure>`:''}
    ${v.id==='elm-f046'?`<figure class="phStairStudy">${palaceCampaign()}<figcaption>Marquee diagram · The film title appears twice in the 1926 photograph. This sketch simplifies the lettering, windows and trim. Colors are illustrative.</figcaption></figure>`:''}
    ${['elm-f057','elm-f070'].includes(v.id)?`<figure class="phStairStudy">${duplicateNight()}<figcaption>Shared exposure diagram · Different border, crop and tonal treatment; the same vehicles and people align. Abstract illustration, not reproduced artwork or a matching 1947 camera.</figcaption></figure>`:''}
    ${v.id==='elm-f071'?`<figure class="phStairStudy">${majesticBillProjection()}<figcaption>Projected bill-edge diagnostic · approximate image-space residuals distinguish the straight field from the curved return. This analytical chart is not a reproduced photograph, calibrated camera, measurement of depth or evidence of March 1947 geometry.</figcaption><p><a href="#photos/elm-f003">Compare the earlier open-canopy façade · F003</a></p></figure>`:''}
    ${v.id==='elm-f069'?`<figure class="phStairStudy">${picketContext()}<figcaption>Theatre Row context · R. C. Hickman photographed a 1955 picket against segregation. The westward view places the Palace beyond the probable Tower marquee and the Melba entrance. No exact exposure day or new March 1947 dimensions are established. Schematic, not a photograph or measured map.</figcaption><p><a href="#photos/elm-f068">Compare the 1952 publicity campaign · F068</a></p></figure>`:''}
    ${v.id==='elm-f068'?`<figure class="phStairStudy">${melbaCampaignChronology()}<figcaption>Campaign chronology · Earlier street views support the existing blade and crown. The Dallas opening of Bwana Devil is documented on December 25, 1952; the precise exposure is unknown. The later advertising and obscured entrance do not support a 1947 geometry change. Schematic, not a photograph or measured elevation.</figcaption><p><a href="#photos/elm-f030">Compare the later Cinerama program · F030</a></p></figure>`:''}
    ${v.id==='elm-f067'?`<figure class="phStairStudy">${majesticWindowProjection()}<figcaption>Window projection diagram · Three horizontal sill-center anchors fit a projective mapping between F003 and F067. Two withheld centers agree to about 4–5 pixels at the later scale. The central blade and uncertain points prevent a full camera solve; schematic only, not a photograph or measured elevation.</figcaption></figure>`:''}
    ${v.id==='elm-f066'?`<figure class="phStairStudy">${palaceBladeChronology()}<figcaption>Blade chronology diagram · Four withheld letter centers differ vertically by at most about 4.2 pixels after normalizing the outer centers to the 1969 print. The later cabinet profile and marquee differ from 1946. Schematic only, not a measured elevation, photograph or model.</figcaption></figure>`:''}
    ${v.id==='elm-f065'?`<figure class="phStairStudy">${streetDirection()}<figcaption>Street direction diagram · A line on the fascia and one on the curb meet near (750,651) in the later print; the withheld ceiling seam misses vertically by about 7 pixels. Schematic convergence, not a reproduced photograph, measured camera or March 1947 design.</figcaption></figure>`:''}
    ${v.id==='elm-f064'?`<figure class="phStairStudy">${crownOpenings()}<figcaption>Crown opening diagram · Five upper apertures; the three inner centers agree with the outer-endpoint interpolation to within 0.5 projected pixels. Abstract sequence only; not a reproduced photograph or measured setback plan.</figcaption></figure>`:''}
    ${v.id==='elm-f063'?`<figure class="phStairStudy">${lampSpacing()}<figcaption>Lamp spacing diagram · Apparent spacing increases toward the near end of the advertising fascia; the canopy underside is separate. Abstract evidence schematic, not a copy of the photograph or a measured 1947 lamp layout.</figcaption></figure>`:''}
    ${v.id==='elm-f062'?`<figure class="phStairStudy">${towerWall()}<figcaption>Wall field diagram · Three decorative fields and the projected wall band, with a withheld intermediate point. Abstract evidence schematic, not a copy of the murals, measured wall or 1947 render.</figcaption></figure>`:''}
    ${v.id==='elm-f061'?`<figure class="phStairStudy">${hopeCorner()}<figcaption>Lobby corner diagram · Separate railing and fascia picks agree in horizontal position to about 1.8 pixels. Illustrative stair and upper return, not a measured floor plan, camera or March 1947 interior.</figcaption></figure>`:''}
    ${v.id==='elm-f059'?`<figure class="phStairStudy">${melbaProportion()}<figcaption>Lettering proportion diagram · Outer name positions align, with three held-out centers within 2.8 pixels of the later comparison. Not a measured camera or new model; temporary advertising omitted.</figcaption></figure>`:''}
    ${v.id==='elm-f058'?`<figure class="phStairStudy">${towerComposite()}<figcaption>Composite chronology diagram · Two stacked views separated at approximately half the frame; the later campaign does not establish a single camera or the March 1947 canopy. Abstract illustration, not reproduced film artwork.</figcaption></figure>`:''}
    ${v.id==='elm-f056'?`<figure class="phStairStudy">${towerPromotion()}<figcaption>Campaign chronology · Abstract display and date contrast, not a reproduction of the film artwork or a measured lobby. The 1963 campaign is excluded from the 1947 model.</figcaption></figure>`:''}
    ${v.id==='elm-f055'?`<figure class="phStairStudy">${towerHall()}<figcaption>Auditorium diagram · Probable rearward view, central seat bank and two aisles beneath the broad upper front. Illustrative arrangement, not measured seat counts, a model render or a verified 1947 interior.</figcaption></figure>`:''}
    ${v.id==='elm-f054'?`<figure class="phStairStudy">${towerPassage()}<figcaption>Inner entrance diagram · A door leaf stands angled beside the stairs; the closed pair has a split circular light. Schematic opening-era arrangement, not a model render or surveyed 1947 route.</figcaption></figure>`:''}
    ${v.id==='elm-f053'?`<figure class="phStairStudy">${towerKiosk()}<figcaption>Box-office diagram · Segmented ceiling strip, small lamps, kiosk and two visible floor inlays. Schematic opening-era arrangement, not a new game render or measured 1947 layout.</figcaption></figure>`:''}
    ${v.id==='elm-f052'?`<figure class="phStairStudy">${towerRear()}<figcaption>Rear wall diagram · Louvers, display and base band on Pacific. Colors, spacing and depth are schematic. Compare the Elm kiosk; the display was not a public entrance.</figcaption></figure>`:''}
    ${v.id==='elm-f051'?`<figure class="phStairStudy">${palaceArch()}<figcaption>Arch diagram · Compare the three stacked levels with the right edge of the auditorium view. Colors, ornament and spacing are schematic; the surveyed bay is unknown.</figcaption></figure>`:''}
    ${v.id==='elm-f049'?`<figure class="phStairStudy">${palaceBanner()}<figcaption>Banner diagram · The two signs slope in opposite directions. Colors and lettering are illustrative. The supports are unknown.</figcaption></figure>`:''}
    ${v.id==='elm-f048'?`<figure class="phStairStudy">${palaceAisle()}<figcaption>Aisle diagram · Follow the three pendants toward the far end. Colors, column spacing and the length of the passage are illustrative.</figcaption></figure>`:''}
    ${v.id==='elm-f045'?`<figure class="phStairStudy">${palaceLounge()}<figcaption>Lounge diagram · Selected details from the opening view. The colors and proportions are illustrative. The view gives no indication of where the door led.</figcaption></figure>`:''}
    ${v.id==='elm-f044'?`<figure class="phStairStudy">${palaceLobby()}<figcaption>Lobby diagram · The dark bands show the direction of the floor pattern in 1921. Colors and dimensions are illustrative. The position of the later street doors remains uncertain in this view.</figcaption></figure>`:''}
    ${v.id==='elm-f043'?`<figure class="phStairStudy">${palaceHall()}<figcaption>Seating diagram · The rows curve away from the balcony toward the far wall. Colors, spacing and the number of seats are illustrative. The 1947 floor plan remains unknown.</figcaption></figure>`:''}
    ${v.id==='elm-f042'?`<figure class="phStairStudy">${popcorn()}<figcaption>Counter diagram · The tray, bin and drawer show how the counter worked. The colors and proportions are illustrative. Its position in the theater is unknown.</figcaption></figure>`:''}
    <div class="phInfo"><div><h2>${v.model?'What to compare':'Look closer'}</h2><p>${esc(v.look)}</p><p>${esc(v.caveat)}</p>
    ${v.detail?`<details><summary>Streetcar 433 · Detail of the same photograph</summary><img alt="Paul’s Shoes and Grant’s beside the streetcar" loading="lazy" src="${v.detail}"></details>`:''}
     ${v.related?`<p><a href="#photos/${v.related}">Related view · ${esc(index.get(v.related).title)}</a></p>`:''}
    ${v.companion?`<p><a href="#photos/${v.companion}">${['elm-f049','elm-f046','elm-f052','elm-f056'].includes(v.id)?'Compare the advertising':v.id==='elm-f029'?'Compare the display':v.id==='elm-f030'?'Compare the lettering':v.id==='elm-f059'?'Compare the earlier interior':v.id==='elm-f055'?'Compare the audience view':v.id==='elm-f006'?'Compare the 1955 marquee view':v.id==='elm-f001'?'Compare the later blade':v.id==='elm-f003'?'Compare the later façade view':v.id==='elm-f016'?'Compare the later 3-D campaign':v.id==='elm-f065'?'Compare the westward 1955 picket view':['elm-f004','elm-f009'].includes(v.id)?'Compare the daylight view':'Compare the columns'} · ${esc(index.get(v.companion).title)}</a></p>`: ''}
    ${v.id==='elm-f006'?'<p><a href="#photos/elm-f071">Compare the later 1969 side view · F071</a></p>':''}
    ${v.ref?`<p class="phMeta">${v.id.slice(4).toUpperCase()} · ${v.ref} · ${esc(v.kind)}${v.original?' · '+esc(v.dimensions)+' px':''}${v.original&&v.upgrade?' · Larger copy':''}</p>`:''}
    <p class="phCredit">${esc(v.credit)}<br><a target="_blank" rel="noopener noreferrer" href="${esc(v.source)}">Open archival source ↗</a>${v.evidence?` · <a target="_blank" rel="noopener noreferrer" href="${esc(v.evidence)}">Additional evidence</a>`:''}</p>
    ${v.rights?`<details><summary>Image rights and reuse</summary><p>${esc(v.rights)} <a href="${esc(v.policy)}" target="_blank" rel="noopener noreferrer">Review terms</a></p></details>`:''}</div>
    <section><h2>${v.advertised?'Theater named on the banner':'Buildings in this photograph'}</h2>${v.advertised?'<p>The map shows the Palace on Elm Street. The street in this photograph remains unidentified.</p>':''}<p>${!v.seen.length?'No building marker has been assigned to this item.':v.original?'Hover over a marker to preview a building. Select it to keep the card open.':'Open the source to see the historical image.'}</p>
    ${v.seen.map(([k,x,y,text],i)=>`<div class="phRow" data-spot="${i}">
     ${v.original?`<button data-point="${i}" aria-label="Locate ${esc(name(k))}">${i+1}</button>`:''}
     ${website.card(path(k))}
     <button data-map-key="${k}" aria-label="Show ${esc(name(k))} on World Map">Map</button></div>`).join('')}
    </section></div></article>`
  const stage=$('.phStage'),cut=$('.phCut'),slider=cut.querySelector('input')
  slider.value=state.cut
// Floating cards stay at reading size regardless of the photograph zoom.
  state.pinned??=[]
  const pins=[...root.querySelectorAll('.phPin')]
  const tips=[...root.querySelectorAll('.phTip')]
  const layer=$('.phPopups')
  let hover=null
  function layout(){
   if(!tips.length)return
   const visible=state.pins&&!['model','wipe'].includes(state.mode)
   const base=stage.getBoundingClientRect()
   const frame=$('.ph-photo .phFrame').getBoundingClientRect()
   const occupied=[]
   const gap=5
   const intersects=(a,b)=>a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y
   const anchors=pins.map(pin=>{
    const r=pin.getBoundingClientRect()
    const x=r.left+r.width/2,y=r.top+r.height/2
    if(x<frame.left||y<frame.top||x>frame.right||y>frame.bottom)return null
    const point={x:x-base.left-stage.clientLeft,y:y-base.top-stage.clientTop}
    occupied.push({x:point.x-17,y:point.y-17,w:34,h:34})
    return point
   })
   for(const [i,tip] of tips.entries()){
    const locked=state.pinned.includes(i)
    tip.hidden=!visible||(!locked&&i!==hover)
    tip.classList.toggle('locked',locked)
    pins[i].setAttribute('aria-pressed',locked)
    if(tip.hidden)continue
    tip.classList.remove('docked')
    const {offsetWidth:w,offsetHeight:h}=tip
    const point=anchors[i]
    let best,score=Infinity
    if(point){
     const {x,y}=point
     const bound=(t,max)=>Math.max(0,Math.min(max,t))
     const candidates=[[x-w/2,y-h-23],[x-w/2,y+23],[x+23,y-h/2],[x-w-23,y-h/2]]
     for(let u=0;u+h<=stage.clientHeight;u+=h+gap)
      for(let l=0;l+w<=stage.clientWidth;l+=w+gap)candidates.push([l,u])
     for(const [l,u] of candidates){
      const box={x:bound(l,stage.clientWidth-w),y:bound(u,stage.clientHeight-h),w,h}
      if(occupied.some(b=>intersects(b,box)))continue
      const cost=Math.hypot(box.x+w/2-x,box.y+h/2-y)
      if(cost<score){best=box;score=cost}
     }
    }
    if(best){
     occupied.push(best)
     tip.style.left=best.x+'px';tip.style.top=best.y+'px'
    }else tip.classList.add('docked')
   }
   layer.classList.toggle('hasDock',tips.some(t=>!t.hidden&&t.classList.contains('docked')))
  }
  for(const [i,p] of pins.entries()){
   p.onpointerenter=e=>{if(e.pointerType!=='touch'){hover=i;layout()}}
   p.onfocus=()=>{hover=i;layout()}
   p.onpointerleave=p.onblur=()=>{if(hover===i){hover=null;layout()}}
  }
  if(tips.length){
   observer=new ResizeObserver(layout)
   observer.observe(stage)
   observer.observe($('.ph-photo .phFrame'))
  }

  function draw(){
   const {mode,zoom,dx,dy,cut:percent,pins,spot}=state
   stage.dataset.view=mode
   stage.dataset.zoomed=String(zoom>1)
   if(v.ratio)stage.style.setProperty('--ratio',v.ratio)
   stage.style.setProperty('--cut',percent+'%')
   stage.style.setProperty('--scale',zoom)
   cut.hidden=mode!=='wipe'
   for(const img of root.querySelectorAll('.phMove'))img.style.transform=`translate(${dx}%,${dy}%) scale(${zoom})`
   for(const btn of root.querySelectorAll('[data-ph-mode]'))btn.setAttribute('aria-pressed',btn.dataset.phMode===mode)
   for(const btn of root.querySelectorAll('[data-point]')){
    if(btn.classList.contains('phPin'))btn.hidden=!pins||mode==='wipe'
    btn.setAttribute('aria-pressed',+btn.dataset.point===spot)
   }
   for(const r of root.querySelectorAll('[data-spot]'))r.classList.toggle('phActive',+r.dataset.spot===spot)
   layout()
   if(v.original&&v.seen.length)$('[data-pins]').setAttribute('aria-pressed',pins&&!['wipe','model'].includes(mode))
   $('[data-zoom="0"]').textContent=Math.round(zoom*100)+'%'
   $('.phHint').textContent=mode==='wipe'?'Approximate alignment · Move the slider to compare silhouettes.':spot!=null&&pins&&mode!=='model'?name(v.seen[spot][0])+' · '+v.seen[spot][3]:zoom>1?'Drag the image or use arrow keys to pan.':sourceOnly?'Open the archival source below to view this item.':!v.seen.length?'Zoom for detail.':v.original?'Zoom for detail. Select Markers to identify buildings.':'Model preview · Follow the source link for the photograph.'
  }
  function move(dx,dy,z){
   state.zoom=Math.max(1,Math.min(4,z))
   const limit=(state.zoom-1)*50,bound=n=>Math.min(limit,Math.max(-limit,n))
   state.dx=bound(dx);state.dy=bound(dy);draw()
  }
  function reveal(){
   if(['model','wipe'].includes(state.mode))state.mode='photo'
   state.pins=true
  }
  root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const d=b.dataset
   if(d.closeTip!=null){
    const i=+d.closeTip
    state.pinned=state.pinned.filter(n=>n!==i)
    pins[i].focus({preventScroll:true});hover=null
    if(state.spot===i)state.spot=state.pinned.at(-1)
    return draw()
   }
   if(d.mapKey)return website.world.showSubject(path(d.mapKey),b)
   if(d.phMode)state.mode=d.phMode
   if(d.zoom!=null)return move(state.dx,state.dy,+d.zoom===0?1:state.zoom+.5*Number(d.zoom))
   if(d.pins!=null){
    if(state.pins&&!['model','wipe'].includes(state.mode))state.pins=false
    else reveal()
   }
   if(d.point!=null){
    const i=+d.point
    if(b.classList.contains('phPin')){
     hover=null
     const locked=state.pinned.includes(i)
     state.pinned=locked?state.pinned.filter(n=>n!==i):[...state.pinned,i]
     state.spot=state.pinned.at(-1)
     return draw()
    }
    reveal();state.spot=i
    const [,x,y]=v.seen[state.spot]
    move((50-x)*state.zoom,(50-y)*state.zoom,state.zoom)
    if(!b.classList.contains('phPin'))stage.scrollIntoView({block:'center'})
   }
   draw()
  }
  slider.oninput=()=>{state.cut=+slider.value;draw()}
  stage.onkeydown=e=>{
   const step={ArrowLeft:[6,0],ArrowRight:[-6,0],ArrowUp:[0,6],ArrowDown:[0,-6],'+':[0,0,.5],'-':[0,0,-.5]}[e.key]
   if(Array.isArray(step)){e.preventDefault();move(state.dx+step[0],state.dy+step[1],state.zoom+(step[2]||0))}
  }
  let drag
  stage.onpointerdown=e=>{
   const frame=e.target.closest('.phFrame')
   if(!frame||e.target.closest('button')||state.zoom===1)return
   stage.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,dx:state.dx,dy:state.dy,w:frame.clientWidth,h:frame.clientHeight}
  }
  stage.onpointermove=e=>{
   if(drag)move(drag.dx+100*(e.clientX-drag.x)/drag.w,drag.dy+100*(e.clientY-drag.y)/drag.h,state.zoom)
  }
  stage.onlostpointercapture=()=>drag=null
  for(const image of stage.querySelectorAll('img'))image.onerror=()=>{
   if(image.closest('.phFrame'))image.closest('.phFrame').textContent='Image unavailable. See the archival source below.'
  }
  draw()
 }
 function show(tab,id){
  const root=el()
  observer?.disconnect();observer=null
  root.onclick=null
  if(tab!=='photos'){root.replaceChildren();current='';state={};return}
  const saved=history.state?.photoState
  current=id||'index'
  state=saved?.current===current?{...saved.state}:{}
  filters=filterBy?{building:filterBy}:saved?.filters||filters
  if(Object.hasOwn(sites,id))site(root,id)
  else if(index.has(id)){
   const v=index.get(id)
   const spot=v.seen.findIndex(([key])=>key===comingFrom)
   if(spot>=0&&v.original)Object.assign(state,{spot,pins:true})
   view(root,v)
  }else listPage(root)
  comingFrom=filterBy=''
  window.scrollTo(0,0)
 }
 return {register,attach,show,capture}
}
