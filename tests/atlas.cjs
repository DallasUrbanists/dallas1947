const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
module.exports=async function testAtlas(game){
 const page=fs.readFileSync('dist/atlas/index.html','utf8')
 assert(!/ATLAS_PAGE|atlasFrame|createAtlasWebsite|<iframe/.test(game))
 assert(!/createGameMap|window.parent.postMessage|data-play=/.test(page))
 assert(!game.includes('const ROADMAP_PAGE='))
 assert.equal(fs.readFileSync('dist/roadmap/index.html','utf8'),fs.readFileSync('roadmap/index.html','utf8'))
 assert.equal(fs.readFileSync('dist/web/atlas/index.html','utf8'),fs.readFileSync('atlas/index.html','utf8'))
 assert(page.includes('<aside id="webIndex">')&&!page.includes('id="atGroups"'))
 const script=page.split('<script>')[1].split('</script>')[0]
 const data=JSON.parse(script.split('const city=')[1].split(';\n')[0])
 const audit=/\b(roadmap|research|provisional|unverified|verified|trial|evidence|estimated?|assumed|D\d{2,}|GIS|progress|phase 0|source|audit|coverage|placeholder)\b/i
 const copy=JSON.stringify(data,(k,v)=>k==='image'?undefined:v)
 assert(!audit.test(copy),copy.match(audit)?.[0])
 assert(!('photos' in data))
 assert.match(game,/<button class="outline" id="chooseExperience">[^]*?<\/button><button class="outline" id="atlas"[^>]*>Atlas [^]*?id="titleSettings"[^>]*>Settings /)
 assert.equal((game.match(/id="atlas"/g)||[]).length,1)
 assert(page.includes('id="photos" hidden aria-label="Photographs"'))
 assert(page.includes('function createPhotoPages('))
 assert(!/data-photo=|id="picture"/.test(page))
 const records=JSON.parse(script.split('const buildings=[').at(-1).split(';\n')[0].replace(/^/,'['))
 assert.equal(records.length,133)
 assert.equal(new Set(records.map(b=>b.key)).size,133)
 for(const b of records){
  assert(b.about&&b.address&&b.plate.startsWith('iVBOR')&&Object.keys(b.refs).length,b.name)
  assert(b.story&&Array.isArray(b.footprints),b.name)
  assert.doesNotMatch(b.story,/\b(inferred|survey|probable|unconfirmed|uncertain|unknown|estimated|Sanborn)\b/i,b.name)
  assert.doesNotMatch(b.story,/\b(demolished|(?:in|since|by|until) (?:19(?:4[89]|[5-9]\d)|20\d\d))\b/i,b.name)
  assert.doesNotMatch(b.displayYears,/\b(demolished|19(?:4[89]|[5-9]\d)|20\d\d)\b/i,b.name)
  assert(Array.isArray(b.photos))
  for(const [url,caption,src] of b.photos){
   assert.doesNotMatch(caption,/\b(modern|disputed|uncertain|unresolved|no facade evidence)\b/i,b.name)
   assert(b.refs[url]&&caption,b.name+' '+url)
   assert(!/squirehaskinsphotography\/4388|collection\/agr\/id\/2$/.test(url))
   if(url.includes('mavmatrix.uta.edu/')&&src)assert.notEqual(src,url+'preview.jpg',b.name)
   if(src)assert(/^(https?:|data:image)/.test(src),b.name)
  }
  if(b.key==='Courthouse'){
   assert.match(b.about,/1919.*2007/)
   assert(b.photos.filter(p=>p[2]).length>=2)
   assert(!Object.values(b.refs).some(x=>x.includes('501 Elm')))
  }
  if(b.key==='Merc')assert.match(b.about,/1958/)
  assert(b.pin[0]>-96.83&&b.pin[0]<-96.77&&b.pin[1]>32.76&&b.pin[1]<32.80,b.name)
  for(const url of Object.keys(b.refs))assert(/^https?:$/.test(new URL(url).protocol))
 }
 assert.equal(data.routes.length,35)
 assert.equal(data.routes.flatMap(r=>r.calls).length,1275)
 assert.equal(data.objects.filter(f=>f.type==='building').length,1710)
 assert.equal(data.objects.filter(f=>f.type==='water').length,2508)
 for(const r of data.routes){
  assert.equal(r.paths.length,r.parts.length)
  assert.equal(r.days.length,3)
  assert(r.days.every(d=>d.starts.length&&d.calls.length===r.calls.length))
 }
 for(const [width,height] of [[1280,750],[390,670]]){
  const els=new Map(),pending=[],noop=()=>{}
  function select(k){
   if(!els.has(k))els.set(k,{dataset:{},clientWidth:width,clientHeight:height,offsetHeight:150,
    hidden:['#buildingDirectory','#gmLayers','#gmInfo','#gmTip','#gmKey','#photos'].includes(k),innerHTML:'',style:{},lastChild:{},setAttribute(a,v){this[a]=v},addEventListener(a,f){this['on'+a]=f},
    insertAdjacentHTML:noop,insertBefore:noop,replaceChildren:noop,focus:noop,hasAttribute:()=>false,querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width,height}),
    showModal(){this.open=true},close(){this.open=false}})
   return els.get(k)
  }
  const tabs=['game-map','photos','buildings','routes','streets','railroads','bridges','terrain','stations','yards'].map(tab=>({dataset:{tab},setAttribute:noop}))
  const env={document:{createElement:tag=>select('new-'+tag),querySelector:select,querySelectorAll:s=>s==='[data-tab]'?tabs:[],addEventListener:noop},
   location:{hash:''},history:{pushState(a,b,h){env.location.hash=h}},window:{scrollTo:noop,addEventListener(k,f){this[k]=f}},ResizeObserver:class{observe(){}},
   requestAnimationFrame:f=>pending.push(f),matchMedia:()=>({matches:true}),console}
  vm.createContext(env)
  // Exercise the specialist renderers without browser layout or transitions.
  const media=vm.runInContext(`key=>{
   const r=book.find(x=>'routes/'+pamphletId(x)===key)
   return r?'<img src="'+linesCatalog.plates[r.image]+'">':''
  }`,env)
  env.site={
   resolve:key=>key||'game-map',move:(route,restore,draw)=>draw(),
   begin(key){select('#game-map').hidden=key!=='game-map';return key},
   finish:noop,remember:noop,cards:{media},world:{pin:noop}
  }
  for(const item of tabs)item.onclick=()=>vm.runInContext('navigateAtlas("'+item.dataset.tab+'")',env)
  vm.runInContext(script.replace('const website=createAtlasWebsite()','const website=site'),env,{filename:'atlas.js'})
  const canvas=select('#gmCanvas'),root=select('#game-map'),info=select('#gmInfo'),menu=select('#gmLayers')
  function flush(){
   while(pending.length)pending.shift()(0)
   assert(canvas.innerHTML.includes('<path'))
   assert(!/undefined|NaN|Infinity|Estimated/.test(canvas.innerHTML))
   assert(!audit.test(info.innerHTML.replace(/<button type="button" class="auditOnly claimBadge [^"]+" data-proof="[^"]*"[^>]*>[^<]*<\/button>/g,'')))
  }
  function click(dataset){root.onclick({target:{closest:()=>({dataset})}});flush()}
  function toggle(show,checked){menu.onchange({target:{dataset:{show},checked}});flush()}
  flush()
  const labels=select('#gmChoices').innerHTML.replace(/<[^>]+>/g,'|').split('|').filter(Boolean)
  assert.deepEqual(labels,['Dallas city limits','Shade outside Dallas','Streets','Buildings','Waterways','Parks &amp; grounds','Rail infrastructure','Place names','Transit routes','Offset transit routes','Transit markers','Transit-focus'])
  click({gm:'layers'});assert(!menu.hidden)
  for(const k of ['limits','shade','street','building','water','park','rail','labels','route','markers','focus']){
   toggle(k,false);toggle(k,true)
  }
  assert(!select('#gmKey').hidden)
  click({gm:'outlook'})
  function transit(paths,markers){
   const svg=canvas.innerHTML
   assert.equal(/<path [^>]*data-feature="\d+" stroke="#[0-9a-f]+" stroke-width="[\d.]+" opacity=/i.test(svg),paths,'route strokes')
   assert.equal(svg.includes('r="10.5"'),markers,'numbered circles')
   assert.equal(svg.includes('stroke-width="1.3"'),markers,'leader lines')
  }
  transit(true,true)
  toggle('markers',false);transit(true,false)
  toggle('route',false);assert(select('#gmKey').hidden);transit(false,false)
  toggle('markers',true);transit(false,true)
  toggle('route',true)
  click({gm:'outlook'});click({gm:'home'});click({gm:'in'})
  const search=select('#gmSearch')
  assert.equal((page.match(/id="gmSearch"/g)||[]).length,1)
  assert(page.includes('id="webLine"')&&page.includes('id="gmSearch"'))
  assert.equal(search['aria-label'],'Search the World Map')
  for(const term of ['Adolphus','Route 13','White Rock Lake','Commerce & Market','Kirby']){
   search.value=term;search.oninput();flush()
   const id=info.innerHTML.match(/data-go="(\d+)"/)
   assert(id,term);click({go:id[1]})
   assert.equal(select('#atlasSearch span').textContent,'')
   if(term==='Route 13'){
    assert.match(info.innerHTML,/Forest at Myrtle/)
    click({go:info.innerHTML.match(/data-go="(\d+)"/)[1]})
    assert.match(info.innerHTML,/View route/)
   }
  }
  tabs[3].onclick()
  assert.equal(env.location.hash,'#routes')
  const cards=select('#routeCards'),operator=select('#routeCompany')
  assert.equal((operator.innerHTML.match(/<option/g)||[]).length,17)
  assert.equal((cards.innerHTML.match(/data-open aria-label=/g)||[]).length,81)
  assert.doesNotMatch(cards.innerHTML,/data-line=|View on map|>Timetable</)
  const marked=vm.runInContext('book.filter(r=>r.companies.some(id=>carrierMarks[id])).length',env)
  assert.equal((cards.innerHTML.match(/class="cardMarks"/g)||[]).length,marked)
  assert.equal((cards.innerHTML.match(/data-carrier="drt"/g)||[]).length,35)
  assert.equal(vm.runInContext("cardMarks({companies:['unknown']})",env),'')
  assert.equal(new Set(cards.innerHTML.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g)).size,11)
  assert.equal(marked,81)
  assert.equal((cards.innerHTML.match(/data:image\/svg\+xml,/g)||[]).length,3)
  assert.equal((cards.innerHTML.match(/background-image:url\(data:image\/png/g)||[]).length,16)
  assert.equal((cards.innerHTML.match(/data-carrier="celina"/g)||[]).length,1)
  assert(cards.innerHTML.includes('<span class="cardStop">Van Horn</span>'))
  assert(cards.innerHTML.includes('<span>Two ways</span>'))
  assert.match(cards.innerHTML,/One way.*Starts from.*Ends at/)
  assert.match(cards.innerHTML,/Two ways.*Terminals.*&harr;/)
  assert.equal((cards.innerHTML.match(/<article/g)||[]).length,81)
  assert.equal((cards.innerHTML.match(/<dt>(?:Principal stops|Route via)/g)||[]).length,46)
  assert.equal((cards.innerHTML.match(/<img /g)||[]).length,81)
  const pictures=[...cards.innerHTML.matchAll(/src="(data:image\/png;base64,[^"]+)"/g)].map(m=>m[1])
  assert.equal(pictures.length,81)
  assert.equal(new Set(pictures.slice(0,35)).size,35)
  assert(new Set(pictures).size>=65)
  for(const img of pictures){
   const png=Buffer.from(img.split(',')[1],'base64')
   assert.equal(png.readUInt32BE(16),800)
   assert.equal(png.readUInt32BE(20),370)
  }
  assert.match(cards.innerHTML,/data:image\/png;base64,/)
  assert(!cards.innerHTML.includes('undefined'))
  operator.value='frisco';operator.onchange()
  assert.match(cards.innerHTML,/Texas Special/)
  assert.match(cards.innerHTML,/Principal stops/)
  select('#routeReset').onclick()
  search.value='Garland';search.oninput()
  assert.match(cards.innerHTML,/Paris line/)
  search.value='Route 13';search.oninput()
  assert.match(cards.innerHTML,/Forest at Myrtle/)
  assert(!cards.innerHTML.includes('Principal stops'))
  assert.match(cards.innerHTML,/data-paper="drt-13"/)
  assert.match(cards.innerHTML,/Open Forest timetable/)
  assert.equal(search.value,'Route 13')
  tabs[2].onclick()
  assert.equal(env.location.hash,'#buildings')
  assert.equal(select('.resultCount').textContent,'133 of 133 buildings')
  const bInput=search
  assert.equal(bInput['aria-label'],'Search buildings')
  bInput.value='Old Red';bInput.oninput()
  assert.equal(select('.bgrid').innerHTML.match(/data-record="([^"]+)"/)[1],'Courthouse')
  bInput.value='busch';bInput.oninput()
  assert.match(select('.bgrid').innerHTML,/Kirby Building/)
  bInput.value='2024 Commerce';bInput.oninput()
  assert.match(select('.bgrid').innerHTML,/Waters Building/)
  tabs[0].onclick()
  assert.equal(search.value,'')
  search.value='route 13';search.oninput()
  tabs[2].onclick()
  assert.equal(search.value,'2024 Commerce')
  assert.equal(select('#atlasSearch span').textContent,search.value)
  tabs[0].onclick()
  assert.equal(search.value,'route 13')
  tabs[2].onclick()
  bInput.value='';bInput.oninput()
  tabs[4].onclick()
  const total=12+require('../atlas/street-priorities.json').streets.filter(r=>r.visitor&&!r.roadId).length
  assert.equal(select('#rdCount').textContent,total+' of '+total+' streets')
  for(const [term,target] of [['708 Main','RD-001/S003'],['RD-002-S011','RD-002/S011'],['Elm Street','RD-003']]){
   search.value=term;search.oninput()
   assert.equal(select('#rdCount').textContent,'1 of '+total+' streets',term)
   assert(select('#rdCards').innerHTML.includes('data-go="streets/'+target+'"'))
  }
  select('#rdRows').querySelector=()=>null
  for(const [id,count] of [['001',35],['002',71],['003',40],['004',16],['005',14],['006',16],['007',24]]){
   env.location.hash='#streets/RD-'+id+'/S003'
   env.window.hashchange()
   assert.equal((select('#streets').innerHTML.match(/aria-pressed="(?:true|false)"/g)||[]).length,count)
   assert.match(select('#streets').innerHTML,/Market – Austin/)
   const streetHTML=select('#streets').innerHTML
   assert.match(streetHTML,/data-proof="[^"]*Sanborn D08/)
   assert.doesNotMatch(streetHTML.replace(/data-proof="[^"]*"/g,''),/Sanborn D08|Historical record|Confidence refers to/)
   assert(streetHTML.indexOf('class="rdLines"')<streetHTML.indexOf('Section along block'))
   assert.match(select('#rdPlot').innerHTML,/data-block=/)
  }
  tabs[4].onclick()
  assert.equal(search.value,'Elm Street')
  tabs[1].onclick();assert(select('#atlasSearch').hidden);assert(root.hidden);assert.equal(env.location.hash,'#photos')
  env.location.hash='';env.window.hashchange();assert(!root.hidden)
  env.location.hash='#photos';env.window.hashchange();assert(root.hidden)
  tabs[0].onclick();flush();assert(!root.hidden)
  // Inject a player scene into the shared renderer to check marker stability.
  vm.runInContext('map.guide.configure=()=>{}',env)
  select('#gmNow').classList={toggle:noop}
  canvas.insertAdjacentHTML=(_,s)=>canvas.innerHTML+=s
  vm.runInContext("map.setScene({date:'Typical day',clock:'1 PM',center:[0,0],angle:12,edge:[[0,0],[0,30],[30,0]],vehicles:[{name:'Sunset',line:'10',current:true,center:[12,12],angle:45}],stops:[]},0)",env)
  flush()
  assert.match(select('#gmNow').innerHTML,/Sunset · NE/)
  const marker=()=>canvas.innerHTML.match(/data-unit="0" transform="([^"]+)"/)[1]
  const fix=marker()
  toggle('offset',true);assert.equal(marker(),fix)
  toggle('offset',false);assert.equal(marker(),fix)
  click({gm:'limits'});assert(select('#gmTerritory').class.includes('limits'))
  click({gm:'locate'});assert.equal(marker(),fix)
  search.value='Denison line';search.oninput();flush()
  click({go:info.innerHTML.match(/data-go="(\d+)"/)[1]})
  assert.match(info.innerHTML,/View timetable/)
  click({go:info.innerHTML.match(/data-go="(\d+)"/)[1]})
  assert.match(info.innerHTML,/Set destination/)
  assert.match(info.innerHTML,/ter-denison-line/)
  search.value='Oak Cliff Junction';search.oninput();flush()
  click({go:info.innerHTML.match(/data-go="(\d+)"/)[1]})
  assert.match(info.innerHTML,/Meet next car to Waco/)
  assert.match(info.innerHTML,/Meet next car to Dallas/)
 }
 console.log('Atlas passed · website shell, twelve layers, split transit, photograph gallery, search, desktop and phone')
}
