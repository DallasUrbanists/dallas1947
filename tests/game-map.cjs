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
 step("page('game-map')")
 assert.match(canvas.innerHTML,/textPath/)
 assert(!/NaN|Infinity/.test(canvas.innerHTML))
 const query=q=>{search.value=q;search.oninput();step('0');return panel.innerHTML}
 assert.match(query('Main'),/Sanborn/)
 assert.match(query('Adolphus'),/Adolphus Hotel/)
 click({go:panel.innerHTML.match(/data-go="(\d+)"/)[1]})
 assert.match(panel.innerHTML,/Building record/)
 assert.match(panel.innerHTML,/Photo reference/)
 click({gm:'home'})
 click({gm:'focus'})
 assert.equal((select('#gmKey').innerHTML.match(/data-go=/g)||[]).length,18)
 assert.match(canvas.innerHTML,/circle/)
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
