function dallasTime(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).formatToParts(now)
 return Number(parts.find(p=>p.type==='hour').value)*3600+Number(parts.find(p=>p.type==='minute').value)*60
}
// Store the last displayed minute separately from control preferences. Do not
// write the title scene's clock, drafts in the picker or a stale wall time.
const gameTimeKey='dallas1947.lastMinute.v1'
let lastMinute=-1
function startingGameTime(){
 try{
  const raw=localStorage.getItem(gameTimeKey)
  if(raw!==null&&/^\d{1,4}$/.test(raw)&&Number(raw)<1440)return Number(raw)*60
 }catch{}
 return lastMinute>=0?lastMinute*60:dallasTime()
}
function rememberGameTime(){
 if(crowdActive)return
 if(mode==='intro')return
 const minute=Math.floor(sec/60)
 if(minute===lastMinute||!Number.isInteger(minute)||minute<0||minute>=1440)return
 lastMinute=minute
 try{localStorage.setItem(gameTimeKey,String(minute))}catch{}
}
function timePage(){
 // Keep the title scene and saved minute untouched until the player applies the draft.
 const initialDay=activeDay,initialTime=mode==='intro'?startingGameTime():sec
 const minute=Math.floor(initialTime/60)
 let day=initialDay
 const shortcuts=[['Current time',null],['8 AM',8],['Noon',12],['5 PM',17],['7 PM',19]]
 const time=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')
 const options=dayLabel.map((label,i)=>{
  const [name,date]=label.split(' · ')
  return '<button id="day'+i+'" class="chip" aria-label="'+label+'">'+name+(date?'<span>'+date+'</span>':'')+'</button>'
 })
 $('contents').innerHTML='<div class="selectors" role="group" aria-label="Day">'+options.join('')+'</div>'+
   '<div class="notice" aria-live="polite" aria-atomic="true"><div id="today"></div><div id="timeActivity"></div></div>'+
   '<label for="picker" class="timeLabel">Dallas time</label><div class="timeEntry"><input type="time" id="picker" required value="'+time+'"></div>'+
   '<div class="timePresets">'+shortcuts.map(([label,h],i)=>'<button class="chip" id="preset'+i+'"'+(i===0?' title="Current time in Dallas"':'')+'>'+label+'</button>').join('')+'</div>'+
   '<p class="timeNote">'+(mode==='intro'?'Start exploring at the selected day and time.':'Loading resets traffic and pedestrians.'+(aboard()?' You’ll return to the last stop.':mode==='coach'?' You’ll return to Union Terminal.':mode==='local'?' You’ll step off at a stop.':''))+'</p>'+
   '<button class="primary" id="go" disabled>Choose a date/time</button>'
 const picker=$('picker'),go=$('go')
 picker.valueAsNumber=minute*60000
 function update(){
  const value=picker.valueAsNumber/1000
  const valid=Number.isFinite(value)&&value>=0&&value<86400&&picker.validity?.valid!==false
  const dayChanged=day!==initialDay,timeChanged=valid&&Math.floor(value/60)!==minute
  go.disabled=!valid||!(dayChanged||timeChanged)
  go.textContent=go.disabled?'Choose a date/time':dayChanged?(timeChanged?'Load day and time':'Load day'):'Load time'
  dayLabel.forEach((_,i)=>{
   const button=$('day'+i)
   button.className='chip'+(day===i?' picked':'')
   button.setAttribute('aria-pressed',String(day===i))
  })
  const t=valid?value:initialTime
  const activity=weekendDemand(t,day,player.x,player.z).reason
  $('today').textContent=[
   'Friday · Join commuters heading downtown at 8 AM or catch the rush home at 5 PM.',
   'Saturday · Shoppers fill downtown in the afternoon. The State and Century theatres list late shows at 11 PM.',
   'Sunday · Texas Independence Day. Expect morning church traffic and afternoon recreation. No special transit service is assumed.',
   'A repeating day with its own transit schedule and street activity.'
  ][day]
  $('timeActivity').textContent=[clock(t,false),activity,weekendNotice(t,day)].filter(Boolean).join(' · ')
  return timeChanged?value:initialTime
 }
 dayLabel.forEach((_,i)=>$('day'+i).onclick=()=>{day=i;update()})
 shortcuts.forEach(([,h],i)=>$('preset'+i).onclick=()=>{
  picker.valueAsNumber=(h===null?dallasTime():Number(h)*3600)*1000
  update()
 })
 picker.oninput=picker.onchange=update
 go.onclick=()=>{
  const t=update()
  if(go.disabled)return
  uiLaunch(()=>{
   activeDay=day
   if(mode==='intro')start(t)
   else jump(t)
  })
 }
 update()
}
const terminalViews={'Union Terminal':[-145.7,-224,-2.04,-.035],'Greyhound':[227.3,-19,2.99,.036],'Interurban':[820.5,-151,.9,.03]}
function goTerminal(key,call=null){
 if(['Denison','Waco'].includes(call?.dest)&&key==='Interurban'){
  activeDay=call.day
  meetElectric(call.action==='Depart'?'platform':'arrival',call.sec+(call.action==='Depart'?-25:4),call.dest==='Waco'?wacoRoutes:denisonRoutes);return
 }
 if(call){
   const off=call.action==='Depart'?Math.max(-24,-call.sec):4
   activeDay=call.day
   sec=clamp(call.sec+off,0,86399)
 }
 let [x,z,yaw,pitch]=terminalViews[key]
 player={x,z,yaw,pitch};mode='foot';viewing=false;bench=null;crossing=null
 refresh()
 if(!openPoint(player)){
   for(let x1 of [x-1,x+1,x-2,x+2])if(openPoint({x:x1,z})){player.x=x1;break}
 }
 resume();notify(call?key+' · '+call.line:key)
}
let selectedTerminal='Union Terminal'
const terminalNotes={
 'Union Terminal':'Track 1 offers a short ride. Choose Passenger railroads for scheduled trains.',
 Greyhound:'Meet coaches on Commerce Street.',
 Interurban:'Texas Electric serves Denison and Waco.'
}
let updateTerminalClock=()=>{}
function terminalSchedule(key){
 const {calls,next,wraps}=regionalBoard(key,sec,activeDay)
 const title=['Friday · February 28','Saturday · March 1','Sunday · March 2',dayLabel[3]+' · Repeats daily']
 const list=$('connectionList')
 list.setAttribute('aria-label',key+' arrivals and departures')
 let html=''
 calls.forEach((c,i)=>{
  if(!i||calls[i-1].day!==c.day){
   if(i)html+='</div>'
   html+='<div class="scheduleDay"><h4 id="date'+c.day+'">'+title[c.day]+'</h4>'
  }
  const action=c.action==='Arrive'?'Arrives from ':'Departs for '
  const source=c.day===3&&c.source===c.calendarDate?dayLabel[3]:c.source
  const time=clock(c.sec,false),status=c.day===3?'Illustrative':c.confidence
  html+='<div id="call'+i+'" class="connection"'+(i===next?' aria-current="true"':'')+'>'+
   '<div class="callTime">'+time+(i===next?'<strong>'+(wraps?'Next day':'Next')+'</strong>':'')+'</div>'+
   '<details><summary>'+action+c.dest+'<small>'+c.line+' · '+status+'</small></summary>'+
   '<p>'+c.detail+'</p><small>'+source+'</small></details>'+
   '<button class="chip" id="see'+i+'" aria-label="Observe '+c.line+' · '+title[c.day]+' · '+time+'">Observe</button></div>'
 })
 list.innerHTML=(calls.length?html+'</div>':'')+(next<0?'<p class="endSchedule">No later connections this weekend.</p>':'')
 calls.forEach((call,i)=>$('see'+i).onclick=()=>goTerminal(key,call))
 const button=$('nextConnection')
 button.disabled=next<0
 function scrollNext(smooth=false){
  const row=marked<0?null:$('call'+marked)
  const top=row?Math.max(0,row.offsetTop-$('date'+calls[marked].day).offsetHeight):list.scrollHeight
  if(smooth&&!reduced()&&list.scrollTo)list.scrollTo({top,behavior:'smooth'})
  else list.scrollTop=top
 }
 // Change only the highlight while a passenger is reading expanded details.
 let marked=next,calendar=activeDay
 updateTerminalClock=()=>{
  hudText('terminalClock',uiWhen(activeDay,sec))
  if(activeDay!==calendar){terminalSchedule(key);return}
  const board=regionalBoard(key,sec,activeDay)
  if(marked===board.next)return
  if(marked>=0){
   const old=$('call'+marked)
   old.removeAttribute?.('aria-current')
   old.querySelector?.('strong')?.remove()
  }
  marked=board.next;button.disabled=marked<0
  if(marked>=0){
   const row=$('call'+marked)
   row.setAttribute('aria-current','true')
   row.querySelector?.('.callTime')?.insertAdjacentHTML('beforeend','<strong>'+(board.wraps?'Next day':'Next')+'</strong>')
  }else if(!list.querySelector?.('.endSchedule'))list.insertAdjacentHTML?.('beforeend','<p class="endSchedule">No later connections this weekend.</p>')
 }
 button.onclick=()=>{updateTerminalClock();scrollNext(true)}
 scrollNext()
}
function regionalPage(){
 const keys=Object.keys(terminalViews),places=guideDestinations()
 const points=keys.map(key=>places.find(p=>p.terminal===key))
 $('contents').innerHTML='<div class="terminalPicker" role="group" aria-label="Choose a terminal">'+
   keys.map((key,i)=>'<button class="chip" id="dep'+i+'">'+key+'</button>').join('')+'</div>'+
   '<div class="terminalLayout"><div class="terminalPanel">'+mapMarkup()+'<div id="terminalInfo" aria-live="polite"></div></div>'+
   '<div class="timetable"><div class="scheduleBar"><div><h3 id="scheduleTitle"></h3><small id="terminalClock">'+dayLabel[activeDay]+' · '+clock(sec,false)+'</small></div>'+
   '<button id="nextConnection" class="chip">Next connection</button></div>'+
   '<div id="connectionList" role="region" tabindex="0"></div>'+
   '<small class="scheduleNote">Dallas time · Observe takes you to the station.</small></div></div>'
 const focus=mountCityMap(points,choose,{fitMarkers:true,selected:keys.indexOf(selectedTerminal)})
 function choose(i){
  const key=keys[i],place=points[i]
  selectedTerminal=key
  focus(i)
  keys.forEach((_,j)=>{
   const button=$('dep'+j)
   button.className='chip'+(j===i?' picked':'')
   button.setAttribute('aria-pressed',String(j===i))
  })
  $('terminalInfo').innerHTML='<div class="mapActions"><button class="primary" id="here">Visit now</button>'+
   '<button class="chip" id="terminalVisit">'+(key==='Union Terminal'?'Meet train':key==='Greyhound'?'Covered drive':'Train sheds')+'</button>' +
   (key==='Greyhound'?'<button class="chip" id="coachBoard">Regional &amp; intercity coaches</button>':key==='Interurban'?'<button class="chip" id="electricBoard">Electric interurbans</button>':'')+
   (key==='Union Terminal'?'<button class="chip" id="railBoard">Passenger railroads</button><button class="chip" id="unionFront">Houston Street</button>':'')+'</div>'+
   '<p>'+terminalNotes[key]+'</p>'+guideNotes(place.key)
  $('here').onclick=()=>goTerminal(key)
  $('terminalVisit').onclick=place.visit
  if(key==='Union Terminal')$('railBoard').onclick=()=>show('railroads')
  if(key==='Interurban')$('electricBoard').onclick=()=>show('interurbans')
  if(key==='Greyhound')$('coachBoard').onclick=()=>show('coaches')
  if(key==='Union Terminal')$('unionFront').onclick=()=>visitSite(-1,['','Dallas Union Terminal','Houston Street entrance from Ferris Plaza',-72.4,-221.8,-Math.PI/2,.313])
  $('scheduleTitle').textContent=key
  terminalSchedule(key)
 }
 keys.forEach((key,i)=>$('dep'+i).onclick=()=>choose(i))
 choose(keys.indexOf(selectedTerminal))
}
