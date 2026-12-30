const makers=new Map(streamedSites.map(s=>[s.name,s.build]))
for(const [k,v] of Object.entries({Union:buildUnion,Wilson:buildWilson,Majestic:buildMajestic,Merc:buildMerc,Adolphus:buildAdolphus,Magnolia:buildMagnolia,Southwestern:buildLife,Gulf:buildGulf,Kirby:buildKirby,Courthouse:buildCourthouse,Municipal:buildMunicipal}))makers.set(k,v)
const build=(key,level)=>finishAdolphus(makers.get(key)(level))
function surroundings(site,records){
 // Survey batches omit the individually streamed buildings. Add their own meshes once.
 const cell=site.block?PARCELS.cells[site.block]:[-2,-3]
 const zones=Object.keys(SECTIONS).filter(k=>String(PARCELS.cells[k])===String(cell))
 const g=new Batch()
 finishAdolphus(districtSurvey(g,zones,false))
 const [x,z]=cell.map(n=>88*n+44)
 g.set()
 g.tile(x,z,87.94,87.94,.01,'79746e')
 g.tile(x,z,72.6,72.6,.147,'c8bba4')
 for(const n of [-36.2,36.2]){
  g.tile(x+n,z,.18,72.6,.15,'eee1c7')
  g.tile(x,z+n,72.6,.18,.15,'eee1c7')
 }
 projectBatch(g)
 return [g,...records.filter(b=>b!==site&&zones.includes(b.block)).map(b=>build(b.key,0))]
}
return {build,atlas,Batch,terminal,railcar,locomotive,equipmentDistance,drawBridge,drawValley,surroundings,makers,PARCELS,SECTIONS,metres}
