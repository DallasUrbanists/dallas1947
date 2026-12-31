// Run node build.mjs, then node tools/hero-capture.mjs. Serve the generated
// dist/capture.html locally, save the frames and import with this script:
// node tools/hero-capture.mjs path/to/DallasHeroFrames.json
import fs from 'node:fs'
const frames=JSON.parse(fs.readFileSync('model/heroes.json','utf8'))
if(process.argv[2]){
 const images=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 const files=frames.map(({i,id},n)=>{
  const shot=images[n]
  if(shot.i!==i||shot.id!==id||!/^UklGR/.test(shot.data))throw Error(id)
  return [i,Buffer.from(shot.data,'base64')]
 })
 for(const [i,data] of files)fs.writeFileSync('model/heroes/'+i+'.webp',data)
}else{
 let html=fs.readFileSync('dist/index.html','utf8')
 const bootAt=html.lastIndexOf('boot().catch(')
 if(bootAt<0)throw Error('Missing game startup')
 html=html.slice(0,bootAt).replace('renderSize(innerWidth,innerHeight,window.devicePixelRatio)','renderSize(1920,1080,1)')
  .replace('cam.zoom,innerWidth/innerHeight','cam.zoom,16/9')
 fs.writeFileSync('dist/capture.html',html+'('+capture.toString()+')('+JSON.stringify(frames)+')</script></body></html>')
}
async function capture(frames){
 $('intro').hidden=true
 const button=document.createElement('button')
 button.style.cssText='position:fixed;top:0;left:0;z-index:99999;background:black;color:white;padding:12px'
 document.body.append(button)
 mode='foot';activeDay=3
 Object.assign(cameraSettings,{mode:'first',fov:45})
 Object.assign(uiPrefs,{quality:'high',landmark:'High',drawDistance:maxDistrictView,shadows:true,sky:true,wet:true,materials:true})
 refresh()
 draw=graphics(false)
 const shots=[]
 for(const {i,id,cam:{x,z,yaw,pitch},sec:t} of frames){
  player={x,z,yaw,pitch}
  resetCameraRig()
  const cam=camera(0)
  sec=t
  refresh();travelers=people(sec)
  draw(sec,cam,train,travelers,traffic,true)
  draw(sec,cam,train,travelers,traffic)
  shots.push({i,id,data:cvs.toDataURL('image/webp',.9).split(',')[1]})
  button.textContent=shots.length+' / '+frames.length
  await new Promise(requestAnimationFrame)
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(shots)],{type:'application/json'}))
 link.download='DallasHeroFrames.json'
 button.onclick=()=>link.click()
 button.textContent='Save frames'
}
