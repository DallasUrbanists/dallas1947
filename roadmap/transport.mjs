// Dated reference checks for the public roadmap. Keep evidence independent from game state.
// Local turns come from the Downtown Routes comparison (D35 vs D78, plus dated checks).
// Compass directions use the 1947 key's grid, not true north. Each claim stops at the
// indicated streets. It says nothing about exact alignment, service days or stop locations.
const turns = {
  1:['Belmont','tram','E Elm / N St. Paul','D35 D78 D153 D154','The two court opinions describe the same 1946 trip. The approach from Lamar is modeled.'],
  3:['Junius Heights','tram','S Lamar / E Main','D35 D78 D80','The 1942 and 1953 downtown keys agree on this turn.'],
  4:['Highland Park','tram','W Main / N Lamar','D35 D78 D80 D81 D155','The keys agree on this turn. The later Cole Avenue name does not date the destination sign.'],
  10:['Sunset','tram','W Commerce / S Record','D35 D54 D78 D80 D15','The keys support this turn. The approach along Commerce is inferred.'],
  11:['Hampton','tram','W Commerce / S Record','D35 D78 D80 D15','The later approach via Market is still uncertain.'],
  12:['Second','tram','N Record / E Commerce','D35 D78 D80 D15','The approach agrees. The continuation east of Austin needs evidence.'],
  14:['Forney','tram','N Record / E Commerce','D35 D78 D80 D15','The later continuation via Austin is unverified for March.'],
  17:['Mount Auburn','tram','N Record / E Commerce / N Austin / E Main','D35 D36 D78 D80 D15','The 1942 approach predates conversion to trolley coaches in May 1947.','Inferred'],
  18:['Parkview','tram','N Record / E Commerce / N Austin / E Main','D35 D36 D78 D80 D15','The earlier alignment requires a 1947 check. The May coach conversion came later.','Inferred'],
  20:['Skillman','bus','N Houston / E Elm','D35 D78 D80','The keys support the turn and disagree about the eastern end.'],
  22:['Beckley','bus','W Elm / S Houston','D35 D78 D80','The Pearl and Preston approaches remain unresolved.'],
  23:['Lakewood','bus','N Houston / E Elm','D35 D78 D80','Check the east end before extending to Pacific.'],
  24:['Capitol','trolley','S Lamar / E Elm / N Harwood','D35 D36 D73 D77 D78 D80','Trolley coaches served the route by March. The through service from May came later.'],
  27:['Swiss','bus','E Elm','D35 D78 D80','The earlier key is incomplete. The intermediate turns are unknown.','Inferred'],
  31:['Hickory','bus','E Commerce','D35 D78 D80','The later Oakland alignment is unverified for March.','Inferred'],
  34:['Vickery','trolley','S Harwood / W Elm / N Lamar','D35 D36 D73 D77 D78 D80','Both conversion chronologies support trolley coaches by March. The Ross extension is outside this check.'],
  35:['Western Heights','bus','S Lamar / W Commerce','D35 D78 D80','The 1949 notice names Main despite the matching map keys.','Inferred']
}
const days = [
  ['1947-02-28','Friday · Feb 28','weekday runs and peak extras'],
  ['1947-03-01','Saturday · Mar 1','Saturday runs and late extras'],
  ['1947-03-02','Sunday · Mar 2','Sunday runs and holiday exceptions']
]
const group = (name,children)=>({name,children})
function item(key,name,evidence,build,source,note,goal,review='pending',phase=4){
  return {name,key:'transit/'+key,evidence,build,review,phase,goal,record:[source,note]}
}
const status=(n,total)=>!n?'Not started':n===total?'Built':'Partly built'
const accepted=e=>e==='Confirmed'||e==='Probable'
const time=t=>[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(n=>String(n).padStart(2,'0')).join(':')

// The mobility engine defines the *unwarped* block spacing in trips.offset.
// Match the ordered street turns, never individual tracks, platforms or timetables.
function directions(path,spacing,segments){
  const result=[]
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1], [u,v]=path[i]
    const vertical=x===u
    if(!vertical&&y!==v)return ''
    const p=vertical?x:y, index=Math.round(p/spacing)
    if(Math.abs(p-index*spacing)>spacing/10)return ''
    const street=segments[vertical?'V/'+index+'/0':'H/0/'+index]?.name
    if(!street)return ''
    const dir=vertical?(v>y?'N':'S'):(u>x?'E':'W')
    result.push(dir+' '+street)
  }
  return result.join(' / ')
}

function localRoutes(local,trips,streets){
  const active=new Map(local.branches.map((b,i)=>[String(b.line),i]))
  if(active.size!==local.branches.length)throw Error('Duplicate local line. Assign distinct branch IDs before scoring.')
  function route(line){
    const key='local/'+line+'/', index=active.get(line), b=local.branches[index]
    const [destination,mode,expected,source,note,evidence='Probable']=turns[line]||
      [b.destination,b.kind,null,b.ids||'Local lines','This line still needs an independent route check.','Unknown']
    const path=b?.path||[]
    const actual=directions(path,trips.offset,streets.segments)
    const built=path.length>=2
    const found=(' / '+actual+' / ').includes(' / '+expected+' / ')
    // A changed confidence or missing source must never inherit a completed review.
    const supported=b?.confidence===evidence.toLowerCase()&&b.ids?.length
    const review=!built||!accepted(evidence)||!supported?'pending':found&&b.kind===mode&&b.destination===destination?'match':'mismatch'
    const alignment=item(key+'alignment','Downtown alignment',evidence,
      !built?'Not started':review==='mismatch'?'Needs revision':'Built',source,
      (expected?'Historical segment · '+expected+'. ':'')+note+' '+(built?'Game · '+(actual||'unresolved path')+'.':'No playable path found.'),
      review==='mismatch'?'Compare the changed path, mode and destination to the route keys.':'Check the rest of the route against a directional map effective in March.',
      review,review==='match'?1:4)
    const stops=b?.stops?.split('|').filter(Boolean)||[]
    const boarding=item(key+'stops','Stop locations','Unknown',stops.length?'Built':'Not started',source,
      stops.length+' modeled stop positions. The route keys cannot establish exact platform positions or boarding rights.',
      'Locate dated photographs and directional stop lists.')
    const schedules=days.map(([date,name,rule],d)=>{
      const starts=local.days[d]?.[index]||[]
      const count=starts.filter((t,i)=>Number.isInteger(t)&&t>=0&&t<86400&&(!i||t>starts[i-1])).length
      return item(key+date,name+' schedule','Unknown',status(count,starts.length),
        'Transportation 01 · D124 D125 D126',
        (count?count+' simulated entries into Downtown from '+time(starts[0])+' to '+time(starts.at(-1))+' Dallas time. ':'No dispatch entries. ')+
        'Public first and last trips are unverified. The archive references are leads.',
        'Find an effective run card for '+rule+', then check both directions and overnight service.')
    })
    return group('Route '+line+' · '+destination,[alignment,boarding,...schedules])
  }
  const numbers=[...new Set([...Object.keys(turns),...active.keys()])].sort((a,b)=>Number(a)-Number(b))
  const groups=Object.entries({tram:'Streetcars',trolley:'Trolley coaches',bus:'Motor buses'}).map(([kind,title])=>
    group(title,numbers.filter(line=>(turns[line]?.[1]||local.branches[active.get(line)].kind)===kind).map(route)))
  const n=trips.stations.length
  const demo=local.served.includes('16')&&trips.rail.length>1&&n>1
  groups[0].children.push(group('Route 16 · Seventh',[
    item('local/16/alignment','Commerce to Record','Probable',demo?'Built':'Not started','D15 D22 D35 D53 D78',
      'A May 1946 photograph places car 620 on this turn. The keys share the turn but differ on the approach.',
      'Check the historical approach and track switches.'),
    item('local/16/shuttle','Reference shuttle','Inferred',demo?'Built':'Not started','Transportation 01 · D22 D35 D53 D78',
      'The game uses a reversible demonstration with '+n+' stops. Stop positions and return running remain estimates.',
      'Check the stop sequence and direction against an effective run card.'),
    ...days.map(([date,day,rule])=>item('local/16/'+date,day+' schedule','Unknown',demo?'Placeholder':'Not started','D124 D125 D126',
      'A demonstration cycle substitutes for the line timetable.','Verify '+rule+' before replacing the repeated cycle.'))
  ]))
  // Only named candidate movements in this study, never every number from a later index.
  const candidates=[
    ['2','Ervay','Approach unresolved','Unknown'],['5','State','North on Austin to east on Commerce'],
    ['6','Myrtle','West on Commerce to south on Austin'],['7','Harwood','East on Commerce to south on Harwood. The mode remains uncertain','Probable'],
    ['8','Oak Lawn','North on St. Paul'],['21','Akard','East on Commerce to south on Akard'],
    ['54','Beverly Hills','West on Commerce']
  ].filter(([line])=>!active.has(line)).map(([line,label,detail,e='Inferred'])=>
    item('local/'+line+'/alignment','Route '+line+' · '+label,e,'Not started','D35 D78 D80'+(line==='2'?' D22 D53':''),
      detail+'. The route name and number are comparison keys. March service needs confirmation.',
      'Find the March mode and route before extending the playable network.','pending',6))
  if(candidates.length)groups.push(group('Routes to investigate',candidates))
  return group('Local transportation',groups)
}

// Independent R05 comparison set, 26 Dec 2026. The three daily records agree in all
// four fields here. IDs preserve coincident calls. Ten linked through comparisons per
// day are not extra Dallas calls. Revise this table only after auditing new material.
const clocks={
  grey:[
    ["D82-03","Arrive","02:13","Greyhound 2024"],
    ["D82-05","Arrive","03:21","Greyhound 2704"],
    ["D82-06","Depart","03:40","Greyhound 2004"],
    ["D82-07","Depart","04:00","Greyhound 2708"],
    ["D82-12","Arrive","05:55","Greyhound 2026"],
    ["D82-13","Depart","06:00","Greyhound 2006"],
    ["D82-16","Depart","07:15","Greyhound 2008"],
    ["D82-20","Arrive","09:12","Greyhound 2028"],
    ["D82-27","Depart","11:15","Greyhound 2010"],
    ["D82-31","Depart","12:15","Greyhound 2012"],
    ["D82-35","Arrive","14:06","Greyhound 2030"],
    ["D82-36","Arrive","14:13","Greyhound 2032"],
    ["D82-40","Depart","15:00","Greyhound 2014"],
    ["D82-47","Depart","18:00","Greyhound 2016"],
    ["D82-48","Arrive","18:02","Greyhound 2034"],
    ["D82-50","Arrive","18:21","Greyhound 2036"],
    ["D82-52","Depart","19:00","Greyhound 2018"],
    ["D82-59","Arrive","22:40","Greyhound"],
    ["D82-61","Depart","23:40","Greyhound 2020"]
  ],
  rail:[
    ["D96-WA0655","Arrive","06:55","T&P W25–15"],
    ["D96-WD0715","Depart","07:15","T&P W25–15"],
    ["D96-EA0750","Arrive","07:50","T&P E8"],
    ["D96-ED0800","Depart","08:00","T&P E8"],
    ["D96-WA0950","Arrive","09:50","T&P W1"],
    ["D96-WD1000","Depart","10:00","T&P W1"],
    ["D96-WD1400","Depart","14:00","T&P W11"],
    ["D96-EA1600","Arrive","16:00","T&P E2"],
    ["D96-ED1615","Depart","16:15","T&P E2"],
    ["D96-EA1750","Arrive","17:50","T&P E16–26"],
    ["D96-ED1800","Depart","18:00","T&P E16–26"],
    ["D96-WA2030","Arrive","20:30","T&P W7"],
    ["D96-EA2105","Arrive","21:05","T&P E4"],
    ["D96-WD2115","Depart","21:15","T&P W7"],
    ["D96-ED2145","Depart","21:45","T&P E4"]
  ],
  sp:[
    ["SP17-A","Arrive","06:55","SP Owl 17"],
    ["SP16-D","Depart","08:10","SP Hustler 16"],
    ["SP15-A","Arrive","13:50","SP Hustler 15"],
    ["SP14-D","Depart","17:00","SP Sunbeam 14"],
    ["SP13-A","Arrive","21:10","SP Sunbeam 13"],
    ["SP18-D","Depart","23:30","SP Owl 18"]
  ],
  sf:[
    ["SF-FW-A","Arrive","08:00","Santa Fe from Fort Worth"],
    ["SF67-D","Depart","08:45","Santa Fe 67 to Paris"],
    ["SF-FW-D","Depart","21:30","Santa Fe toward Fort Worth"]
  ],
  fwd:[
    ["FWD1-A","Arrive","08:25","Texas Zephyr 1"],
    ["FWD2-D","Depart","14:00","Texas Zephyr 2"],
    ["FWD8-D","Depart","21:15","Gulf Coast Special 8"]
  ],
  bri:[
    ["BRI507-A","Arrive","08:50","Twin Star Rocket 507"],
    ["BRI507-D","Depart","09:00","Twin Star Rocket 507"],
    ["BRI11-D","Depart","12:01","B–RI Motor 11"],
    ["BRI4-A","Arrive","13:05","Sam Houston Zephyr 4"],
    ["BRI4-D","Depart","13:10","Sam Houston Zephyr 4"],
    ["BRI3-A","Arrive","16:45","Sam Houston Zephyr 3"],
    ["BRI3-D","Depart","17:00","Sam Houston Zephyr 3"],
    ["BRI12-A","Arrive","18:30","B–RI Motor 12"],
    ["BRI508-A","Arrive","21:00","Twin Star Rocket 508"],
    ["BRI508-D","Depart","21:10","Twin Star Rocket 508"]
  ],
  joint:[
    ["TS-A","Arrive","09:55","Texas Special"],
    ["TS-D","Depart","16:15","Texas Special"]
  ],
  tmc:[
    ["D82-25","Depart","10:45","Texas Motor Coaches 2044"],
    ["D82-28","Arrive","11:45","Texas Motor Coaches 2050"],
    ["D82-42","Depart","17:10","Texas Motor Coaches 2046"],
    ["D82-46","Arrive","17:45","Texas Motor Coaches 2052"]
  ],
  dispute:[
    ["FWD7-A","Arrive","21:15","Gulf Coast Special 7"]
  ]
}
const carriers=[
  ['rail','Texas & Pacific','Probable','D96 · table 24','The April issue carries a February 23 table. March amendments remain open.'],
  ['sp','Southern Pacific','Probable','D265 D266 · tables 47 and 58','The June 1946 and July 1947 clocks agree for the Owl, Hustler and Sunbeam.'],
  ['sf','Santa Fe','Probable','D286 D287 · tables 67 and 70','The 1946 and 1948 tables agree on three calls. Fort Worth train numbers remain unresolved.'],
  ['fwd','Fort Worth & Denver','Confirmed','D238 · table 76','These published daily clocks cover the Texas Zephyr and Gulf Coast Special 8. Train 7 is checked separately.'],
  ['dispute','Gulf Coast Special 7','Disputed','D238 · tables 76 and R','The detailed table prints 21:15 and the summary prints 21:10.'],
  ['bri','Burlington–Rock Island','Confirmed','D238 · table 79','The February–April 1947 table lists the Twin Star Rocket, Sam Houston Zephyr and motor trains.'],
  ['joint','Texas Special · Frisco and Katy','Probable','D248 D249 · table B','The January and April tables agree. Each shared listing counts once.'],
  ['grey','Greyhound','Inferred','D82 · tables 16 and 31','The June 1947 issue contains July 1946 tables. March applicability is open.'],
  ['tmc','Texas Motor Coaches','Inferred','D82 · table 31','These coach candidates come from a later issue. The game uses the Greyhound terminal for comparison.']
]
function boardChecks(weekend){
  const results={train:[],coach:[]}
  const daily=days.map((_,d)=>Map.groupBy(weekend.calls[d],c=>c.event))
  for(const [id,label,evidence,source,note] of carriers){
    const kind=['grey','tmc'].includes(id)?'coach':'train'
    const checks=days.map(([date,day],d)=>{
      let built=0, reviewed=true
      const expected=clocks[id]
      const problems=[]
      for(const [event,action,time,line] of expected){
        const entries=daily[d].get(event)||[]
        if(entries.length)built++
        const c=entries[0]
        const tag={Confirmed:'Published',Probable:'Probable',Disputed:'Disputed',Inferred:'Candidate'}[evidence]
        if(c&&(c.confidence!==tag||!c.source?.includes(source.split(' ')[0])))reviewed=false
        const [h,m]=time.split(':').map(Number)
        if(entries.length!==1||c.calendarDate!==date||c.day!==d||c.kind!==kind||c.line!==line||
          c.action!==action||c.sec!==3600*h+60*m||c.terminal!==weekend.terminal[kind][0])problems.push(event)
      }
      const review=!accepted(evidence)||!reviewed||built<expected.length?'pending':problems.length?'mismatch':'match'
      const info=problems.length?' Check '+problems.join(', ')+'.':!reviewed?' The source or confidence changed. Review the timetable again.':
        ' The board matches the reference times and actions.'+(built>1?' The checked listings run from '+expected[0][2]+' to '+expected.at(-1)[2]+' Dallas time.':'')
      return item('board/'+id+'/'+date,day+' timetable',evidence,
        review==='mismatch'?'Needs revision':status(built,expected.length),source+' · R05',
        note+' '+built+' of '+expected.length+' Dallas listings on the board.'+info+' Actual movements and access remain unverified.',
        problems.length?'Reconcile each flagged entry with its source.':'Check effective amendments, holiday rules and station registers.',
        review,review==='match'?1:4)
    })
    results[kind].push(group(label,checks))
  }
  results.train.push(item('board/sf/68','Santa Fe 68 · Paris arrival','Disputed','Not started','D286 D287 · table 70',
    'The comparison issues give 19:40 and 20:40. This arrival is held outside the board.',
    'Find an effective March timetable to resolve the one-hour difference.'))
  // Surface fresh game rows that have not yet been compared. Never promote them on import.
  const reviewed=new Set(Object.values(clocks).flat().map(([event])=>event))
  for(const kind of Object.keys(results)){
    for(const [d,[date,day]] of days.entries()){
      const fresh=weekend.calls[d].filter(c=>c.kind===kind&&!reviewed.has(c.event))
      if(fresh.length)results[kind].push(item('board/'+kind+'/new/'+date,day+' · New listings','Unknown','Built','Terminal board',
        fresh.length+' listings are outside the audited timetable set.','Compare event IDs, clocks, amendments and duplicate listings.'))
    }
  }
  const electric=['Waco','Denison'].map(destination=>group('Texas Electric · '+destination,days.map(([date,day],d)=>{
    const calls=weekend.calls[d].filter(c=>c.kind==='interurban'&&c.line==='Texas Electric'&&c.dest===destination)
    return item('electric/'+destination.toLowerCase()+'/'+date,day+' schedule','Unknown',calls.length?'Built':'Not started',
      'D55 D173 D175 D258 D281 · D121 D122',
      calls.length+' modeled terminal calls. Advertisements and photographs document the service context only.',
      'Obtain the division time card and exceptions for this service day.')
  })))
  return group('Regional transportation',[
    group('Union Terminal · Passenger rail',results.train),
    group('Intercity coaches',results.coach),
    group('Interurban service',electric)
  ])
}

function operatingRules(read,local,weekend){
  const journeys=read('src/journeys.ts')
  const gap=journeys.match(/Math\.abs\(journeyDelta\([^)]*\)\)\s*>\s*([\d.]+)/)
  const window=journeys.match(/journeyCalls\(source,\s*day,\s*arrival-([\d.]+),\s*arrival-([\d.]+)/)
  const margin=journeys.match(/way\.len\/speed\s*>\s*cross-([\d.]+)/)
  const simulation=gap&&window&&margin
  const rules=[
    item('rules/transfer','Transfer walks','Unknown',simulation?'Built':'Placeholder','Transportation 01 · D77',
      simulation?'The game checks stops within '+Math.round(gap[1]/.3048)+' ft, arrivals '+window[2]+'–'+window[1]+' seconds apart and a '+margin[1]+'-second walking margin. These are simulation settings.':'The transfer code needs a fresh review.',
      'Check timed connections against dated service instructions.'),
    item('rules/access','Fares, transfers and boarding rights','Unknown','Not started','D53 D90 D173 D175 D177 D178',
      'Walking between stops does not establish a fare agreement or permission to board. The game does not enforce historical segregation.',
      'Check local transfer tickets, operator rules, restricted stops and first-person accounts.'),
    item('rules/holiday','Texas Independence Day · Mar 2','Unknown','Not started','Weekend review · WT05 and WR05',
      'The simulation uses the Sunday pattern. No independent holiday amendment is established.',
      'Check Sunday bulletins and holiday notices for each operator.'),
    item('rules/midnight','Overnight service dates','Unknown','Partly built','Weekend review · R05',
      'The board uses Dallas civil dates. Thursday arrivals into Friday and Sunday departures into Monday can belong to different operator service days.',
      'Verify cutoff rules, preceding departures and next-day arrivals against operator instructions.'),
    item('rules/typical','Typical Dallas · illustration','Unknown',
      local.days[3]?.length&&weekend.calls[3]?.length?'Built':'Not started','Transportation 01 · Typical Dallas',
      'The fourth mode uses its own illustrative pattern. Its '+(weekend.calls[3]?.length||0)+' regional calls are excluded from all three historical dates.',
      'Keep this mode separate when importing dated events.','pending',1)
  ]
  const actual=days.map(([date,day],d)=>{
    const calls=weekend.calls[d].filter(c=>c.kind==='coach'||c.kind==='train')
    const observed=calls.filter(c=>c.actual==='Confirmed')
    return item('operations/'+date,day+' movements','Unknown','Not started','Weekend review · WT05 and WR05',
      observed.length+' of '+calls.length+' rail and coach calls marked confirmed in the operating data. Simulated vehicles and timetable entries do not establish actual operation.',
      'Review dispatcher records, station registers and evidence of cancelled or added trips.')
  })
  const freight=[
    item('freight/yards','Warehouse loading','Unknown',weekend.freight.length?'Built':'Not started','D08 · Transportation 01',
      weekend.freight.length+' modeled loading points use illustrative arrival and dwell times.',
      'Find dispatch or delivery logs for the individual warehouses.'),
    item('freight/crossings','Freight crossing delays','Unknown','Not started','Weekend rail review · WR05',
      'Track locations alone cannot establish a blocked crossing or a delay.',
      'Locate dated tower logs giving a crossing, time and duration for each move.')
  ]
  return group('Transit operations',[
    group('Connections and calendar',rules),
    group('Documented trips',actual),
    group('Freight activity',freight)
  ])
}

export function transport(read){
  const json=path=>JSON.parse(read(path))
  const local=json('transport/local/services.json')
  const weekend=json('transport/weekend/weekend.json')
  if(days.some(([date],d)=>weekend.dates[d]!==date)||weekend.dates[3]!=='Typical Dallas'||
     local.days.length!==4||weekend.calls.length!==4||local.clock[3]!=='Typical Dallas'||
     local.days.some(d=>d.length!==local.branches.length))throw Error('Reconcile the calendar and line IDs before displaying transit progress.')
  return [
    localRoutes(local,json('model/trips.json'),json('transport/streets/street.json')),
    boardChecks(weekend),
    operatingRules(read,local,weekend)
  ]
}
