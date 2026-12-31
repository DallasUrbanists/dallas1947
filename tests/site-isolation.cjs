// A deny-by-default origin with only one application's release files.
// No live sites, authentication, CDN, maps or downloads are needed.
const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const origin='http://localhost:19470'
const read=path=>fs.readFileSync(path,'utf8')
const manifest=name=>JSON.parse(read('dist/'+name+'-release.json'))
const game=manifest('game'),atlas=manifest('atlas')
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(fs.existsSync(chrome)?chrome:undefined),args:['--enable-unsafe-swiftshader']})
 try{
  for(const app of [atlas,game]){
   const play=app===game
   const other=play?atlas:game
   const ctx=await browser.newContext({viewport:{width:1200,height:800},reducedMotion:'reduce',serviceWorkers:'block'})
   const blocked=[],errors=[],loaded=new Set()
   await ctx.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return route.abort()
    const path=url.pathname.replace(/\/$/,'/index.html').slice(1)
    if(!Object.hasOwn(app.files,path)){
     if(Object.hasOwn(other.files,path)||/^(atlas\/|index\.html)/.test(path))blocked.push(path)
     return route.abort()
    }
    loaded.add(path)
    return route.fulfill({path:'dist/web/'+path})
   })
   const p=await ctx.newPage()
   p.setDefaultTimeout(60000)
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
   if(!play){
    const first=read('dist/web/atlas/index.html').split('<script>')[0]
    assert(first.includes('id="webIndex"')&&first.includes('id="webSearch"')&&!first.includes('id="atGroups"'))
    // Pause before the heavy city and article scripts. The navigation
    // must already be the website on both phone and desktop.
    await p.route('**/atlas/?shell',route=>route.fulfill({contentType:'text/html',body:first+'</body></html>'}))
    await p.goto(origin+'/atlas/?shell')
    assert.equal(await p.locator('body>header nav .webActive').innerText(),'Atlas')
    assert(await p.locator('#webIndex nav li a[href="#world-map"]').isVisible())
    assert.equal(await p.locator('[data-tab],#atBrowse,#playClock').count(),0)
    await p.evaluate(()=>localStorage.setItem('atlas.site.theme','"dark"'))
    await p.setViewportSize({width:390,height:780})
    await p.reload()
    assert.equal(await p.getAttribute('html','data-theme'),'dark')
    assert(await p.locator('#webIndex').isHidden())
    await p.setViewportSize({width:1200,height:800})
    await p.goto(origin+'/atlas/#buildings')
    await p.locator('.bcard .cardtext').first().click()
    await p.waitForURL(/#buildings\//)
    await p.locator('#webIndex a[href="#world-map"]').click()
    await p.locator('#gmCanvas path').first().waitFor({state:'attached'})
    assert.equal(await p.locator('header a').filter({hasText:'Play'}).first().getAttribute('href'),'../')
    assert(!loaded.has('index.html'))
   }else{
    await p.goto(origin+'/#offline')
    await p.locator('#enter:enabled').click()
    await p.locator('#intro').waitFor({state:'hidden'})
    await p.keyboard.press('m')
    const map=p.locator('#mapHost')
    await map.locator('#gmCanvas path').first().waitFor({state:'attached'})
    await p.locator('#mapDialog[aria-busy=false]').waitFor()
    assert.equal(await map.locator('.todayMap,.mapCredit').count(),0)
    await p.screenshot({path:'reports/native-map.png'})
    const search=map.locator('#gmSearch')
    await search.fill('Adolphus')
    await map.locator('#gmInfo [data-go]').first().click()
    await map.locator('[data-entry^="buildings/"]').first().waitFor()
    await p.setViewportSize({width:390,height:780})
    await p.screenshot({path:'reports/native-map-phone.png'})
    const bounds=await map.locator('#gmCanvas').boundingBox()
    assert(bounds.height>300&&bounds.width<=390,JSON.stringify(bounds))
    await p.keyboard.press('Escape')
    if(await map.isVisible())await p.keyboard.press('m')
    await p.locator('#mapDialog').waitFor({state:'hidden'})
    assert(loaded.has(game.mapUrl.slice(1)))
    assert(!Array.from(loaded).some(f=>f.startsWith('atlas/')))
   }
   assert.equal(p.frames().length,1)
   assert.deepEqual(blocked,[])
   assert.deepEqual(errors,[])
   console.log(play?'Native map without Atlas passed':'Atlas without game passed',loaded.size,'resources')
   await ctx.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
