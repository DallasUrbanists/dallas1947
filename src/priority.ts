// March 1947. Keep survey coordinates for contact, project each streamed batch once.
// F1-P01 is reused by the two pavilions, masonry return and passage roof.
const prioritySections=new Set<string>()
const prioritySites=[
 ['Greyhound','D3E',/^D3E-(P03|P04|X01)$/,0],
 ['Ferris','F1',/^F1-/,0],
 ['Records','B1',/^B1-P04$/, .49],
 ['Sanger','B3E',/^B3E-/, .49],
 ['Titche','B10',/^B10-(X01|I01|I02)$/, .49],
 ['One','D4C',/^D4Cb-(P01|P02)$/,0],
 ['Two','E4C',/^E4Cb-(P01|I0[1-4]|I16)$/,0],
 ['Four','F4C',/^F4Ca-(P09|I07|I12)$/,0],
 ['Edwards','C9',/^C9-P12$/,.31],
 ['Sumpter','C9',/^C9-P11$/,.31],
 ['Plaza','B10',/^B10-(P1[6-9]|R1[567]|X05)$/,.33],
 ['Wood','F5W',/^F5W-P02$/, .34],
 ['Bluitt','D8',/^D8-P10$/, .42],
 ['Gas','E7',/^E7-P(0[4-9]|1[01])$/, .36],
 ['Reserve','F5W',/^F5W-(P01|I01|X02)$/, .34],
 ['Church','F7E',/^F7E-(P0[12]|I01|X0[12])$/, .36],
 ['Bailey','E4W',/^E4W-(P0[1-3]|I0[1-5]|X02)$/, .39],
 ['Allen','D6W',/^D6W-(P0[12]|I01)$/, .39],
 ['Elm','A1',/^A1-P0[12]$/, .39],
 ['Lone','E7',/^E7-(P1[23]|I12)$/, .39],
 ['Bell','E5W',/^E5W-P0[3-8]$/, .39],
 ['Katy','C3W',/^C3W-P06$/, .39],
 ['Purse','A2',/^A2-P01$/, .39],
 ['Scott','E1',/^E1-(P01|X01)$/, .39],
 ['Santa','F4N',/^F4Na-(P02|X01)$/, .39],
 ['Freight','F2',/^F2-P0[1-4]$/, .39],
 ['Harris','B8W',/^B8W-(P02|P12|R06|R09)$/, .39],
 ['Andrews','C8',/^C8-P12$/, .39],
 ['Carson','B11',/^B11-(P16|X03)$/, .39],
 ['Cokesbury','C11',/^C11-P0[45]$/, .39],
 ['DallasBank','C9',/^C9-(P08|I82)$/, .39],
 ['Dreyfuss','B9',/^B9-(P14|X01|X02)$/, .39],
 ['Fidelity','C5',/^C5-(P01|P02|X01)$/, .39],
 ['FirstBank','B7E',/^B7E-(P01|P0[678]|R0[4567])$/, .39],
 ['CityBank','B6',/^B6-P06$/, .39],
 ['Graham','C3W',/^C3W-P05$/, .39],
 ['Maurice','B4',/^B4-(P07|X03)$/, .39],
 ['LaMode','B9',/^B9-P1[789]$/, .39],
 ['Praetorian','B8E',/^B8E-(P11|R0[789]|X01)$/, .39],
 ['RioGrande','C6',/^C6-(P01|R01)$/, .39],
 ['Southland','C7',/^C7-(P01|X0[12])$/, .39],
 ['George','C5',/^C5-(P08|X03|X04)$/, .39],
 ['TexasBank','C3E',/^C3E-(P0[456]|R0[123])$/, .39],
 ['WoodFreight','E2',/^E2-(P06|P07|X01)$/, .39],
 ['Bonnet','D4K',/^D4K-(P01|I08|I09)$/, .39],
 ['Campbell','B11',/^B11-P01$/, .39],
 ['Carnegie','D7',/^D7-P07$/, .39],
 ['Columbia','F7W',/^F7W-P01$/, .39],
 ['Labor','F6',/^F6-(P21|X05)$/, .39],
 ['Jefferson','E1',/^E1-(P0[789]|P1[01]|X0[234])$/, .39],
 ['Sharp','F3E',/^F3E-P05$/, .39],
 ['Thomas','F4E',/^F4E-P02$/, .39],
 ['Palace','A8',/^A8-P1[56]$/, .39],
 ['Paramount','F8',/^F8-P0[456]$/, .39],
 ['Perkins','E3W',/^E3W-(P02|I0[56]|X0[1-4])$/, .39],
 ['Skillern','C2',/^C2-P11$/, 0],
 ['Wyatt','F3W',/^F3W-(P01|I03)$/, .39],
 ['Akard','A7',/^A7-P0[345]$/, .39],
 ['Anderson','A11E',/^A11E-P07$/, .39],
 ['Avery','A3W',/^A3W-P01$/, .39],
 ['Baron','D4W',/^D4W-P04$/, .39],
 ['Purvin','D8',/^D8-P11$/,.39],
 ['Rialto','A8',/^A8-P09$/,.39],
 ['Life1947','A6',/^A6-P16$/,.39],
 ['Roos','D3E',/^D3E-P0[12]$/,.39],
 ['Kress','B7E',/^B7E-(P0[23]|R0[12]|X01)$/,.39],
 ['Furniture','A3E',/^A3E-P0[123]$/,.39],
 ['Motor','A3W',/^A3W-P04$/,.39],
 ['WoodStore','F3E',/^F3E-P02$/,.39],
 ['Savoy','D7',/^D7-P0[234]$/,.39],
 ['Saddlery','E3E',/^E3E-P02$/,.39],
 ['Supply','A1',/^A1-P03$/,.39],
 ['SouthlandLife','D5W',/^D5W-P(0[789]|1[014])$/,.39],
 ['Exchange','E5W',/^E5W-P01$/,.39],
 ['Telenews','A8',/^A8-P06$/,.39],
 ['Texan','D1',/^D1-P06$/,.39],
 ['Drug','D4W',/^D4W-P01$/,.39],
 ['Trezevant','F7W',/^F7W-P08$/,.39],
 ['FilmCo','E7',/^E7-P01$/,.39],
 ['Volk','B9',/^B9-P(09|1[012])$/,.39],
 ['Wade','A6',/^A6-P15$/,.39],
 ['Waters','D8',/^D8-P06$/,.39],
 ['Whitmore','C5',/^C5-P09$/,.39],
 ['Merchants','D4W',/^D4W-P03$/,.39],
 ['YWCA','D6W',/^D6W-P07$/,.39],
 ['Capitol','A8',/^A8-P08$/, .39],
 ['Queen','A8',/^A8-P03$/, .39],
 ['Construction','F4E',/^F4E-P03$/, .39],
 ['Crowdus','D5C',/^D5C-P0[678]$/, .39],
 ['County','C1',/^C1-P02$/, .39],
 ['Cullum','A8',/^A8-P05$/, .39],
 ['Dorsey','D4C',/^D4Ca-P01$/, .39],
 ['College','D8',/^D8-P01$/, .39],
 ['Kahn','B4',/^B4-P01$/, .39],
 ['Garage','B2',/^B2-P01$/, .39],
 ['Life','A5',/^A5-P09$/, .39],
 ['Film','F8',/^F8-P(09|10|11)$/, .39],
 ['Fox','C4',/^C4-P12$/, .39],
 ['Graybar','F3E',/^F3E-P01$/, .39],
 ['Hart','A10',/^A10-P(09|10)$/, .39],
 ['Warehouse','A11E',/^A11E-(P06|X03)$/, .39],
 ['Hite','B8E',/^B8E-P02$/, .39],
 ['ElmGarage','E1',/^E1-P02$/, .39],
 ['Liggett','B9',/^B9-(P01|I01)$/, .39],
 ['Lorch','C4',/^C4-P08$/, .39],
 ['Melba','A10',/^A10-(P0[45]|X01)$/, .39],
 ['MetroCollege','C10',/^C10-P2[123]$/, .39],
 ['Donovan','E3E',/^E3E-(P01|X01)$/, .39],
 ['Cinema','A7',/^A7-P13$/, .39],
 ['Bank','A9S',/^A9S-P0[4678]$/, .39],
 ['Hall','F8',/^F8-P13$/, .39],
 ['Laundry','F6',/^F6-(P0[5678]|X0[12])$/, .39],
 ['Padgitt','D4C',/^D4Ca-P06$/, .39],
 ['FilmRow','F8',/^F8-P0[123]$/, .39],
 ['Cabin','C1',/^C1-(P03|R01)$/, .39]
].map(([name,zone,pattern,margin])=>{
 const owns=(r)=>pattern.test(r.id)||(name==='Titche'&&r.f==='titche')
 const entries=SECTIONS[zone].filter(owns)
 for(const id of new Set(entries.map(r=>r.id)))if(prioritySections.has(id))throw Error('Duplicate landmark section '+id)
 const points=[],edges=[]
 for(const r of entries){
  prioritySections.add(r.id)
  const p=r.p.map(([x,z])=>metres({x,z}))
  points.push(...p)
  // Keep open drives, garden paths and overhead canopies out of wall tests.
  if(!margin||!r.n||r.y>1.7)continue
  const outline=contactRings(zone,[r.p])[0].map(([x,z])=>metres({x,z}))
  for(let j=0;j<outline.length;j++){
   const a=outline[j],b=outline[(j+1)%outline.length],u=b.x-a.x,v=b.z-a.z,l=u*u+v*v
   if(l>.0001)edges.push({a,u,v,l})
  }
 }
 const X=points.map(p=>p.x),Z=points.map(p=>p.z)
 function* raw(level){
  if(['Furniture', 'Motor', 'WoodStore', 'Savoy', 'Saddlery'].includes(name))return yield* buildSangerDistrict(name,entries,level)
  if(['Supply', 'SouthlandLife', 'Exchange', 'Telenews', 'Texan'].includes(name))return yield* buildPacificJackson(name,entries,level)
  if(['Drug', 'Trezevant', 'FilmCo', 'Volk', 'Wade'].includes(name))return yield* buildYoungElm(name,entries,level)
  if(['Waters', 'Whitmore', 'Merchants', 'YWCA'].includes(name))return yield* buildCommerceJackson(name,entries,level)
  if(['Capitol', 'Queen', 'Construction', 'Crowdus', 'County'].includes(name))return yield* buildElmWestLandmark(name,entries,level)
  if(['Cullum', 'Dorsey', 'College', 'Kahn', 'Garage'].includes(name))return yield* buildTradesLandmark(name,entries,level)
  if(['Life', 'Film', 'Fox', 'Graybar', 'Hart'].includes(name))return yield* buildCommerceFiveLandmark(name,entries,level)
  if(['Warehouse', 'Hite', 'ElmGarage', 'Liggett', 'Lorch'].includes(name))return yield* buildElmWorksLandmark(name,entries,level)
  if(['Melba', 'MetroCollege', 'Donovan', 'Cinema', 'Bank'].includes(name))return yield* buildElmStagesLandmark(name,entries,level)
  if(['Hall', 'Laundry', 'Padgitt', 'FilmRow', 'Cabin'].includes(name))return yield* buildSouthernShopsLandmark(name,entries,level)
  if(['Purvin', 'Rialto', 'Life1947', 'Roos', 'Kress'].includes(name))return yield* buildElmCommerceLandmark(name,entries,level)
  if(name==='Sanger')return yield* buildSanger(level)
  if(['Wood','Bluitt','Gas','Reserve','Church'].includes(name))return yield* buildWoodLandmark(name,entries,level)
  if(['Bailey','Allen','Elm','Lone','Bell'].includes(name))return yield* buildTradeLandmark(name,entries,level)
  if(['Katy', 'Purse', 'Scott', 'Santa', 'Freight'].includes(name))return yield* buildRailLandmark(name,entries,level)
  if(['Harris', 'Andrews', 'Carson', 'Cokesbury', 'DallasBank'].includes(name))return yield* buildMainStreetLandmark(name,entries,level)
  if(['Dreyfuss', 'Fidelity', 'FirstBank', 'CityBank', 'Graham'].includes(name))return yield* buildMainWestLandmark(name,entries,level)
  if(['Maurice', 'LaMode', 'Praetorian', 'RioGrande', 'Southland'].includes(name))return yield* buildMainHotelsLandmark(name,entries,level)
  if(['George', 'TexasBank', 'WoodFreight', 'Bonnet', 'Campbell'].includes(name))return yield* buildHotelFreightLandmark(name,entries,level)
  if(['Carnegie', 'Columbia', 'Labor', 'Jefferson', 'Sharp'].includes(name))return yield* buildSouthCivicLandmark(name,entries,level)
  if(['Thomas', 'Palace', 'Paramount', 'Perkins', 'Skillern'].includes(name))return yield* buildExchangeRowLandmark(name,entries,level)
  if(['Wyatt', 'Akard', 'Anderson', 'Avery', 'Baron'].includes(name))return yield* buildMarketRowLandmark(name,entries,level)
  const g=new Batch()
  g.detail=level
  yield* districtSurvey(g,[zone],level>0,owns)
  projectBatch(g)
  return {eastOffice:g.eastOffice,p:Float32Array.from(g.p),c:Float32Array.from(g.c),uv:Float32Array.from(g.uv),surveyMetres:true}
 }
 function* build(level){
  const mesh=yield* raw(level)
  return commerceRoofStudy(name,level,entries,reviewedMesh(name,level,mesh))
 }
 return {name,edges,build,margin,bounds:[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]}
})
const streamedSites=[...nineSites,...prioritySites]
