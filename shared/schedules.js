const paperDays=['Friday, February 28','Saturday, March 1','Sunday, March 2']
const pamphletId=r=>r.line?'drt-'+r.line:r.companies[0]+'-'+normalize(r.name).replaceAll(' ','-')
const serviceDays=['friday','saturday','sunday']
const partnerPairs=[[1,6],[2,16],[3,4],[5,15],[10,12],[11,14],[20,22]]
// Provisional pairings shared by the pamphlets and operating compiler.
const throughEnds={7:8,8:7,19:30,30:19}
const pendingEnds={21:'Westmount',26:'an unclear Lake pairing',28:'Singleton',31:'Moore',33:'Meadow'}
const twoWaySigns=[9,13,17,18,24,25,27,29,32,34,35]
function passengerLine(r){
 const mate=throughEnds[r.line]
 if(!mate)return r
 return {...r,points:[city.routes.find(x=>x.line==mate).to,r.points.at(-1)]}
}
function returnLine(r){
 if(!r.line)return !r.name.startsWith('Fast Mail')&&{...r,points:[...r.points].reverse()}
 if(r.circular)return null
 const id=+r.line
 if(twoWaySigns.includes(id)||pendingEnds[id])return {...r,inbound:true,points:[...r.points].reverse()}
 const n=throughEnds[id]||(id===23?22:partnerPairs.find(pair=>pair.includes(id))?.find(x=>x!==id))
 const mate=book.find(s=>s.line==n)
 if(id===23&&mate)return {...mate,viaLakewood:true,points:[...r.points].reverse()}
 return mate
}
function localLeg(id,day,inbound){
 const m=city.routes.find(x=>x.line==id),d=m.days[day]
 const names=[m.from,...m.calls.map(s=>s.name),m.to]
 const offsets=[0,...d.calls,d.duration]
 if(!inbound)return {names,offsets,starts:d.starts}
 return {names:names.reverse(),offsets:offsets.reverse().map(t=>d.duration-t),starts:d.starts}
}
function localBoard(r,day){
 const id=+r.line,other=throughEnds[id]
 const leg=localLeg(r.viaLakewood?23:id,day,r.inbound||r.viaLakewood)
 const refs=['D35','D250']
 let method='Modeled dispatch times and running times. Minute displays truncate seconds.'
 if(other){
  const first=localLeg(other,day,true)
  const joint=id===7||id===8?'Commerce & Akard':'Elm & Akard'
  const i=first.names.indexOf(joint),j=leg.names.indexOf(joint)
  if(i<0||j<0)throw Error('Missing passenger interchange: '+joint)
  const shift=first.offsets[i]-leg.offsets[j]
  leg.names=first.names.slice(0,i).concat(leg.names.slice(j))
  leg.offsets=first.offsets.slice(0,i).concat(leg.offsets.slice(j).map(t=>shift+t))
  method='Provisional through service via '+joint+'. Reverse the opposite branch to the shared stop, then use outbound running times. Departure slots are reused at the outer terminal.'
  if(id===7||id===8){
   refs.push('harwood1919')
   method+=' Harwood and Oak Lawn were paired in 1919. Different pairings appear in 1949. March 1947 is unresolved.'
  }else method+=' Abrams and Marsalis are grouped in 1949. Their pairing and March operation are estimates.'
 }else if(r.viaLakewood){
  method='Estimated Beckley return via Lakewood. Reverses Lakewood stop order and running intervals using its dispatch slots. The exact branch working is unknown.'
 }else if(r.inbound){
  method='Estimated reverse trip using the same daily dispatch slots and reversed running intervals. One-way streets and terminal turns may differ.'
 }
 if(pendingEnds[id])method+=' The 1949 notice suggests '+pendingEnds[id]+'. Use a downtown return pending evidence of a 1947 partner.'
 if([7,8,19,20,22,23,27,30].includes(id)||pendingEnds[id])refs.push('D80')
 const adjusted=city.carBoards?.[id+(r.inbound||r.viaLakewood?'R':'')]
 if(id===34&&r.inbound&&city.vickeryReturns){
  leg.starts=city.vickeryReturns[day]
  method+=' Departures from Lamar are staggered against Capitol on the shared wires.'
 }
 if(adjusted){
  leg.offsets=adjusted
  method+=' Includes modeled dwell, acceleration, braking and curve allowances.'
 }
 return {...leg,method,kind:'Extrapolated',refs}
}
// Central time. Public terminal pairs from D238 as transcribed in weekend.json.
// The other rows retain only s/f and Teague A/L from employee No. 11, PDF 2.
const briRuns={
 3:'Fort Worth 1600|Dallas 1645/1700|Waxahachie s1739|Corsicana s1810|Teague 1840/1841|Houston 2100',
 4:'Houston 0900|Teague 1117/1118|Corsicana s1151|Waxahachie s1219|Dallas 1305/1310|Fort Worth 1355',
 507:'Fort Worth 0800|Dallas 0850/0900|Waxahachie s0939|Corsicana s1010|Teague 1040/1041|Houston 1305',
 508:'Houston 1700|Teague 1916/1917|Corsicana s1948|Waxahachie s2016|Dallas 2100/2110|Fort Worth 2155',
 11:'Dallas 1201|Waxahachie s1256|Bardwell f1312|Onion Creek f1319|Emhouse f1325|Corsicana s1338|Navarro f1348|Streetman s1401|Kirvin f1410|Teague 1421/1430|Freestone f1438|Donie f1445|Newby s1458|Concord f1511|Flynn f1524|Normangee s1538|North Zulch s1548|Iola s1607|Singleton s1621|Shiro s1631|Richards s1643|Dacus f1651|Dobbin f1659|Tomball s1735|Houston 1830',
 12:'Houston 1201|Tomball s1248|Dobbin f1313|Dacus f1321|Richards s1330|Shiro s1339|Singleton s1346|Iola s1359|North Zulch s1412|Normangee s1422|Flynn f1432|Concord f1442|Newby s1458|Donie f1508|Freestone f1515|Teague 1523/1533|Kirvin f1546|Streetman s1558|Navarro f1609|Corsicana s1625|Emhouse f1636|Onion Creek f1643|Waxahachie s1707|Dallas 1830'
}
function briBoard(number){
 const seconds=t=>3600*Number(t.slice(0,2))+60*Number(t.slice(2))
 const rows=briRuns[number].split('|').map(entry=>{
  const [,name,sign,time]=entry.match(/^(.+) ([sf]?)([0-9/]+)$/)
  const clocks=time.split('/').map(seconds)
  const label=sign==='s'?'Regular · employee':sign==='f'?'Flag · employee':name==='Teague'?'Division · employee':name==='Dallas'?'Union Terminal':name==='Houston'?'Union Station':number.length===3?'Union Station':'T&P station'
  return {name,label,arrival:clocks.length===2?clocks[0]:null,time:clocks.at(-1)}
 })
 const start=rows[0].time
 return {number,operatingRows:rows,names:rows.map(row=>row.name),starts:[start],offsets:rows.map(row=>row.time-start),
  kind:'Verified',refs:['BRI79','BRI11'],method:'Daily Texas service. Public terminal clocks follow the project transcription of table 79. Employee rows show operating times only. Actual operation and boarding on this date remain unconfirmed.'}
}
function boardFor(r,day,back){
 if(r.line)return localBoard(r,day)
 if(r.companies[0]==='bri')return briBoard(r.trains[+back])
 return corridor(r,day,back)
}
const ordinarySchedules=serviceDays.map((key,day)=>({key,day,label:paperDays[day].split(',')[0]}))
function schedulesFor(r){return r.schedules?.length?r.schedules:ordinarySchedules}
function chooseSchedule(r,key){
 const list=schedulesFor(r)
 return list.find(o=>o.key===key)||list.find(o=>o.days?.includes(key||serviceDays[selectedDay]))||list.find(o=>o.day===selectedDay)||list[0]
}
function paperTime(s){
 const h=Math.floor(s/3600)%24
 return (h%12||12)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+(h<12?' AM':' PM')+(s>=86400?' +'+Math.floor(s/86400):'')
}
const corridorPlans={
 'Denison line':[360,390,[13,4,10,18,13,17,31,19,15,19,26],60,16],
 'Waco line':[345,360,[8,5,4,18,47,24,22,18,31,40,38],60,16],
 'Fort Worth local':[330,335,[30,16,29],30,34],
 'Fort Worth express':[345,345,[60],40,26],
 'Jefferson Highway · plant service':[[330,390,810,870,1290],[430,490,930,990,1410],[45]],
 'Sherman via Celina':[[330,570,870,1110],[360,630,915,1140],[95,85]],
 'Fort Worth':[[220,360,435,675,735,900,1080,1140,1420],[78,300,497,791,798,1027,1046,1305],[55]],
 'Greenville via Garland':[[435,630,900,1140,1410],[160,545,676,979,1374],[30,21,60]],
 'Memphis via Texarkana':[[435,630,900,1140,1410],[60,435,630,1050,1185],[122,225,280,300]],
 'Oklahoma City via Denton':[[240,480,780,1080],[315,600,900,1180],[60,69,95,85,65,40]],
 'Tulsa via Sherman':[[345,630,1170],[340,680,1090],[25,18,21,59,24,320]],
 'McAlester':[[450,885,1425],[310,670,1080],[25,18,23,59,24,38,64,95]],
 'El Paso via Ranger':[[355,900],[445,1020],[55,55,45,87,21,25,98,69,160,73,36,127,145,205]],
 'Abilene via Breckenridge':[[420,795],[390,870],[55,55,45,92,48,70]],
 'San Antonio via Austin':[[360,600,960,1350],[350,630,910,1290],[53,18,22,17,25,37,36,72,21,65,21,33,50,32,54]],
 'Houston via Waco':[[380,810,1330],[360,830,1320],[115,61,45,53,20,42,12,42,36,23,76]],
 'Corpus Christi through service':[[360,1100],[440,1160],[165,185,142,52,60,57,54,43,18]],
 'Houston express':[[50,280,410,580,710,840,1020,1185,1320],[60,300,430,590,730,850,1030,1200,1330],[375]],
 'Golden Gate Limited':[480,540,[1190,1570]],
 'Pacific Coast Limited':[1120,1050,[1220,1590]],
 'Sherman–Houston connection':[[375,840],[340,810],[64,28,20,30,402]],
 'Oklahoma City connection':[[420,990],[415,1000],[60,415]],
 'El Paso via Fort Worth':[470,545,[60,280,190,540]],
 'St. Louis connection':[500,980,[1170]],
 'Texas Sunshine Special':[880,915,[525,245,93,36,70,191,45],0,1,[60,191,70,36,93,245,525]],
 'California Sunshine Special':[840,990,[45,230,58,126,465]],
 'The Texan':[900,1020,[458,230,95,35,157,40],0,1,[60,157,35,95,230,458]],
 'The Southerner':[300,720,[520,245,82,35,190,50,245,190,525]],
 'Fast Mail · No. 4':[1215,0,[90,136,83,45,112]],
 'New Orleans connection':[655,442,[300,230,75,42,203,45]],
 'Texas Special':[1050,600,[295,475,142,83,121,54,94,106],0,1,[106,94,54,121,80,145,455,295]],
 'Bluebonnet':[1260,1080,[335,500,140,100,140,62,105,123]],
 'Oil Field Special':[1330,1290,[170,370]],
 'Katy Limited':[990,1190,[213,160,188,125,92,132,59,96,111]],
 'Katy Flyer':[1120,1200,[225,185,200,125,100,145,190,245,95]],
 Sunbeam:[1020,1005,[265],0,1,[265],'14/13'],
 Hustler:[490,480,[55,154,12,134],0,1,[130,12,152,56],'16/15'],
 Owl:[1410,1410,[62,37,60,100,16,46,99],0,1,[110,49,14,106,64,39,63],'18/17'],
 'Beaumont mixed train':[1200,1160,[95,100,130,135,166,80,59]],
 'Paris line':[525,960,[46,17,38,39,30,50],0,1,null,'67/68'],
 'Fort Worth connection':[1290,375,[105],0,1,[105]],
 'Texas Zephyr':[840,900,[50,146,146,157,340,75,112],0,1,[105,80,339,160,150,146,65],'2/1'],
 'Gulf Coast Special':[1275,105,[50,181,177,200,413,99,128],0,1,[121,85,395,181,165,163,60],'8/7']
}
// Project the employee sheet onto the existing physical route. Only the
// modeled continuation north of Fort Worth falls outside its Texas rows.
function briCorridor(r,back){
 const board=briBoard(r.trains[+back]),names=r.points
 const times=names.map(name=>board.operatingRows.find(row=>row.name===name)?.time)
 if(r.name==='Twin Star Rocket'){
  const i=names.indexOf('Fort Worth')
  if(back)[560,173,200,254,273,30].forEach((m,j)=>times[i+j+1]=times[i+j]+60*m)
  else [554,164,201,244,277,30].forEach((m,j)=>times[i-j-1]=times[i-j]-60*m)
 }
 if(!times.every(Number.isFinite))throw Error('Missing BRI stop for '+r.name)
 const start=times[0],offsets=times.map(t=>t-start)
 return {names,starts:[(start+86400)%86400],offsets,byTrip:[offsets]}
}
function corridor(r,day,back){
 if(r.companies[0]==='bri')return briCorridor(r,back)
 const n=r.name,k=r.companies[0],dir=+back
 const [out,rev,legs,gap,count=1,incoming,numbers]=corridorPlans[n]
 const seq=dir?rev:out
 const mins=Array.isArray(seq)?seq:Array.from({length:count},(_,i)=>seq+(gap||0)*i)
 const offsets=[0]
 for(const m of dir?incoming||[...legs].reverse():legs)offsets.push(offsets.at(-1)+60*m)
 const refs={ter:['D56','D121'],tmc:['D91'],metro:['D90'],celina:['D85'],swg:['D82'],ct:['D92','D82'],sft:['D83'],aa:['D84'],tp:['D96','D97'],katy:n==='Texas Special'?['D248']:['D97'],frisco:['D97'],sp:n.startsWith('Beaumont')?['D97']:['D265','D266'],sf:['D286','D287'],fw:['D238']}[k]
 const direct={'Texas Zephyr':[[0,1],[6,7]],'Gulf Coast Special':[[0,1],[6]]}[n]?.[dir]||[]
 const compare={Sunbeam:[0,1],Hustler:[0,4],Owl:[0,7],'Paris line':dir?[]:[0,1,2,6],'Fort Worth connection':dir?[1]:[0],'California Sunshine Special':dir?[]:[0,1],'Texas Special':dir?[4,5,8]:[0,3],'Texas Sunshine Special':dir?[0,1]:[6,7],'The Texan':dir?[0,1]:[5,6],'Fast Mail · No. 4':[0,1,2],'Gulf Coast Special':dir?[7]:[]}[n]||[]
 const grade=(j,i)=>direct.includes(i)?'Verified':compare.includes(i)||n==='Fort Worth'||(n==='Houston express'&&!dir)||(n==='Greenville via Garland')||(n==='Memphis via Texarkana'&&[0,1,4].includes(i))||(n==='Sherman via Celina'&&!dir&&!i&&[0,3].includes(j))?'Estimated':!i?'Invented':'Extrapolated'
 const byTrip=mins.map((m,j)=>{
  const row=offsets.slice()
  if(n==='Fort Worth'&&!dir&&!j)row[1]=3000
  if(n==='Houston express'&&!dir)row[1]=[340,381,372,385,400,373,362,355,360][j]*60
  if(n==='Greenville via Garland'&&dir)return [0,60,81,111].map(v=>v*60)
  if(n==='Memphis via Texarkana'){
   const total=(dir?[1030,1049,1079,1046,1042]:[1027,1062,1043,1043,1028])[j]
   const g=[122,122,122,122,120][j]
   const near=dir?[948,939,970,935,920][j]:g
   return (dir?[0,Math.round(near*.37),Math.round(near*.72),near,total]:[0,g,g+227,g+510,total]).map(t=>t*60)
  }
  return row
 })
 return {names:r.points,starts:mins.map(m=>60*m),offsets,byTrip,grade,kind:direct.includes(0)||compare.includes(0)?'Estimated':'Extrapolated',refs,number:numbers?.split('/')[dir],
 method:(n==='Gulf Coast Special'&&dir?'Table 76 gives 9:15 PM, table R 9:10 PM. The detailed table takes precedence. ':'')+'Daily pattern. Printed anchors are retained where identified. Other calls use route-specific travel allowances between listed towns, including station time. Unconfirmed departures use a working passenger service pattern.'}
}
