// Verify the delivered file itself, including its default hash and modern overlay.
// node tools/street-smoke.cjs jackson "../Jackson Street 1947 - Atlas.html" S009 S013
// Pass --all instead of individual block codes for a complete inspection.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const [slug,file,...extra]=process.argv.slice(2)
assert.match(slug||'',/^[a-z][a-z0-9-]*$/)
const pageHTML=fs.readFileSync(file,'utf8')
const {streetRegister}=JSON.parse(pageHTML.split('const city=')[1].split(';\n')[0])
const road=streetRegister.streets.find(r=>r.aliases?.[0]?.toLowerCase()===slug)
assert(road?.currentPaths?.length,'Choose a reconstructed street')
const out='reports/'+slug+'-screens'
fs.mkdirSync(out,{recursive:true})
const blocks=road.segments
const cases=new Set([blocks[0],blocks.at(-1)])
for(const code of extra){
 if(code==='--all'){for(const block of blocks)cases.add(block);continue}
 const s=blocks.find(b=>b.id===road.id+'-'+code)
 assert(s,'Unknown block '+code)
 cases.add(s)
}
for(const gap of road.gaps||[]){
 cases.add(blocks.find(b=>b.to===gap.from))
 cases.add(blocks.find(b=>b.from===gap.to))
}
async function check(browser,width){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
 const errors=[]
 page.setDefaultTimeout(9000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.route(/^https?:/,route=>route.abort())
 await page.goto(pathToFileURL(file).href)
 const find=s=>page.locator(s)
 const shot=(selector,label)=>find(selector).screenshot({path:out+'/'+width+'-'+label+'.png'})
 const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
  [...document.querySelectorAll('.rdRead, .mainStudy dl, #rdPlot')].every(e=>e.scrollWidth<=e.clientWidth+2))
 await page.waitForSelector('#rdCompare')
 assert.equal(new URL(page.url()).hash,'#streets/'+road.id)
 assert.equal(await find('#rdRows button').count(),blocks.length)
 const pins=()=>find('#rdPlot text').evaluateAll(nodes=>nodes.map(n=>[n.textContent,n.getAttribute('x'),n.previousElementSibling.getAttribute('cy')]))
 const anchors=await pins()
 assert.deepEqual(anchors.map(a=>a[0]),[road.intersections[blocks[0].from],road.intersections[blocks.at(-1).to]])
 await page.check('#rdCompare')
 assert.deepEqual(await pins(),anchors)
 assert.equal(await find('#rdPlot [stroke-dasharray]').count(),road.currentPaths.length)
 await shot('.rdSheet','overview')
 assert(await fits())
 for(const s of cases){
  const code=s.id.split('-').at(-1)
  await find('#rdRows [data-block="'+s.id+'"]').click()
  await page.waitForSelector('#biRange')
  assert.equal(new URL(page.url()).hash,'#streets/'+road.id+'/'+code)
  if(await find('#rdZoom').innerText()==='Zoom to block')await page.click('#rdZoom')
  await shot('.rdSheet',code)
  await shot('#biDraw',code+'-plan')
  await find('.mainStudy details').evaluate(d=>d.open=true)
  const detail=await find('.mainStudy').innerText()
  for(const id of s.modern.segments)assert(detail.includes('Dallas '+id),s.id+' missing pavement '+id)
  assert(!/\b(undefined|NaN|Infinity)\b/.test(detail))
  assert(await fits(),s.id+' overflow')
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log(road.name,width,blocks.length,'blocks, checked',cases.size,'details, screenshots in',out)
}
async function run(){
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(fs.existsSync(chrome)?chrome:undefined)})
 try{for(const width of [1366,390])await check(browser,width)}
 finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
