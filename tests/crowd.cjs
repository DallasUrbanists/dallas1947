// Uses the standalone game VM and renderer harness.
const assert=require('node:assert/strict')
module.exports=(state,listeners)=>{
 state('gameReady=true')
 assert(!state("crowdKey({key:'a'})"))
 state('start(43200)')
 for(const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']){
  const e={key,preventDefault(){this.defaultPrevented=true}}
  listeners.keydown(e);listeners.keyup(e)
 }
 assert(state('crowdActive'))
 for(let i=0;i<4;i++){
  state("$('road"+i+"').onclick()")
  assert(state('roadCars.every(c=>Number.isFinite(c.x+c.z+c.yaw))'))
  assert.equal(state('roadCars.length>0'),i>0)
  console.log('Road setting',i,state('roadCars.length'))
 }
 assert(state('new Set(roadCars.map(c=>[c.horizontal,c.across].join())).size===6'))
 assert(state('openPoint(player)&&mode==="foot"&&player.x===mainAkardStart.x'))
 for(const n of [10,50,100,250,500,1000,2000]){
  state("$('wave"+n+"').onclick()")
  assert.equal(state('wavePeople.length'),n)
  assert.equal(state('new Set(wavePeople.map(p=>p.speed)).size'),n)
  assert(state('wavePeople.every(p=>Number.isFinite(p.yaw))'))
  assert(state(`(()=>{
    for(let j=0;j<130;j++){
     advanceWave(1)
     for(const p of wavePeople){
      const [x,z]=[Math.abs(p.x-704),Math.abs(p.z-88)].sort((a,b)=>a-b)
      if(x<8.3||x>11.2||z<12.5||z>75.5||!Number.isFinite(p.anim+p.yaw))return false
     }
    }
    return true
  })()`))
  state('camera(0);draw(sec,camera(),train,travelers,traffic)')
  console.log('Wave',n,'submitted',state('waveShown'))
  assert(state('waveShown>0&&waveShown<=wavePeople.length'))
 }
 const prefs=state('JSON.stringify(uiPrefs)')
 const initial=state('[gradeName(),landmarkBudget(),districtView()].join()')
 state("$('waveMax').onclick()")
 assert(state("waveMaxGraphics&&gradeName()==='high'&&districtView()===maxDistrictView&&landmarkBudget()===2"))
 assert(state('wavePeople.length===2000&&roadLoad===3'))
 state('camera(0);draw(sec,camera(),train,travelers,traffic)')
 assert(state('waveShown>0'))
 state("$('waveMax').onclick()")
 assert.equal(state('[gradeName(),landmarkBudget(),districtView()].join()'),initial)
 state("$('waveMax').onclick()")
 state("$('waveClear').onclick()")
 assert.equal(state('wavePeople.length'),0)
 state('crowdStop()')
 assert(!state('waveMaxGraphics'))
 assert.equal(state('JSON.stringify(uiPrefs)'),prefs)
 console.log('Max graphics, 2,000 pedestrians, full traffic and restore passed.')
 assert(state(`cast.every((g,i)=>[0,1,2,3].every(level=>{
   const a=actor(i,0,level)
   return ['idle','walk','sit','run','drive'].every(clip=>{
    const b=a.pose(clip,.16)
    return b.p.length===b.c.length&&b.p.length>0&&b.p.every(Number.isFinite)&&b.c.every(Number.isFinite)
   })
 }))`))
 console.log('All crowd waves, path bounds, cast actions and mesh levels passed.')
}
