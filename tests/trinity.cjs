// Run against the actual game, including the city limits and collision code.
module.exports=state=>{
 console.log('Trinity',state(`(()=>{
  gameReady=true;start(43200)
  const v=relief.valley,check=(ok,...msg)=>{if(!ok)throw Error(msg.join(' '))}
  const close=(x,y)=>Math.abs(x-y)<.001,p=v.point,deck=v.deck
  let steps=0,lines=new Set(),samples=0
  const mesh=drawValley(new Batch(),v)
  check(mesh.p.every(Number.isFinite)&&mesh.p.length>3000,'mesh')
  for(let s=v.start;s<=v.end;s++)for(const d of [v.left,v.right])check(Math.abs(relief.ground(p(s,d))-relief.ground(p(s,d+Math.sign(d)*.0001)))<.002,'side seam',s,d)
  for(const s of [v.start,v.end])for(let d=v.left;d<=v.right;d++)check(close(relief.ground(p(s,d)),0),'end seam')
  for(const c of v.channel){
   for(const d of [c.left,c.right]){
    check(close(relief.ground(p(c.center(d)+32,d)),0),'bank tie',d)
    if(d>=-95&&d<=199)check(close(c.level(d),v.water),'water',d)
   }
  }
  for(const [s,y] of v.profile)check(close(relief.ground(p(s)),y),'grade',s)
  for(const side of [-1,1]){
   const edge=side*v.halfChannel
   check(!relief.support(p(edge-side*.1,20))&&relief.support(p(edge+side*.1,20)),'wet edge',side)
   check(!relief.support(p(side*1.5*v.span)),'pier')
   check(!relief.step(p(0,side*11.95),p(0,side*12.15),deck),'parapet')
  }
  const adjacent=new Set()
  let coaches=0
  for(const r of [...cityLines,...COACHES.arms.map(a=>({...a,length:a.end,coach:true}))]){
   for(let s=0;s<r.length;s+=4){
    const q=localAlong(r.points,s)
    if(!v.contains(q)){
     if(v.bankHeight(q)!=null){
      check(close(relief.ground(q),0),'adjacent line off grade',r.line)
      adjacent.add(r.line)
     }
     continue
    }
    check(v.onDeck(q)&&Math.abs(v.coords(q).d)+1.35<v.halfDeck-1.7,'lane outside pavement',r.line,JSON.stringify(v.coords(q)))
    const vehicle={...fromMetres(q),yaw:q.yaw,line:r.line,coach:r.coach}
    assignVehicleLevels([vehicle])
    check(vehicle.surface===deck&&surfaceRise(vehicle,q)===0,'vehicle off deck',s)
    if(r.coach){coaches++;continue}
    check(v.lines.includes(String(r.line)),'missing line',r.line)
    lines.add(r.line);samples++
   }
  }
  check(adjacent.size===8&&coaches>0&&lines.size===v.lines.length,'routes',...lines)
  for(const a of relief.entrances.values())check(!v.contains(a),'entrance in valley')
  for(const c of environment.cells.values()){
   for(const a of c.shells)check(!v.contains(a),'building in valley')
   for(const a of c.platforms)check(!v.contains(a.stop.platform),'stop in valley')
  }
  for(const [q,id] of [[p(0,11.5),deck],[p(43,0),'ground'],[p(-43,24),'ground']]){
   check(walkingArrival(q,null,id),'visit',id)
   check(relief.choices(q).some(c=>c.id===id),'level',id)
  }
  check(relief.choices(p(43)).length===2,'two levels')
  traffic=[]
  for(const sign of [-1,1]){
   const walk=(start,end,point)=>{
    player={...fromMetres(point(start)),yaw:0,pitch:0,surface:'ground'}
    for(let s=start;s!==end;s+=sign){
     const dest=fromMetres(point(s+sign))
     check(cityStep(dest),'blocked',s,sign,surfaceOf(player))
     Object.assign(player,dest)
     steps++
    }
   }
   const a=v.start-2,b=v.end+2
   walk(sign>0?a:b,sign>0?b:a,s=>p(s,11.45*sign))
   check(surfaceOf(player)==='ground','bridge exit')
   walk(sign>0?-14:35,sign>0?35:-14,d=>p(43,d))
   check(close(surfaceRise(player),-14),'underpass')
   walk(sign>0?33:643,sign>0?643:33,s=>p(s,25))
   walk(sign>0?-293:-33,sign>0?-33:-293,s=>p(s,25))
  }
  return {steps,lines:[...lines],samples,coaches,adjacent:adjacent.size,vertices:mesh.p.length/3}
 })()`))
}
