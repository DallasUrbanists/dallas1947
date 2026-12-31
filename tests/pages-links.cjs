const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
async function check(){
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
 const server=require('node:http').createServer((req,res)=>{
  if(/^\/assets\/[\w.-]+$/.test(req.url)&&fs.existsSync(req.url.slice(1))){
   const ext=req.url.split('.').pop()
   res.setHeader('Content-Type',ext==='js'?'text/javascript':ext==='json'?'application/json':'image/'+ext)
   return fs.createReadStream(req.url.slice(1)).pipe(res)
  }
  if(!['/','/atlas/','/project/'].includes(req.url))return res.writeHead(404).end()
  res.setHeader('Content-Type','text/html; charset=utf-8')
  fs.createReadStream(req.url.slice(1)+'index.html').pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(fs.existsSync(chrome)?chrome:undefined),args:['--enable-unsafe-swiftshader','--no-proxy-server','--host-resolver-rules=MAP dallas1947.com 127.0.0.1, EXCLUDE localhost, MAP * ~NOTFOUND']})
 try{
  const p=await browser.newPage({reducedMotion:'reduce'})
  const root='http://dallas1947.com:'+server.address().port+'/'
  p.on('pageerror',e=>console.log(e.message.slice(0,120)))
  for(const key of ['click','keyboard']){
   await p.goto(root)
   if(key==='keyboard')await p.waitForFunction(()=>typeof document.querySelector('#atlas').onclick==='function')
   if(key==='click')await p.click('#atlas')
   else {
    await p.keyboard.press('r')
    assert.equal(p.url(),root)
    await p.focus('#atlas')
    await p.keyboard.press('Enter')
   }
   await p.waitForURL(root+'atlas/')
   await p.locator('.webHero').waitFor()
   const links=p.locator('body>header nav a')
   assert.deepEqual(await links.evaluateAll(a=>a.map(x=>x.href)),[root+'project/',root+'atlas/#home',root])
   await links.first().click()
   await p.waitForURL(root+'project/')
   await p.click('a[href="/atlas/#streets/RD-001"]')
   await p.locator('#rdRows').waitFor()
   console.log(key,'Atlas home, header links and Project to Main Street passed')
  }
  for(const [hash,target] of [['#atlas/streets/RD-001/S003','atlas/#streets/RD-001/S003'],['#roadmap','project/#roadmap']]){
   await p.goto(root+hash,{waitUntil:'commit'})
   await p.waitForURL(root+target)
   await p.locator(hash==='#roadmap'?'#roadmap':'#biRange').waitFor()
   console.log(hash,'passed')
  }
 }finally{server.close();await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
