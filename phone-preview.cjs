// USB-only review of the exact standalone game. No LAN listener or file browsing.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const page=fs.readFileSync(path.join(__dirname,'dist','index.html'))
const local=process.argv.includes('--local')
const adb=(...args)=>execFileSync('adb',['-d',...args],{timeout:30000,encoding:'utf8',windowsHide:true}).trim()
const server=http.createServer((req,res)=>{
 if(req.url!=='/'||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':page.length})
 res.end(page)
})
let mapping
function stop(){
 if(mapping){
  try{adb('reverse','--remove',mapping)}catch{console.error('Could not remove '+mapping)}
  mapping=null
 }
 server.close()
 server.closeAllConnections()
}
process.once('SIGINT',stop)
process.once('SIGTERM',stop)
server.listen(0,'127.0.0.1',async()=>{
 try{
  const port=server.address().port
  const url='http://127.0.0.1:'+port+'/#offline'
  const response=await fetch(url)
  if(!response.ok||!page.equals(Buffer.from(await response.arrayBuffer())))throw Error('Local build mismatch')
  console.log('Verified local preview',url)
  if(!local){
   if(adb('get-state')!=='device')throw Error('Connect one authorized USB phone.')
   const remote=adb('reverse','--no-rebind','tcp:0','tcp:'+port)
   if(!/^\d+$/.test(remote))throw Error('ADB did not return a phone port.')
   mapping='tcp:'+remote
   const phoneURL='http://127.0.0.1:'+remote+'/#offline'
   console.log(adb('shell','am','start','-W','-a','android.intent.action.VIEW','-d',phoneURL))
   console.log('Android preview',phoneURL)
  }
  console.log('Press Ctrl+C to stop.')
 }catch(error){
  console.error(error.message)
  stop()
  process.exitCode=1
 }
})
