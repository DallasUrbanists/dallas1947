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
   if(sec+call.delta+off>=86400&&activeDay<2)activeDay++
   sec=mod(sec+call.delta+off,86400)
 }
 let [x,z,yaw,pitch]=terminalViews[key]
 player={x,z,yaw,pitch};mode='foot';viewing=false;bench=null;crossing=null
 refresh()
 if(!openPoint(player)){
   for(let x1 of [x-1,x+1,x-2,x+2])if(openPoint({x:x1,z})){player.x=x1;break}
 }
 resume();notify(key+'  ·  '+(call?call.line:'N for services'))
}
function regionalPage(key='Union Terminal',page=0){
 const names=Object.keys(terminalViews),board=regionalBoard(sec,activeDay).filter(a=>a.terminal===key)
 const calls=board.slice(page*7,page*7+7)
 $('contents').innerHTML='<div class="micro">Connections &nbsp; / &nbsp; '+dayLabel[activeDay]+'  ·  '+clock(sec,false)+'</div>'+
 '<div class="navBar"><button class="under" id="cal">Day &amp; time</button></div>'+
 '<div class="selectors">'+names.map((v,i)=>'<button class="chip '+(v===key?'picked':'')+'" id="dep'+i+'">'+v+'</button>').join('')+'</div>'+
 '<div class="notice">'+(key==='Interurban'?'Texas Electric · The Jackson &amp; Browder movements are illustrative.':key==='Greyhound'?'Bus calls are staged here for comparison. Exact bay, operator and terminal use remain uncertain.':'Track 1 runs a separate rideable demonstration. Other tracks show representative equipment.')+' Watch from the platform. Listings do not establish an actual trip, access or a guaranteed transfer.</div>'+
 (calls.map((c,i)=>'<div class="dep"><b>'+clock(c.sec,false)+(sec+c.delta>=86400?' +1':'')+'</b><span><b>'+c.line+'  ·  '+c.action+' '+(c.action==='Arrive'?'from':'for')+' '+c.dest+'</b><small>'+c.detail+' · '+c.source+' &nbsp; / &nbsp; '+(activeDay===3?'Illustrative':c.confidence)+'</small></span><button class="chip" id="see'+i+'">Observe →</button></div>').join('')||'<p>No more calls on this date.</p>')+
 '<div class="navBar"><button class="under" id="later">'+(board.length>(page+1)*7?'Later calls →':'First calls')+'</button><button class="primary" id="here">Visit now →</button></div>'
 names.forEach((v,i)=>$('dep'+i).onclick=()=>regionalPage(v))
 $('here').onclick=()=>goTerminal(key)
 $('later').onclick=()=>regionalPage(key,board.length>(page+1)*7?page+1:0)
 $('cal').onclick=()=>show('time')
 calls.forEach((c,j)=>$('see'+j).onclick=()=>goTerminal(key,c))
}
