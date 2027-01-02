const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const toggle=require('./atlas-preferences.cjs')
const atlas=process.argv[2]||pathToFileURL('dist/atlas/index.html').href
const ids=require('../atlas/street-register.json').streets.filter(r=>r.segments.length).map(r=>r.id)
const drafts=require('../atlas/street-priorities.json').streets.filter(r=>r.draft).map(r=>'progress-'+r.visitor.slug)

// The two 1950 rasters span -23000 to 23000 Atlas feet on the y axis.
const outsideSheets=new Map([['saner',1],['university',-1],['kenwell',-1]])
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
  for(const width of [1366,390]){
   const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   page.setDefaultTimeout(15000)
   let withSanborn=0
   for(const id of [...ids,...drafts].concat(['RD-007/S002','RD-007'])){
    await page.goto(atlas+'#streets/'+id)
    const slug=id.replace(/^progress-/,'')
    if(outsideSheets.has(slug)){
     const route=require('../atlas/drafts/'+slug+'-draft.json').segments
     assert(route.every(s=>s.trace.every(point=>point[1]*outsideSheets.get(slug)>23000)),id)
     await page.waitForSelector('.rdProgress svg')
     assert.equal(await page.locator('.rdProgress svg path[stroke="#176951"]').count(),route.length)
     assert.match(await page.innerText('.smGallery p'),/do not cover this stretch/)
     assert.equal(await page.locator('.smTile:visible').count(),0)
     assert.equal(await page.locator('.smTile.auditOnly').count(),1)
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id)
     continue
    }
    await page.waitForSelector('.smTile:not(:disabled):visible')
    await page.waitForFunction(()=>!document.querySelector('.smTile:disabled'))
    const tiles=page.locator('.smTile:visible')
    assert(await tiles.count()>=2,id)
    if(!id.includes('/')){
     assert(await tiles.filter({hasText:'1950 · City sheets'}).count(),id)
     assert(await tiles.filter({hasText:'1950 · Dallas vicinity'}).count(),id)
     const sanborn=await tiles.filter({hasText:'Sanborn'}).count()
     if(sanborn)withSanborn++
     if(!sanborn){
      assert(drafts.includes(id),id)
      assert.match(await page.innerText('.smGallery p'),/No Sanborn sheet/)
     }
    }
    assert.equal(await page.locator('.smTile.auditOnly:visible').count(),0)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id)
    for(const mapped of await tiles.locator('canvas').evaluateAll(list=>list.map(c=>{
     const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let red=0,ink=0
     for(let i=0;i<pixels.length;i+=4){
      if(pixels[i]===190&&pixels[i+1]===48&&pixels[i+2]===32)red++
      if(pixels[i]<175&&pixels[i+1]<175&&pixels[i+2]<175)ink++
     }
     return [red,ink]
    })))assert(mapped[0]>5&&mapped[1]>100,id+' '+mapped)
   }
   assert(withSanborn>=30,'Lost original Sanborn coverage')
   console.log(width,ids.length+drafts.length,'mapped pages,',withSanborn,'with Sanborn')
   const first=page.locator('.mainCard .pictures').first()
   await first.locator('[aria-label^="1950 · City sheets"]').click()
   await first.locator('atlas-street-print canvas').waitFor()
   await page.locator('.smTile').filter({hasText:'Sanborn · 1921'}).click()
   const dialog=page.locator('.smDialog')
   await dialog.locator('input[type=checkbox]').uncheck()
   await dialog.locator('input[type=range]').press('End')
   assert.equal(await dialog.locator('canvas').getAttribute('width'),'5760')
   await page.keyboard.press('Escape')
   await dialog.waitFor({state:'detached'})
   assert.equal(new URL(page.url()).hash,'#streets/RD-007')
   await toggle(page)
   await page.locator('.smTile.auditOnly').waitFor()
   await first.locator('.previous').click()
   await first.locator('.previous').click()
   await first.locator('.previous').click()
   assert.equal(await first.getAttribute('data-role'),'modernMap')
   await toggle(page)
   assert.notEqual(await first.getAttribute('data-role'),'modernMap')
   assert.equal(await page.locator('.smTile.auditOnly:visible').count(),0)
   await page.goto(atlas+'#streets')
   const picker=page.locator('#streets .pictureTools select')
   await picker.selectOption('print-city')
   assert.equal(await page.locator('#rdCards [data-role="print-city"]').count(),ids.length+drafts.length-outsideSheets.size)
   for(const slug of outsideSheets.keys())assert.equal(await page.locator('#rdCards [data-pictures="streets/progress-'+slug+'"][data-role="map"] .artwork svg path[stroke="#176951"]').count(),require('../atlas/drafts/'+slug+'-draft.json').segments.length)
   assert.equal(await picker.locator('option[value="modernMap"]').count(),0)
   await toggle(page)
   await picker.selectOption('modernMap')
   assert.equal(await page.locator('#rdCards [data-role="modernMap"]').count(),ids.length+drafts.length)
   await toggle(page)
   assert.equal(await page.locator('#rdCards [data-role="modernMap"]').count(),0)
   assert.deepEqual(errors,[])
   console.log(width,'street maps passed')
   await page.close()
  }
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
