const toggleAudit=require('./atlas-preferences.cjs')
// Offline integration checks. Use a separate browser context for the game.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const base=pathToFileURL('dist/atlas/index.html').href
async function run(){
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(fs.existsSync(chrome)?chrome:undefined),args:['--enable-unsafe-swiftshader']})
 fs.mkdirSync('reports',{recursive:true})
 try{
  const p=await browser.newPage({viewport:{width:1200,height:860},reducedMotion:'reduce'})
  const errors=[]
  p.on('console',msg=>{if(msg.text().includes('Bridge viewer unavailable'))console.error(msg.text())})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.route(/^https?:/,r=>r.abort())
  p.setDefaultTimeout(6000)
  await p.goto(base+'#bridges')
  await p.waitForSelector('#brCards h2')
  for(const term of ['BR-001','Triple Overpass','Dealey','main street','UT-N','Union Terminal']){
   await p.fill('#gmSearch',term)
   assert.equal(await p.locator('#brCards h2').count(),1,term)
  }
  await p.locator('#brCards h2 button').click()
  await p.waitForSelector('#brDetail h2')
  await p.screenshot({path:'reports/BR-001.png'})
  assert.doesNotMatch(await p.innerText('#bridges'),/inferred|unknown|estimate|sanborn|clearance margins/i)
  for(const width of [320,360,390,640,768,840,970,1200]){
   await p.setViewportSize({width,height:860})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
   if(width===390)await p.screenshot({path:'reports/BR-001-phone.png',fullPage:true})
  }
  const canvas=p.locator('.brModel canvas')
  assert.equal(await canvas.getAttribute('data-selection'),'RD-001')
  const original=await canvas.screenshot()
  await canvas.press('ArrowRight')
  assert(!original.equals(await canvas.screenshot()),'keyboard orbit')
  await p.click('[data-view="reset"]')
  async function diagramClick(selector,x,y){
   const svg=p.locator(selector+' svg')
   await svg.scrollIntoViewIfNeeded()
   const box=await svg.boundingBox()
   await svg.click({position:{x:x*box.width/600,y:y*box.width/600}})
  }
  await p.click('.brTracks [data-track="T8"]')
  assert.equal(await canvas.getAttribute('data-selection'),'T8')
  await p.locator('#brPlan').getByText('Commerce',{exact:true}).click()
  assert.equal(await canvas.getAttribute('data-selection'),'RD-002')
  await diagramClick('#brPlan',122,124)
  assert.equal(await p.inputValue('#brSelect'),'RD-001')
  await diagramClick('#brSection',165,106)
  assert.equal(await p.inputValue('#brSelect'),'RD-003')
  await p.click('[data-cut]')
  assert.equal(await p.getAttribute('[data-cut]','aria-pressed'),'true')
  await p.locator('.brModel').screenshot({path:'reports/BR-001-cut.png'})
  await p.locator('#brPlan [data-passage="T4"] path').click()
  assert.equal(await p.inputValue('#brSelect'),'T4')
  assert.equal(await p.getAttribute('[data-cut]','aria-pressed'),'false')
  assert(await p.isDisabled('[data-cut]'))
  await p.locator('.brModel').screenshot({path:'reports/BR-001-rail.png'})
  await toggleAudit(p)
  for(const {value,label} of await p.locator('#brSelect option').evaluateAll(els=>els.map(o=>({value:o.value,label:o.label})))){
   await p.selectOption('#brSelect',value)
   assert.equal(await canvas.getAttribute('data-selection'),value)
   assert((await p.innerText('#brDetail h2')).includes(label))
   assert.match(await p.innerText('#brDetail'),/Clearance margins/)
  }
  await p.click('#brDetail .claimBadge')
  assert.match(await p.innerText('#atlasEvidence'),/terminal assignment/)
  await p.keyboard.press('Escape')
  await p.click('#brMap')
  await p.waitForSelector('#gmInfo [data-bridge]')
  await p.click('#gmInfo [data-bridge]')
  await p.click('#bridges [data-link="streets/RD-002"]')
  await p.click('#streets [data-go="bridges/BR-001"]')
  await p.waitForSelector('#brSelect')
  await p.click('[data-tab="terrain"]')
  assert.equal(await p.locator('#trCards article').count(),3)
  await p.fill('#gmSearch','east levee')
  assert.equal(await p.locator('#trCards article').count(),1)
  await p.fill('#gmSearch','')
  await p.click('[data-link="terrain/TR-001"]')
  await p.waitForSelector('#terrain canvas[data-triangles]')
  await toggleAudit(p)
  assert.doesNotMatch(await p.innerText('#terrain'),/inferred|unknown|estimate/i)
  await p.screenshot({path:'reports/TR-001.png'})
  for(const width of [320,360,390,480,500,525,640,768,840,970,1000,1200]){
   await p.setViewportSize({width,height:820})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'terrain overflow '+width)
   if(width===390)await p.screenshot({path:'reports/TR-phone.png',fullPage:true})
  }
  await toggleAudit(p)
  await p.click('#terrain .claimBadge')
  assert.match(await p.innerText('#atlasEvidence'),/HAER/)
  await p.keyboard.press('Escape')
  for(const k of ['west','east','reach','river']){
   await p.click('#terrain [data-range="'+k+'"]')
   assert.match(await p.innerText('#trReadings'),/Water depth|Below deck/)
  }
  await p.locator('#trPosition').press('ArrowRight')
  assert.match(await p.innerText('.trCaption'),/1.6 ft east/)
  await p.click('#terrain [data-link="bridges/BR-002"]')
  await p.waitForSelector('#bridges .brModel canvas[data-triangles]')
  await p.click('#bridges #trMap')
  await p.click('#gmInfo [data-bridge="BR-002"]')
  await p.waitForSelector('#bridges .trLayout')
  await p.close()
  const fallback=await browser.newPage()
  await fallback.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(id,...args){return id==='webgl2'?null:get.call(this,id,...args)}
  })
  await fallback.goto(base+'#bridges/BR-001')
  await fallback.waitForSelector('.brModel p')
  assert.match(await fallback.innerText('.brModel'),/WebGL 2/)
  await fallback.selectOption('#brSelect','T2')
  assert.match(await fallback.innerText('#brDetail'),/Track 2/)
  await fallback.close()
  console.log('Bridge directory, selection, map and street links passed')
  const game=await browser.newPage({viewport:{width:1100,height:680},reducedMotion:'reduce'})
  game.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await game.route(/^https?:/,r=>r.abort())
  game.setDefaultTimeout(45000)
  const html=fs.readFileSync('dist/index.html','utf8')
  const boot='boot().catch(e=>{console.error(e);recoverGraphics()})'
  function inspection(){
   start(43200)
   const spots=[[-149,84.5,'ground',-Math.PI/2],[-318,84.5,'ground',Math.PI/2],[-240,108.1,'ground',-Math.PI/2],[-235,87,'terminal-leads',-.28],[-228,88.7,'ground',-Math.PI/2,-.24]]
   const v=relief.valley
   for(const [s,d,surface] of [[0,11.45,v.deck],[43,0,'ground'],[-43,40,'ground'],[570,22,'ground']]){
    const p=v.point(s,d),{yaw,pitch}=v.arrival(p,surface)
    spots.push([p.x,p.z,surface,yaw,pitch])
   }
   const next=document.createElement('button')
   next.id='cameraPoint'
   let i=0
   next.onclick=()=>{
    const [x,z,surface,yaw,pitch=0]=spots[i++]
    player={...fromMetres({x,z}),yaw,pitch,surface}
    avatarYaw=yaw;mode='foot';cameraSettings.mode='first';resetCameraRig()
   }
   next.style='position:fixed;right:0;bottom:0;z-index:99'
   document.body.append(next)
   next.click()
  }
  assert(html.includes(boot))
  await game.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html.replace(boot,()=>boot+'\n;('+inspection.toString()+')()')}))
  await game.goto(pathToFileURL('dist/index.html').href,{waitUntil:'domcontentloaded'})
  await game.waitForSelector('#cameraPoint',{state:'attached'})
  for(const [i,name] of ['west','east','walk','deck','drainage','tr-deck','tr-below','tr-bank','tr-levee'].entries()){
   if(i)await game.locator('#cameraPoint').evaluate(b=>b.click())
   await game.waitForFunction(()=>document.querySelector('canvas'))
   await game.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   await game.screenshot({path:'reports/'+(name.startsWith('tr-')?'BR-002-'+name.slice(3):'BR-001-'+name)+'.png'})
  }
  await game.keyboard.press('r')
  const frame=game.frameLocator('#atlasFrame')
  await frame.locator('[data-tab="bridges"]').click()
  await frame.locator('[data-link="bridges/BR-001"]').click()
  await frame.locator('#brSelect').selectOption('T3')
  assert.equal(await frame.locator('.brModel canvas').getAttribute('data-selection'),'T3')
  await frame.locator('.brVisit').click()
  await game.waitForFunction(()=>!document.querySelector('#atlasDialog').open)
  await game.keyboard.press('r')
  await frame.locator('[data-tab="bridges"]').click()
  await frame.locator('[data-link="bridges/BR-001"]').click()
  await frame.locator('#brSelect').selectOption('RD-003')
  await frame.locator('.brVisit').click()
  await game.waitForFunction(()=>!document.querySelector('#atlasDialog').open)
  assert.deepEqual(errors,[])
  for(const place of ['bank','below','deck','west','east']){
   await game.keyboard.press('r')
   await frame.locator('[data-tab="terrain"]').click()
   await frame.locator('#terrain [data-link="terrain/TR-001"]').click()
   await frame.locator('#terrain [data-visit="'+place+'"]').click()
   await game.waitForFunction(()=>!document.querySelector('#atlasDialog').open)
  }
  assert.deepEqual(errors,[])
  console.log('Nine inspection views, terrain profiles and embedded visits passed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
