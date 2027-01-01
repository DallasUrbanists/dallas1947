// Exercise the actual photo renderer using the same lightweight DOM approach as atlas.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const html=read(process.argv[2]||'dist/atlas/index.html')
const get=(name,page=html)=>JSON.parse(page.split('\nconst '+name+'=')[1].split(';\n')[0])
const {sites,views}=get('photoData'),buildings=get('buildings')
const privateReview=!!process.argv[2]
const web=get('photoData',read('atlas/index.html'))
const catalog=JSON.parse(read('atlas/photographs.json'))
const count=catalog.length+2
const models=Object.keys(JSON.parse(read('atlas/comparisons/cameras.json')).views)
assert.deepEqual(views.map(v=>v.id),catalog.map(v=>v.id))
assert(views.length>=105&&models.length>=14)
assert.deepEqual(views.filter(v=>v.model).map(v=>v.id).sort(),models.sort())
assert(views.filter(v=>v.upgrade).length>=23)
assert(!views.some(v=>v.id==='elm-f040'))
for(const v of views){
 const b=web.views.find(p=>p.id===v.id)
 assert(b&&!b.original&&!b.detail&&!b.preview&&(!v.model||b.model.startsWith('/assets/')))
 assert.equal(!!v.original,privateReview)
 if(!v.model)continue
 for(const key of ['model','thumb'])assert.equal(v[key].split(',')[1],fs.readFileSync('.'+b[key]).toString('base64'))
}
const front=views.find(v=>v.id==='elm-f003')
const majesticCamera=JSON.parse(read('atlas/comparisons/cameras.json')).views[front.id]
assert(front.model&&front.thumb&&front.ratio===1000/806&&majesticCamera.w/majesticCamera.h===front.ratio)
assert.deepEqual(front.seen.map(p=>p[0]),['Majestic'])
assert.equal(front.related,'elm-f004')
assert.equal(views.find(v=>v.id===front.related).related,front.id)
assert.match(front.credit,/Rogers Photo/)
const bill=views.find(v=>v.id===front.related)
const billCamera=JSON.parse(read('atlas/comparisons/cameras.json')).views[bill.id]
assert(bill.model&&bill.thumb&&bill.ratio===1000/738&&billCamera.w/billCamera.h===bill.ratio)
assert.equal(bill.light,'Night')
assert.equal(bill.date,'1929')
assert(billCamera.hour===20&&billCamera.yaw<0)
assert.deepEqual(bill.seen.map(p=>p.slice(0,3)),[['Majestic',36.2,56.8]])
const stair=views.find(v=>v.id==='elm-f005')
assert.equal(stair.ratio,795/1000)
assert.equal(stair.related,front.id)
assert.deepEqual(stair.seen.map(p=>p.slice(0,3)),[['Majestic',66.4,70.1]])
assert(!stair.model&&!stair.thumb)
assert.match(stair.credit,/Rogers Photo/)
assert.match(stair.caveat,/1946–47/)
const premiere=views.find(v=>v.id==='elm-f006')
const premiereCamera=JSON.parse(read('atlas/comparisons/cameras.json')).views[premiere.id]
assert(premiere.model&&premiere.thumb&&premiere.ratio===1000/892&&premiereCamera.w/premiereCamera.h===premiere.ratio)
assert(premiereCamera.hour===20&&premiereCamera.yaw>0)
assert.equal(premiere.date,'1965')
assert.equal(premiere.light,'Night')
assert.equal(premiere.related,bill.id)
assert.match(premiere.caveat,/1948/)
assert.deepEqual(premiere.seen.map(p=>p.slice(0,3)),[['Majestic',46.3,49.4]])
const skyline=views.find(v=>v.id==='elm-f020')
const valley=JSON.parse(read('atlas/comparisons/cameras.json')).views[skyline.id]
assert(skyline.model&&skyline.thumb&&valley.w/valley.h===1000/667)
assert.match(skyline.credit,/Langley/)
assert.match(skyline.evidence,/2005688926/)
assert.match(skyline.caveat,/pasture/)
assert.deepEqual(skyline.seen.map(p=>p.slice(0,3)),[['Merc',36.8,22.8],['Magnolia',50.4,22.3],['One',68.4,29.2]])
const streetcars=views.find(v=>v.id==='elm-f019')
const secondPrint=views.find(v=>v.id==='elm-f038')
assert.equal(streetcars.related,secondPrint.id)
assert.equal(secondPrint.related,streetcars.id)
assert(streetcars.model&&streetcars.thumb&&!secondPrint.model)
assert.equal(sites['site-earlydunton'].key,'A8-P04')
assert.equal(sites['site-dunton'].key,'A8-P11')
for(const print of [streetcars,secondPrint]){
 assert.deepEqual(print.seen.map(p=>p[0]),['Queen','@earlydunton','Cullum','@mirror','Wilson','@green','Harris','@gentry'])
 assert.match(print.seen[6][3],/Garrick/)
}
assert.deepEqual(secondPrint.seen[6].slice(1,3),[83.4,46.1])
assert.deepEqual(streetcars.seen[6].slice(1,3),[79.1,44.8])
const palace42=views.find(v=>v.id==='elm-f017')
assert.deepEqual(palace42.seen.map(p=>p[0]),['Palace','@jacket','@cabell'])
assert.equal(sites['site-jacket'].key,'A8-P13')
assert.equal(sites['site-cabell'].key,'A8-P14')
assert(palace42.model&&palace42.thumb&&palace42.source.endsWith('/397127'))
assert.equal(palace42.related,'elm-f001')
assert.equal(views.find(v=>v.id===palace42.related).related,palace42.id)
assert.match(palace42.caveat,/excludes/)
const fox=views.find(v=>v.id==='elm-f015')
const approach=JSON.parse(read('atlas/comparisons/cameras.json')).views[fox.id]
assert(fox.model&&fox.thumb&&fox.ratio===1000/667&&approach.w/approach.h===fox.ratio)
assert.equal(fox.date,'Attributed 1945')
assert.equal(fox.related,'elm-f079')
assert.equal(sites['site-gusroos'].key,'A7-P14')
assert.equal(!!fox.original,privateReview)
assert.deepEqual(fox.seen.map(p=>p[0]),['Cinema','Akard','@collapse','@gusroos','Queen','Cullum','Telenews','Capitol','Rialto','Palace','Bank','Petroleum','Majestic','Wilson'])
assert.deepEqual(fox.seen[3].slice(1,3),[52.5,50])
assert.deepEqual(fox.seen[5].slice(1,3),[60.5,32.3])
const portrait=views.find(v=>v.id==='elm-f012')
const stone=JSON.parse(read('atlas/comparisons/cameras.json')).views[portrait.id]
assert(portrait.model&&portrait.thumb&&portrait.ratio===575/900&&stone.w/stone.h===portrait.ratio)
assert(stone.hour===11.5&&stone.yaw>0&&stone.y<2)
assert.equal(portrait.date,'1940s estimate')
assert.equal(portrait.related,'elm-f010')
assert.match(sites['site-pauls'].note,/1600 Elm/)
assert.deepEqual(portrait.seen.map(p=>p.slice(0,3)),[['Hite',65.6,13.1],['@pauls',56.5,22.2],['Wilson',33.7,10.4]])
assert.equal(!!portrait.original,privateReview)
const elevated=views.find(v=>v.id==='elm-f009')
const above=JSON.parse(read('atlas/comparisons/cameras.json')).views[elevated.id]
assert(elevated.model&&elevated.thumb&&elevated.ratio===300/369&&above.w/above.h===elevated.ratio)
assert(above.hour===20&&above.yaw<0&&above.y>12)
assert.equal(elevated.date,'Undated')
assert.equal(elevated.related,'elm-f008')
assert.equal(sites['site-majestichotel'].key,'B10-P09')
assert.deepEqual(elevated.seen.map(p=>p[0]),['Majestic','Melba','Titche','Petroleum','@majestichotel','Palace'])
assert.deepEqual(elevated.seen[3].slice(1,3),[53.3,26.6])
const turn=views.find(v=>v.id==='elm-f085')
const recordCamera=JSON.parse(read('atlas/comparisons/cameras.json')).views[turn.id]
assert(turn.model&&turn.thumb&&turn.ratio===1000/545&&recordCamera.w/recordCamera.h===turn.ratio)
assert.equal(turn.date,'May 10, 1946')
assert.deepEqual(turn.seen.map(p=>p[0]),['Skillern','Katy','Magnolia','One','@recordhotel'])
assert.equal(sites['site-recordhotel'].key,'D2-P01')
const east=views.find(v=>v.id==='elm-f084')
const exchange=JSON.parse(read('atlas/comparisons/cameras.json')).views[east.id]
assert(east.model&&east.thumb&&east.ratio===1000/779&&exchange.w/exchange.h===east.ratio)
assert.equal(sites['site-gentry'].key,'B8W-P01')
assert.equal(sites['site-collapse'].key,'A7-P12')
assert.deepEqual(east.seen.map(p=>p[0]),['Wilson','Praetorian','Kress','@collapse','@gentry'])
assert.equal(east.related,'elm-f014')
assert.equal(views.find(v=>v.id===east.related).related,east.id)
const fork=views.find(v=>v.id==='elm-f028')
const lens=JSON.parse(read('atlas/comparisons/cameras.json')).views[fork.id]
assert(fork.model&&fork.thumb&&fork.ratio===400/312&&lens.w/lens.h===fork.ratio)
assert.deepEqual(fork.seen.map(p=>p[0]),['@wedge','@haverty','Petroleum','Majestic'])
assert.equal(fork.related,'elm-f018')
assert.equal(views.find(v=>v.id===fork.related).related,fork.id)
assert.equal(sites['site-wedge'].key,'A9S-P01')
assert.equal(sites['site-haverty'].key,'A9S-P03')
const west=views.find(v=>v.id==='elm-f026')
assert(west.model&&west.thumb&&west.related==='elm-f027')
assert.equal(west.ratio,400/315)
assert.equal(sites['site-wales'].key,'B10-P06')
assert.deepEqual(west.seen.map(p=>p[0]),['@halls','Titche','Volk','Palace','@haverty','Petroleum','Majestic','@wales'])
const lighter=views.find(v=>v.id===west.related)
const nightCameras=JSON.parse(read('atlas/comparisons/cameras.json')).views
const frame=nightCameras[lighter.id]
assert(lighter.model&&lighter.thumb&&lighter.model!==west.model)
assert.equal(lighter.related,west.id)
assert.equal(lighter.date,'Undated')
assert.equal(west.date,'1953-01-07')
assert.match(lighter.credit,/20003146/)
assert.equal(frame.w/frame.h,400/313)
assert.equal(lighter.ratio,frame.w/frame.h)
assert.notEqual(frame.sy,nightCameras[west.id].sy)
assert.deepEqual(lighter.seen.map(p=>p[0]),west.seen.map(p=>p[0]))
for(const [i,p] of lighter.seen.entries())assert.notDeepEqual(p.slice(1,3),west.seen[i].slice(1,3))
assert.deepEqual(lighter.seen.at(-1).slice(0,3),['@wales',24.5,51.8])
const rialto=views.find(v=>v.id==='elm-f034')
const canopy=JSON.parse(read('atlas/comparisons/cameras.json')).views[rialto.id]
assert(rialto.model&&rialto.thumb&&rialto.related==='elm-f035')
assert.equal(!!rialto.original,privateReview)
assert.equal(rialto.ratio,640/341)
assert.equal(canopy.w/canopy.h,rialto.ratio)
assert.match(rialto.source,/16689\/photos\/139489$/)
assert.match(rialto.caveat,/six rows/)
assert.deepEqual(rialto.seen.map(p=>p.slice(0,3)),[['Rialto',49.4,59.2]])
const shops=views.find(v=>v.id==='elm-f033')
assert(shops.model&&shops.thumb&&shops.related==='elm-f022')
assert.equal(!!shops.original,privateReview)
assert.equal(sites['site-mirror'].key,'A8-P07')
assert.match(sites['site-mirror'].note,/Kitty’s Photo Studio/)
assert.deepEqual(shops.seen.map(p=>p.slice(0,3)),[['@mirror',45.3,24.9]])
assert.match(shops.caveat,/1517-A/)
assert.equal(shops.ratio,640/382)
const sixth=views.find(v=>v.id==='elm-f030')
const lobby=JSON.parse(read('atlas/comparisons/cameras.json')).views[sixth.id]
assert(sixth.model&&sixth.thumb&&sixth.upgrade&&sixth.related==='elm-f016')
assert.equal(sixth.ratio,2320/1800)
assert.equal(lobby.w/lobby.h,sixth.ratio)
assert.match(sixth.credit,/20003574/)
assert.match(sixth.caveat,/1951 and 1311 Elm/)
assert.match(sixth.date,/1954.*disputed/)
assert.deepEqual(sixth.seen.map(p=>p.slice(0,3)),[['Melba',48.9,26.9],['Petroleum',4.8,20.2]])
assert.equal(!!sixth.original,privateReview)
const seedShop=views.find(v=>v.id==='elm-f029')
const earlyPalace=JSON.parse(read('atlas/comparisons/cameras.json')).views[seedShop.id]
assert(seedShop.model&&seedShop.thumb&&seedShop.related==='elm-f017')
assert.equal(seedShop.date,'March 1926')
assert.equal(earlyPalace.w/earlyPalace.h,327/400)
assert.equal(seedShop.ratio,earlyPalace.w/earlyPalace.h)
assert.match(seedShop.credit,/10011589/)
assert.match(seedShop.evidence,/lone-star-seed/)
assert.deepEqual(seedShop.seen.map(p=>p.slice(0,3)),[['Palace',44,50.3]])
assert.equal(!!seedShop.original,privateReview)
const row=views.find(v=>v.id==='elm-f016')
assert(row.model&&row.thumb&&models.includes(row.id))
assert.deepEqual(row.seen.map(([key])=>key),['Melba','Majestic','Titche','Hart'])
assert.equal(row.ratio,495/640)
const car=views.find(v=>v.id==='elm-f010'),detail=views.find(v=>v.id==='elm-f011')
assert(car.model&&!detail.model&&car.related===detail.id&&detail.related===car.id)
assert.equal(sites['site-pauls'].key,'B8E-P01')
for(const key of ['Wilson','Hite','@pauls']){
 const point=v=>v.seen.find(([k])=>k===key).slice(1,3)
 assert.notDeepEqual(point(car),point(detail),key+' needs independent crop coordinates')
}
if(privateReview)assert.equal(car.detail,detail.original)
for(const phone of [false,true]){
 const nodes=new Map(),routes=new Map(),handlers={},history={},noop=()=>{}
 const fields=['q','building','decade','light','type'].map(choice=>({dataset:{choice}}))
 function $(k){
  if(!nodes.has(k))nodes.set(k,{style:{setProperty(a,b){this[a]=b}},dataset:{},innerHTML:'',
   setAttribute:noop,scrollIntoView:noop,replaceChildren:noop,querySelector:x=>$(k+x),
   querySelectorAll:x=>x==='[data-choice]'?fields:[]})
  return nodes.get(k)
 }
 let route,located
 const env={$,esc:s=>String(s),document:{addEventListener(k,fn){handlers[k]=fn}},history,
  window:{scrollTo:noop},matchMedia:()=>({matches:phone}),normalize:s=>s.toLowerCase(),
  navigateAtlas:r=>route=r,website:{card:k=>'<a class="webCard" href="#'+k+'"></a>',world:{showSubject:k=>located=k}}}
 const create=vm.runInNewContext(read('atlas/photographs.js')+'\ncreatePhotoPages',env)
 const pages=create({sites,views},buildings)
 pages.register((key,name)=>{assert(!routes.has(key));routes.set(key,name)},()=>noop)
 const root=$('#photos')
 const click=dataset=>root.onclick({target:{closest:()=>({dataset,classList:{contains:()=>false}})}})
 const follow=(hash,dataset={})=>handlers.click({target:{closest:()=>({hash:'#'+hash,dataset})},preventDefault:noop})
 pages.show('photos')
 assert(root.innerHTML.includes(models.length+' views include'))
 assert.equal($('#phCount').textContent,count+' of '+count+' records')
 fields[1].value='Palace';fields[1].oninput()
 assert.equal($('#phCount').textContent,views.filter(v=>v.seen.some(([k])=>k==='Palace')).length+' of '+count+' records')
 fields[3].value='Night';fields[3].oninput()
 assert.equal($('#phCount').textContent,views.filter(v=>v.light==='Night'&&v.seen.some(([k])=>k==='Palace')).length+' of '+count+' records')
 $('[data-clear]').onclick()
 for(const [filter,total] of [['pair',models.length],['unplaced',catalog.filter(v=>!v.seen.length).length],['better',catalog.filter(v=>v.upgrade).length],['single',count-models.length]]){
  fields[4].value=filter;fields[4].oninput()
  assert.equal($('#phCount').textContent,total+' of '+count+' records')
 }
 $('[data-clear]').onclick()
 assert(!root.innerHTML.includes('NaNs')&&!root.innerHTML.includes('src="undefined"'))
 const reverse=new Map()
 for(const b of buildings){
  let out=''
  pages.attach(b,{children:[],previousElementSibling:{insertAdjacentHTML:(where,h)=>out=h}})
  reverse.set(b.key,out)
 }
 let pairs=0
 for(const v of views){
  assert(routes.has('photos/'+v.id))
  pages.show('photos',v.id)
  assert(root.innerHTML.includes(v.source)&&root.innerHTML.includes(v.ref))
  assert.equal(pages.capture().state.mode,privateReview?(phone||!v.model?'photo':'pair'):v.model?'model':'source')
  for(const [i,[key]] of v.seen.entries()){
   const href=key.startsWith('@')?'photos/site-'+key.slice(1):'buildings/'+key
   assert(root.innerHTML.includes('href="#'+href+'"'))
   if(key.startsWith('@')){
    assert(routes.has(href))
    pages.show('photos',href.slice(7))
    assert(root.innerHTML.includes('href="#photos/'+v.id+'"'))
    pages.show('photos',v.id)
   }else assert(reverse.get(key).includes('href="#photos/'+v.id+'"'))
   if(privateReview){click({point:String(i)});assert.equal(pages.capture().state.spot,i)}
   click({mapKey:key});assert.equal(located,href)
   pairs++
  }
  if(privateReview&&v.model){
   click({phMode:'wipe'})
   const slider=$('.phCutinput')
   slider.value='65';slider.oninput()
   assert.equal($('.phStage').style['--cut'],'65%')
   click({zoom:'1'});assert.equal(pages.capture().state.zoom,1.5)
  }
 }
 assert.equal(pairs,catalog.reduce((total,v)=>total+v.seen.length,0))
 assert(reverse.get('Majestic').includes('#photos/elm-f006'))
 follow('photos/elm-f006',{phFrom:'Majestic'})
 pages.show('photos','elm-f006')
 assert(root.innerHTML.includes('href="#photos/elm-f004"')&&root.innerHTML.includes(premiere.evidence))
 follow('buildings/Majestic')
 pages.show('buildings','Majestic')
 assert(reverse.get('Majestic').includes('#photos/elm-f005'))
 if(!privateReview)assert(reverse.get('Majestic').includes('Stair diagram'))
 follow('photos/elm-f005',{phFrom:'Majestic'})
 pages.show('photos','elm-f005')
 assert(root.innerHTML.includes('class="phStairStudy"')&&root.innerHTML.includes('aria-label="Stair diagram.'))
 assert(root.innerHTML.includes('href="#photos/elm-f003"')&&root.innerHTML.includes(stair.evidence))
 assert.equal(pages.capture().state.mode,privateReview?'photo':'source')
 if(privateReview)assert.equal(pages.capture().state.spot,0)
 follow('buildings/Majestic')
 pages.show('buildings','Majestic')
 pages.show('photos','elm-f005')
 assert.equal(pages.capture().state.mode,privateReview?'photo':'source')
 follow('photos/elm-f007',{phFrom:'Palace'})
 assert.equal(route,'photos/elm-f007')
 pages.show('photos','elm-f007')
 if(privateReview)assert.equal(pages.capture().state.spot,2)
 click({zoom:'1'})
 history.state={photoState:pages.capture()}
 follow('buildings/Titche');assert.equal(route,'buildings/Titche')
 pages.show('buildings','Titche')
 pages.show('photos','elm-f007')
 assert.equal(pages.capture().state.zoom,1.5)
 assert(reverse.get('Titche').includes('#photos/elm-f007'))
 console.log(phone?'phone':'desktop',privateReview?'review':'release',pairs,'two-way pairs, archive filters, map targets, Palace / night view / Titche / Back passed')
// Exercise the real small card template and two independent sticky markers.
 const site=read('atlas/website.js')
 const card=site.slice(site.indexOf(' function card(k,'),site.indexOf(' const list=ids=>'))
 env.website.card=vm.runInNewContext(card+'\ncard',{entries:new Map([...routes,...buildings.map(b=>['buildings/'+b.key,b.name])].map(([k,title])=>[k,{title,image:()=>'<svg></svg>'}])),name:k=>k,esc:s=>s,cards:{media:(key,size)=>'<img class="'+size+'">'}})
 const markers=views.find(v=>v.id==='elm-f007').seen.map(([,x,y],i)=>({
  classList:{contains:k=>k==='phPin'},dataset:{point:String(i)},setAttribute:noop,focus:noop,
  getBoundingClientRect:()=>({left:x*3,top:y*4,width:30,height:30})
 }))
 function classes(){
  const set=new Set()
  return {toggle:(k,on)=>on?set.add(k):set.delete(k),remove:k=>set.delete(k),add:k=>set.add(k),contains:k=>set.has(k)}
 }
 const tips=markers.map(()=>({classList:classes(),style:{},offsetWidth:202,offsetHeight:64}))
 const width=phone?340:900
 for(const k of ['.phStage','.ph-photo .phFrame'])Object.assign($(k),{clientWidth:width,clientHeight:470,clientTop:0,clientLeft:0,getBoundingClientRect:()=>({left:0,top:0,right:width,bottom:470})})
 $('.phPopups').classList=classes()
 env.ResizeObserver=class{observe(){} disconnect(){}}
 root.querySelectorAll=s=>s==='.phPin'||s==='[data-point]'?markers:s==='.phTip'?tips:[]
 history.state=null
 const pilot=views.find(v=>v.id==='elm-f007')
 const savedOriginal=pilot.original
 pilot.original||='local-test'
 pages.show('photos',pilot.id)
 assert.equal((root.innerHTML.match(/class="webCard/g)||[]).length,markers.length*2)
 assert(root.innerHTML.includes('<img class="small">'))
 const hit=i=>root.onclick({target:{closest:()=>markers[i]}})
 const hover=i=>markers[i].onpointerenter({pointerType:'mouse'})
 click({pins:''})
 hover(1);assert(!tips[1].hidden);markers[1].onpointerleave();assert(tips[1].hidden)
 hover(1);hit(1);markers[1].onpointerleave();hit(2)
 assert(!tips[1].hidden&&!tips[2].hidden)
 assert(tips[1].classList.contains('locked'))
 click({closeTip:'1'});assert(tips[1].hidden&&!tips[2].hidden)
 hit(2);assert(tips[2].hidden)
 hit(0);hit(3);click({pins:''});assert(tips.every(t=>t.hidden))
 click({pins:''});assert(!tips[0].hidden&&!tips[3].hidden)
 click({zoom:'1'});assert(!tips[0].hidden&&!tips[3].hidden)
 pilot.original=savedOriginal
 console.log('Small thumbnails, hover, two pins, individual release, marker toggle and zoom passed')

}
