// Run after node deploy/build.mjs --preview. No external accounts or network.
const {spawn}=require('node:child_process')
const {createHash,randomBytes}=require('node:crypto')
const {once}=require('node:events')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fs=require('node:fs')
const code=randomBytes(32).toString('base64url')
const {project,atlas,play}=JSON.parse(fs.readFileSync('dist/sites/preview/release.json')).sites
const files=['/','/index.html','/manifest.webmanifest','/sw.js','/icon.svg','/account','/atlas/index.html','/index.html?download']
async function run(){
 const server=spawn(process.execPath,['deploy/server.mjs','--preview'],{env:{...process.env,
  DALLAS_INVITE_HASHES:createHash('sha256').update(code).digest('hex')},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  await new Promise((resolve,reject)=>{
   let ready=''
   server.stdout.on('data',c=>{ready+=c;if(ready.includes(play))resolve()})
   server.on('exit',()=>reject(Error('Preview server failed')))
  })
  const installed='C:/Program Files/Google/Chrome/Application/chrome.exe'
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(fs.existsSync(installed)?installed:undefined),
   args:['--enable-unsafe-swiftshader','--host-resolver-rules=MAP *.localhost 127.0.0.1']})
  const web=await browser.newContext({reducedMotion:'reduce'})
  web.setDefaultTimeout(150000)
  await web.route('https://**',route=>route.abort())
  const page=await web.newPage(),errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))})
  for(const origin of [atlas,project,play])for(const path of files){
   if(origin!==play&&['/','/index.html','/atlas/index.html','/index.html?download'].includes(path))continue
   for(const method of ['GET','HEAD']){
    const result=await new Promise((resolve,reject)=>{
     require('node:http').request(origin+path,{method,hostname:'127.0.0.1',headers:{Host:new URL(origin).host}},res=>{
      res.resume()
      resolve(res.statusCode)
     }).on('error',reject).end()
    })
    assert.equal(result,origin===play?401:404,path)
   }
  }
  await page.goto(project+'/')
  for(const width of [1280,360]){
   await page.setViewportSize({width,height:830})
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.images[0].naturalWidth>0))
   await page.screenshot({path:'reports/project-'+width+'.png',fullPage:true})
  }
  console.log('Public brochure, phone layout and anonymous download gate passed')
  await page.setViewportSize({width:1280,height:850})
  await page.goto(project+'/atlas/#streets/RD-001/S003',{waitUntil:'commit'})
  await page.waitForURL(atlas+'/streets/RD-001/S003')
  await page.locator('#biRange').waitFor()
  await page.locator('.rdPager button').last().click()
  await page.waitForURL(atlas+'/streets/RD-001/S004')
  await page.goBack()
  await page.locator('#rdRows [data-block="RD-001-S003"][aria-pressed=true]').waitFor()
  assert.equal(await page.locator('body>header nav a').first().getAttribute('href'),project+'/')
  assert.equal(await page.locator('body>header nav a').last().getAttribute('href'),play+'/')
  await page.goto(atlas+'/#alleys/AL-001')
  await page.locator('.biRecord').waitFor()
  assert.equal(page.url(),atlas+'/streets/AL-001')
  await page.goto(atlas+'/stations/ST-001')
  await page.locator('.mainCard').first().waitFor()
  assert.equal(page.url(),atlas+'/stations/ST-001')
  assert.equal(await page.evaluate(async()=> (await navigator.serviceWorker.getRegistrations()).length),0)
  console.log('Anonymous bookmarks, paths, gallery and history passed')
  await page.goto(play+'/')
  await page.fill('[name=code]','invalid')
  await page.click('form button')
  await page.locator('[role=alert]').waitFor()
  await page.fill('[name=code]',code)
  await page.click('form button')
  await page.locator('#atlas').waitFor()
  assert.equal((await web.cookies(atlas)).length,0)
  assert.equal((await web.cookies(project)).length,0)
  await page.waitForFunction(()=>!document.querySelector('#enter')?.disabled&&typeof document.querySelector('#atlas')?.onclick==='function')
  console.log('Title ready')
  assert.equal(await page.evaluate(async()=>{
   const manifest=document.querySelector('link[rel="manifest"]')
   const res=await fetch(manifest.href,{credentials:manifest.crossOrigin==='use-credentials'?'include':'omit'})
   return (await res.json()).display
  }),'standalone')
  await page.click('#atlas')
  await page.waitForURL(atlas+'/')
  await page.locator('#webIndex').waitFor({state:'attached'})
  await page.goto(play+'/')
  await page.click('#enter')
  await page.locator('#intro').waitFor({state:'hidden'})
  const before=web.pages().length
  await page.keyboard.press('r')
  await page.keyboard.press('m')
  const map=page.locator('#mapHost')
  await map.locator('#gmCanvas').focus()
  await page.keyboard.press('r')
  await map.locator('#gmSearch').fill('Adolphus')
  assert.equal(web.pages().length,before)
  assert.equal(page.url(),play+'/')
  await map.locator('#gmInfo [data-go]').first().click()
  const visit=map.locator('[data-entry^="buildings/"]').first()
  const key=await visit.getAttribute('data-entry')
  const [reader]=await Promise.all([page.waitForEvent('popup'),visit.click()])
  await reader.waitForURL(atlas+'/'+key)
  await reader.locator('.mainCard').first().waitFor()
  assert.equal(await reader.evaluate(()=>window.opener),null)
  assert.equal(page.url(),play+'/')
  assert.equal(await page.getAttribute('#hudPause','data-paused'),'true')
  await reader.close()
  await page.keyboard.press('Escape')
  console.log('No R shortcut, context link, isolated reader and pause passed')
  await page.goto(play+'/account')
  await page.click('#save')
  await page.waitForFunction(()=>document.querySelector('[role=status]')?.textContent.startsWith('Ready'))
  console.log('Authorized game, return from Atlas and offline download passed')
  await web.setOffline(true)
  await page.goto(play+'/',{waitUntil:'domcontentloaded'})
  await page.click('#atlas')
  assert.equal(page.url(),play+'/')
  assert.match(await page.locator('#load').innerText(),/connection/)
  await page.click('#enter')
  await page.locator('#intro').waitFor({state:'hidden'})
  await page.keyboard.press('m')
  await page.locator('#mapHost #gmCanvas').waitFor()
  assert.equal(page.frames().length,1)
  await page.keyboard.press('Escape')
  await page.locator('#mapDialog').waitFor({state:'hidden'})
  await web.setOffline(false)
  await page.goto(play+'/account')
  await page.click('form button')
  await page.waitForURL(play+'/sign-out')
  assert.deepEqual(await page.evaluate(()=>caches.keys()),[])
  assert.equal((await page.goto(play+'/')).status(),401)
  await web.setOffline(true)
  assert.equal((await page.goto(play+'/')).status(),503)
  assert.deepEqual(errors,[])
  console.log('Offline launch, native map, play and sign-out passed')
 }finally{
  await browser?.close()
  if(server.exitCode===null){server.kill();await once(server,'exit')}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
