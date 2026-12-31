// Graphics 01–09. The two renderers share geometry, preferences and lighting.
// Keep frame timing local. Never request an unmasked device or renderer name.
const grades={
 low:{ratio:1,width:1280,pixels:1050000,near:47,far:155,steps:4,target:30},
 medium:{ratio:1.5,width:1950,pixels:2200000,near:73,far:206,steps:10,target:60},
 high:{ratio:2,width:2880,pixels:4500000,near:96,far:320,steps:18,target:30}
}
function detectGrade(nav,maxTexture){
 // A starting point, not a performance claim. Never auto-select High.
 const small=(nav.deviceMemory>0&&nav.deviceMemory<=4)||
   (nav.hardwareConcurrency>0&&nav.hardwareConcurrency<=4)||maxTexture<8192
 return small||uiMedia('(pointer: coarse)')?'low':'medium'
}
let suggested='medium',gpuLimit=4096,resizeScene=()=>{},richPath=false
// A temporary stress-test override leaves saved preferences untouched.
let waveMaxGraphics=false
function gradeName(){return waveMaxGraphics?'high':Object.hasOwn(grades,uiPrefs.quality)?uiPrefs.quality:suggested}
function grade(){return grades[gradeName()]}
// Horizontal metres from the rendered eye. Two kilometres includes the
// district diagonal, the terminal approach and the vehicle camera setback.
const maxDistrictView=2000,defaultDistrictView=Math.round(.75*1609.344)
function districtView(){
 if(waveMaxGraphics)return maxDistrictView
 const d=uiPrefs.drawDistance
 return Number.isFinite(d)?clamp(Math.round(d),150,maxDistrictView):defaultDistrictView
}
function renderSize(w,h,dpr){
 const g=grade(),ratio=Math.min(dpr||1,g.ratio,g.width/w,Math.sqrt(g.pixels/(w*h)),gpuLimit/Math.max(w,h))
 return [Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio))]
}
function rendererReady(limit,enhanced){
 gpuLimit=Number.isFinite(limit)?limit:4096
 suggested=detectGrade(navigator,gpuLimit)
 richPath=enhanced
}
// NOAA fractional-year approximation. Dallas local standard time (UTC−6).
// +X follows Commerce, about 14 degrees north of east. Local approximation
// from roadmap/downtown.json H/7/0, H/8/0 and V/8/0, not a parcel rotation.
function solar(t,day){
 const r=Math.PI/180,lat=32.78*r
 const g=2*Math.PI/365*(58+Math.min(day,2)+(t/3600-12)/24)
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const h=((t/60+eq-4*96.8+360)/4-180)*r
 const up=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(h)
 const east=-cos(dec)*sin(h),north=cos(lat)*sin(dec)-sin(lat)*cos(dec)*cos(h)
 const angle=14*r
 return [east*cos(angle)+north*sin(angle),up,north*cos(angle)-east*sin(angle),t/3600]
}
// One texel per metre. Rasterize roofs from the same coarse triangles as
// the district, before the block cache projects them in place. No readback.
function urbanField(coarse){
 const w=2048,h=1024,data=new Uint8Array(w*h*4)
 for(const batch of coarse){
  const p=batch.p
  for(let i=0;i<p.length;i+=9){
   const a=p[i+1],b=p[i+4],c=p[i+7]
   if(Math.max(a,b,c)<2.5)continue
   const x=p[i],z=p[i+2],u=p[i+3],v=p[i+5],s=p[i+6],t=p[i+8]
   if(Math.abs((u-x)*(t-z)-(s-x)*(v-z))<.05)continue
   // Adolphus 01 has already projected its vertices into survey metres.
   const X=(batch.surveyMetres?x:coord(0,x,z))+256,Z=(batch.surveyMetres?z:coord(1,z,x))+512
   const U=(batch.surveyMetres?u:coord(0,u,v))+256,V=(batch.surveyMetres?v:coord(1,v,u))+512
   const S=(batch.surveyMetres?s:coord(0,s,t))+256,T=(batch.surveyMetres?t:coord(1,t,s))+512
   const det=(U-X)*(T-Z)-(S-X)*(V-Z)
   if(Math.abs(det)<.05)continue
   const right=Math.min(w,Math.ceil(Math.max(X,U,S))),end=Math.min(h,Math.ceil(Math.max(Z,V,T)))
   for(let j=Math.max(0,Math.floor(Math.min(Z,V,T)));j<end;j++){
    for(let k=Math.max(0,Math.floor(Math.min(X,U,S)));k<right;k++){
     const l=((k+.5-X)*(T-Z)-(j+.5-Z)*(S-X))/det
     const m=((j+.5-Z)*(U-X)-(k+.5-X)*(V-Z))/det
     if(l<0||m<0||l+m>1)continue
     const n=4*(j*w+k)
     data[n]=Math.min(255,Math.max(data[n],Math.round(a+l*(b-a)+m*(c-a))))
    }
   }
  }
 }
 // Bake street-level sky obstruction, warm pools and small contact shadows.
 const neighbors=[4,-4,4*w,-4*w]
 for(let y=10;y<h-10;y++)for(let x=10;x<w-10;x++){
  const n=(y*w+x)*4
  let sum=0
  for(const step of neighbors){
   sum+=Math.min(1,Math.max(data[n+step*2]/5,data[n+step*9]/26))
  }
  data[n+1]=Math.round(sum*63)
 }
 for(const site of lampSites){
  const q=metres(site),x=q.x+256,z=q.z+512
  for(let j=Math.floor(z)-9;j<=z+9;j++)for(let i=Math.floor(x)-9;i<=x+9;i++){
   if(i<0||i>=w||j<0||j>=h)continue
   const n=4*(j*w+i),d=(i+.5-x)**2+(j+.5-z)**2
   data[n+2]=Math.max(data[n+2],Math.round(255*Math.exp(-d*.064)))
   data[n+3]=Math.max(data[n+3],Math.round(235*Math.exp(-d*1.7)))
  }
 }
 return data
}
// Repeatable 256px packed material. RG tangent normal, B roughness, A tone.
// The upper half is running bond, the lower half a fine mineral surface.
function materialSheet(){
 const data=new Uint8Array(256*256*4)
 let state=1947
 function grain(){state=Math.imul(1664525,state)+1013904223|0;return (state>>>0)/4294967296-.5}
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const i=4*(y*256+x),brick=y<128,f=grain()
  const u=(x+32*(Math.floor(y/16)%2))%64,v=y%16
  const edge=Math.min(u,63-u,v,15-v)
  const bevel=brick&&edge<3?(3-edge)*24:0
  data[i]=128+(Math.min(u,63-u)===edge?Math.sign(u-32)*bevel:0)+grain()*22
  data[i+1]=128+(Math.min(v,15-v)===edge?Math.sign(v-8)*bevel:0)+grain()*22
  data[i+2]=(brick?193:158)+f*34
  data[i+3]=128+f*38+(brick&&edge<1?42:0)
 }
 return data
}
const noVehicle=[-5000,-5000,0,1]
function lighting(t,cam,train,cars,benchmark){
 const dir=solar(t,benchmark?2:activeDay),q=grade()
 const day=clamp((dir[1]+.105)/.21,0,1)
 const warm=clamp(1-Math.abs(dir[1])/.45,0,1)
 const wet=!benchmark&&activeDay===3&&(waveMaxGraphics||uiPrefs.wet===true)
 const local=[]
 if(!benchmark&&q!==grades.low&&(waveMaxGraphics||uiPrefs.shadows!==false||day<1)){
  for(const a of [train,...cars,...services]){
   const d=dist(a,cam)
   if(d<50)local.push({d,a})
  }
  local.sort((a,b)=>a.d-b.d)
 }
 const lights=local.slice(0,3).map(({a})=>{
   const p=poseM(a),size=a===train?7.2:a.half||2.3
   return [p.x,p.z,sin(p.yaw)*size,cos(p.yaw)*size]
 })
 return {sun:[day,warm,!waveMaxGraphics&&uiPrefs.shadows===false?0:q.steps,!waveMaxGraphics&&uiPrefs.materials===false?0:q===grades.low?1:q===grades.high?3:2],
   solarDir:dir,weather:[wet?1:0,!waveMaxGraphics&&uiPrefs.sky===false?0:1,q===grades.high?1:0,0],
   carA:lights[0]||noVehicle,carB:lights[1]||noVehicle,carC:lights[2]||noVehicle}
}
const lightKeys=['sun','solarDir','weather','carA','carB','carC']

