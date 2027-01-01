// Refresh shared reference imagery from the project's registered D300/D301 tiles.
// Run from repository root with Playwright and Chrome. No network requests.
const fs=require('node:fs'),{chromium}=require('playwright')
const out='atlas/map-sources/'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
  const page=await browser.newPage()
  await page.exposeFunction('tile',id=>{
   if(!/^[p0-9-]+$/.test(id))throw Error(id)
   return fs.readFileSync('roadmap/tiles/'+id+'.webp').toString('base64')
  })
  await page.addScriptTag({content:'const snapshot='+fs.readFileSync('roadmap/registration.json')+',basemapImages={};\n'+fs.readFileSync('roadmap/basemap.js')})
  for(const [id,scale] of [['vicinity',.09],['city',.14]]){
   const data=await page.evaluate(async({id,scale})=>{
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
    const x=-29000,y=-23000,w=50000,h=46000
    canvas.width=w*scale;canvas.height=h*scale
    const ft=.3048,s=scale/ft
    ctx.setTransform(s,0,0,s,-x*scale,-y*scale)
    if(id==='city'){
     const map=makeBasemap(),view=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>p.map(v=>v*ft))
     for(const p of snapshot.plates){
      const img=new Image()
      img.src='data:image/webp;base64,'+await tile('p'+p.id)
      await img.decode()
      basemapImages['p'+p.id]=img.src.split(',')[1]
     }
     await new Promise(resolve=>{
      let timer
      function paint(){
       ctx.clearRect(x*ft,y*ft,w*ft,h*ft)
       map.pilot(ctx,view,.2)
       clearTimeout(timer);timer=setTimeout(resolve,700)
      }
      map.ready(paint);paint()
     })
    }else{
     for(let j=3;j<=6;j++)for(let i=2;i<=5;i++){
      const img=new Image()
      img.src='data:image/webp;base64,'+await tile('1-'+i+'-'+j)
      await img.decode()
      ctx.drawImage(img,(-73728+i*16384)*ft,(-77600+j*16384)*ft,16384*ft,16384*ft)
     }
    }
    return canvas.toDataURL('image/webp',.83).split(',')[1]
   },{id,scale})
   fs.writeFileSync(out+id+'.webp',Buffer.from(data,'base64'))
  }
 }finally{await browser.close()}
})()
