const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const atlas=process.argv[2]||pathToFileURL('dist/atlas/index.html').href
// Optional local focus. Always exercise the entire published directory on live runs.
const focus=process.argv[2]?null:process.env.ATLAS_PROGRESS_SLUG
const rows=require('../atlas/street-priorities.json').streets.filter(r=>r.visitor&&!r.roadId&&(!focus||focus===r.visitor.slug))
if(focus)assert.equal(rows.length,1,'Unknown or duplicate progress slug')
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
  for(const width of [1366,390]){
   const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
   p.setDefaultTimeout(9000)
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.goto(atlas+'#streets')
   await p.waitForSelector('.rdCard')
   assert.equal(await p.isChecked('#auditTools input'),false)
   for(const {visitor:v,draft} of rows){
    const key='streets/progress-'+v.slug
    if(width<800)await p.click('#atlasSearch button')
    await p.fill('#gmSearch',v.name)
    await p.press('#gmSearch','Escape')
    const card=p.locator('.rdCard')
    assert.equal(await card.count(),1,v.name)
    assert.match(await card.innerText(),/in progress/i)
    if(draft){
     const data=require('../atlas/drafts/'+draft+'-draft.json')
     const paths=await card.locator('svg path[stroke="#176951"]').evaluateAll(paths=>paths.map(path=>
      [path.getPointAtLength(0),path.getPointAtLength(path.getTotalLength())].map(p=>[p.x,p.y])))
     assert.equal(paths.length,data.segments.filter(s=>s.section).length,v.name)
     const breaks=paths.filter(([start],i)=>i&&Math.hypot(start[0]-paths[i-1][1][0],start[1]-paths[i-1][1][1])>.01)
     assert.equal(breaks.length,data.gaps.length,v.name+' thumbnail gaps')
     assert.equal((await card.innerText()).includes('Separate stretches'),breaks.length>0,v.name+' extent')
    }
    await card.locator('h2 button').click()
    await p.waitForURL(atlas+'#'+key)
    await p.waitForSelector('.rdProgress')
    assert.equal(await p.innerText('#streets h1'),v.name)
    for(const text of [v.story,v.limits])assert((await p.innerText('.rdProgress')).includes(text))
    if(v.directory)assert.equal(await p.getByRole('link',{name:v.directory.label}).getAttribute('href'),v.directory.url)
    if(draft){
     const count=require('../atlas/drafts/'+draft+'-draft.json').segments.filter(s=>s.section).length
     assert.equal(await p.locator('.rdProgress dt').count(),count)
     if(count)await p.waitForSelector('.rdProgress svg')
    }
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await p.click('.rdBack')
    await p.waitForSelector('#rdReset:visible')
    await p.click('#rdReset')
    await p.goto(atlas+'#'+key)
    await p.waitForSelector('.rdProgress')
    await p.reload()
    await p.waitForSelector('.rdProgress')
    assert.equal(await p.isChecked('#auditTools input'),false)
    await p.click('.rdBack')
    await p.waitForSelector('.rdCard')
    console.log(width,v.name,'passed')
   }
   assert.deepEqual(errors,[])
   await p.close()
  }
  // Exercise a text-only finding in memory without changing the public queue.
  if(!process.argv[2]){
   const p=await browser.newPage()
   p.setDefaultTimeout(8000)
   const source=require('node:fs').readFileSync('dist/atlas/index.html','utf8')
   const marker='const streetPriorities='
   const fixture={rank:999,street:'Example',status:'blocked',visitor:{
    slug:'example',name:'Example Street',type:'Street',story:'No surveyed route.',limits:'Endpoints under review.'
   }}
   const start=source.indexOf('"streets":[',source.indexOf(marker))+'"streets":['.length
   assert(start>source.indexOf(marker))
   await p.route(atlas,r=>r.fulfill({contentType:'text/html',body:source.slice(0,start)+JSON.stringify(fixture)+','+source.slice(start)}))
   await p.goto(atlas+'#streets')
   await p.click('h2 [data-go="streets/progress-example"]')
   await p.waitForSelector('.rdProgress')
   assert.match(await p.innerText('.rdProgress'),/Endpoints under review/)
   assert.equal(await p.locator('.rdProgress svg').count(),0)
   console.log('Text-only progress passed')
  }
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
