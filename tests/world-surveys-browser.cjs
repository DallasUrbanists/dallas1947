const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const atlas=process.argv[2]||pathToFileURL('dist/atlas/index.html').href
const rows=require('../atlas/street-priorities.json').streets.filter(r=>r.jobStatus==='complete'&&!r.roadId&&r.draft)
const count=r=>require('../atlas/drafts/'+r.draft+'-draft.json').segments.length
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
  for(const width of [1366,390]){
   const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   p.setDefaultTimeout(15000)
   await p.goto(atlas+'#world-map',{timeout:90000})
   await p.waitForSelector('#gmCanvas')
   assert(!await p.isChecked('#auditTools input'))
   const input=p.locator('#gmSearch')
   if(!await input.isVisible())await p.click('#atlasSearch button')
   let first
   for(const [i,row] of rows.entries()){
    await input.fill(row.visitor.name)
    const matches=p.locator('#gmInfo [data-go]').filter({has:p.locator('small',{hasText:/^street$/i})})
    const found=await matches.evaluateAll((buttons,name)=>buttons.filter(b=>b.firstChild.textContent===name).map(b=>+b.dataset.go),row.visitor.name)
    if(!i)first=found[0]
    assert.deepEqual(found,[first+i],row.visitor.name)
   }
   // Survey features precede their directory results in the map index.
   const start=first-rows.reduce((n,r)=>n+count(r),0)
   const row=rows[0]
   await input.fill(row.visitor.name)
   await p.click('#gmInfo [data-go="'+first+'"]')
   const link='#gmInfo a[href="#streets/progress-'+row.visitor.slug+'"]'
   await p.waitForSelector(link)
   const selector=Array.from({length:count(row)},(_,i)=>'#gmCanvas path[data-feature="'+(start+i)+'"]').join(',')
   await p.waitForSelector(selector,{state:'attached'})
   // Hit a visible surveyed line rather than the selected-street overlay.
   const position=await p.waitForFunction(selector=>{
    for(const line of document.querySelectorAll(selector)){
     for(const fraction of [.5,.25,.75]){
      const q=line.getPointAtLength(line.getTotalLength()*fraction).matrixTransform(line.getScreenCTM())
      if(document.elementFromPoint(q.x,q.y)?.matches(selector))return [q.x,q.y]
     }
    }
   },selector)
   await p.mouse.click(...await position.jsonValue())
   await p.waitForSelector('#gmInfo a[data-street="progress-'+row.visitor.slug+'"]')
   assert.match(await p.innerText('#gmInfo'),/provisional/)
   await p.click(link)
   await p.waitForSelector('.rdProgress svg')
   // Building locators also use the indexed World Map, including on reload.
   await p.goto(atlas+'#buildings/Records')
   await p.waitForSelector('#buildingDirectory .mainCard')
   await p.reload({timeout:90000})
   await p.waitForSelector('#buildingDirectory .mainCard .pictures')
   assert.deepEqual(errors,[])
   console.log(width,rows.length,'survey results, mapped blocks and visitor link passed')
   await p.close()
  }
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
