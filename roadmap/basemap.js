// D300 · 1950 Census, Dallas Vicinity, NARA 44271263. Display reference only.
// Page 2 is the common image frame (960 × 512). Register it to the atlas via
// county corner controls, the Park Cities and D290 river and road landmarks.
// A preview pixel covers about 170 ft. Position errors can be several pixels.
function makeBasemap(){
 const north=[51.544086,1.122224,-1.418204,52.376136,-22202.7131,-24848.4211]
 // Match the overlapping print separately across the two folds on page 1
 // (960 × 531). Cut both sheets along the SAME line inside that overlap.
 // The clips remove page margins. Fold damage and missing ink stay visible.
 const seam=[[17,492],[263.15,493.93],[368.5,491.06],[595.57,492.34],[707.12,498.75],[948,496]]
 const foot=[[24.6,950.84],[273.28,952.86],[378.66,950.98],[605.66,949.3],[717.14,952.76],[958.3,950.08]]
 // Five continuous strips, including two transitions at the folds. The
 // shared vertical scale and shear keep the same print on adjacent edges.
 const strips=[
  [.99079001,.00020564,5.020657,470.244553],
  [1.03287142,-.02814885,-5.920510,477.616719],
  [.99542194,-.01598810,7.636203,473.214530],
  [1.01329408,.02248466,-2.908356,450.515601],
  [.98817331,-.01906726,14.676176,479.601945]
 ]
 const panels=[{edge:[[13,26],[319,25],[634,24],[945,20],...seam.slice().reverse()]}]
 strips.forEach(([a,b,x,y],i)=>panels.push({
  edge:[seam[i],seam[i+1],foot[i+1],foot[i]],
  matrix:[a,b,.02175024,.98482916,x,y]
 }))
 let images=null
 const load=data=>new Promise(resolve=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=()=>resolve(null)
  img.src='data:image/jpeg;base64,'+data
 })
 const ready=typeof Image==='undefined'||typeof basemapImages==='undefined'
  ?Promise.resolve(false)
  :Promise.all(basemapImages.map(load)).then(pair=>{
   if(pair.length!==2||!pair.every(Boolean))return false
   images=pair
   return true
  },()=>false)
 function paint(ctx){
  if(!images)return false
  ctx.save()
  ctx.transform(...north)
  for(const {edge,matrix} of panels){
   ctx.save()
   ctx.beginPath()
   edge.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p))
   ctx.closePath()
   ctx.clip()
   if(matrix)ctx.transform(...matrix)
   ctx.drawImage(images[matrix?1:0],0,0,960,matrix?531:512)
   ctx.restore()
  }
  ctx.restore()
  return true
 }
 return {paint,ready:callback=>ready.then(callback)}
}
