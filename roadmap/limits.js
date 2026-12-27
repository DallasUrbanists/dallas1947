/* Public City of Dallas Development Services GIS. Dated annexation events,
   rasterized at 15 m solely for a general city overview. No cadastral use. */
async function loadDallasLimits(){
 const base='https://services2.arcgis.com/rwnOSbfKSwyTBcwN/ArcGIS/rest/services/Annexations/FeatureServer/'
 const end=Date.UTC(1947,2,3)
 let unknown=0
 async function layer(k){
  const q=new URLSearchParams({where:'YEAR_EFFECTIVE <= 1947 OR YEAR_EFFECTIVE IS NULL',outFields:'OBJECTID,DATE_EFFECTIVE,YEAR_EFFECTIVE',outSR:'4326',geometryPrecision:'6',returnGeometry:'true',f:'json'})
  const response=await fetch(base+k+'/query?'+q,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
  if(!response.ok)throw Error('Municipal GIS unavailable')
  const result=await response.json()
  if(result.exceededTransferLimit || !Array.isArray(result.features))throw Error('Incomplete municipal records')
  const out=[]
  for(const f of result.features){
   const a=f.attributes
   const year=Number(a.YEAR_EFFECTIVE)
   let t=a.DATE_EFFECTIVE
   if(!Number.isFinite(t)){
    if(year<1800||year>=1947){unknown++;continue}
    t=Date.UTC(year,11,31)
   }
   if(t>=end)continue
   if(t<Date.UTC(1800,0,1)||!f.geometry?.rings?.length){unknown++;continue}
   out.push({t,k,rings:f.geometry.rings})
  }
  return out
 }
 const events=(await Promise.all([layer(0),layer(1)])).flat().sort((a,b)=>a.t-b.t||a.k-b.k)
 if(!events.length)throw Error('No historical tracts')
 const n=3400,c=n/2,step=15,lon=-96.8,lat=32.78,X=93670/step,Y=110900/step
 const mask=new Uint8Array(n*n)
 const point=i=>[lon+(i%n-c)/X,lat+(Math.floor(i/n)-c)/Y]
 for(const ev of events){
  const rows=new Map()
  for(const ring of ev.rings){
   for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1], [d,e]=ring[i]
    if(![a,b,d,e].every(Number.isFinite) || Math.abs(b-lat)>1 || Math.abs(e-lat)>1)throw Error('Invalid municipal data')
    const y1=c+(b-lat)*Y, y2=c+(e-lat)*Y
    for(let y=Math.ceil(Math.min(y1,y2)-.5);y<Math.max(y1,y2)-.5;y++){
     const x=c+X*(a-lon+(d-a)*(y+.5-y1)/(y2-y1))
     if(x<1||x>=n-1||y<1||y>=n-1)throw Error('Check municipal extent')
     if(!rows.has(y))rows.set(y,[])
     rows.get(y).push(Math.ceil(x-.5))
    }
   }
  }
  for(const [y,xs] of rows){
   xs.sort((a,b)=>a-b)
   if(xs.length%2)throw Error('Invalid municipal geometry')
   for(let j=0;j<xs.length;j+=2)mask.fill(1-ev.k,y*n+xs[j],y*n+xs[j+1])
  }
 }
 const edges=new Map()
 function edge(i,j){if(!edges.has(i))edges.set(i,[]);edges.get(i).push(j)}
 let count=0
 for(let i=0;i<mask.length;i++)if(mask[i]){
  count++
  if(!mask[i-n])edge(i,i+1)
  if(!mask[i+1])edge(i+1,i+n+1)
  if(!mask[i+n])edge(i+n+1,i+n)
  if(!mask[i-1])edge(i+n,i)
 }
 const area=count*step**2/1609.344**2
 // Screen grossly incomplete mosaics against the City Plan Commission's 1947 and 1948 area figures.
 if(area<87||area>110||!mask[c*n+c])throw Error('Historical coverage needs verification')
 const rings=[]
 while(edges.size){
  const start=edges.keys().next().value, ring=[]
  let i=start,prior=0
  do{
   const neighbors=edges.get(i),next=neighbors.pop()
   if(!neighbors.length)edges.delete(i)
   if(next-i!==prior)ring.push(point(i))
   prior=next-i;i=next
  }while(i!==start)
  if(ring.length>=4){ring.push(ring[0]);rings.push(ring)}
 }
 return {rings,area,events:events.length,unknown}
}
