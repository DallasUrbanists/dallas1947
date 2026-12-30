// Run after build with Playwright and Chrome. Exercise both entry points offline.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
async function run(){
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(fs.existsSync(chrome)?chrome:undefined),args:['--enable-unsafe-swiftshader']})
 const errors=[]
 fs.mkdirSync('reports',{recursive:true})
 try{
  const page=async(width,height)=>{
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
   p.setDefaultTimeout(8500)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.route(/^https?:/,r=>r.abort())
   return p
  }
  const p=await page(1320,960)
  const url=pathToFileURL('atlas/index.html').href+'#'
  const visit=async(path,selector)=>{
   await p.goto(url+path)
   await p.waitForSelector(selector)
  }
  const fit=async w=>{
   await p.setViewportSize({width:w,height:868})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('main>nav').scrollWidth<=document.querySelector('main>nav').clientWidth+1),'width '+w)
  }
  const rows=p.locator('.ut:visible .utRows article')
  await visit('stations','#stations .rdCard')
  await p.fill('#gmSearch','Sunbeam')
  await p.click('#stations .rdCard button')
  assert.equal(await rows.count(),43)
  assert.doesNotMatch(await p.innerText('#stations'),/unresolved|inferred|historical limits/i)
  await p.screenshot({path:'reports/ut-station.png'})
  await p.selectOption('#stations .utFilters select:last-child','Through')
  assert.equal(await rows.count(),21)
  await p.click('#stations .utPlan [data-facility$="T008"] text')
  assert.match(await p.innerText('#stations .utLayout h2'),/Track 8 · Platform 5/)
  const sun=rows.filter({hasText:'Sunbeam'})
  await p.selectOption('#stations .utFilters select:first-child','1')
  await sun.locator('.utName button').click()
  await p.waitForURL(u=>u.hash.endsWith('/saturday/out'))
  await p.click('.utLinks [data-facility="stations/ST-001/T008"]')
  await p.click('#stations [data-facility="yards/YD-001/T008"]')
  await p.click('#yards [data-trace]')
  await p.waitForSelector('#gmCanvas [data-rail-highlight]',{state:'attached'})
  await p.click('#gmInfo [data-facility="yards/YD-001/T008"]')
  await p.click('#yards .utLayout [data-facility="railroads/RR-003/L007"]')
  await p.click('#railroads [data-rr="yards/YD-001"]')
  assert.equal(await rows.count(),22)
  await p.selectOption('#yards .utFilters select:last-child','Clear')
  assert.equal(await rows.count(),11)
  await p.click('#auditTools input')
  await p.click('#yards .rdHeading .claimBadge')
  assert.match(await p.innerText('#atlasEvidence'),/freight tracks/)
  await p.keyboard.press('Escape')
  await p.click('#auditTools input')
  await p.click('#yards [data-facility="buildings/Union"]')
  await p.click('#buildingDirectory [data-union-station]')
  await p.click('#stations [data-ut-map]')
  await p.click('#gmInfo [data-facility="stations/ST-001"]')
  await p.click('[data-tab="yards"]')
  await p.fill('#gmSearch','YD-001')
  await p.press('#gmSearch','Enter')
  await p.waitForSelector('#yards .utPlan')
  for(const w of [320,360,390,550,576,620,750,801,880,881,920,1021,1120,1231,1390,1441])await fit(w)
  await fit(390)
  await p.screenshot({path:'reports/ut-yard-phone.png'})
  for(const [tab,prefix,start,end] of [['stations','ST',1,10],['yards','YD',2,9]]){
   for(let n=start;n<=end;n++){
    const path=tab+'/'+prefix+'-001/T'+String(n).padStart(3,'0')
    await visit(path,'#'+tab+' .utPick [data-facility="'+path+'"][aria-pressed=true]')
    await fit(390)
    assert.doesNotMatch(await p.innerText('#'+tab),/undefined|NaN/)
    await p.click('#'+tab+' [data-ut-map]')
    await p.click('#gmInfo [data-facility="'+path+'"]')
   }
  }
  await visit('game-map','#gmSearch')
  await p.focus('#gmSearch')
  await p.fill('#gmSearch','YD-001')
  await p.press('#gmSearch','Enter')
  await p.click('#gmInfo [data-facility="yards/YD-001"]')
  // Follow both directions of each published train from the call board.
  await visit('stations/ST-001','#stations .utRows')
  const returns=await rows.evaluateAll(items=>items.map(row=>[
   row.querySelector('.utName button').dataset.facility,
   row.querySelector('.rdLines button').dataset.facility]))
  assert.equal(new Set(returns.map(([route])=>route)).size,43)
  for(const [route,track] of returns){
   await visit(route,'.paperDialog[open] .utLinks [data-facility="'+track+'"]')
   await p.click('.paperDialog[open] .utLinks [data-facility="'+track+'"]')
   await p.waitForSelector('#stations .utPick [data-facility="'+track+'"][aria-pressed=true]')
  }
  await p.close()
  console.log('Station and yard links, filters, audit, map and all track selections passed')
  const game=await page(1200,860)
  game.setDefaultTimeout(35000)
  await game.goto(pathToFileURL('index.html').href+'#atlas/stations/ST-001/T008',{waitUntil:'domcontentloaded'})
  const frame=game.frameLocator('#atlasFrame')
  await frame.locator('#stations [data-facility="yards/YD-001/T008"]').click()
  await game.waitForURL(u=>u.hash==='#atlas/yards/YD-001/T008')
  await game.goBack()
  await frame.locator('#stations .utRows article').filter({hasText:'Sunbeam'}).locator('[data-meet]').click()
  await game.waitForFunction(()=>!document.querySelector('#atlasDialog').open)
  assert.deepEqual(errors,[])
  console.log('Embedded history and platform launch passed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
