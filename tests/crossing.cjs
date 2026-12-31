// Synthetic, local test geometry only. Never write it into the normal game.
const fs=require('node:fs')
const data={
 ...require('../model/elevations.json'),
 surfaces:[
  {id:'cut',axis:'x',origin:{x:3402,z:-4700},width:12,shoulder:12,
   profile:[[0,0],[70,-2],[110,-2],[180,0]]},
  {id:'deck',label:'Upper roadway',axis:'z',origin:{x:3492,z:-4790},width:10,
   thickness:1,profile:[[0,0],[68,4.5],[112,4.5],[180,0]],links:{start:'ground',end:'ground'},
   color:'8e816f',lines:['fixture']}
 ],
 entrances:[{id:'door',x:3502,z:-4695,surface:'ground',foundation:-2.1,threshold:-1.85,access:'steps'}]
}
function fixture(code){
 const old=fs.readFileSync('model/elevations.json','utf8')
 if(!code.includes('const ELEVATION_DATA='+old))throw Error('Build the game before testing elevations')
 return code.replace('const ELEVATION_DATA='+old,()=> 'const ELEVATION_DATA='+JSON.stringify(data))
}
module.exports=fixture

// Offline visual inspection. Keep the simulation and its saves isolated.
if(require.main===module){
 const page=fixture(fs.readFileSync('dist/index.html','utf8'))
 const marker='boot().catch(e=>{console.error(e);recoverGraphics()})'
 if(!page.includes(marker))throw Error('Missing game boot')
 function preview(){
  if(!gameReady)return
  start(43200)
  const panel=document.createElement('div')
  panel.style.cssText='position:fixed;bottom:72px;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;padding:8px 12px;background:#142d2b;color:#fff8e9;border-radius:9px;z-index:6;font:14px system-ui;width:max-content;max-width:95vw'
  panel.textContent='Test crossing'
  document.body.append(panel)
  function jump(x,z,surface,yaw,pitch){
   player={...fromMetres({x,z}),surface,yaw,pitch}
   avatarYaw=yaw;walking=false;mode='foot';cameraSettings.mode='first'
   resetCameraRig();cvs.focus()
  }
  for(const [label,...point] of [
   ['Underpass',3468,-4700,'ground',Math.PI/2,.04],
   ['Deck',3492,-4720,'deck',0,-.16],
   ['Approach',3492,-4794,'ground',0,.06],
   ['Bank',3469,-4678,'ground',2.34,-.11]
  ]){
   const button=document.createElement('button')
   button.style.cssText='padding:6px 10px;border-radius:6px;background:#fff8e9;color:#143632;font:inherit;cursor:pointer'
   button.textContent=label;button.onclick=()=>jump(...point);panel.append(button)
  }
  panel.querySelector('button').click()
 }
 function testTraffic(time){
  for(let dz=mod(time*5-18,80)-240;dz<240;dz+=80)
  for(const [x,z,yaw,key,surface] of [
   [3494,-4700+dz,0,3,Math.abs(dz)<=90?'deck':'ground'],
   [3492-dz,-4702,-Math.PI/2,1,'ground']
  ]){
   traffic.push({...fromMetres({x,z}),yaw,key,surface,line:'fixture'})
   occupy({x,z,yaw,w:1,l:2.5,surface},true)
  }
 }
 const demo=page.replace(marker,()=>marker+'\n;('+preview.toString()+')()')
  .replace('streetFlow(sec,focus)',()=> 'streetFlow(sec,focus)\n;('+testTraffic.toString()+')(sec)')
  .replaceAll('dallas1947.','dallas1947.test-crossing.')
 fs.mkdirSync('reports',{recursive:true})
 fs.writeFileSync('reports/Phase03-crossing.html',demo)
 console.log('Open reports/Phase03-crossing.html locally')
}
