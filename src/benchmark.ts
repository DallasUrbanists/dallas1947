// A repeatable architecture-only workload, not a prediction of gameplay FPS.
const solidWalls={front:1,awning:1,west:1,east:1,back:1,upper:1,adjoining:1,north:1}
const [, , ,hotelX,hotelZ,hotelYaw,hotelPitch]=visits.find(v=>v[1]==='Adolphus Hotel')??['C8','','',715,-9.91,-.821,.547]
const hotelViews=[
 {name:'Commerce',x:hotelX-5,z:hotelZ,y:1.67,yaw:hotelYaw+.08,pitch:hotelPitch+.04,hour:9},
 {name:'Akard',x:702,z:20,y:1.67,yaw:-1.26,pitch:.29,hour:13},
 {name:'Roofline',x:712,z:-43,y:14,yaw:-.46,pitch:.31,hour:17},
 {name:'After dark',x:hotelX-6,z:hotelZ,y:1.67,yaw:hotelYaw+.12,pitch:.29,hour:20}
]
let trial=null,trialResult=null,trialMessage='',sceneCamera=null
function summarizeTimes(times){
 const sorted=[...times].sort((a,b)=>a-b)
 const total=times.reduce((a,b)=>a+b,0)
 return {frames:times.length,fps:1000*times.length/total,p95:sorted[Math.ceil(.95*times.length)-1],slow:times.filter(t=>t>50).length}
}
const gradeTitle=s=>s[0].toUpperCase()+s.slice(1)
function graphicsPage(){
 const out=$('contents'),quality=gradeName()
 const buttons=[['shadows','Shadows'],['materials','Surface detail'],['sky','Clouds & mist'],['wet','Wet pavement']]
 const option=(key,label,on)=>'<button id="gfx-'+key+'" class="chip" aria-pressed="'+on+'">'+label+'</button>'
 const r=trialResult
 out.innerHTML='<h3 class="groupHead" id="gradeTitle">Graphics quality</h3><div class="profileOptions" role="group" aria-labelledby="gradeTitle">'+
  ['auto','low','medium','high'].map(k=>option(k,gradeTitle(k),k===(Object.hasOwn(grades,uiPrefs.quality)?uiPrefs.quality:'auto'))).join('')+
  '</div><p class="profileNote">Auto suggests '+gradeTitle(suggested)+'. Using '+gradeTitle(quality)+' · '+cvs.width+' × '+cvs.height+' · '+grade().target+' fps goal.</p>'+
  '<div class="cameraSetting"><label for="drawDistance">Draw distance <output id="drawMetres" for="drawDistance"></output></label>'+
  '<input type="range" min="150" max="'+maxDistrictView+'" step="1" id="drawDistance" aria-describedby="rangeHint">'+
  '<div class="cameraEnds"><span>'+playerDistance(150)+'</span><span>Full district · '+playerDistance(maxDistrictView)+'</span></div></div>'+
  '<p class="profileNote" id="rangeHint">Longer views may reduce frame rate. Distant landmarks use simpler models.</p>'+
  '<button class="under" id="rangeAuto">Reset to 0.75 mi</button>'+
   '<h3 class="groupHead" id="landmarkLabel">Landmark detail</h3><div class="profileOptions" role="group" aria-labelledby="landmarkLabel">'+
   '<button class="chip" id="landmarkAuto">Follow graphics</button>'+
   landmarkNames.map((label,i)=>'<button class="chip" id="landmark'+i+'" aria-pressed="'+(landmarkBudget()===i)+'">'+label+'</button>').join('')+
   '</div><p class="uiSub" id="detailNote" role="status"></p>'+
  '<h3 class="groupHead">Effects</h3><div class="profileOptions" role="group" aria-label="Effects">'+
  buttons.map(([k,l])=>option(k,l,k==='wet'?!!uiPrefs.wet:uiPrefs[k]!==false)).join('')+
  '</div><p class="profileNote">Wet pavement applies only to Typical Dallas. Low uses simpler materials and lighting.</p>'+
   '<h3 class="groupHead">Heads-up display</h3><div class="navList">'+
   hudOptions.map(([id,label])=>'<button class="navItem soundSwitch" id="'+id+'" role="switch" aria-checked="'+hudOn(id)+'"><span class="navSymbol">'+uiIcon('controls')+'</span><strong>'+label+'</strong><span class="switchTrack" aria-hidden="true"></span></button>').join('')+
   '<div class="cameraSetting"><label for="hudOpacity">HUD icon opacity <output id="hudPercent"></output></label><input type="range" min="10" max="100" step="1" id="hudOpacity"></div>'+
   '</div>'+
  '<button class="primary" id="runHotel">Run benchmark</button>'+
  '<p class="profileNote" role="status">'+trialMessage+'</p>'+
  (r?'<div class="gfxResults"><strong>Last run · '+r.label+'</strong><p>'+r.fps.toFixed(1)+' fps average · '+r.p95.toFixed(1)+' ms p95 · '+r.slow+' frames over 50 ms</p>'+
    '<table><thead><tr><th>View</th><th>FPS</th><th>p95 ms</th></tr></thead><tbody>'+
    r.rows.map((row,i)=>'<tr><th>'+hotelViews[i].name+'</th><td>'+row.fps.toFixed(1)+'</td><td>'+row.p95.toFixed(1)+'</td></tr>').join('')+
    '</tbody></table><p>95% of frames took at most the reported p95 time. Lower is better.</p></div>':'')+
  '<p class="profileNote">Graphics 09 · '+engineName+(richPath?' · Enhanced':' · Standard')+'</p>'
   for(const [id] of hudOptions)uiBind(id,()=>{
    uiPrefs[id]=!hudOn(id);$(id).setAttribute('aria-checked',String(uiPrefs[id]))
    uiSave();applyHudPrefs()
   })
   const opacity=$('hudOpacity')
   opacity.value=String(clamp(Number(uiPrefs.hudOpacity)||100,10,100))
   $('hudPercent').textContent=opacity.value+'%'
   opacity.oninput=()=>{
    uiPrefs.hudOpacity=clamp(Number(opacity.value),10,100)
    $('hudPercent').textContent=uiPrefs.hudOpacity+'%'
    uiSave();applyHudPrefs()
   }
 for(const k of ['auto','low','medium','high',...buttons.map(a=>a[0])]){
  uiBind('gfx-'+k,()=>{
   if(k==='auto')delete uiPrefs.quality
   else if(Object.hasOwn(grades,k))uiPrefs.quality=k
   else uiPrefs[k]=k==='wet'?!uiPrefs[k]:uiPrefs[k]===false
   uiSave();resizeScene();graphicsPage();$('gfx-'+k).focus()
  })
 }
 const slider=$('drawDistance')
 const paintRange=()=>{
  const d=districtView(),label=(d>=805?(d/1609.344).toFixed(2)+' mi':playerDistance(d))+(d===maxDistrictView?' · Full district':'')
  slider.value=String(d);slider.setAttribute('aria-valuetext',label)
  $('drawMetres').textContent=label
  $('rangeAuto').disabled=!Number.isFinite(uiPrefs.drawDistance)
 }
 slider.oninput=()=>{uiPrefs.drawDistance=Number(slider.value);paintRange();uiSave()}
 uiBind('rangeAuto',()=>{delete uiPrefs.drawDistance;paintRange();uiSave();slider.focus()})
 paintRange()
   const showBudget=()=>{
    const follows=!landmarkNames.includes(uiPrefs.landmark)
    $('landmarkAuto').setAttribute('aria-pressed',String(follows))
    landmarkNames.forEach((_,i)=>$('landmark'+i).setAttribute('aria-pressed',String(!follows&&i===landmarkBudget())))
    $('detailNote').textContent='Landmark buildings and terminals · '+landmarkNames[landmarkBudget()]+' · '+['Simple façades for phones.','Balanced detail for laptops.','Fine detail nearby.'][landmarkBudget()]
   }
   uiBind('landmarkAuto',()=>{delete uiPrefs.landmark;uiSave();showBudget()})
   landmarkNames.forEach((label,i)=>uiBind('landmark'+i,()=>{uiPrefs.landmark=label;uiSave();showBudget()}))
   showBudget()
 uiBind('runHotel',startHotel)
}
function startHotel(){
 if(trial||mapOnly||!draw||panel!=='graphics')return
 resetDialogMotion()
 const effects=['shadows','materials','sky'].filter(k=>uiPrefs[k]!==false)
 trial={index:0,start:null,prev:null,times:[],rows:[],samples:[],
  label:gradeTitle(gradeName())+' · Hotel '+landmarkNames[landmarkBudget()]+' · '+cvs.width+' × '+cvs.height+' · '+engineName+' · '+(effects.join(', ')||'effects off')}
 $('intro').hidden=true;$('hud').hidden=true
 $('sheet').setAttribute('data-running','true')
 $('contents').innerHTML='<div class="gfxProgress"><div><strong id="hotelView" role="status">Preparing the Adolphus</strong><progress id="hotelProgress" aria-label="Benchmark progress" max="4" value="0"></progress></div><button class="chip" id="stopHotel">Cancel</button></div>'
 uiBind('stopHotel',()=>endHotel('Benchmark canceled.'))
 $('stopHotel').focus()
}
function endHotel(message){
 if(!trial)return
 trial=null;trialMessage=message
 $('sheet').setAttribute('data-running','false')
 $('intro').hidden=mode!=='intro';$('hud').hidden=mode==='intro'
 if(mapOnly)return
 graphicsPage();$('runHotel').focus()
 if(sceneCamera)draw(sec,sceneCamera,train,travelers,traffic)
 measureDialog()
}
function hotelFrame(now){
 const run=trial,view=hotelViews[run.index]
 if(run.start===null){
  run.start=now
  $('hotelView').textContent=(run.index+1)+' / 4 · '+view.name+' · '+gradeTitle(gradeName())
 }
 const elapsed=now-run.start
 const cam={...view,zoom:1.32,cameraMetric:{...metres(view),yaw:view.yaw}}
 draw(view.hour*3600,cam,train,[],[],true)
 $('hotelProgress').value=run.index+Math.min(1,elapsed/5000)
 // Exclude the first second and never count an interval spanning a camera cut.
 if(elapsed<1000)return
 if(run.prev!==null&&now>run.prev)run.times.push(now-run.prev)
 run.prev=now
 if(elapsed<5000||!run.times.length)return
 run.rows.push(summarizeTimes(run.times))
 run.samples.push(...run.times)
 run.start=run.prev=null;run.times=[]
 if(++run.index===hotelViews.length){
  trialResult={...summarizeTimes(run.samples),rows:run.rows,label:run.label}
  endHotel('Benchmark complete. Results are kept for this session.')
 }
}
addEventListener('resize',()=>{
 if(trial)endHotel('Window size changed. Run again for consistent results.')
 resizeScene()
 if(panel==='graphics'&&!trial){
  const focused=document.activeElement?.id
  graphicsPage()
  if(focused)$(focused)?.focus()
 }
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&trial)endHotel('Benchmark stopped while the game was hidden.')
})

