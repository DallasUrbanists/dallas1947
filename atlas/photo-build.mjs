import fs from 'node:fs'
import assert from 'node:assert/strict'
const file=name=>new URL(name,import.meta.url)
const json=name=>JSON.parse(fs.readFileSync(file(name),'utf8'))
// Never take a path to a private collection in the shipping build.
export function photoCollection(buildings,survey){
 const sites={}
 for(const [id,key,name] of [['wedge','A9S-P01','Live Oak wedge'],['haverty','A9S-P03','Haverty’s'],['halls','B10-P08',"Hall's"],
  ['schulte','B7E-P04','Schulte Cigars corner'],['finance','A7-P06','Community Finance vicinity'],
  ['mirror','A8-P07','Mirror Theatre site'],['green','B8W-P07','W. A. Green site'],
  ['pauls','B8E-P01','Paul’s Shoes at Stone'],['fields','B8W-P05','Fields Millinery site'],['leelands','B8W-P06','Leelands site'],
  ['thomas','B8W-P04','Thomas Confectionery and Marjdon site'],['dundee','A8-P10','Dundee and Planters site'],
  ['dunton','A8-P11','Dunton’s Cafeteria site'],['collapse','A7-P12','1409 Elm'],['whittle','B5-P14','Whittle Music vicinity']]){
  const {rings,address}=survey.find(s=>s.id===key)
  sites['site-'+id]={name,key,rings,address}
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
  const {rights,policy,ref,dimensions,upgrade,kind,related,evidence}=row
  if(evidence)assert(evidence.startsWith('https://'))
  assert(rights&&policy.startsWith('https://')&&ref&&kind)
  const entry={id,title,date,place,source,credit,look,caveat,light,ratio,seen,rights,policy,ref,dimensions,upgrade,kind,related,evidence}
  if(!Object.hasOwn(cameras,id))return entry
  const read=size=>'data:image/jpeg;base64,'+fs.readFileSync(file('comparisons/'+id+size+'.jpg')).toString('base64')
  return {...entry,model:read(''),thumb:read('-small')}
 })
 for(const v of views)if(v.related)assert(ids.has(v.related)&&v.id!==v.related)
 for(const id in cameras)assert(ids.has(id))
 return {sites,views}
}
