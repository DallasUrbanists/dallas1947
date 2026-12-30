// Optional Playwright smoke test after npm run preview:elevation.
const {chromium}=require('playwright')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function check(){
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH||(fs.existsSync(chrome)?chrome:undefined),
  args:['--enable-unsafe-swiftshader']
 })
 try{
  const page=await browser.newPage({viewport:{width:1120,height:700},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.setDefaultTimeout(25000)
  await page.goto(pathToFileURL('reports/Phase03-crossing.html').href)
  await page.getByRole('button',{name:'Underpass',exact:true}).click()
  const map=page.frameLocator('#atlasFrame')
  for(const level of ['deck','ground']){
   await page.keyboard.press('m')
   const polygon=map.locator('polygon').filter({hasText:'Upper roadway'})
   await polygon.waitFor()
   await polygon.click()
   const choice=map.locator('[data-gm="visit"][data-surface="'+level+'"]')
   await choice.click()
   await page.locator('#atlasDialog').waitFor({state:'hidden'})
   await page.waitForFunction(id=>JSON.parse(localStorage.getItem('dallas1947.test-crossing.position.v1'))?.level===id,level)
   console.log('Map arrival and save passed on',level)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
