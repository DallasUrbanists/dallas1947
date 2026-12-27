// Run against the compiled roadmap script and the shared recording DOM.
const assert=require('node:assert/strict')
module.exports=function testGameMap(step,select){
 const canvas=select('#gmCanvas'),map=select('#game-map'),search=select('#gmSearch'),panel=select('#gmInfo')
 canvas.clientWidth=1280;canvas.clientHeight=760
 canvas.setPointerCapture=()=>{}
 map.hidden=false
 const actions={}
 map.addEventListener=(k,fn)=>actions[k]=fn
 const click=dataset=>{actions.click({target:{closest:()=>({dataset})}});step('0')}
 const attrs={}
 for(const id of ['gmTint','gmTerritory','gmOutline','gmTowns','gmUnnamed','gmCorridors']){
  attrs[id]={}
  select('#'+id).setAttribute=(k,v)=>attrs[id][k]=v
 }
 step("page('game-map')")
 assert.match(canvas.innerHTML,/textPath/)
 assert(!/NaN|Infinity/.test(canvas.innerHTML))
 const query=q=>{search.value=q;search.oninput();step('0');return panel.innerHTML}
 // The date-filtered outline and present-day comparison are independent.
 const ref=select('#gmReference'),classes={}
 ref.setAttribute=(k,v)=>classes[k]=v
 const data=step('phaseZero')
 assert.equal(data.stats.date,'1947-03-02')
 assert.equal(data.stats.counts.add,428)
 assert.equal(data.stats.counts.remove,11)
 assert.equal(data.stats.sqmi,92.074283)
 assert.equal(data.stats.sourceObjects,161212)
 assert(data.outline.every(r=>r.length>=8&&r[0]===r.at(-2)&&r[1]===r.at(-1)))
 assert.equal(data.roads.filter(r=>r[5]===0).length,29153)
 assert.equal(data.roads.filter(r=>r[5]===1).length,1702)
 assert.equal(new Set(data.roads.map(r=>r[0]+'/'+r[5])).size,data.roads.length)
 assert(data.roads.every(r=>!['PAPER','CAD ONLY'].includes(r[3])&&r[6].every(line=>line.length>=4&&!(line.length%2)&&line.every(Number.isFinite))))
 const display=step('cityDisplay')
 assert.equal(display.places.length,16)
 assert.equal(display.outline.length,7)
 assert.equal(display.unnamed.length,6)
 assert.equal(display.districts[0][0],"Fresh Water Supply District No. 7")
 assert([...display.outline,...display.unnamed].every(r=>r.length>=8&&r[0]===r.at(-2)&&r[1]===r.at(-1)))
 const toggle=(show,checked)=>{select('#gmLayers').onchange({target:{dataset:{show},checked}});step('0')}
 click({gm:'city'})
 for(const name of ['Highland Park','University Park','Fruitdale','Cockrell Hill']){
  assert(select('#gmTowns').innerHTML.includes(name),name+' '+select('#gmTowns').innerHTML)
 }
 assert.match(attrs.gmTerritory.class,/shade/)
 assert.equal(classes.transform,attrs.gmTerritory.transform)
 assert.doesNotMatch(attrs.gmTerritory.class,/unnamed/)
 const tint=attrs.gmTint.d
 toggle('unnamed',true)
 assert.match(attrs.gmTerritory.class,/unnamed/)
 assert.equal((attrs.gmUnnamed.d.match(/Z/g)||[]).length,6)
 assert.equal(tint,attrs.gmTint.d)
 toggle('limits',false)
 assert.match(attrs.gmTerritory.class,/unnamed/)
 assert.doesNotMatch(attrs.gmTerritory.class,/limits/)
 toggle('limits',true)
 toggle('unnamed',false)
 assert.doesNotMatch(attrs.gmTerritory.class,/unnamed/)
 assert.equal((attrs.gmOutline.d.match(/Z/g)||[]).length,display.outline.length)
 assert(attrs.gmTint.d.endsWith(attrs.gmOutline.d))
 assert.equal((attrs.gmTint.d.match(/Z/g)||[]).length,display.outline.length+1)
 toggle('shade',false)
 assert.doesNotMatch(attrs.gmTerritory.class,/shade/)
 assert.match(attrs.gmTerritory.class,/limits/)
 toggle('shade',true)
 assert.match(query('Fresh Water'),/Water district/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/ordinance 4981/)
 assert.match(select('#gmTowns').innerHTML,/Fresh Water Supply/)
 assert.match(query('Highland Park'),/Outside Dallas/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/approximate town center/)
 assert.match(select('#gmTowns').innerHTML,/Highland Park/)
 click({gm:'city'})
 assert.match(classes.class,/limits/)
 assert.doesNotMatch(classes.class,/modern/)
 click({gm:'compare'})
 assert.match(classes.class,/modern/)
 assert.match(select('#gmNetwork').innerHTML,/gmRoad2/)
 const review=step('roadReview')
 assert.equal(review.extra.length,10941)
 assert.equal(Object.keys(review.removed).length,3805)
 assert.equal(review.pending.length,880)
 assert.equal((attrs.gmCorridors.d.match(/Z/g)||[]).length,review.hull.length)
 assert.doesNotMatch(classes.class,/removed|corridors/)
 assert.doesNotMatch(query('GIS 34532'),/Modern GIS #34532\b/)
 assert.match(query('GIS 55975'),/S GOOD LATIMER EXPY/)
 toggle('corridors',true)
 assert.match(classes.class,/corridors/)
 toggle('removed',true)
 assert.match(classes.class,/removed/)
 assert.match(query('GIS 34532'),/N CENTRAL EXPY NB/)
 click({go:panel.innerHTML.match(/data-go="(g\d+)"/)[1]})
 assert.match(panel.innerHTML,/Freeway lanes removed/)
 assert.match(panel.innerHTML,/MapServer\/0/)
 toggle('removed',false)
 assert(panel.hidden)
 assert.doesNotMatch(query('GIS 34532'),/Modern GIS #34532\b/)
 toggle('study',false)
 assert.match(classes.class,/corridors/)
 assert.doesNotMatch(classes.class,/modern/)
 toggle('study',true)
 assert.match(query('Stevens Village'),/Modern GIS #96/)
 click({go:panel.innerHTML.match(/data-go="(g\d+)"/)[1]})
 assert.match(panel.innerHTML,/Excluded from progress/)
 assert.match(canvas.innerHTML,/STEVENS VILLAGE DR|#0b5a80/)
 click({gm:'progress'})
 assert.doesNotMatch(classes.class,/modern|corridors|removed/)
 assert(panel.hidden)
 assert.doesNotMatch(query('Stevens Village'),/Modern GIS/)
 click({gm:'explore'})
 assert.match(classes.class,/modern/)
 click({gm:'layers'})
 select('#gmLayers').onchange({target:{dataset:{show:'limits'},checked:false}});step('0')
 assert.doesNotMatch(classes.class,/limits/)
 click({gm:'compare'})
 click({gm:'home'})
 assert.match(query('Main'),/Sanborn/)
 assert.match(query('Adolphus'),/Adolphus Hotel/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Building record/)
 assert.match(panel.innerHTML,/Photo reference/)
 click({gm:'home'})
 click({gm:'layers'})
 assert.match(select('#gmChoices').innerHTML,/Transit/)
 click({gm:'focus'})
 assert.equal((select('#gmKey').innerHTML.match(/data-go=/g)||[]).length,18)
 assert.match(canvas.innerHTML,/circle/)
 // Elm & Akard is modeled on both approaches. One marker per platform,
 // with only its own serving routes. Zooming cannot merge the platforms.
 const sharedHit=canvas.innerHTML.match(/<rect [^>]*data-feature="(\d+)" data-lines="1 20 23 24 27"[^>]*><title>Elm &amp; Akard/)
 assert(sharedHit)
 assert.match(canvas.innerHTML,/<rect [^>]*data-lines="22 34"[^>]*><title>Elm &amp; Akard/)
 const marker={button:0,pointerId:6,target:{closest:()=>({dataset:{feature:sharedHit[1]}})},clientX:612,clientY:304}
 canvas.onpointerdown(marker);canvas.onpointerup(marker);step('0')
 assert.match(panel.innerHTML,/Shared stop/)
 assert.equal((panel.innerHTML.match(/View route/g)||[]).length,5)
 assert.match(canvas.innerHTML,/<rect [^>]*rx="7"[^>]*data-lines="1 20 23 24 27"/)
 click({gm:'home'})
 click({gm:'progress'})
 assert.equal(select('[data-gm="focus"]').hidden,true)
 assert.equal((select('#gmKey').innerHTML.match(/<i /g)||[]).length,7)
 click({gm:'outlook'})
 assert.match(canvas.innerHTML,/Model limit/)
 assert.match(select('#gmScale').innerHTML,/ mi/)
 assert(!canvas.innerHTML.includes('NaN'))
 canvas.clientWidth=360;canvas.clientHeight=590
 step("page('game-map')")
 click({gm:'home'})
 click({gm:'in'})
 assert.match(select('#gmScale').innerHTML,/ ft/)
 const image=canvas.innerHTML
 canvas.onpointerdown({button:0,pointerId:1,target:{closest:()=>null},clientX:200,clientY:230})
 canvas.onpointermove({pointerId:1,clientX:120,clientY:190});canvas.onpointerup({pointerId:1});step('0')
 assert.notEqual(canvas.innerHTML===image,true)
 assert.match(query('Route 16'),/Seventh/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Modeled stops/)
 assert(panel.innerHTML.indexOf('Modeled stops')<panel.innerHTML.indexOf('Roadmap checks'))
 const routeImage=canvas.innerHTML
 const go=()=>click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 go()
 assert.match(panel.innerHTML,/View route 16/)
 assert.match(canvas.innerHTML,/r="7"/)
 // Exercise the direct SVG hit as well as the list button.
 const id=canvas.innerHTML.match(/<circle [^>]*r="7" data-feature="(\d+)"/)[1]
 const hit={button:0,pointerId:7,target:{closest:()=>({dataset:{feature:id}})},clientX:180,clientY:300}
 go()
 assert.equal(canvas.innerHTML===routeImage,true)
 canvas.onpointerdown(hit);canvas.onpointerup(hit);step('0')
 assert.match(panel.innerHTML,/View route 16/)
 assert.match(canvas.innerHTML,/r="7"/)
 go()
 const layout=step('gameCallouts')
 for(const h of [true,false])for(const sign of [-1,1]){
  const ends=[1,-2,2,-1,0].map(n=>({h,sign,tolerance:4,base:[220,200],f:{n},
    p:h?[220+n,200+5*n]:[220+5*n,200-n]}))
  const slots=layout(ends,440,400,[])
  assert.equal(slots.map(x=>x.f.n).join(','),'-2,-1,0,1,2')
  assert.equal(new Set(slots.map(x=>h?x.a:x.b)).size,1)
  assert(slots.every((x,i)=>!i||h&&x.b-slots[i-1].b>=24||!h&&x.a-slots[i-1].a>=24))
 }
 // Three nearby eastbound groups terminate together. Their callouts
 // must share a column with no reversal or overlap between streets.
 const shared=[]
 for(const [street,size] of [4,4,5].entries()){
  const base=[340+street*9,128+street*36]
  for(let n=0;n<size;n++)shared.unshift({h:true,sign:1,tolerance:3,base,
   p:[base[0]+n,base[1]+4*n],f:{n:street*10+n}})
 }
 const stack=layout(shared,480,520,[],[[327,0,480,65]])
 assert.equal(new Set(stack.map(e=>e.a)).size,1)
 assert(stack.every((e,i)=>e.b>65&&(!i||e.b-stack[i-1].b>=24&&e.f.n>stack[i-1].f.n)))
 // Simulate frame timestamps to verify eased changes and a second zoom tick.
 step(`this.clock=0;this.matchMedia=()=>({matches:false});this.performance={now:()=>clock};
  this.oldRAF=requestAnimationFrame;this.requestAnimationFrame=fn=>{this.nextFrame=fn;return 1}`)
 const tick=()=>step('clock+=64;nextFrame(clock)')
 const initial=canvas.innerHTML
 click({gm:'in'});tick()
 assert.notEqual(initial===canvas.innerHTML,true)
 const during=canvas.innerHTML
 click({gm:'in'});tick();tick();tick();tick()
 assert.notEqual(during===canvas.innerHTML,true)
 assert(!/NaN|Infinity/.test(canvas.innerHTML))
 step('this.requestAnimationFrame=oldRAF;this.matchMedia=()=>({matches:true})')
 click({gm:'home'})
 assert.notEqual(canvas.innerHTML===during,true)
 click({gm:'layers'})
 select('#gmLayers').onchange({target:{dataset:{show:'route'},checked:false}});step('0')
 assert(!canvas.innerHTML.includes('Model limit'))
 step("page('photos')")
 assert.equal((select('#gmGallery').innerHTML.match(/data:image\/jpeg/g)||[]).length,2)
 select('#photos').onclick({target:{closest:()=>({dataset:{photo:'D421'}})}})
 assert.match(select('#article').innerHTML,/Andreas Praefcke/)
 const state=step(`((r={})=>mapAssessment('street',r,['Owner']).state)`)
 const record={}
 assert.equal(state(record),0);record.built=true;assert.equal(state(record),1)
 record.searchLog=['search'];assert.equal(state(record),2)
 record.assertions=Object.fromEntries(['centerline','curbWidth','sidewalks','surface'].map(k=>[k,{value:k==='sidewalks'?false:32,basis:'source'}]))
 record.archive=['plan'];assert.equal(state(record),3)
 record.detailed=true;assert.equal(state(record),4)
 Object.assign(record,{accessible:true,matchesGeometry:true,matchesDimensions:true,images:[{id:'ref',exact:true}]})
 assert.equal(state(record),4)
 record.comparisons=[{source:'ref',sheet:'a',sideBySide:true}]
 assert.equal(state(record),5)
 Object.assign(record,{refined:true,reviewed:true,approvedBy:'guest'})
 assert.equal(state(record),5);record.approvedBy='Owner';assert.equal(state(record),6)
 record.assertions.sidewalks.value=true;assert.equal(state(record),2)
 const building=step(`r=>mapAssessment('building',r,['Owner']).state`)
 record.assertions=Object.fromEntries('footprint location height stories use style materials facades openings roof signage'.split(' ').map(k=>[k,{value:'documented',basis:'archive'}]))
 Object.assign(record,{visible:true,landmark:false,survives:false,images:[{representative:true,id:'a'},{representative:true,id:'b'}]})
 assert.equal(building(record),4)
 record.comparisons=['a','b'].map(source=>({source,sheet:'study',angles:2}))
 assert.equal(building(record),6)
 record.survives=true;record.landmark=true
 assert.equal(building(record),2)
 record.images=[1,2,3,4,5].map(id=>({id,exact:true,modern:id<3,photo:true,streetView:id>=3,sides:['north']}))
 record.visibleSides=['north','east']
 record.comparisons=record.images.map(({id})=>({source:id,sheet:'photo',sideBySide:true}))
 assert.equal(building(record),2)
 record.images[4].sides=['east']
 assert.equal(building(record),6)
 console.log('Game map: desktop and phone DOM checks, search, transit, gallery and seven states passed')
}
