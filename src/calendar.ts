let markedDay=3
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
 if(mode==='intro')return
 const minute=Math.floor(sec/60)
 if(minute===lastMinute||!Number.isInteger(minute)||minute<0||minute>=1440)return
 lastMinute=minute
 try{localStorage.setItem(gameTimeKey,String(minute))}catch{}
}
function timePage(){
 const shortcuts=[['Current time',null],['8 AM',8],['Noon',12],['5 PM',17],['7 PM',19]]
 const time=String(Math.floor(sec/3600)).padStart(2,'0')+':'+String(Math.floor(sec/60)%60).padStart(2,'0')
 $('contents').innerHTML=calendarTabs()+
   '<label for="picker" class="timeLabel">Dallas time</label><div class="timeEntry"><input type="time" id="picker" required value="'+time+'"><button class="primary" id="go">Load time</button></div>'+
   '<div class="timePresets">'+shortcuts.map(([label,h],i)=>'<button class="chip" id="preset'+i+'"'+(i===0?' title="Current time in Dallas"':'')+'>'+label+'</button>').join('')+'</div>'+
   '<p class="timeNote">Loading a time resets traffic and pedestrians.'+(aboard()?' You’ll return to the last stop.':mode==='coach'?' You’ll return to Union Terminal.':mode==='local'?' You’ll step off at a stop.':'')+'</p>'
 bindCalendar()
 function loadTime(t){activeDay=markedDay;jump(t)}
 $('go').onclick=()=>{const val=$('picker').valueAsNumber;if(Number.isFinite(val))loadTime(val/1000);else $('picker').reportValidity()}
 shortcuts.forEach(([,h],i)=>$('preset'+i).onclick=()=>loadTime(h===null?dallasTime():Number(h)*3600))
}
function calendarTabs(){
 markedDay=activeDay
 const option=(label,i)=>'<button id="day'+i+'" aria-pressed="'+(i===markedDay)+'" class="chip '+(i===markedDay?'picked':'')+'">'+label+'</button>'
 return '<div class="selectors">'+dayLabel.slice(0,3).map(option).join('')+'</div>'+
   '<div class="typicalOption">'+option(dayLabel[3],3)+'<span>A repeating day with its own transit schedule and street activity.</span></div><div id="today" class="notice"></div>'
}
function bindCalendar(){
 function describe(){
   let value=$('picker').valueAsNumber,t=Number.isFinite(value)?value/1000:sec
   const activity=weekendDemand(t,markedDay,player.x,player.z).reason
   $('today').textContent=markedDay===3?'Illustrative day · '+activity:activity+' · '+weekendNotice(t,markedDay)
 }
 dayLabel.forEach((v,k)=>$('day'+k).onclick=()=>{
   markedDay=k
   dayLabel.forEach((v,j)=>{$('day'+j).className='chip '+(j===k?'picked':'');$('day'+j).setAttribute('aria-pressed',String(j===k))})
   describe()
 })
 $('picker').oninput=describe;describe()
}
const terminalViews={'Union Terminal':[-145.7,-224,-2.04,-.035],'Greyhound':[227.3,-19,2.99,.036],'Interurban':[820.5,-151,.9,.03]}
function goTerminal(key,call=null){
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
 resume();notify(key+'  ·  '+(call?call.line:'N for services'))
}
let selectedTerminal='Union Terminal'
const terminalNotes={
 'Union Terminal':'Track 1 has a separate rideable demonstration. Other tracks show representative equipment.',
 Greyhound:'Coach calls are staged for comparison. The operator, bay and terminal use remain uncertain.',
 Interurban:'Texas Electric movements at Jackson and Browder are illustrative.'
}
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
  const row=next<0?null:$('call'+next)
  const top=row?Math.max(0,row.offsetTop-$('date'+calls[next].day).offsetHeight):list.scrollHeight
  if(smooth&&!uiMedia('(prefers-reduced-motion: reduce)')&&list.scrollTo)list.scrollTo({top,behavior:'smooth'})
  else list.scrollTop=top
 }
 button.onclick=()=>scrollNext(true)
 scrollNext()
}
function regionalPage(){
 const keys=Object.keys(terminalViews),places=guideDestinations()
 const points=keys.map(key=>places.find(p=>p.terminal===key))
 $('contents').innerHTML='<div class="terminalPicker" role="group" aria-label="Choose a terminal">'+
   keys.map((key,i)=>'<button class="chip" id="dep'+i+'">'+key+'</button>').join('')+'</div>'+
   '<div class="terminalLayout"><div class="terminalPanel">'+mapMarkup()+'<div id="terminalInfo" aria-live="polite"></div></div>'+
   '<div class="timetable"><div class="scheduleBar"><div><h3 id="scheduleTitle"></h3><small>'+dayLabel[activeDay]+' · '+clock(sec,false)+'</small></div>'+
   '<button id="nextConnection" class="chip">Next connection</button></div>'+
   '<div id="connectionList" role="region" tabindex="0"></div>'+
   '<small class="scheduleNote">Dallas time · Feb 28 – Mar 2, 1947. Listings do not guarantee a trip, boarding or a transfer.</small></div></div>'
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
   '<button class="chip" id="terminalVisit">'+(key==='Union Terminal'?'Meet train':key==='Greyhound'?'Covered drive':'Train sheds')+'</button></div>'+
   '<p>'+terminalNotes[key]+'</p>'+guideNotes(place.key)
  $('here').onclick=()=>goTerminal(key)
  $('terminalVisit').onclick=place.visit
  $('scheduleTitle').textContent=key
  terminalSchedule(key)
 }
 keys.forEach((key,i)=>$('dep'+i).onclick=()=>choose(i))
 choose(keys.indexOf(selectedTerminal))
}
