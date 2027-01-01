// Externalize only licensed Atlas images for the public website.
export function splitAtlas(input,asset){
 const png=s=>asset('portrait','png',Buffer.from(s,'base64'))
 const image=s=>{
  const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(s)
  if(!m)throw Error('Unexpected illustration format')
  return asset('image',m[1]==='jpeg'?'jpg':m[1],Buffer.from(m[2],'base64'))
 }
 function replaceData(key,fn){
  const token='\nconst '+key+'=',at=input.indexOf(token),start=at+token.length,end=input.indexOf(';\n',start)
  if(at<0||end<0)throw Error('Missing '+key)
  const data=JSON.parse(input.slice(start,end))
  fn(data)
  input=input.slice(0,start)+JSON.stringify(data).replaceAll('<','\\u003c')+input.slice(end)
 }
 replaceData('buildings',rows=>{
  for(const b of rows){
   b.plate=png(b.plate)
   for(const photo of b.photos)if(photo[2]?.startsWith('data:'))photo[2]=image(photo[2])
  }
 })
 replaceData('photoData',({views})=>{
  for(const item of views){
   if(item.original||item.detail||item.preview)throw Error('Private photo in web build')
   if(!item.model)continue
   item.model=image(item.model)
   item.thumb=image(item.thumb)
  }
 })
 replaceData('streetMaps',({sources})=>{
  for(const map of sources)map.src=image(map.src)
 })
 replaceData('linesCatalog',({plates})=>{
  for(const key in plates)plates[key]=image(plates[key])
 })
 // Existing building templates expect bare base64 rather than an image URL.
 const html=input.replaceAll("data:image/png;base64,'+b.plate","'+b.plate")
  .replaceAll('data:image/png;base64,${b.plate}','${b.plate}')
  .replaceAll("src?.startsWith('data:')","src?.startsWith('/assets/image-')")
  .replaceAll('<img alt="" width="240"','<img loading="lazy" alt="" width="240"')
 if(/base64,[^\n]{0,8}b\.plate/.test(html))throw Error('Portrait template drift')
 return html
}
