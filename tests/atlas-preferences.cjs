// The index starts folded on small screens. Leave it as the reader found it.
module.exports=async function toggleAudit(page){
 const folded=await page.isHidden('#webIndex')
 if(folded)await page.click('#webToggle')
 await page.click('#auditTools input')
 if(folded&&await page.isVisible('#webIndex'))await page.click('#webIndex>div button')
}
