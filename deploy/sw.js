// Private Play origin only. A saved copy is a short, explicit device grant.
const cacheName='dallas-play-v1'
const paths=['/','/manifest.webmanifest','/icon.svg']
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
const forget=()=>caches.delete(cacheName)
async function save(){
 await forget()
 const cache=await caches.open(cacheName)
 try{
  for(const path of paths){
   const response=await fetch(path,{cache:'no-store',redirect:'error'})
   if(!response.ok||!(Number(response.headers.get('X-Play-Until'))>Date.now()))throw Error()
   await cache.put(path,response)
  }
 }catch{
  await forget()
  throw Error('Unable to save this game')
 }
}
self.addEventListener('message',e=>{
 if(e.data==='save'&&e.ports.length)e.waitUntil(save().then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)))
})
async function serve(request,path){
 if(path==='/sign-out')await forget()
 try{
  const live=await fetch(request)
  if(live.status===401||live.status===403)await forget()
  return live
 }catch{
  if(request.method==='GET'&&paths.includes(path)){
   const cached=await caches.match(path,{cacheName})
   if(cached&&Number(cached.headers.get('X-Play-Until'))>Date.now())return cached
   if(cached)await forget()
  }
  return new Response('Connect to the internet to continue.',{status:503,headers:{'Content-Type':'text/plain'}})
 }
}
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin===location.origin)e.respondWith(serve(e.request,url.pathname))
})
