import fs from 'node:fs'
import assert from 'node:assert/strict'
const file=name=>new URL(name,import.meta.url)
const json=name=>JSON.parse(fs.readFileSync(file(name),'utf8'))
// Never take a path to a private collection in the shipping build.
export function photoCollection(buildings,survey){
 const sites={}
 const notes={
  elm1917:'The 1955 Theatre Row view places a probable SKAGGS DRUGS storefront between the Melba and Majestic. The 1955 Dallas directory (page 1035) lists Skaggs Drug Store at 1913 Elm, while the 1956 classified listing (page 2035) gives 1917 Elm. The surveyed 1915–19 Elm footprint lies between the theatre entrances. The precise tenant address, storefront boundaries, continuity of the building fabric and March 1947 occupancy are unresolved; no 1955 shop signage is represented as 1947. F067 shows a partial brick frontage immediately west of the Majestic in 1967; site probable, tenant and 1947 detail unresolved.',
  earlydunton:'The 1924 directory places Dunton’s Cafeteria at 1505–07 Elm, just east of the Queen. Compare the later address at 1609–11 before placing the sign on a wartime map. Only the earlier site is indicated here.',
  mirror:'The Jefferson Theatre blade rises just beyond Dunton’s in the early streetcar photograph. The 1915 directory places the Jefferson at 1517 Elm. The Mirror later used this address. After the August 1941 fire, shops replaced the theater between Telenews and the Capitol. In 1944–45 Nelson’s Gift Shop occupied 1517-A and Kitty’s Photo Studio occupied 1519. A family photograph shows a tiled pier beneath a pale band. Compare the two recessed openings with the illustrated storefront in the Telenews postcard. One pin marks the shared survey footprint. The March 1947 occupants and the path to rear parking remain uncertain.',
  green:'The early advertisement faces west. This pin follows the shop address of 1516–18 Elm. The later store in the Wilson annex stood farther east.',
  jacket:'The Dallas Jacket Co. sign appears west of the Palace in both the 1942 and 1946 views. The 1944–45 directory gives 1619 Elm. The survey groups this storefront with 1617. The upstairs beauty shop sign does not establish the entrance or lease.',
  cabell:'Between Dallas Jacket and the Palace, the partly hidden sign matches Cabell’s branch 8 at 1621 Elm in the 1944–45 directory. The 1946 view shows the awning. The relative height of the shops and the location of the party wall need further evidence. In F066 the later Dairy Queen occupies 1621 Elm; a job ad reproduced by Paula Bosse is dated October 2, 1969. The later tenant does not replace Cabell’s in March 1947.',
  pauls:'Paul’s Shoes occupied the lower corner shop at 1600 Elm. The vertical sign ends in a short panel reading SHOES, visible beside streetcar 433. The higher painted wall belongs to Grant’s next door. The sign’s position over the walk and its survival in March 1947 are estimates.',
  majestichotel:'Across Elm from the Majestic Theatre, the hotel shared a street number with a clothing store. The 1944–45 directory lists the hotel under 1922 with an unclear suffix. The cropped lettering in the night photograph suggests this site. The entrance, rate and sign placement on March 2 remain uncertain.',
  recordhotel:'The travel bureau sign places the Plaza Hotel at 202–204 Record, next to Yonack Liquor at 200. Sheet 2 groups the addresses on one footprint. The photo locates the businesses in 1946. The exact shop divisions and March 1947 tenants remain uncertain. This is a different hotel from the White Plaza on Main.',
  gentry:'In the studio view the vertical sign marks L. W. Gentry’s upstairs studio at 1502 Elm, southeast of Akard. The earlier address at 1304 would put the camera on the wrong block. In the early streetcar view only the corner building is identified. The pin makes no claim of studio occupancy in 1947.',
  gusroos:'The Gus Roos clothing store occupied the northwest corner of Elm and Akard. The 1942–43 and 1944–45 directories call it Roos’ Corner. Two photographs looking in opposite directions show the projecting board. Its precise size and March 1947 appearance remain estimates. The Roos-Freedman building stood on Commerce.',
  collapse:'The view attributed to 1945 shows Harry’s beside the Fox, with four narrow windows above. The model keeps the shop name open for March 1947. The Empress Theatre sign places an early use here. Later photographs show a cafeteria beside the Fox. The same address does not establish that the building survived unchanged.',
  halls:'The number 1918 sits above the vertical name. The directories and the 1948 premiere support this location. The panel dimensions are estimates. Compare the dark and light Haskins prints for the number above the name.',
  wales:'Wales occupied 1914 Elm in the 1944–45 directory. In the 1948 premiere view its sign peeks out behind Hall’s. Only part of the name is visible in the Haskins prints. The model estimates the projection and omits the smaller lettering.',
  wedge:'The narrow west wall faces Ervay. A 1939 film documents an earlier weather display here. Nearer views suggest bands on either side of the dial. Their spacing and color are estimates. The display stays fixed because the March 2 forecast and lighting sequence are unknown. F066 shows Lee Optical here in 1969; a Dallas Municipal Archives record dates the store at the Elm–Live Oak triangle to August 1966. The later display is not evidence of its 1947 appearance.',
  haverty:'The 1944–45 listing covers 1713–1801 Elm. The survey continues to 1803, so the model stops the furniture frontage short of the last bay. The paired Haskins prints suggest a curved top on the projecting sign. The exact 1947 profile is uncertain. F066 includes a probable distant Haverty’s blade in 1969; it is too small to establish new dimensions.'
 }
 for(const [id,key,name] of [['recordhotel','D2-P01','Plaza Hotel and Yonack Liquor site'],['gentry','B8W-P01','Gentry’s studio site'],['wedge','A9S-P01','Live Oak wedge'],['haverty','A9S-P03','Haverty’s'],['halls','B10-P08',"Hall's"],
  ['majestichotel','B10-P09','Majestic Hotel site, probable'],['wales','B10-P06','Wales'],['schulte','B7E-P04','Schulte Cigars corner'],['finance','A7-P06','Community Finance vicinity'],
  ['mirror','A8-P07','Mirror Theatre site and Elm Street shops'],['green','B8W-P07','W. A. Green site'],
  ['pauls','B8E-P01','Paul’s Shoes at Stone'],['fields','B8W-P05','Fields Millinery site'],['leelands','B8W-P06','Leelands site'],
  ['thomas','B8W-P04','Thomas Confectionery and Marjdon site'],['dundee','A8-P10','Dundee and Planters site'],
  ['jacket','A8-P13','Dallas Jacket Co. at 1619 Elm'],['cabell','A8-P14','Cabell’s at 1621 Elm'],
  ['elm1917','A10-P06','1915–19 Elm storefront site, probable'],['earlydunton','A8-P04','Dunton’s Cafeteria at 1505–07 Elm'],['dunton','A8-P11','Dunton’s Cafeteria site'],['gusroos','A7-P14','Gus Roos Co. at Akard'],['collapse','A7-P12','1409 Elm'],['whittle','B5-P14','Whittle Music vicinity']]){
  const {rings,address}=survey.find(s=>s.id===key)
  sites['site-'+id]={name,key,rings,address,note:notes[id]}
 }
 const allowed=new Set([...buildings.map(b=>b.key),...Object.keys(sites).map(s=>'@'+s.slice(5))])
 const cameras=json('comparisons/cameras.json').views
 const ids=new Set()
 const views=json('photographs.json').map(row=>{
  const {id,title,date,place,source,credit,look,caveat,light,ratio,seen}=row
  assert(/^elm-f\d{3}$/.test(id)&&!ids.has(id)&&source.startsWith('https://'))
  ids.add(id)
  assert(Number.isFinite(ratio)&&ratio>0)
  const keys=new Set()
  for(const [key,x,y,hint] of seen){
   assert(allowed.has(key)&&!keys.has(key)&&hint&&x>0&&x<100&&y>0&&y<100,id+' / '+key)
   keys.add(key)
  }
  const {rights,policy,ref,dimensions,upgrade,kind,related,companion,evidence}=row
  if(evidence)assert(evidence.startsWith('https://'))
  assert(rights&&policy.startsWith('https://')&&ref&&kind)
  const entry={id,title,date,place,source,credit,look,caveat,light,ratio,seen,rights,policy,ref,dimensions,upgrade,kind,related,companion,evidence}
  if(row.advertised){
   assert(row.advertised===true&&seen.length===1&&!Object.hasOwn(cameras,id),id)
   entry.advertised=true
  }
  if(!Object.hasOwn(cameras,id))return entry
  const read=size=>'data:image/jpeg;base64,'+fs.readFileSync(file('comparisons/'+id+size+'.jpg')).toString('base64')
  return {...entry,model:read(''),thumb:read('-small')}
 })
 for(const v of views)if(v.related)assert(ids.has(v.related)&&v.id!==v.related)
 for(const v of views)if(v.companion){
  const other=views.find(w=>w.id===v.companion)
  assert(other&&other!==v&&v.companion!==v.related&&(other.related===v.id||other.companion===v.id),v.id)
 }
 for(const id in cameras)assert(ids.has(id))
 return {sites,views}
}
