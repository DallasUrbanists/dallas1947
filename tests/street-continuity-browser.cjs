const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const atlas=process.argv[2]||pathToFileURL('dist/atlas/index.html').href
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
  for(const width of [1366,390]){
   const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(12000)
   await p.goto(atlas+'#world-map')
   await p.waitForSelector('#gmCanvas')
   assert(!await p.isChecked('#auditTools input'))
   for(const [term,name] of [['Skillman St', 'Skillman Street'],['Griffin St', 'Griffin Street'],['Saner Ave', 'Saner Avenue'],['Lemmon Ave', 'Lemmon Avenue'],['Douglas Ave', 'Douglas Avenue'],['Field St', 'Field Street'],['Latimer St', 'Latimer Street'],['McMillan Ave', 'McMillan Avenue'],['Swiss Ave', 'Swiss Avenue'],['Good St','Good Street'],['Preston Rd', 'Preston Road'],['Maple Ave','Maple Avenue'],['N Peak St','Peak Street'],['N Henderson Ave','Henderson Avenue'],['Abrams Pkwy','Abrams Parkway'],['Abrams','Abrams Road'],['Hawkins','Hawkins Street'],['Preston','Preston Street'],['Ross Ave','Ross Avenue'],['Sixth','Sixth Street'],['Beckley','Beckley Avenue'],['Gaston','Gaston Avenue'],['Houston Street Viaduct','Houston Street Viaduct'],['N Marsalis Ave','Marsalis Avenue'],['Fairview Ave','Fairview Avenue'],['Forney','Forney Road'],['Exline','Exline Street'],['Prescott Ave','Prescott Avenue'],['N Paulus Ave','Paulus Avenue'],['E 8th St','Eighth Street'],['Burlington Blvd','Burlington Boulevard'],['W Brooklyn Ave','Brooklyn Avenue'],['Throckmorton St','Throckmorton Street'],['Columbia Ave','Columbia Avenue'],['N Bishop Ave','Bishop Avenue'],['Cedar Springs Rd','Cedar Springs Road'],['S Harwood St','Harwood Street'],['Cole Ave','Cole Avenue'],['Bryan Pkwy','Bryan Parkway'],['Pacific Ave','Pacific Avenue']]){
    const input=p.locator('#gmSearch')
    if(!await input.isVisible())await p.click('#atlasSearch button')
    await input.fill(term)
    // Registered block cards deliberately show a cross-street range.
    // Select the general street result to check the street heading.
    const matches=p.locator('#gmInfo [data-go]').filter({hasText:name,has:p.locator('small',{hasText:/^street$/i})})
    await matches.first().waitFor()
    await matches.first().click()
    await p.waitForSelector('#gmInfo h2')
    assert.equal(await p.innerText('#gmInfo h2'),name)
    console.log(width,term,name)
   }
   for(const slug of ['kenwell','capitol','canton','oakland','university','prestonrd','good','swiss','mcmillan','latimer','field','douglas','lemmon','bryanparkway','saner','griffin','skillman','maple','peak','henderson','hawkins','beckley','marsalis','fairview','forney','exline','prescott','paulus','lancaster','waverly','tate','tyler','tremont','marlborough','hillcrest','eighth','burlington','brooklyn','throckmorton','columbia','bishop','cedarsprings','harwood','browder','beacon','stpaul']){
    await p.goto(atlas+'#streets/progress-'+slug)
    await p.waitForSelector('.rdProgress svg')
    const paths=await p.locator('.rdProgress svg path[stroke="#176951"]').evaluateAll(paths=>paths.map(p=>[p.getPointAtLength(0),p.getPointAtLength(p.getTotalLength())].map(q=>[q.x,q.y])))
    assert(paths.length>1)
    const breaks=paths.flatMap(([a],i)=>i&&Math.hypot(a[0]-paths[i-1][1][0],a[1]-paths[i-1][1][1])>.01?[i]:[])
    // Browder shifts on McKee after the restored Beaumont block.
    assert.deepEqual(breaks,slug==='lemmon'?[46]:slug==='bryanparkway'?[9]:slug==='henderson'?[21]:slug==='hawkins'?[4]:slug==='fairview'?[11]:slug==='tremont'?[5,6]:slug==='eighth'?[5,6]:slug==='burlington'?[20]:slug==='brooklyn'?[12,15,20,22]:slug==='bishop'?[4,16]:slug==='browder'?[2]:slug==='stpaul'?[2,4]:[],slug+' reviewed turns')
    console.log(width,slug,paths.length,'paths, breaks at',breaks)
   }
   assert.deepEqual(errors,[])
   await p.close()
  }
 }finally{await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1})
